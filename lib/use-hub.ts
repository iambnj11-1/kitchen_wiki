'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { addDays, aisleFor, dkey, norm, type Entry, type Item, type Plan, type Slot, type Store } from './hub-shared'
import { makeDemoState } from './demo-data'

type Row = { date: string; slot: string; kind: string; value: string }
type Server = { me: string; version: number; stores: Store[]; items: Item[]; aisles: Record<string, string>; plan: Row[]; history: string[] }
export type HubState = { me: string; version: number; stores: Store[]; items: Item[]; aisles: Record<string, string>; plan: Plan; history: string[] }
export type HubStatus = 'loading' | 'ready' | 'signedout' | 'offline' | 'unavailable'

const toPlan = (rows: Row[]): Plan => {
  const p: Plan = {}
  for (const r of rows) (p[r.date] ??= {})[r.slot as Slot] = r.kind === 'recipe' ? { recipe: r.value } : { note: r.value }
  return p
}

class Unavailable extends Error {}
class SignedOut extends Error {}

async function call(path: string, init?: RequestInit) {
  let res: Response
  try { res = await fetch(`/api/${path}`, { ...init, headers: init?.body ? { 'content-type': 'application/json' } : undefined }) } catch { throw new Error('offline') }
  if (res.status === 401) throw new SignedOut()
  const type = res.headers.get('content-type') ?? ''
  if (!type.includes('json')) throw new Unavailable() // a plain static host has no /api
  const data = await res.json()
  if (!res.ok) throw new Error((data as { error?: string }).error ?? 'Something went wrong')
  return data
}

let tempId = -1
let demoKept: HubState | null = null // keeps demo edits when switching between the List and Meal Plan tabs
const DEMO_KEY = 'kw-demo-v1'
const readDemo = (): HubState | null => { try { const raw = sessionStorage.getItem(DEMO_KEY); return raw ? (JSON.parse(raw) as HubState) : null } catch { return null } }
const saveDemo = (s: HubState) => { demoKept = s; try { sessionStorage.setItem(DEMO_KEY, JSON.stringify(s)) } catch { /* private mode: keep in memory only */ } return s }

/** Shared data for the List and Meal Plan screens. Loads once, refreshes when someone else changes something. */
export function useHub(demo = false) {
  const [state, setState] = useState<HubState | null>(null)
  const [status, setStatus] = useState<HubStatus>('loading')
  const [error, setError] = useState('')
  const inflight = useRef(0)
  const version = useRef(-1)
  const dead = useRef(false) // a static host with no /api: stop trying
  const from = useRef(dkey(addDays(new Date(), -14)))

  const load = useCallback(async () => {
    try {
      const s = (await call(`state?from=${from.current}`)) as Server
      version.current = s.version
      if (inflight.current === 0) setState({ ...s, plan: toPlan(s.plan) })
      setStatus('ready')
    } catch (e) {
      if (e instanceof Unavailable) dead.current = true
      setStatus(e instanceof SignedOut ? 'signedout' : e instanceof Unavailable ? 'unavailable' : 'offline')
    }
  }, [])

  useEffect(() => {
    if (demo) { setState(demoKept ??= readDemo() ?? makeDemoState()); setStatus('ready'); return }
    load()
    const tick = async () => {
      if (dead.current || document.visibilityState !== 'visible' || inflight.current > 0) return
      try {
        const { version: v } = (await call('version')) as { version: number }
        if (v !== version.current) await load()
        else setStatus(s => (s === 'offline' ? 'ready' : s))
      } catch (e) {
        setStatus(e instanceof SignedOut ? 'signedout' : e instanceof Unavailable ? 'unavailable' : 'offline')
      }
    }
    const t = window.setInterval(tick, 8000)
    const onShow = () => { if (document.visibilityState === 'visible') tick() }
    document.addEventListener('visibilitychange', onShow)
    return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', onShow) }
  }, [load, demo])

  const run = useCallback(async (optimistic: (s: HubState) => HubState, request: () => Promise<unknown>) => {
    if (demo) { setState(s => (s ? saveDemo(optimistic(s)) : s)); return }
    inflight.current++
    setState(s => (s ? optimistic(s) : s))
    try { await request(); setError('') } catch (e) { setError(e instanceof Error && e.message !== 'offline' ? e.message : "Couldn't save. Check your connection.") }
    inflight.current--
    await load()
  }, [load, demo])

  const aisleOf = useCallback((storeId: number, name: string) => {
    const st = state?.stores.find(s => s.id === storeId)
    if (!st || st.flat) return ''
    return state?.aisles[`${storeId}|${norm(name)}`] ?? aisleFor(name)
  }, [state])

  const actions = {
    aisleOf,
    addItems: (storeId: number, list: { name: string; qty: string; recipe?: string }[]) => {
      const items = list.map(i => ({ ...i, aisle: aisleOf(storeId, i.name) }))
      return run(
        s => ({ ...s, items: [...items.map(i => ({ id: tempId--, storeId, name: i.name, qty: i.qty, aisle: i.aisle, recipe: i.recipe ?? null, note: '', by: s.me, checked: false })), ...s.items] }),
        () => call('items', { method: 'POST', body: JSON.stringify({ storeId, items }) }),
      )
    },
    toggle: (id: number, checked: boolean) => run(s => ({ ...s, items: s.items.map(i => (i.id === id ? { ...i, checked } : i)) }), () => call(`items/${id}`, { method: 'PATCH', body: JSON.stringify({ checked }) })),
    setNote: (id: number, note: string) => run(s => ({ ...s, items: s.items.map(i => (i.id === id ? { ...i, note } : i)) }), () => call(`items/${id}`, { method: 'PATCH', body: JSON.stringify({ note }) })),
    moveItem: (item: Item, aisle: string) => run(s => ({ ...s, items: s.items.map(i => (i.id === item.id ? { ...i, aisle } : i)), aisles: { ...s.aisles, [`${item.storeId}|${norm(item.name)}`]: aisle } }), () => call(`items/${item.id}`, { method: 'PATCH', body: JSON.stringify({ aisle }) })),
    clearChecked: (storeId: number) => run(s => ({ ...s, items: s.items.filter(i => !(i.storeId === storeId && i.checked)) }), () => call(`items?storeId=${storeId}&checked=1`, { method: 'DELETE' })),
    setPlan: (date: string, slot: Slot, entry: Entry | null) => run(
      s => { const day = { ...s.plan[date] }; if (entry) day[slot] = entry; else delete day[slot]; return { ...s, plan: { ...s.plan, [date]: day } } },
      () => call('plan', { method: 'PUT', body: JSON.stringify({ date, slot, entry }) }),
    ),
    addStore: (name: string, flat: boolean) => run(s => (demo ? { ...s, stores: [...s.stores, { id: tempId--, name, flat }] } : s), () => call('stores', { method: 'POST', body: JSON.stringify({ name, flat }) })),
  }

  return { state, status, error, clearError: () => setError(''), actions }
}
