'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Clock3, Plus, Search, ShoppingCart, Users, X } from 'lucide-react'
import { recipes, type Recipe } from '@/lib/recipes'
import { SLOTS, addDays, dkey, fmtDay, hasIdea, isDupe, norm, weekStart, type Entry, type Idea, type Item, type Plan, type Slot, type Store } from '@/lib/hub-shared'
import { useHub } from '@/lib/use-hub'
import { Avatar, HubShell, PlatePhoto, RecipeRow, Sheet, useToast } from '@/components/hub/common'

const entryName = (e?: Entry) => (!e ? '' : 'recipe' in e ? (recipes.find(r => r.slug === e.recipe)?.name ?? '') : e.note)

export function PlanPage({ demo = false }: { demo?: boolean }) {
  const { state, status, pending, error, actions } = useHub(demo)
  const [today, setToday] = useState<Date | null>(null)
  useEffect(() => { const t = new Date(); t.setHours(0, 0, 0, 0); setToday(t) }, [])
  return <HubShell demo={demo} current="plan" status={status} pending={pending} error={error} hasData={!!state && !!today}>
    {state && today && <PlanScreen today={today} me={state.me} plan={state.plan} ideas={state.ideas ?? []} stores={state.stores} items={state.items} actions={actions} />}
  </HubShell>
}

type Actions = ReturnType<typeof useHub>['actions']

function SlotCard({ slot, entry, large, onPick, onClear }: { slot: Slot; entry?: Entry; large?: boolean; onPick: () => void; onClear: () => void }) {
  if (!entry) return <button onClick={onPick} className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FBEFE6] text-sm font-semibold text-primary shadow-[0_4px_14px_rgba(80,40,20,0.08)] ${large ? 'h-24' : 'h-14'}`}><Plus className="size-4" />Add {slot.toLowerCase()}</button>
  const r = 'recipe' in entry ? recipes.find(x => x.slug === entry.recipe) : undefined
  return <div className="flex items-center gap-1 rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-2 pl-4 shadow-[0_4px_14px_rgba(80,40,20,0.08)]">
    <button onClick={onPick} aria-label={`Change ${slot.toLowerCase()}`} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 text-left">
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{slot}</span>
        <span className={`block font-serif font-semibold leading-snug ${large ? 'text-lg' : 'text-base'}`}>{entryName(entry) || 'Recipe removed'}</span>
        {r && <span className="mt-1 flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock3 className="size-3.5 text-primary" />{r.time}</span>{!!r.servings && <span className="flex items-center gap-1"><Users className="size-3.5 text-primary" />{r.servings}</span>}</span>}
      </span>
      {r && <span className={`${large ? 'size-20' : 'size-14'} shrink-0 overflow-hidden rounded-full shadow-md ring-4 ring-card`}><PlatePhoto recipe={r} /></span>}
    </button>
    <button onClick={onClear} aria-label={`Remove ${slot.toLowerCase()}`} className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground"><X className="size-4" /></button>
  </div>
}

function PlanScreen({ today, me, plan, ideas, stores, items, actions }: { today: Date; me: string; plan: Plan; ideas: Idea[]; stores: Store[]; items: Item[]; actions: Actions }) {
  const { say, node } = useToast()
  const [mode, setMode] = useState<'tonight' | 'week' | 'ideas'>('tonight')
  const [anchor, setAnchor] = useState(today)
  const [picker, setPicker] = useState<null | { date: Date; slot: Slot }>(null)
  const [shop, setShop] = useState(false)
  const step = mode === 'tonight' ? 1 : 7
  const [ideaPicker, setIdeaPicker] = useState(false)
  const [assigning, setAssigning] = useState<Idea | null>(null)
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart(anchor), i))
  const sameDay = (a: Date, b: Date) => dkey(a) === dkey(b)
  const label = mode === 'tonight' ? (sameDay(anchor, today) ? 'Today' : sameDay(anchor, addDays(today, 1)) ? 'Tomorrow' : sameDay(anchor, addDays(today, -1)) ? 'Yesterday' : anchor.toLocaleDateString('en-US', { weekday: 'long' })) : (sameDay(weekStart(anchor), weekStart(today)) ? 'This week' : `Week of ${days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`)
  const sub = mode === 'tonight' ? anchor.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : `${fmtDay(days[0])} to ${fmtDay(days[6])}`
  const weekRecipes = days.flatMap(d => Object.values(plan[dkey(d)] ?? {})).filter((e): e is { recipe: string } => !!e && 'recipe' in e)
  const dinners = days.filter(d => plan[dkey(d)]?.Dinner).length

  return <div className="mx-auto max-w-xl px-4 pt-6">
    <header className="flex items-center justify-between"><h1 className="font-serif text-2xl font-semibold tracking-tight text-primary">Meal Plan</h1><Avatar who={me} /></header>
    <div role="tablist" aria-label="Plan view" className="mt-5 grid grid-cols-3 rounded-full border border-border bg-card p-1">
      {(['tonight', 'week', 'ideas'] as const).map(m => <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`h-11 rounded-full text-sm font-bold ${mode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{m === 'tonight' ? 'Tonight' : m === 'week' ? 'Week' : 'Ideas'}</button>)}
    </div>
    {mode !== 'ideas' && <div className="mt-5 flex items-center justify-between">
      <button aria-label={mode === 'tonight' ? 'Previous day' : 'Previous week'} onClick={() => setAnchor(addDays(anchor, -step))} className="flex size-11 items-center justify-center rounded-full border border-border bg-card"><ChevronLeft className="size-5" /></button>
      <div className="text-center"><p className="font-serif text-xl font-semibold">{label}</p><p className="text-xs text-muted-foreground">{sub}</p></div>
      <button aria-label={mode === 'tonight' ? 'Next day' : 'Next week'} onClick={() => setAnchor(addDays(anchor, step))} className="flex size-11 items-center justify-center rounded-full border border-border bg-card"><ChevronRight className="size-5" /></button>
    </div>}

    {mode === 'ideas'
      ? <IdeasView ideas={ideas} actions={actions} onAdd={() => setIdeaPicker(true)} onAssign={setAssigning} />
      : mode === 'tonight'
      ? <div className="mt-5 space-y-3">{SLOTS.map(slot => <SlotCard key={slot} slot={slot} entry={plan[dkey(anchor)]?.[slot]} onPick={() => setPicker({ date: anchor, slot })} onClear={() => actions.setPlan(dkey(anchor), slot, null)} />)}</div>
      : <div className="mt-5 space-y-3">
        {days.map(d => {
          const day = plan[dkey(d)] ?? {}
          const others = SLOTS.filter(sl => sl !== 'Dinner' && day[sl])
          return <section key={dkey(d)} aria-label={fmtDay(d)} className={`overflow-hidden rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] shadow-[0_6px_18px_rgba(80,40,20,0.10)] ${sameDay(d, today) ? 'ring-2 ring-primary' : ''}`}>
            <button onClick={() => { setAnchor(d); setMode('tonight') }} aria-label={`Open ${fmtDay(d)}`} className="flex h-11 w-full items-center justify-between px-4 text-left">
              <span className="font-serif text-base font-semibold">{fmtDay(d)}{sameDay(d, today) && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 font-sans text-[10px] font-bold uppercase text-primary">Today</span>}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
            <div className="border-t border-border px-2 py-2">
              {day.Dinner
                ? <button onClick={() => setPicker({ date: d, slot: 'Dinner' })} aria-label={`Change dinner on ${fmtDay(d)}`} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left"><span className="w-16 shrink-0 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Dinner</span><span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{entryName(day.Dinner)}</span></button>
                : <button onClick={() => setPicker({ date: d, slot: 'Dinner' })} className="flex h-12 w-full items-center gap-2 rounded-xl px-2 text-sm font-semibold text-primary"><Plus className="size-4" />Add dinner</button>}
              {others.length > 0 && <p className="px-2 pb-1 text-xs text-muted-foreground">{others.map(sl => `${sl}: ${entryName(day[sl])}`).join('  ·  ')}</p>}
            </div>
          </section>
        })}
        <button disabled={!weekRecipes.length} onClick={() => setShop(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl rounded-br-3xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"><ShoppingCart className="size-4" />Add this week's ingredients to a list</button>
        <p className="pb-2 text-center text-xs text-muted-foreground">{dinners} of 7 dinners planned</p>
      </div>}
    {node}

    {ideaPicker && <PlanPicker slot="Dinner" date={null} title="Add an idea" onClose={() => setIdeaPicker(false)} onPick={e => { if (!hasIdea(ideas, e)) actions.addIdea(e, 'Dinner'); setIdeaPicker(false) }} />}
    {assigning && <AssignSheet idea={assigning} today={today} plan={plan} onClose={() => setAssigning(null)} onPick={d => { actions.assignIdea(assigning, dkey(d)); say(`${entryName(assigning.entry)} is on ${fmtDay(d)}`); setAssigning(null) }} />}
    {picker && <PlanPicker slot={picker.slot} date={picker.date} onClose={() => setPicker(null)} onPick={e => { actions.setPlan(dkey(picker.date), picker.slot, e); setPicker(null) }} />}
    {shop && <WeekShop recipesPlanned={weekRecipes.map(e => e.recipe)} stores={stores} items={items} onClose={() => setShop(false)} onAdd={(storeId, list) => { actions.addItems(storeId, list); setShop(false); say(`Added ${list.length} items to ${stores.find(s => s.id === storeId)?.name}`) }} />}
  </div>
}

function PlanPicker({ slot, date, title, onClose, onPick }: { slot: Slot; date: Date | null; title?: string; onClose: () => void; onPick: (e: Entry) => void }) {
  const [search, setSearch] = useState('')
  const [note, setNote] = useState('')
  const words = useMemo(() => search.toLowerCase().split(/[\s,]+/).filter(w => w.length > 1).map(w => w.replace(/s$/, '')), [search])
  const { full, close } = useMemo(() => {
    const food = recipes.filter(r => r.category !== 'Home & Non-Food' && r.category !== 'Techniques & Skills' && r.ingredients.length > 0)
    if (!words.length) return { full: food.filter(r => r.photo).slice(0, 8).map(r => ({ r, missing: [] as string[] })), close: [] as { r: Recipe; missing: string[] }[] }
    const sc = food.map(r => { const hay = `${r.name} ${r.category} ${r.tags.join(' ')} ${r.ingredients.map(i => i.name).join(' ')}`.toLowerCase(); const missing = words.filter(w => !hay.includes(w)); return { r, missing, hit: words.length - missing.length } }).filter(x => x.hit > 0)
    return { full: sc.filter(x => !x.missing.length), close: sc.filter(x => x.missing.length && x.hit >= Math.ceil(words.length / 2)) }
  }, [words])
  return <Sheet title={title ?? `Pick ${slot.toLowerCase()}`} subtitle={date ? fmtDay(date) : undefined} onClose={onClose}>
    <div className="overflow-y-auto px-5 pb-6">
      <label className="flex h-12 items-center gap-3 rounded-full border border-border bg-background px-4 text-muted-foreground focus-within:border-primary"><Search className="size-4 shrink-0" /><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Dish or ingredient" aria-label="Search recipes" className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" /></label>
      <div className="mt-3 flex flex-wrap gap-2">{['Leftovers', 'Eating out', 'Skip'].map(n => <button key={n} onClick={() => onPick({ note: n })} className="h-9 rounded-full border border-border px-4 text-xs font-semibold text-muted-foreground">{n}</button>)}</div>
      <form onSubmit={e => { e.preventDefault(); if (note.trim()) onPick({ note: note.trim() }) }} className="mt-3 flex gap-2"><input value={note} maxLength={160} onChange={e => setNote(e.target.value)} placeholder="Or type a note, e.g. Naomi picks" aria-label="Custom note" className="h-11 min-w-0 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-primary" /><button className="h-11 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Set</button></form>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{words.length ? `${full.length} matches` : 'Recipes'}</p>
      <ul className="mt-2 space-y-3">{full.map(({ r }) => <RecipeRow key={r.slug} r={r} onPick={() => onPick({ recipe: r.slug })} />)}</ul>
      {close.length > 0 && <><p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Close matches</p><ul className="mt-2 space-y-3">{close.map(({ r, missing }) => <RecipeRow key={r.slug} r={r} note={`Missing: ${missing.join(', ')}`} onPick={() => onPick({ recipe: r.slug })} />)}</ul></>}
    </div>
  </Sheet>
}

function WeekShop({ recipesPlanned, stores, items, onClose, onAdd }: { recipesPlanned: string[]; stores: Store[]; items: Item[]; onClose: () => void; onAdd: (storeId: number, items: { name: string; qty: string; recipe: string }[]) => void }) {
  const [storeId, setStoreId] = useState(stores[0].id)
  const [off, setOff] = useState<string[]>([])
  const rows = useMemo(() => {
    const m = new Map<string, { name: string; amounts: string[]; from: string[] }>()
    for (const slug of [...new Set(recipesPlanned)]) {
      const r = recipes.find(x => x.slug === slug)
      if (!r) continue
      for (const i of r.ingredients) {
        if (!i.name.trim()) continue
        const k = norm(i.name)
        const e = m.get(k) ?? { name: i.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), amounts: [], from: [] }
        if (i.amount) e.amounts.push(i.amount)
        e.from.push(r.name)
        m.set(k, e)
      }
    }
    const here = items.filter(x => x.storeId === storeId && !x.checked)
    return [...m.entries()].map(([k, v]) => ({ k, ...v, dupe: isDupe(v.name, here) }))
  }, [recipesPlanned, items, storeId])
  const chosen = rows.filter(r => !r.dupe && !off.includes(r.k))
  const storeName = stores.find(s => s.id === storeId)?.name ?? ''
  return <Sheet title="This week's ingredients" label="Add week's ingredients" onClose={onClose}>
    <div className="flex gap-2 overflow-x-auto px-5 pb-2">{stores.map(st => <button key={st.id} aria-pressed={storeId === st.id} onClick={() => setStoreId(st.id)} className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${storeId === st.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{st.name}</button>)}</div>
    <ul className="divide-y divide-border overflow-y-auto px-5">
      {rows.map(r => { const on = !r.dupe && !off.includes(r.k); return <li key={r.k}><button disabled={r.dupe} aria-pressed={on} onClick={() => setOff(o => o.includes(r.k) ? o.filter(x => x !== r.k) : [...o, r.k])} className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left disabled:opacity-60">
        <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary ${on ? 'bg-primary text-primary-foreground' : 'text-transparent'}`}><Check className="size-4" /></span>
        <span className="min-w-0 flex-1 text-sm leading-snug"><span className="font-bold">{r.amounts.join(' + ')}</span> {r.name}{r.from.length > 1 && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary">{r.from.length} meals</span>}</span>
        {r.dupe && <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">Already on list</span>}
      </button></li> })}
    </ul>
    <div className="border-t border-border p-4"><button disabled={!chosen.length} onClick={() => onAdd(storeId, chosen.map(r => ({ name: r.name, qty: r.amounts.join(' + '), recipe: r.from.length > 1 ? `${r.from.length} meals` : r.from[0] })))} className="h-12 w-full rounded-xl rounded-br-3xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50">{chosen.length ? `Add ${chosen.length} items to ${storeName}` : 'Nothing new to add'}</button></div>
  </Sheet>
}


function IdeasView({ ideas, actions, onAdd, onAssign }: { ideas: Idea[]; actions: Actions; onAdd: () => void; onAssign: (i: Idea) => void }) {
  return <div className="mt-5 space-y-3">
    {ideas.length === 0 && <p className="px-2 pt-2 text-center text-sm text-muted-foreground">No ideas yet. Add the meals you are thinking about cooking, then put each one on a day.</p>}
    {ideas.map(idea => {
      const r = 'recipe' in idea.entry ? recipes.find(x => x.slug === (idea.entry as { recipe: string }).recipe) : undefined
      return <div key={idea.id} className="rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-3 pl-4 shadow-[0_4px_14px_rgba(80,40,20,0.08)]">
        <div className="flex items-center gap-1">
          <div className="flex min-h-16 min-w-0 flex-1 items-center gap-3">
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{idea.slot}</span>
              <span className="block font-serif text-lg font-semibold leading-snug">{entryName(idea.entry) || 'Recipe removed'}</span>
              {r && <span className="mt-1 flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock3 className="size-3.5 text-primary" />{r.time}</span>{!!r.servings && <span className="flex items-center gap-1"><Users className="size-3.5 text-primary" />{r.servings}</span>}</span>}
            </span>
            {r && <span className="size-20 shrink-0 overflow-hidden rounded-full shadow-md ring-4 ring-card"><PlatePhoto recipe={r} /></span>}
          </div>
          <button onClick={() => actions.removeIdea(idea.id)} aria-label="Remove idea" className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground"><X className="size-4" /></button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {SLOTS.map(sl => <button key={sl} aria-pressed={idea.slot === sl} onClick={() => actions.setIdeaSlot(idea.id, sl)} className={`h-8 rounded-full border px-3 text-xs font-semibold ${idea.slot === sl ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{sl}</button>)}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button onClick={() => onAssign(idea)} className="h-11 flex-1 rounded-xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground">{idea.assigned ? 'Change day' : 'Assign to a day'}</button>
          {idea.assigned && <>
            <span className="rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-primary">{new Date(idea.assigned + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' })}</span>
            <button onClick={() => actions.unassignIdea(idea)} className="h-11 rounded-xl border border-border px-3 text-xs font-semibold text-muted-foreground">Unassign</button>
          </>}
        </div>
      </div>
    })}
    <button onClick={onAdd} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#FBEFE6] text-sm font-semibold text-primary shadow-[0_4px_14px_rgba(80,40,20,0.08)]"><Plus className="size-4" />Add idea</button>
  </div>
}

function AssignSheet({ idea, today, plan, onClose, onPick }: { idea: Idea; today: Date; plan: Plan; onClose: () => void; onPick: (d: Date) => void }) {
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i))
  return <Sheet title="Assign to a day" subtitle={entryName(idea.entry)} onClose={onClose}>
    <ul className="divide-y divide-border overflow-y-auto px-5 pb-6">
      {days.map(d => { const taken = plan[dkey(d)]?.[idea.slot]; return <li key={dkey(d)}><button onClick={() => onPick(d)} className="flex min-h-12 w-full items-center justify-between gap-3 py-1.5 text-left"><span className="text-sm font-semibold">{fmtDay(d)}</span>{taken && <span className="min-w-0 truncate text-xs text-muted-foreground">Replaces {entryName(taken)}</span>}</button></li> })}
    </ul>
  </Sheet>
}
