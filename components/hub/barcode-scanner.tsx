'use client'

import { useEffect, useRef, useState } from 'react'
import { Sheet } from '@/components/hub/common'

export type Scanned = { code: string; name: string; qty: string; known: boolean }
const MEMORY = 'kw-upc-v1' // barcodes we had to ask about, remembered on this device

const remembered = (): Record<string, { name: string; qty: string }> => { try { return JSON.parse(localStorage.getItem(MEMORY) ?? '{}') } catch { return {} } }
export const rememberBarcode = (code: string, name: string, qty: string) => { try { localStorage.setItem(MEMORY, JSON.stringify({ ...remembered(), [code]: { name, qty } })) } catch { /* ignore */ } }

/** Open Food Facts (free, community data). Returns what we know about a barcode, or an empty name when nobody has added it yet. */
async function lookup(code: string): Promise<Scanned> {
  const mine = remembered()[code]
  if (mine) return { code, ...mine, known: true }
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,quantity`)
    const p = ((await res.json()) as { product?: { product_name?: string; brands?: string; quantity?: string } }).product
    const name = (p?.product_name ?? '').trim()
    if (name) {
      const brand = (p?.brands ?? '').split(',')[0].trim()
      return { code, name: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${name}` : name, qty: '1', known: true }
    }
  } catch { /* offline or blocked: fall through to manual naming */ }
  return { code, name: '', qty: '1', known: false }
}

export function BarcodeScanner({ onResult, onClose }: { onResult: (s: Scanned) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [msg, setMsg] = useState('Starting the camera…')

  useEffect(() => {
    let stop = false
    let stream: MediaStream | undefined
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        const v = video.current
        if (!v || stop) return
        v.srcObject = stream
        await v.play()
        setMsg('Point at the barcode')
        const { BarcodeDetector, setZXingModuleOverrides } = await import('barcode-detector/ponyfill')
        // Decoder is served from our own site (not a CDN) so the service worker can keep it for offline use.
        setZXingModuleOverrides({ locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? `/zxing/${path}` : prefix + path) })
        const det = new BarcodeDetector({ formats: ['ean_13', 'upc_a', 'ean_8', 'upc_e'] })
        while (!stop) {
          const hit = (await det.detect(v).catch(() => []))[0]
          if (hit?.rawValue) {
            stop = true
            setMsg('Looking it up…')
            onResult(await lookup(hit.rawValue))
            return
          }
          await new Promise(r => setTimeout(r, 250))
        }
      } catch { setMsg('The camera is blocked. Allow it for this site in your browser settings, or type the item instead.') }
    })()
    return () => { stop = true; stream?.getTracks().forEach(t => t.stop()) }
  }, [onResult])

  return <Sheet title="Scan a barcode" onClose={onClose}>
    <div className="px-5 pb-6">
      <div className="relative overflow-hidden rounded-2xl bg-black"><video ref={video} playsInline muted className="aspect-[4/3] w-full object-cover" /><div className="pointer-events-none absolute inset-x-10 top-1/2 h-0.5 -translate-y-1/2 bg-red-500/80" /></div>
      <p role="status" className="mt-3 text-center text-sm font-semibold text-muted-foreground">{msg}</p>
    </div>
  </Sheet>
}
