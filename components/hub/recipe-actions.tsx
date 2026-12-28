'use client'

import { useEffect, useState } from 'react'
import { Calendar, Lightbulb, ShoppingCart } from 'lucide-react'
import { recipes, type Recipe } from '@/lib/recipes'
import { SLOTS, addDays, dkey, fmtDay, hasIdea, type Slot } from '@/lib/hub-shared'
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
    {sheet === 'idea' && <IdeaSheet recipe={recipe} state={state} actions={actions} onClose={() => setSheet(null)} onDone={m => { setSheet(null); say(m) }} />}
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

function IdeaSheet({ recipe, state, actions, onClose, onDone }: Props) {
  const already = hasIdea(state.ideas, { recipe: recipe.slug })
  const [slot, setSlot] = useState<Slot>('Dinner')
  const chip = (on: boolean) => `h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`
  return <Sheet title={`Add ${recipe.name} to ideas`} label="Add to ideas" onClose={onClose}>
    <div className="space-y-4 px-5 pb-6">
      <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Meal</p><div className="flex flex-wrap gap-2">{SLOTS.map(sl => <button key={sl} aria-pressed={slot === sl} onClick={() => setSlot(sl)} className={chip(slot === sl)}>{sl}</button>)}</div></div>
      <p className="text-xs text-muted-foreground">{already ? 'This one is already on your Ideas tab.' : 'It goes on your Ideas tab. You can give it a day later.'}</p>
      <button onClick={() => { if (already) { onDone(`${recipe.name} is already in your ideas`); return } actions.addIdea({ recipe: recipe.slug }, slot); onDone(`${recipe.name} added to ideas`) }} className="h-12 w-full rounded-xl rounded-br-3xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground">Add to ideas</button>
    </div>
  </Sheet>
}

/** Event the recipe cards fire when the plus button is tapped. */
export const QUICK_ADD = 'kitchen-quick-add'
export const openQuickAdd = (slug: string) => window.dispatchEvent(new CustomEvent(QUICK_ADD, { detail: slug }))

/** One shared host for the plus button on recipe cards: a small menu (Ideas, Plan, List) that opens the same sheets as the recipe page. The hub only loads once a card is tapped. */
export function QuickAdd() {
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const { say, node } = useToast()
  useEffect(() => {
    const on = (e: Event) => setRecipe(recipes.find(r => r.slug === (e as CustomEvent<string>).detail) ?? null)
    window.addEventListener(QUICK_ADD, on)
    return () => window.removeEventListener(QUICK_ADD, on)
  }, [])
  return <>
    {recipe && <QuickAddFlow recipe={recipe} onClose={() => setRecipe(null)} onDone={m => { setRecipe(null); say(m) }} />}
    {node}
  </>
}

function QuickAddFlow({ recipe, onClose, onDone: finish }: { recipe: Recipe; onClose: () => void; onDone: (msg: string) => void }) {
  const { state, status, actions } = useHub(!IS_MEMBERS)
  const [step, setStep] = useState<'menu' | 'idea' | 'plan' | 'list'>('menu')
  const [hidden, setHidden] = useState(false)
  // Hide the sheet right away but stay mounted a moment so the change finishes saving before this unmounts.
  const onDone = (msg: string) => { setHidden(true); window.setTimeout(() => finish(msg), 400) }
  if (hidden || status !== 'ready' || !state) return null
  if (step === 'idea') return <IdeaSheet recipe={recipe} state={state} actions={actions} onClose={onClose} onDone={onDone} />
  if (step === 'plan') return <PlanSheet recipe={recipe} state={state} actions={actions} onClose={onClose} onDone={onDone} />
  if (step === 'list') return <ListSheet recipe={recipe} state={state} actions={actions} onClose={onClose} onDone={onDone} />
  const row = 'flex w-full items-center gap-3 rounded-xl border border-border px-4 py-3.5 text-left text-sm font-bold text-primary hover:border-primary/50'
  return <Sheet title={recipe.name} subtitle="Add to…" label={`Add ${recipe.name}`} onClose={onClose}>
    <div className="space-y-2 px-5 pb-6">
      <button onClick={() => setStep('idea')} className={row}><Lightbulb className="size-5" />Ideas</button>
      <button onClick={() => setStep('plan')} className={row}><Calendar className="size-5" />Meal plan</button>
      <button onClick={() => setStep('list')} className={row}><ShoppingCart className="size-5" />Shopping list</button>
    </div>
  </Sheet>
}
