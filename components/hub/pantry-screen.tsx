'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Camera, Mic, Plus, ScanBarcode, Square, Trash2 } from 'lucide-react'
import { useHub } from '@/lib/use-hub'
import { shrinkPhoto, startRecording } from '@/lib/capture'
import { HubShell, Sheet, useToast } from '@/components/hub/common'
import { QtyField } from '@/components/hub/qty-field'
import { demoApi, SAMPLE_RECEIPT, SAMPLE_SCAN, SAMPLE_VOICE } from '@/lib/demo-api'
import { BarcodeScanner, rememberBarcode, type Scanned } from '@/components/hub/barcode-scanner'

type P = { id: number; name: string; qty: string; location: string; note: string; by: string; staple: boolean; out: boolean }
type Draft = { name: string; qty: string; location: string; on: boolean; staple?: boolean; code?: string }
const PLACES = ['Fridge', 'Freezer', 'Pantry', 'Other']

async function realApi(path: string, init?: RequestInit) {
  const res = await fetch(`/api/${path}`, init)
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Something went wrong. Try again.')
  return data
}

export function PantryPage({ demo = false }: { demo?: boolean }) {
  const { state, status, pending, error, actions } = useHub(demo)
  const api = demo ? demoApi : realApi
  const post = (path: string, body: BodyInit, type: string) => api(path, { method: 'POST', headers: { 'content-type': type }, body })
  const [items, setItems] = useState<P[] | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState('')
  const [rec, setRec] = useState<{ stop: () => Promise<Blob>; cancel: () => void } | null>(null)
  const [draft, setDraft] = useState<{ heard: string; rows: Draft[] } | null>(null)
  const [edit, setEdit] = useState<P | null>(null)
  const [scan, setScan] = useState(false)
  const [err, setErr] = useState('')
  const photo = useRef<HTMLInputElement>(null)
  const { say, node } = useToast()

  const load = useCallback(() => { api('pantry').then(d => setItems((d.items as P[]) ?? [])).catch(() => { /* keep what we have */ }) }, [])
  useEffect(() => { if (status === 'ready') load() }, [status, state?.version, load])

  const review = (d: Record<string, unknown>) => {
    const rows = ((d.items as { name: string; qty: string; location: string }[]) ?? []).map(i => ({ ...i, on: true }))
    if (!rows.length) { setErr("Didn't find any food in that. Try again."); return }
    setDraft({ heard: typeof d.heard === 'string' ? d.heard : '', rows })
  }
  const run = async (label: string, fn: () => Promise<Record<string, unknown>>) => {
    setErr(''); setBusy(label)
    try { review(await fn()) } catch (e) { setErr(e instanceof Error ? e.message : 'Something went wrong.') }
    setBusy('')
  }

  const sendText = () => { const t = text.trim(); if (t) run('Reading…', () => post('pantry/parse', JSON.stringify({ text: t }), 'application/json')).then(() => setText('')) }
  const toggleMic = async () => {
    if (demo) { review(SAMPLE_VOICE); say('Demo: the real app listens through your microphone'); return }
    if (rec) {
      const r = rec; setRec(null)
      await run('Listening…', async () => post('pantry/parse', await r.stop(), 'audio/wav'))
      return
    }
    setErr('')
    try { setRec(await startRecording()) } catch { setErr('The microphone is blocked. Allow it for this site in your browser settings, or type instead.') }
  }
  const onPhoto = async (f?: File) => {
    if (demo) { review(SAMPLE_RECEIPT); say('Demo: the real app reads your photo or receipt'); return }
    if (!f) return
    await run('Reading photo…', async () => post('pantry/parse', await shrinkPhoto(f), 'image/jpeg'))
    if (photo.current) photo.current.value = ''
  }
  const onScanned = useCallback((s: Scanned) => {
    setScan(false)
    setDraft({ heard: s.known ? `Scanned ${s.code}` : `Scanned ${s.code}. Not in the database yet, so type the name once and this phone will remember it.`, rows: [{ name: s.name, qty: s.qty, location: 'Pantry', on: true, code: s.code }] })
  }, [])
  const save = async () => {
    if (!draft) return
    const rows = draft.rows.filter(r => r.on && r.name.trim())
    if (!rows.length) { setDraft(null); return }
    try {
      await api('pantry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: rows }) })
      rows.forEach(r => { if (r.code) rememberBarcode(r.code, r.name, r.qty) })
      say(`Added ${rows.length} to the pantry`); setDraft(null); load()
    } catch (e) { setErr(e instanceof Error ? e.message : 'Could not save.') }
  }
  const patch = async (id: number, b: Record<string, string | boolean>) => { try { await api(`pantry/${id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); load() } catch (e) { setErr(e instanceof Error ? e.message : 'Could not save.') } }
  const remove = async (id: number) => { try { await api(`pantry/${id}`, { method: 'DELETE' }); load() } catch (e) { setErr(e instanceof Error ? e.message : 'Could not remove.') } }

  const groups = useMemo(() => PLACES.map(p => [p, (items ?? []).filter(i => !i.staple && i.location === p)] as const).filter(([, v]) => v.length), [items])
  const staples = useMemo(() => (items ?? []).filter(i => i.staple && !i.out), [items])
  const outStaples = useMemo(() => (items ?? []).filter(i => i.staple && i.out), [items])

  return <HubShell current="pantry" status={status} pending={pending} error={error} hasData={!!state} demo={demo}>
    <div className="mx-auto max-w-xl px-4 pb-10 pt-4">
      <h1 className="font-serif text-2xl font-semibold">Pantry</h1>
      <p className="mt-1 text-sm text-muted-foreground">What's in the kitchen. The cooks start from this.</p>

      <form onSubmit={e => { e.preventDefault(); sendText() }} className="mt-4 flex gap-2">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Two cans of black beans, a dozen eggs…" aria-label="Add to the pantry" maxLength={1500} className="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-5 text-base outline-none focus:border-primary" />
        <button disabled={!!busy || !text.trim()} aria-label="Add" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><Plus className="size-5" /></button>
      </form>
      <div className="mt-3 flex gap-2">
        <button onClick={toggleMic} disabled={!!busy} className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-sm font-bold ${rec ? 'bg-red-600 text-white' : 'border border-border bg-card'}`}>{rec ? <><Square className="size-4" />Tap when done</> : <><Mic className="size-4 text-primary" />Say it</>}</button>
        <button onClick={() => (demo ? onPhoto() : photo.current?.click())} disabled={!!busy || !!rec} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-bold"><Camera className="size-4 text-primary" />Photo or receipt</button>
        <input ref={photo} type="file" accept="image/*" hidden onChange={e => onPhoto(e.target.files?.[0])} />
      </div>
      <button onClick={() => (demo ? onScanned(SAMPLE_SCAN) : setScan(true))} disabled={!!busy || !!rec} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-bold"><ScanBarcode className="size-4 text-primary" />Scan a barcode</button>
      {busy && <p role="status" className="mt-3 text-sm font-semibold text-muted-foreground">{busy}</p>}
      {rec && <p role="status" className="mt-3 text-sm font-semibold text-primary">Listening. Say what you bought, then tap again.</p>}
      {err && <p role="alert" className="mt-3 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-primary">{err}</p>}

      {items && items.length === 0 && <p className="mt-8 rounded-2xl border border-border bg-card p-5 text-center text-sm text-muted-foreground">Nothing here yet. Type it, say it, or snap a receipt.</p>}
      {groups.map(([place, list]) => <section key={place} className="mt-6">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{place} · {list.length}</h2>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">{list.map(i => <li key={i.id}><button onClick={() => setEdit(i)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left"><span className="min-w-0"><span className="block truncate text-[15px] font-semibold">{i.name}</span>{i.note && <span className="block truncate text-xs italic text-muted-foreground">{i.note}</span>}</span>{i.qty && <span className="shrink-0 text-sm text-muted-foreground">{i.qty}</span>}</button></li>)}</ul>
      </section>)}
      {outStaples.length > 0 && <section className="mt-6">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">Out of · {outStaples.length}</h2>
        <ul className="divide-y divide-border rounded-2xl border border-primary/40 bg-accent/40">{outStaples.map(i => <li key={i.id} className="flex min-h-12 items-center justify-between gap-3 px-4 py-2"><span className="truncate text-[15px] font-semibold">{i.name}</span><button onClick={() => patch(i.id, { out: false })} className="h-9 shrink-0 rounded-full bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground">Got it</button></li>)}</ul>
      </section>}
      {staples.length > 0 && <section className="mt-6">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Staples · {staples.length}</h2>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">{staples.map(i => <li key={i.id}><button onClick={() => setEdit(i)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left"><span className="truncate text-[15px] font-semibold">{i.name}</span><span className="shrink-0 text-xs font-bold text-muted-foreground">Always have</span></button></li>)}</ul>
      </section>}
      {!demo && <p className="mt-10 text-center text-xs text-muted-foreground"><a href="/api/backup" download className="font-semibold underline underline-offset-2">Download a backup</a> of the lists, meal plan and pantry.</p>}
    </div>

    {scan && <BarcodeScanner onResult={onScanned} onClose={() => setScan(false)} />}
    {draft && <Sheet title="Add to the pantry?" subtitle={draft.heard ? `Heard: "${draft.heard}"` : 'Check and fix anything that looks off.'} onClose={() => setDraft(null)}>
      <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-3">{draft.rows.map((r, i) => {
        const set = (p: Partial<Draft>) => setDraft({ ...draft, rows: draft.rows.map((x, j) => (j === i ? { ...x, ...p } : x)) })
        return <li key={i} className="space-y-2 rounded-xl border border-border p-2.5"><div className="flex items-center gap-2"><input type="checkbox" checked={r.on} onChange={e => set({ on: e.target.checked })} aria-label={`Include ${r.name}`} className="size-5 shrink-0 accent-[#993c1d]" />
          <input value={r.name} onChange={e => set({ name: e.target.value })} aria-label="Item" className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-[15px]" /></div>
          <div className="flex gap-2 pl-7"><div className="min-w-0 flex-1"><QtyField value={r.qty} onChange={q => set({ qty: q })} /></div>
          <select value={r.location} onChange={e => set({ location: e.target.value })} aria-label="Where" className="h-11 w-24 shrink-0 rounded-lg border border-border bg-background px-1 text-sm">{PLACES.map(p => <option key={p}>{p}</option>)}</select></div>
          <label className="flex items-center gap-2 pl-7 text-xs font-semibold text-muted-foreground"><input type="checkbox" checked={!!r.staple} onChange={e => set({ staple: e.target.checked })} className="size-4 accent-[#993c1d]" />Staple, always keep on hand</label></li>
      })}</ul>
      <div className="px-5 pb-6 pt-2"><button onClick={save} className="h-12 w-full rounded-xl rounded-br-3xl bg-primary text-sm font-bold uppercase tracking-wider text-primary-foreground">Add {draft.rows.filter(r => r.on).length} to pantry</button></div>
    </Sheet>}

    {edit && state && <Sheet title={edit.name} subtitle={edit.by ? `Added by ${edit.by}` : undefined} onClose={() => setEdit(null)}>
      <div className="space-y-3 overflow-y-auto px-5 pb-6">
        <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Amount</p><QtyField value={edit.qty} onCommit={v => { if (v !== edit.qty) { patch(edit.id, { qty: v }); setEdit({ ...edit, qty: v }) } }} /></div>
        <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">Note<input defaultValue={edit.note} onBlur={e => { if (e.target.value !== edit.note) patch(edit.id, { note: e.target.value }) }} className="mt-1 h-12 w-full rounded-xl border border-border bg-background px-4 text-base normal-case tracking-normal text-foreground" /></label>
        <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Where</p><div className="flex gap-2">{PLACES.map(p => <button key={p} onClick={() => { patch(edit.id, { location: p }); setEdit({ ...edit, location: p }) }} className={`h-10 flex-1 rounded-full text-sm font-bold ${edit.location === p ? 'bg-primary text-primary-foreground' : 'border border-border'}`}>{p}</button>)}</div></div>
        <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={edit.staple} onChange={e => { patch(edit.id, { staple: e.target.checked }); setEdit({ ...edit, staple: e.target.checked, out: false }) }} className="size-5 accent-[#993c1d]" />Staple: always keep on hand</label>
        <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">We're out. Add to a list</p><div className="flex flex-wrap gap-2">{state.stores.map(s => <button key={s.id} onClick={() => { actions.addItems(s.id, [{ name: edit.name, qty: '' }]); if (edit.staple) patch(edit.id, { out: true }); else remove(edit.id); say(`Added to ${s.name}`); setEdit(null) }} className="h-10 rounded-full border border-border px-4 text-sm font-bold">{s.name}</button>)}</div></div>
        <button onClick={() => { remove(edit.id); setEdit(null) }} className="flex h-11 items-center gap-2 text-sm font-bold text-muted-foreground"><Trash2 className="size-4" />Remove from pantry</button>
      </div>
    </Sheet>}
    {node}
  </HubShell>
}
