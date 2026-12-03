'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, ChefHat, ChevronDown, Minus, Plus, Search, ShoppingCart, Trash2, UtensilsCrossed, X } from 'lucide-react'
import { recipes, type Recipe } from '@/lib/recipes'
import { AISLES, cap, isDupe, norm, scaleAmount, type Item, type Store } from '@/lib/hub-shared'
import { useHub } from '@/lib/use-hub'
import { didYouMean } from '@/lib/fuzzy'
import { GROCERY } from '@/lib/grocery-words'
import { Avatar, HubShell, RecipeRow, Sheet, useToast } from '@/components/hub/common'

const quickTags = ['Instant Pot', 'Oven', 'Quick', 'Kid-Friendly', 'Make-Ahead']

export function ListScreen({ demo = false }: { demo?: boolean }) {
  const { state, status, pending, error, actions } = useHub(demo)
  const { say, node } = useToast()
  const [sel, setSelState] = useState<number | null>(null)
  const setSel = (id: number) => { setSelState(id); try { localStorage.setItem('kw-list-sel', String(id)) } catch { /* ignore */ } }
  useEffect(() => { try { const v = Number(localStorage.getItem('kw-list-sel')); if (v) setSelState(v) } catch { /* ignore */ } }, [])
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [showChecked, setShowChecked] = useState(false)
  const [text, setText] = useState('')
  const [qty, setQty] = useState(1)
  const [focus, setFocus] = useState(false)
  const [recipeSheet, setRecipeSheet] = useState(false)
  const [moving, setMoving] = useState<Item | null>(null)
  const [newList, setNewList] = useState(false)

  const store: Store | undefined = state?.stores.find(s => s.id === sel) ?? state?.stores[0]
  const items = useMemo(() => (state && store ? state.items.filter(i => i.storeId === store.id) : []), [state, store])
  const open = items.filter(i => !i.checked)
  const done = items.filter(i => i.checked)
  const flat = !!store?.flat

  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase()
    if (!q || !state) return []
    const names = [...new Set([...state.history, ...state.items.map(i => cap(i.name))])]
    return names.filter(h => h.toLowerCase().includes(q) && !open.some(i => norm(i.name) === norm(h))).slice(0, 5)
  }, [text, state, open])

  // Names we can offer when someone mistypes: things added before, recipe ingredients, and common groceries.
  const vocab = useMemo(() => {
    const seen = new Set<string>()
    const out: string[] = []
    const push = (n: string) => { const t = n.trim(); const k = norm(t); if (t && k && !seen.has(k) && t.length <= 40 && !t.includes('(')) { seen.add(k); out.push(cap(t)) } }
    if (state) { state.history.forEach(push); state.items.forEach(i => push(i.name)) }
    GROCERY.forEach(push)
    recipes.forEach(r => r.ingredients.forEach(i => push(i.name)))
    return out
  }, [state])
  // "Your usuals": things added most often that are not already on this list.
  const usuals = useMemo(() => (state ? state.history.filter(h => !open.some(i => norm(i.name) === norm(h))).slice(0, 8) : []), [state, open])
  const didYouMeanList = useMemo(() => (text.trim().length >= 4 && !suggestions.length ? didYouMean(text, vocab) : []), [text, suggestions, vocab])

  const add = (name: string) => {
    const n = name.trim()
    if (!n || !store) return
    actions.addItems(store.id, [{ name: n, qty: qty > 1 ? String(qty) : '' }])
    setText(''); setQty(1); say(`Added ${n} to ${store.name}`)
  }

  return <HubShell demo={demo} current="list" status={status} pending={pending} error={error} hasData={!!state && !!store}>
    {state && store && <div className="mx-auto max-w-xl px-4 pt-6">
      <header className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-primary">Lists</h1>
        <Avatar who={state.me} />
      </header>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Shopping lists">
        {state.stores.map(s => <button key={s.id} role="tab" aria-selected={store.id === s.id} onClick={() => setSel(s.id)} className={`h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition ${store.id === s.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:border-primary/50'}`}>{s.name}</button>)}
        <button onClick={() => setNewList(true)} className="flex h-11 shrink-0 items-center gap-1 rounded-full border border-dashed border-border px-4 text-sm font-semibold text-primary"><Plus className="size-4" />New list</button>
      </div>

      <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><span className={`size-2.5 rounded-full ${status === 'offline' ? 'bg-muted-foreground' : 'bg-green-600'}`} />{status === 'offline' ? 'Offline. Changes will sync when you reconnect.' : 'Synced. Changes from anyone show up here in a few seconds.'}</p>

      <div className="relative mt-4">
        <form onSubmit={e => { e.preventDefault(); add(text) }} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:border-primary">
          <input value={text} onChange={e => setText(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => window.setTimeout(() => setFocus(false), 120)} placeholder="Add an item" aria-label="Add an item" className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground" />
          <div className="flex items-center rounded-full border border-border" aria-label="Quantity">
            <button type="button" aria-label="Fewer" onClick={() => setQty(Math.max(1, qty - 1))} className="flex size-11 items-center justify-center text-muted-foreground"><Minus className="size-4" /></button>
            <span className="w-5 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
            <button type="button" aria-label="More" onClick={() => setQty(qty + 1)} className="flex size-11 items-center justify-center text-muted-foreground"><Plus className="size-4" /></button>
          </div>
          <button type="submit" className="h-11 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Add</button>
        </form>
        {focus && (suggestions.length > 0 || didYouMeanList.length > 0) && <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-lg" role="listbox">
          {suggestions.length === 0 && <li aria-hidden="true" className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Did you mean…</li>}
          {(suggestions.length ? suggestions : didYouMeanList).map(s => <li key={s}><button type="button" role="option" aria-selected={false} onMouseDown={e => e.preventDefault()} onClick={() => add(s)} className="flex h-12 w-full items-center justify-between px-4 text-left text-sm hover:bg-accent"><span className="font-semibold">{s}</span>{!flat && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">{actions.aisleOf(store.id, s)}</span>}</button></li>)}
        </ul>}
      </div>

      {usuals.length > 0 && !text.trim() && <div className="mt-3">
        <p className="px-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Your usuals</p>
        <div className="mt-1.5 flex gap-2 overflow-x-auto pb-1">{usuals.map(n => <button key={n} onClick={() => add(n)} className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground hover:border-primary/50"><Plus className="size-3.5 text-primary" />{cap(n)}</button>)}</div>
      </div>}

      <div className="mt-6 space-y-4">
        {(flat ? [store.name] : [...AISLES]).map(aisle => {
          const rows = flat ? open : open.filter(i => i.aisle === aisle)
          if (!rows.length) return null
          const isOpen = !collapsed[aisle]
          return <section key={aisle} aria-label={aisle} className="overflow-hidden rounded-2xl border border-border bg-card">
            <button onClick={() => setCollapsed(c => ({ ...c, [aisle]: !c[aisle] }))} aria-expanded={isOpen} className="flex h-12 w-full items-center justify-between px-4 text-left">
              <span className="font-serif text-lg font-semibold">{aisle}<span className="ml-2 font-sans text-sm font-medium text-muted-foreground">{rows.length}</span></span>
              <ChevronDown className={`size-5 text-muted-foreground transition ${isOpen ? '' : '-rotate-90'}`} />
            </button>
            {isOpen && <ul className="divide-y divide-border border-t border-border">
              {rows.map(i => <li key={i.id} className="item-in">
                <div className="flex min-h-14 items-center gap-3 px-4 py-2">
                  <button onClick={() => actions.toggle(i.id, true)} aria-label={`Check off ${i.name}`} className="flex size-11 shrink-0 items-center justify-center"><span className="size-6 rounded-full border-2 border-primary" /></button>
                  <div className="min-w-0 flex-1">
                    <button onClick={() => setMoving(i)} aria-label={`Edit ${i.name}`} className="block min-h-6 text-left text-[15px] font-semibold leading-snug">{cap(i.name)}{i.qty && <span className="ml-2 text-sm font-medium text-muted-foreground">{i.qty}</span>}</button>
                    {i.note && <p className="text-[13px] italic leading-snug text-muted-foreground">{i.note}</p>}
                    {i.recipe && <span className="mt-1 inline-flex max-w-full items-center gap-1 truncate rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-primary"><ChefHat className="size-3 shrink-0" /><span className="truncate">for {i.recipe}</span></span>}
                  </div>
                  <Avatar who={i.by} />
                </div>
              </li>)}
            </ul>}
          </section>
        })}
        {!open.length && <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center"><ShoppingCart className="mx-auto size-7 text-muted-foreground" /><p className="mt-3 font-serif text-lg font-semibold">{store.name} list is all done</p><p className="mt-1 text-sm text-muted-foreground">Add an item, or pull ingredients from a recipe.</p></div>}

        {done.length > 0 && <section aria-label="Checked items" className="rounded-2xl border border-border bg-card">
          <div className="flex h-12 items-center justify-between pl-4 pr-2">
            <button onClick={() => setShowChecked(!showChecked)} aria-expanded={showChecked} className="flex h-11 items-center gap-2 text-sm font-semibold text-muted-foreground"><ChevronDown className={`size-4 transition ${showChecked ? '' : '-rotate-90'}`} />Checked ({done.length})</button>
            <button onClick={() => { actions.clearChecked(store.id); setShowChecked(false); say('Cleared checked items') }} className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary"><Trash2 className="size-4" />Clear checked</button>
          </div>
          {showChecked && <ul className="divide-y divide-border border-t border-border">
            {done.map(i => <li key={i.id} className="item-in flex min-h-14 items-center gap-3 px-4 py-2">
              <button onClick={() => actions.toggle(i.id, false)} aria-label={`Uncheck ${i.name}`} className="flex size-11 shrink-0 items-center justify-center"><span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span></button>
              <p className="min-w-0 flex-1 text-[15px] text-muted-foreground line-through">{cap(i.name)}{i.qty && <span className="ml-2 text-sm">{i.qty}</span>}</p>
            </li>)}
          </ul>}
        </section>}
      </div>

      <button onClick={() => setRecipeSheet(true)} className="fixed bottom-24 left-1/2 z-30 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg md:bottom-8"><UtensilsCrossed className="size-4" />Add from a recipe</button>
      {node}

      {moving && <ItemSheet key={moving.id} item={moving} flat={flat} onClose={() => setMoving(null)} onNote={n => { actions.setNote(moving.id, n); say(n ? 'Note saved' : 'Note removed') }} onMove={a => { actions.moveItem(moving, a); say(`${cap(moving.name)} will go under ${a} at ${store.name}`) }} />}

      {newList && <NewList onClose={() => setNewList(false)} onCreate={async (name, f) => { setNewList(false); await actions.addStore(name, f); say(`Added the ${name} list`) }} />}

      {recipeSheet && <RecipeSheet storeName={store.name} items={items} onClose={() => setRecipeSheet(false)} onAdd={(list, name) => { actions.addItems(store.id, list); setRecipeSheet(false); say(`Added ${list.length} items from ${name}`) }} />}
    </div>}
  </HubShell>
}

function ItemSheet({ item, flat, onClose, onNote, onMove }: { item: Item; flat: boolean; onClose: () => void; onNote: (note: string) => void; onMove: (aisle: string) => void }) {
  const [note, setNote] = useState(item.note)
  return <Sheet title={cap(item.name)} label={`Edit ${item.name}`} onClose={onClose}>
    <form onSubmit={e => { e.preventDefault(); if (note.trim() !== item.note) onNote(note.trim()); onClose() }} className="flex gap-2 px-5 pb-3">
      <input value={note} maxLength={200} onChange={e => setNote(e.target.value)} placeholder="Add a note, e.g. the blue one" aria-label="Note" className="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-5 text-base outline-none focus:border-primary" />
      <button className="h-12 rounded-xl rounded-br-3xl bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground">Save</button>
    </form>
    {!flat && <>
      <p className="px-5 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Move to</p>
      <ul className="px-3 pb-6">{AISLES.map(a => <li key={a}><button onClick={() => { if (a !== item.aisle) onMove(a); onClose() }} className="flex h-12 w-full items-center justify-between rounded-xl px-3 text-left text-[15px] font-semibold hover:bg-accent">{a}{a === item.aisle && <Check className="size-4 text-primary" />}</button></li>)}</ul>
    </>}
  </Sheet>
}

function NewList({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, flat: boolean) => void }) {
  const [name, setName] = useState('')
  const [flat, setFlat] = useState(false)
  return <Sheet title="New list" onClose={onClose}>
    <form onSubmit={e => { e.preventDefault(); if (name.trim()) onCreate(name.trim(), flat) }} className="space-y-4 px-5 pb-6">
      <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Store name, e.g. Costco" aria-label="Store name" maxLength={40} className="h-12 w-full rounded-full border border-border bg-background px-5 text-base outline-none focus:border-primary" />
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={flat} onChange={e => setFlat(e.target.checked)} className="size-5 accent-[#993C1D]" />One flat list (no aisles)</label>
      <button disabled={!name.trim()} className="h-12 w-full rounded-xl rounded-br-3xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50">Create list</button>
    </form>
  </Sheet>
}

function RecipeSheet({ storeName, items, onClose, onAdd }: { storeName: string; items: Item[]; onClose: () => void; onAdd: (items: { name: string; qty: string; recipe: string }[], recipeName: string) => void }) {
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('')
  const words = useMemo(() => search.toLowerCase().split(/[\s,]+/).filter(w => w.length > 1).map(w => w.replace(/s$/, '')), [search])
  const { full, close } = useMemo(() => {
    const food = recipes.filter(r => r.category !== 'Home & Non-Food' && r.category !== 'Techniques & Skills' && r.ingredients.length > 0 && (!tag || r.tags.includes(tag)))
    if (!words.length) return { full: food.filter(r => r.photo).slice(0, 8).map(r => ({ r, missing: [] as string[] })), close: [] as { r: Recipe; missing: string[] }[] }
    const scored = food.map(r => {
      const hay = `${r.name} ${r.category} ${r.tags.join(' ')} ${r.ingredients.map(i => i.name).join(' ')}`.toLowerCase()
      const missing = words.filter(w => !hay.includes(w))
      return { r, missing, hit: words.length - missing.length }
    }).filter(x => x.hit > 0)
    return { full: scored.filter(x => !x.missing.length), close: scored.filter(x => x.missing.length && x.hit >= Math.ceil(words.length / 2)).sort((a, b) => b.hit - a.hit) }
  }, [words, tag])

  return <Sheet title={recipe ? recipe.name : 'Add from a recipe'} onClose={onClose}>
    {recipe
      ? <Pick key={recipe.slug} recipe={recipe} storeName={storeName} items={items} onBack={() => setRecipe(null)} onAdd={onAdd} />
      : <div className="overflow-y-auto px-5 pb-6">
        <label className="flex h-12 items-center gap-3 rounded-full border border-border bg-background px-4 text-muted-foreground focus-within:border-primary"><Search className="size-4 shrink-0" /><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Dish or ingredient, e.g. chicken broth Instant Pot" aria-label="Search recipes" className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />{search && <button aria-label="Clear" onClick={() => setSearch('')}><X className="size-4" /></button>}</label>
        <div className="mt-3 flex flex-wrap gap-2">{quickTags.map(t => <button key={t} onClick={() => setTag(tag === t ? '' : t)} aria-pressed={tag === t} className={`h-9 rounded-full border px-4 text-xs font-semibold ${tag === t ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{t}</button>)}</div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{words.length ? `${full.length} matches` : 'Recipes'}</p>
        <ul className="mt-2 space-y-3">{full.map(({ r }) => <RecipeRow key={r.slug} r={r} onPick={() => setRecipe(r)} />)}</ul>
        {close.length > 0 && <><p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Close matches</p><ul className="mt-2 space-y-3">{close.map(({ r, missing }) => <RecipeRow key={r.slug} r={r} note={`Missing: ${missing.join(', ')}`} onPick={() => setRecipe(r)} />)}</ul></>}
        {!full.length && !close.length && <p className="py-10 text-center text-sm text-muted-foreground">No recipes match. Try fewer words.</p>}
      </div>}
  </Sheet>
}

export function Pick({ recipe, storeName, items, onBack, onAdd, backLabel = 'Back to recipes' }: { recipe: Recipe; storeName: string; items: Item[]; onBack: () => void; backLabel?: string; onAdd: (items: { name: string; qty: string; recipe: string }[], recipeName: string) => void }) {
  const base = recipe.servings ?? 4
  const [servings, setServings] = useState(base)
  const [off, setOff] = useState<number[]>([])
  const rows = useMemo(() => recipe.ingredients.filter(i => i.name.trim()).map((ing, idx) => ({ idx, ing, dupe: isDupe(ing.name, items.filter(x => !x.checked)) })), [recipe, items])
  const factor = servings / base
  const chosen = rows.filter(r => !r.dupe && !off.includes(r.idx))
  return <>
    <div className="overflow-y-auto px-5 pb-2">
      <button onClick={onBack} className="mb-3 text-sm font-semibold text-primary underline-offset-4 hover:underline">{backLabel}</button>
      <div className="flex items-center justify-between rounded-2xl bg-background px-4 py-2">
        <span className="text-sm font-semibold">Servings</span>
        <div className="flex items-center"><button aria-label="Fewer servings" onClick={() => setServings(Math.max(1, servings - 1))} className="flex size-11 items-center justify-center rounded-full"><Minus className="size-4" /></button><span className="w-8 text-center font-bold" aria-live="polite">{servings}</span><button aria-label="More servings" onClick={() => setServings(servings + 1)} className="flex size-11 items-center justify-center rounded-full"><Plus className="size-4" /></button></div>
      </div>
      <ul className="mt-3 divide-y divide-border">
        {rows.map(({ idx, ing, dupe }) => {
          const on = !dupe && !off.includes(idx)
          return <li key={idx}><button disabled={dupe} onClick={() => setOff(o => o.includes(idx) ? o.filter(x => x !== idx) : [...o, idx])} aria-pressed={on} className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left disabled:opacity-60">
            <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary ${on ? 'bg-primary text-primary-foreground' : 'text-transparent'}`}><Check className="size-4" /></span>
            <span className="min-w-0 flex-1 text-sm leading-snug"><span className="font-bold">{scaleAmount(ing.amount, factor)}</span> {ing.name}</span>
            {dupe && <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">Already on list</span>}
          </button></li>
        })}
      </ul>
    </div>
    <div className="border-t border-border p-4"><button disabled={!chosen.length} onClick={() => onAdd(chosen.map(r => ({ name: r.ing.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), qty: scaleAmount(r.ing.amount, factor), recipe: recipe.name })), recipe.name)} className="h-12 w-full rounded-xl rounded-br-3xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50">{chosen.length ? `Add ${chosen.length} items to ${storeName}` : 'Nothing new to add'}</button></div>
  </>
}
