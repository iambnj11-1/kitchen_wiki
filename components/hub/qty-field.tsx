'use client'

import { useState } from 'react'

const UNITS = ['', 'can', 'bag', 'box', 'jar', 'bottle', 'pack', 'loaf', 'bunch', 'lb', 'oz', 'dozen', 'gallon']
const PLURAL: Record<string, string> = { can: 'cans', bag: 'bags', box: 'boxes', jar: 'jars', bottle: 'bottles', pack: 'packs', loaf: 'loaves', bunch: 'bunches', gallon: 'gallons' }
const SINGULAR = Object.fromEntries(Object.entries(PLURAL).map(([k, v]) => [v, k]))

/** "2 cans" -> number "2", unit "can". Anything else we can't split (like "about half a bag") stays as a free-text unit. */
function split(q: string): { num: string; unit: string } {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(.*)$/.exec(q)
  if (!m) return { num: '', unit: q.trim() }
  const u = m[2].trim().toLowerCase()
  return { num: m[1], unit: SINGULAR[u] ?? u }
}
const join = (num: string, unit: string) => {
  const u = num && num !== '1' && PLURAL[unit] ? PLURAL[unit] : unit
  return [num, u].filter(Boolean).join(' ')
}

/** Amount as a number pad plus a unit picker. The number field opens the phone's numeric keypad. */
export function QtyField({ value, onChange, onCommit, label = 'Amount' }: { value: string; onChange?: (v: string) => void; onCommit?: (v: string) => void; label?: string }) {
  const init = split(value)
  const [num, setNum] = useState(init.num)
  const [unit, setUnit] = useState(init.unit)
  const known = UNITS.includes(unit)
  const set = (n: string, u: string) => { setNum(n); setUnit(u); onChange?.(join(n, u)) }
  return <div className="flex gap-2" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onCommit?.(join(num, unit)) }}>
    <input value={num} inputMode="decimal" pattern="[0-9.]*" onChange={e => set(e.target.value.replace(/[^0-9.]/g, ''), unit)} aria-label={`${label} number`} placeholder="#" className="h-11 w-16 rounded-lg border border-border bg-background px-2 text-center text-[15px]" />
    <select value={unit} onChange={e => set(num, e.target.value)} aria-label={`${label} unit`} className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-[15px]">
      {!known && <option value={unit}>{unit}</option>}
      {UNITS.map(u => <option key={u} value={u}>{u || 'unit'}</option>)}
    </select>
  </div>
}
