'use client'

import { useState } from 'react'
import { Calendar, Lightbulb, ShoppingCart } from 'lucide-react'
import type { Recipe } from '@/lib/recipes'
import { SLOTS, addDays, dkey, fmtDay, type Slot } from '@/lib/hub-shared'
import { useHub, type HubState } from '@/lib/use-hub'
import { Sheet, useToast } from '@/components/hub/common'
import { IS_MEMBERS } from '@/lib/app-links'
import { Pick } from '@/components/hub/list-screen'

/** Shared look for the equal-width action tiles on a recipe page. */
export const tile = 'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border py-2.5 text-xs font-bold transition'
const tileIdle = `${tile} border-border bg-card text-primary hover:border-primary/50`

/** List, Plan and Ideas tiles for one recipe. On the public site it works on the sample demo data, saved only in the visitor's tab. */
export function RecipeActions({ recipe }: { recipe: Recipe }) {
  const { state, status, actions } = useHub(!IS_MEMBERS)
  const { say, node } = useToast()
  const [sheet, setSheet] = useState<null | 'list' | 'plan' | 'idea'>(null)
  if (status !== 'ready' || !state) return null
  return <>
    <button onClick={() => setSheet('list')} aria-label="Add to list" className={tileIdle}><ShoppingCart className="size-5" />List</button>
    <button onClick={() => setSheet('plan')} aria-label="Add to plan" className={tileIdle}><Calendar className="size-5" />Plan</button>
    <button onClick={() => setSheet('idea')} aria-label="Add to ideas" className={tileIdle}><Lightbulb className="size-5" />Ideas</button>
    {sheet === 'list' && <ListSheet recipe={recipe} state={state} actions={actions} onClose={() => setSheet(null)} onDone={m => { setSheet(null); say(m) }} />}
    {sheet === 'plan' && <PlanSheet recipe={recipe} state={state} actions={actions} onClose={() => setSheet(null)} onDone={m => { setSheet(null); say(m) }} />}
    {sheet === 'idea' && <IdeaSheet recipe={recipe} actions={actions} onClose={() => setSheet(null)} onDone={m => { setSheet(null); say(m) }} />}
    {node}
  </>
}

type Props = { recipe: Recipe; state: HubState; actions: ReturnType<typeof useHub>['actions']; onClose: () => void; onDone: (msg: string) => void }

function ListSheet({ recipe, state, actions, onClose, onDone }: Props) {
  const [storeId, setStoreId] = useState<number | null>(null)
  const store = state.stores.find(s => s.id === storeId) ?? state.stores[0]
  return <Sheet title={`Add ${recipe.name} to a list`} label="Add to list" onClose={onClose}>
    <div className="flex gap-2 overflow-x-auto px-5 pb-3">{state.stores.map(st => <button key={st.id} aria-pressed={store.id === st.id} onClick={() => setStoreId(st.id)} className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${store.id === st.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{st.name}</button>)}</div>
    <Pick key={`${recipe.slug}-${store.id}`} recipe={recipe} storeName={store.name} items={state.items.filter(i => i.storeId === store.id)} backLabel="Cancel" onBack={onClose} onAdd={(list, name) => { actions.addItems(store.id, list); onDone(`Added ${list.length} items from ${name} to ${store.name}`) }} />
  </Sheet>
}

function PlanSheet({ recipe, state, actions, onClose, onDone }: Props) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i))
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState<Slot>('Dinner')
  const existing = state.plan[dkey(days[day])]?.[slot]
  const chip = (on: boolean) => `h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`
  return <Sheet title={`Plan ${recipe.name}`} label="Add to plan" onClose={onClose}>
    <div className="space-y-4 px-5 pb-6">
      <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Day</p><div className="flex gap-2 overflow-x-auto pb-1">{days.map((d, i) => <button key={i} aria-pressed={day === i} onClick={() => setDay(i)} className={chip(day === i)}>{i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmtDay(d)}</button>)}</div></div>
      <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Meal</p><div className="flex flex-wrap gap-2">{SLOTS.map(sl => <button key={sl} aria-pressed={slot === sl} onClick={() => setSlot(sl)} className={chip(slot === sl)}>{sl}</button>)}</div></div>
      {existing && <p className="text-xs text-muted-foreground">This replaces what's planned for {slot.toLowerCase()} that day.</p>}
      <button onClick={() => { actions.setPlan(dkey(days[day]), slot, { recipe: recipe.slug }); onDone(`${recipe.name} planned for ${day === 0 ? 'today' : day === 1 ? 'tomorrow' : fmtDay(days[day])}`) }} className="h-12 w-full rounded-xl rounded-br-3xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground">Add to plan</button>
    </div>
  </Sheet>
}

function IdeaSheet({ recipe, actions, onClose, onDone }: Omit<Props, 'state'>) {
  const [slot, setSlot] = useState<Slot>('Dinner')
  const chip = (on: boolean) => `h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`
  return <Sheet title={`Add ${recipe.name} to ideas`} label="Add to ideas" onClose={onClose}>
    <div className="space-y-4 px-5 pb-6">
      <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Meal</p><div className="flex flex-wrap gap-2">{SLOTS.map(sl => <button key={sl} aria-pressed={slot === sl} onClick={() => setSlot(sl)} className={chip(slot === sl)}>{sl}</button>)}</div></div>
      <p className="text-xs text-muted-foreground">It goes on your Ideas tab. You can give it a day later.</p>
      <button onClick={() => { actions.addIdea({ recipe: recipe.slug }, slot); onDone(`${recipe.name} added to ideas`) }} className="h-12 w-full rounded-xl rounded-br-3xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground">Add to ideas</button>
    </div>
  </Sheet>
}
