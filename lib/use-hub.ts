'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { addDays, aisleFor, dkey, norm, type Entry, type Idea, type Item, type Plan, type Slot, type Store } from './hub-shared'
import { makeDemoState } from './demo-data'

type Row = { date: string; slot: string; kind: string; value: string }
type Server = { me: string; version: number; stores: Store[]; items: Item[]; aisles: Record<string, string>; plan: Row[]; history: string[]; ideas?: Idea[] }
export type HubState = { me: string; version: number; stores: Store[]; items: Item[]; aisles: Record<string, string>; plan: Plan; history: string[]; ideas?: Idea[] }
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

type Req = { path: string; init?: RequestInit; temps?: number[] }
const CACHE_KEY = 'kw-cache-v1'
const OUTBOX_KEY = 'kw-outbox-v1'
const readJson = <T,>(k: string, d: T): T => { try { const raw = localStorage.getItem(k); return raw ? (JSON.parse(raw) as T) : d } catch { return d } }
const writeJson = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage full or blocked */ } }
const isNetwork = (e: unknown) => e instanceof Error && e.message === 'offline'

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

  const outbox = useRef<Req[]>([])
  const [pending, setPending] = useState(0)
  const syncPending = () => { writeJson(OUTBOX_KEY, outbox.current); setPending(outbox.current.length) }

  /** Send queued changes in order. Stops at the first network failure; drops a change the server rejects. */
  const flush = useCallback(async () => {
    while (outbox.current.length) {
      const r = outbox.current[0]
      try { await call(r.path, r.init) } catch (e) {
        if (isNetwork(e) || e instanceof SignedOut || e instanceof Unavailable) break
        setError(e instanceof Error ? e.message : 'Something went wrong')
      }
      outbox.current.shift()
      syncPending()
    }
  }, [])

  const load = useCallback(async () => {
    try {
      if (outbox.current.length) await flush()
      const s = (await call(`state?from=${from.current}`)) as Server
      version.current = s.version
      if (inflight.current === 0 && outbox.current.length === 0) setState({ ...s, plan: toPlan(s.plan) })
      setStatus('ready')
    } catch (e) {
      if (e instanceof Unavailable) dead.current = true
      setStatus(e instanceof SignedOut ? 'signedout' : e instanceof Unavailable ? 'unavailable' : 'offline')
    }
  }, [flush])

  useEffect(() => {
    if (demo) { setState(demoKept ??= readDemo() ?? makeDemoState()); setStatus('ready'); return }
    outbox.current = readJson<Req[]>(OUTBOX_KEY, [])
    setPending(outbox.current.length)
    const cached = readJson<HubState | null>(CACHE_KEY, null)
    if (cached) setState(cached)
    load()
    const tick = async () => {
      if (dead.current || document.visibilityState !== 'visible' || inflight.current > 0) return
      try {
        const { version: v } = (await call('version')) as { version: number }
        if (v !== version.current || outbox.current.length) await load()
        else setStatus(s => (s === 'offline' ? 'ready' : s))
      } catch (e) {
        setStatus(e instanceof SignedOut ? 'signedout' : e instanceof Unavailable ? 'unavailable' : 'offline')
      }
    }
    const t = window.setInterval(tick, 8000)
    const onShow = () => { if (document.visibilityState === 'visible') tick() }
    document.addEventListener('visibilitychange', onShow)
    window.addEventListener('online', onShow)
    return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', onShow); window.removeEventListener('online', onShow) }
  }, [load, demo])

  useEffect(() => { if (!demo && state) writeJson(CACHE_KEY, state) }, [state, demo])

  const run = useCallback(async (optimistic: (s: HubState) => HubState, req: Req) => {
    if (demo) { setState(s => (s ? saveDemo(optimistic(s)) : s)); return }
    inflight.current++
    setState(s => (s ? optimistic(s) : s))
    const queue = () => { outbox.current.push(req); syncPending() }
    const [first] = req.path.split('/').slice(1)
    const onTemp = first && Number(first) < 0 // a change to an item that was added offline and has no server id yet
    if (outbox.current.length || onTemp) {
      if (!onTemp) queue()
      else {
        // fold the change into the waiting add instead of sending it
        const id = Number(first)
        const body = req.init?.body ? JSON.parse(String(req.init.body)) : {}
        for (const o of outbox.current) {
          const at = o.temps?.indexOf(id) ?? -1
          if (at < 0 || !o.init?.body) continue
          const b = JSON.parse(String(o.init.body)) as { items: { name: string; qty: string }[] }
          if (body.checked) { b.items.splice(at, 1); o.temps!.splice(at, 1) }
          o.init = { ...o.init, body: JSON.stringify(b) }
        }
        outbox.current = outbox.current.filter(o => !o.temps || o.temps.length)
        syncPending()
      }
    } else {
      try { await call(req.path, req.init); setError('') } catch (e) {
        if (isNetwork(e)) queue()
        else setError(e instanceof Error ? e.message : 'Something went wrong')
      }
    }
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
      const temps = items.map(() => tempId--)
      return run(
        s => ({ ...s, items: [...items.map((i, n) => ({ id: temps[n], storeId, name: i.name, qty: i.qty, aisle: i.aisle, recipe: i.recipe ?? null, note: '', by: s.me, checked: false })), ...s.items] }),
        { path: 'items', init: { method: 'POST', body: JSON.stringify({ storeId, items }) }, temps },
      )
    },
    toggle: (id: number, checked: boolean) => run(s => ({ ...s, items: s.items.map(i => (i.id === id ? { ...i, checked } : i)) }), { path: `items/${id}`, init: { method: 'PATCH', body: JSON.stringify({ checked }) } }),
    setNote: (id: number, note: string) => run(s => ({ ...s, items: s.items.map(i => (i.id === id ? { ...i, note } : i)) }), { path: `items/${id}`, init: { method: 'PATCH', body: JSON.stringify({ note }) } }),
    moveItem: (item: Item, aisle: string) => run(s => ({ ...s, items: s.items.map(i => (i.id === item.id ? { ...i, aisle } : i)), aisles: { ...s.aisles, [`${item.storeId}|${norm(item.name)}`]: aisle } }), { path: `items/${item.id}`, init: { method: 'PATCH', body: JSON.stringify({ aisle }) } }),
    clearChecked: (storeId: number) => run(s => ({ ...s, items: s.items.filter(i => !(i.storeId === storeId && i.checked)) }), { path: `items?storeId=${storeId}&checked=1`, init: { method: 'DELETE' } }),
    setPlan: (date: string, slot: Slot, entry: Entry | null) => run(
      s => { const day = { ...s.plan[date] }; if (entry) day[slot] = entry; else delete day[slot]; return { ...s, plan: { ...s.plan, [date]: day } } },
      { path: 'plan', init: { method: 'PUT', body: JSON.stringify({ date, slot, entry }) } },
    ),
    addIdea: (entry: Entry, slot: Slot) => {
      const id = crypto.randomUUID()
      return run(s => ({ ...s, ideas: [...(s.ideas ?? []), { id, entry, slot, assigned: null }] }), { path: 'ideas', init: { method: 'POST', body: JSON.stringify({ id, entry, slot }) } })
    },
    setIdeaSlot: (id: string, slot: Slot) => run(s => ({ ...s, ideas: (s.ideas ?? []).map(i => (i.id === id ? { ...i, slot } : i)) }), { path: `ideas/${id}`, init: { method: 'PATCH', body: JSON.stringify({ slot }) } }),
    removeIdea: (id: string) => run(s => ({ ...s, ideas: (s.ideas ?? []).filter(i => i.id !== id) }), { path: `ideas/${id}`, init: { method: 'DELETE' } }),
    /** Drop an idea onto a day: writes it into the plan and marks the idea as assigned. */
    assignIdea: (idea: Idea, date: string) => run(
      s => { const day = { ...s.plan[date], [idea.slot]: idea.entry }; return { ...s, plan: { ...s.plan, [date]: day }, ideas: (s.ideas ?? []).map(i => (i.id === idea.id ? { ...i, assigned: date } : i)) } },
      { path: 'plan', init: { method: 'PUT', body: JSON.stringify({ date, slot: idea.slot, entry: idea.entry }) } },
    ).then(() => run(s => s, { path: `ideas/${idea.id}`, init: { method: 'PATCH', body: JSON.stringify({ assigned: date }) } })),
    unassignIdea: (idea: Idea) => run(s => ({ ...s, ideas: (s.ideas ?? []).map(i => (i.id === idea.id ? { ...i, assigned: null } : i)) }), { path: `ideas/${idea.id}`, init: { method: 'PATCH', body: JSON.stringify({ assigned: null }) } }),
    addStore: (name: string, flat: boolean) => run(s => (demo ? { ...s, stores: [...s.stores, { id: tempId--, name, flat }] } : s), { path: 'stores', init: { method: 'POST', body: JSON.stringify({ name, flat }) } }),
  }

  return { state, status, pending, error, clearError: () => setError(''), actions }
}
