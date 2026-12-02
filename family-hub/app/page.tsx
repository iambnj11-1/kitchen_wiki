'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, Check, ChevronLeft, ChevronRight, ChevronDown, Clock3, Minus, Plus, Search, ShoppingCart, Trash2, Users, Utensils, UtensilsCrossed, X, ChefHat } from 'lucide-react'
import { recipes, withBase, type Recipe } from '@/lib/recipes'

type Item = { id: number; name: string; qty: string; aisle: string; by: 'B' | 'N'; recipe?: string; checked: boolean }

const AISLES = ['Produce', 'Meat & Seafood', 'Dairy & Eggs', 'Canned & Pantry', 'Frozen', 'Bakery']
const STORES = ['HEB', 'Amazon', 'Walmart', 'Corner store']
const FLAT = ['Amazon', 'Corner store']
const quickTags = ['Instant Pot', 'Oven', 'Quick', 'Kid-Friendly', 'Make-Ahead']

const has = (s: string, words: string[]) => words.some(w => s.includes(w))
function aisleFor(raw: string) {
  const s = raw.toLowerCase()
  if (s.includes('frozen')) return 'Frozen'
  if (has(s, ['broth', 'stock', 'soup', 'crushed', 'diced tomato', 'canned', 'tomato sauce', 'tomato paste', 'beans', 'noodle', 'pasta', 'rice', 'flour', 'sugar', 'oil', 'salt', 'seasoning', 'powder', 'cumin', 'paprika', 'cinnamon', 'cocoa', 'mayo', 'mustard', 'ketchup', 'vinegar', 'honey', 'peanut butter', 'granola', 'sauce', 'relish', 'horseradish', 'yeast', 'baking soda', 'vanilla', 'cornstarch', 'popcorn', 'pickle'])) return 'Canned & Pantry'
  if (has(s, ['bun', 'bread', 'biscuit', 'tortilla', 'brioche'])) return 'Bakery'
  if (has(s, ['milk', 'cream', 'cheese', 'ricotta', 'mozzarella', 'parmesan', 'butter', 'yogurt', 'egg', 'velveeta', 'buttermilk'])) return 'Dairy & Eggs'
  if (has(s, ['chicken', 'beef', 'pork', 'shrimp', 'fish', 'bacon', 'brisket', 'sausage', 'thigh', 'tilapia', 'ground meat', 'protein'])) return 'Meat & Seafood'
  if (has(s, ['onion', 'garlic', 'banana', 'broccoli', 'pepper', 'jalape', 'cilantro', 'lime', 'lemon', 'carrot', 'potato', 'celery', 'chive', 'rosemary', 'thyme', 'apple', 'lettuce', 'tomato', 'fruit', 'veg'])) return 'Produce'
  return 'Canned & Pantry'
}

const HISTORY = ['Chicken broth', 'Chicken thighs', 'Chicken breast', 'Chocolate chips', 'Bananas', 'Bread', 'Butter', 'Eggs', 'Milk', 'Greek yogurt', 'Heavy cream', 'Yellow onion', 'Garlic', 'Ground beef', 'Frozen mixed vegetables', 'Shredded cheese', 'Tortillas', 'Rice', 'Pasta', 'Paper towels']

let nextId = 100
const seed = (name: string, qty: string, by: 'B' | 'N', recipe?: string, checked = false): Item => ({ id: nextId++, name, qty, aisle: aisleFor(name), by, recipe, checked })

const INITIAL: Record<string, Item[]> = {
  HEB: [
    seed('Chicken broth', '2 cartons', 'B', 'Instant Pot Chicken & Dumplings'),
    seed('Boneless chicken breasts', '3 lb', 'B', 'Instant Pot Chicken & Dumplings'),
    seed('Frozen mixed vegetables', '12 oz', 'B', 'Instant Pot Chicken & Dumplings'),
    seed('Refrigerated biscuits', '1 can', 'B', 'Instant Pot Chicken & Dumplings'),
    seed('Yellow onion', '2', 'N'),
    seed('Ricotta cheese', '1 cup', 'B', 'Instant Pot Lasagna Soup'),
    seed('Shredded mozzarella', '1 cup', 'B', 'Instant Pot Lasagna Soup'),
    seed('Beef broth', '4 cups', 'B', 'Instant Pot Lasagna Soup'),
    seed('Crushed tomatoes', '28 oz', 'B', 'Instant Pot Lasagna Soup'),
    seed('Lasagna noodles', '1 box', 'B', 'Instant Pot Lasagna Soup'),
    seed('Heavy cream', '1 pint', 'N'),
    seed('Bananas', '6', 'N'),
    seed('Greek yogurt', '32 oz', 'N'),
    seed('Eggs', '1 dozen', 'B', undefined, true),
  ],
  Amazon: [seed('Paper towels', '1 pack', 'B'), seed('Dish soap', '1', 'N'), seed('Trash bags', '1 box', 'B')],
  Walmart: [seed('Frozen shrimp', '2 lb', 'B'), seed('Rotisserie chicken', '2', 'N'), seed('Tortillas', '1 pack', 'B')],
  'Corner store': [seed('Milk', '1 gallon', 'N'), seed('Ice', '1 bag', 'B')],
}

const FRAC: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 }
function fmtQty(n: number) {
  const q = Math.round(n * 4) / 4
  const whole = Math.floor(q)
  const frac = q - whole
  const f = frac === 0.25 ? '¼' : frac === 0.5 ? '½' : frac === 0.75 ? '¾' : ''
  if (!whole && f) return f
  return `${whole || ''}${f ? ' ' + f : ''}`.trim() || '¼'
}
function scaleAmount(amount: string, factor: number) {
  if (!amount || factor === 1) return amount
  const m = amount.match(/^(\d+\s+)?(\d+\/\d+|\d+(?:\.\d+)?|[¼½¾⅓⅔⅛])(?![–\-\d])/)
  if (!m) return amount
  const whole = m[1] ? parseFloat(m[1]) : 0
  const p = m[2]
  const v = FRAC[p] ?? (p.includes('/') ? Number(p.split('/')[0]) / Number(p.split('/')[1]) : parseFloat(p))
  return fmtQty((whole + v) * factor) + amount.slice(m[0].length)
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const STOP = new Set(['boneless','skinless','fresh','large','small','medium','chopped','diced','minced','shredded','frozen','whole','cooked','uncooked','of','and','or','the','a','cut','into','pieces','optional'])
const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(w => w.replace(/s$/, '')).join(' ')
const isDupe = (name: string, items: Item[]) => items.some(i => { const a = norm(i.name), b = norm(name); return a === b || (a.length > 3 && b.length > 3 && (a.includes(b) || b.includes(a))) })

function Avatar({ who }: { who: 'B' | 'N' }) {
  return <span aria-label={who === 'B' ? 'Added by B' : 'Added by Naomi'} className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${who === 'B' ? 'bg-primary text-primary-foreground' : 'bg-[#E9C9B8] text-[#71321d]'}`}>{who}</span>
}

function PlatePhoto({ recipe }: { recipe: Recipe }) {
  const [failed, setFailed] = useState(!recipe.photo)
  if (failed) return <span className="flex size-full items-center justify-center bg-[#F2D9C9] text-primary" aria-hidden="true"><Utensils className="size-6" /></span>
  return <img src={withBase(recipe.photo)} alt="" onError={() => setFailed(true)} className="size-full object-cover" />
}

export default function Page() {
  const [lists, setLists] = useState(INITIAL)
  const [store, setStore] = useState('HEB')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [showChecked, setShowChecked] = useState(false)
  const [text, setText] = useState('')
  const [qty, setQty] = useState(1)
  const [focus, setFocus] = useState(false)
  const [sheet, setSheet] = useState<null | { recipe?: Recipe }>(null)
  const [toast, setToast] = useState('')
  const [view, setView] = useState<'lists' | 'plan'>('lists')
  const [today, setToday] = useState<Date | null>(null)
  const [plan, setPlan] = useState<Plan>({})
  useEffect(() => { const t = new Date(); t.setHours(0, 0, 0, 0); setToday(t); setPlan(seedPlan(t)) }, [])
  const [learned, setLearned] = useState<Record<string, string>>({})
  const [moving, setMoving] = useState<number | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const items = lists[store]
  const flat = FLAT.includes(store)
  const aisleOf = (n: string) => learned[`${store}|${norm(n)}`] ?? aisleFor(n)
  const moveTo = (i: Item, aisle: string) => { update(list => list.map(x => x.id === i.id ? { ...x, aisle } : x)); setLearned(l => ({ ...l, [`${store}|${norm(i.name)}`]: aisle })); setMoving(null); say(`${cap(i.name)} will go under ${aisle} at ${store}`) }

  const say = (m: string) => { setToast(m); window.clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(''), 2400) }
  const update = (fn: (items: Item[]) => Item[]) => setLists(l => ({ ...l, [store]: fn(l[store]) }))

  const history = useMemo(() => {
    const names = new Set<string>(HISTORY)
    Object.values(lists).flat().forEach(i => names.add(cap(i.name)))
    return [...names]
  }, [lists])
  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase()
    if (!q) return []
    return history.filter(h => h.toLowerCase().includes(q) && !items.some(i => !i.checked && norm(i.name) === norm(h))).slice(0, 5)
  }, [text, history, items])

  const add = (name: string, q = qty) => {
    const n = name.trim()
    if (!n) return
    update(list => [{ id: nextId++, name: n, qty: q > 1 ? String(q) : '', aisle: aisleOf(n), by: 'B', checked: false }, ...list])
    setText(''); setQty(1); say(`Added ${n} to ${store}`)
  }
  const toggle = (id: number) => update(list => list.map(i => i.id === id ? { ...i, checked: !i.checked } : i))
  const clearChecked = () => { update(list => list.filter(i => !i.checked)); setShowChecked(false); say('Cleared checked items') }

  const open = items.filter(i => !i.checked)
  const done = items.filter(i => i.checked)

  return <main className="min-h-screen bg-background pb-36 text-foreground">
    {view === 'plan' && today ? <PlanView today={today} plan={plan} setPlan={setPlan} lists={lists} say={say} onAdd={(st, newItems) => setLists(l => ({ ...l, [st]: [...newItems, ...l[st]] }))} /> : <div className="mx-auto max-w-xl px-4 pt-6">
      <header className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-primary">Family Hub</h1>
        <div className="flex -space-x-2" aria-label="Family members"><Avatar who="B" /><Avatar who="N" /></div>
      </header>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Shopping lists">
        {STORES.map(s => <button key={s} role="tab" aria-selected={store === s} onClick={() => setStore(s)} className={`h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition ${store === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:border-primary/50'}`}>{s}</button>)}
        <button onClick={() => say('New lists come after the build starts')} className="flex h-11 shrink-0 items-center gap-1 rounded-full border border-dashed border-border px-4 text-sm font-semibold text-primary"><Plus className="size-4" />New list</button>
      </div>

      <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><span className="relative flex size-2.5"><span className="absolute inline-flex size-full rounded-full bg-green-500 opacity-60 motion-safe:animate-ping" /><span className="relative inline-flex size-2.5 rounded-full bg-green-600" /></span>Naomi is shopping now. Changes show up live.</p>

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
        {focus && suggestions.length > 0 && <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-lg" role="listbox">
          {suggestions.map(s => <li key={s}><button type="button" role="option" aria-selected={false} onMouseDown={e => e.preventDefault()} onClick={() => add(s)} className="flex h-12 w-full items-center justify-between px-4 text-left text-sm hover:bg-accent"><span className="font-semibold">{s}</span>{!flat && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">{aisleOf(s)}</span>}</button></li>)}
        </ul>}
      </div>

      <div className="mt-6 space-y-4">
        {(flat ? [store] : AISLES).map(aisle => {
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
                  <button onClick={() => toggle(i.id)} aria-label={`Check off ${i.name}`} className="flex size-11 shrink-0 items-center justify-center"><span className="size-6 rounded-full border-2 border-primary" /></button>
                  <div className="min-w-0 flex-1">
                    <button onClick={() => !flat && setMoving(i.id)} aria-label={flat ? undefined : `Move ${i.name} to another aisle`} className="block min-h-6 text-left text-[15px] font-semibold leading-snug">{cap(i.name)}{i.qty && <span className="ml-2 text-sm font-medium text-muted-foreground">{i.qty}</span>}</button>
                    {i.recipe && <span className="mt-1 inline-flex max-w-full items-center gap-1 truncate rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-primary"><ChefHat className="size-3 shrink-0" /><span className="truncate">for {i.recipe}</span></span>}
                  </div>
                  <Avatar who={i.by} />
                </div>
              </li>)}
            </ul>}
          </section>
        })}
        {!open.length && <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center"><ShoppingCart className="mx-auto size-7 text-muted-foreground" /><p className="mt-3 font-serif text-lg font-semibold">{store} list is all done</p><p className="mt-1 text-sm text-muted-foreground">Add an item, or pull ingredients from a recipe.</p></div>}

        {done.length > 0 && <section aria-label="Checked items" className="rounded-2xl border border-border bg-card">
          <div className="flex h-12 items-center justify-between pl-4 pr-2">
            <button onClick={() => setShowChecked(!showChecked)} aria-expanded={showChecked} className="flex h-11 items-center gap-2 text-sm font-semibold text-muted-foreground"><ChevronDown className={`size-4 transition ${showChecked ? '' : '-rotate-90'}`} />Checked ({done.length})</button>
            <button onClick={clearChecked} className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-primary"><Trash2 className="size-4" />Clear checked</button>
          </div>
          {showChecked && <ul className="divide-y divide-border border-t border-border">
            {done.map(i => <li key={i.id} className="item-in flex min-h-14 items-center gap-3 px-4 py-2">
              <button onClick={() => toggle(i.id)} aria-label={`Uncheck ${i.name}`} className="flex size-11 shrink-0 items-center justify-center"><span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span></button>
              <p className="min-w-0 flex-1 text-[15px] text-muted-foreground line-through">{cap(i.name)}{i.qty && <span className="ml-2 text-sm">{i.qty}</span>}</p>
            </li>)}
          </ul>}
        </section>}
      </div>
    </div>}

    {view === 'lists' && <button onClick={() => setSheet({})} className="fixed bottom-24 left-1/2 z-30 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg"><UtensilsCrossed className="size-4" />Add from a recipe</button>}

    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur">
      <div className="mx-auto grid max-w-xl grid-cols-4">
        <button onClick={() => setView('lists')} aria-current={view === 'lists' ? 'page' : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs ${view === 'lists' ? 'font-bold text-primary' : 'font-semibold text-muted-foreground'}`}><ShoppingCart className="size-5" />Lists</button>
        <button onClick={() => say('Recipes will open Kitchen Wiki inside the app')} className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted-foreground"><Utensils className="size-5" />Recipes</button>
        <button onClick={() => setView('plan')} aria-current={view === 'plan' ? 'page' : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs ${view === 'plan' ? 'font-bold text-primary' : 'font-semibold text-muted-foreground'}`}><Calendar className="size-5" />Meal Planning</button>
        <span aria-disabled="true" className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted-foreground/60"><Clock3 className="size-5" /><span>Pantry <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary">Soon</span></span></span>
      </div>
    </nav>

    {toast && <div role="status" className="fixed bottom-44 left-1/2 z-40 w-max max-w-[90vw] text-center -translate-x-1/2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background shadow-lg">{toast}</div>}

    {moving !== null && (() => { const it = items.find(x => x.id === moving); return it ? <div className="fixed inset-0 z-50">
      <button aria-label="Close" onClick={() => setMoving(null)} className="absolute inset-0 bg-foreground/40" />
      <div role="dialog" aria-modal="true" aria-label={`Move ${it.name}`} className="sheet-up absolute inset-x-0 bottom-0 mx-auto max-w-xl rounded-t-3xl bg-card pb-6 shadow-2xl">
        <div className="flex items-center justify-between px-5 pb-2 pt-4"><h2 className="font-serif text-xl font-semibold">Move {cap(it.name)} to…</h2><button onClick={() => setMoving(null)} aria-label="Close" className="flex size-11 items-center justify-center rounded-full border border-border"><X className="size-4" /></button></div>
        <ul className="px-3">{AISLES.map(a => <li key={a}><button onClick={() => a === it.aisle ? setMoving(null) : moveTo(it, a)} className="flex h-12 w-full items-center justify-between rounded-xl px-3 text-left text-[15px] font-semibold hover:bg-accent">{a}{a === it.aisle && <Check className="size-4 text-primary" />}</button></li>)}</ul>
      </div></div> : null })()}

    {sheet && <RecipeSheet store={store} items={items} initial={sheet.recipe} onClose={() => setSheet(null)} onAdd={(newItems, name) => { update(list => [...newItems, ...list]); setSheet(null); say(`Added ${newItems.length} items from ${name}`) }} />}
  </main>
}

function RecipeSheet({ store, items, initial, onClose, onAdd }: { store: string; items: Item[]; initial?: Recipe; onClose: () => void; onAdd: (items: Item[], recipeName: string) => void }) {
  const [recipe, setRecipe] = useState<Recipe | null>(initial ?? null)
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('')
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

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

  return <div className="fixed inset-0 z-50">
    <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-foreground/40" />
    <div role="dialog" aria-modal="true" aria-label="Add from a recipe" className="sheet-up absolute inset-x-0 bottom-0 mx-auto flex max-h-[90vh] max-w-xl flex-col rounded-t-3xl bg-card shadow-2xl">
      <div className="flex items-center justify-between px-5 pb-2 pt-4">
        <h2 className="font-serif text-xl font-semibold">{recipe ? recipe.name : 'Add from a recipe'}</h2>
        <button onClick={onClose} aria-label="Close" className="flex size-11 items-center justify-center rounded-full border border-border"><X className="size-4" /></button>
      </div>
      {recipe
        ? <Pick key={recipe.slug} recipe={recipe} store={store} items={items} onBack={() => setRecipe(null)} onAdd={onAdd} />
        : <div className="overflow-y-auto px-5 pb-6">
          <label className="flex h-12 items-center gap-3 rounded-full border border-border bg-background px-4 text-muted-foreground focus-within:border-primary"><Search className="size-4 shrink-0" /><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Dish or ingredient, e.g. chicken broth Instant Pot" aria-label="Search recipes" className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />{search && <button aria-label="Clear" onClick={() => setSearch('')}><X className="size-4" /></button>}</label>
          <div className="mt-3 flex flex-wrap gap-2">{quickTags.map(t => <button key={t} onClick={() => setTag(tag === t ? '' : t)} aria-pressed={tag === t} className={`h-9 rounded-full border px-4 text-xs font-semibold ${tag === t ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{t}</button>)}</div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{words.length ? `${full.length} matches` : 'Recipes'}</p>
          <ul className="mt-2 space-y-3">{full.map(({ r }) => <RecipeRow key={r.slug} r={r} onPick={() => setRecipe(r)} />)}</ul>
          {close.length > 0 && <><p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Close matches</p><ul className="mt-2 space-y-3">{close.map(({ r, missing }) => <RecipeRow key={r.slug} r={r} note={`Missing: ${missing.join(', ')}`} onPick={() => setRecipe(r)} />)}</ul></>}
          {!full.length && !close.length && <p className="py-10 text-center text-sm text-muted-foreground">No recipes match. Try fewer words.</p>}
        </div>}
    </div>
  </div>
}

function RecipeRow({ r, note, onPick }: { r: Recipe; note?: string; onPick: () => void }) {
  return <li><button onClick={onPick} className="flex min-h-[5.5rem] w-full items-center gap-3 rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-3 pl-4 text-left shadow-[0_4px_14px_rgba(80,40,20,0.08)]">
    <span className="min-w-0 flex-1">
      <span className="block font-serif text-base font-semibold leading-snug">{r.name}</span>
      {note && <span className="mt-0.5 block text-xs font-semibold text-primary">{note}</span>}
      <span className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock3 className="size-3.5 text-primary" />{r.time}</span>{!!r.servings && <span className="flex items-center gap-1"><Users className="size-3.5 text-primary" />{r.servings}</span>}</span>
    </span>
    <span className="size-[4.5rem] shrink-0 overflow-hidden rounded-full shadow-md ring-4 ring-card"><PlatePhoto recipe={r} /></span>
  </button></li>
}

function Pick({ recipe, store, items, onBack, onAdd }: { recipe: Recipe; store: string; items: Item[]; onBack: () => void; onAdd: (items: Item[], recipeName: string) => void }) {
  const base = recipe.servings ?? 4
  const [servings, setServings] = useState(base)
  const rows = useMemo(() => recipe.ingredients.filter(i => i.name.trim()).map((i, idx) => ({ idx, ing: i, dupe: isDupe(i.name, items.filter(x => !x.checked)) })), [recipe, items])
  const [off, setOff] = useState<number[]>([])
  const factor = servings / base
  const chosen = rows.filter(r => !r.dupe && !off.includes(r.idx))
  const addAll = () => onAdd(chosen.map(r => ({ id: nextId++, name: r.ing.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), qty: scaleAmount(r.ing.amount, factor), aisle: aisleFor(r.ing.name), by: 'B' as const, recipe: recipe.name, checked: false })), recipe.name)
  return <>
    <div className="overflow-y-auto px-5 pb-2">
      <button onClick={onBack} className="mb-3 text-sm font-semibold text-primary underline-offset-4 hover:underline">Back to recipes</button>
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
    <div className="border-t border-border p-4"><button disabled={!chosen.length} onClick={addAll} className="h-12 w-full rounded-full bg-primary text-sm font-bold text-primary-foreground disabled:opacity-50">{chosen.length ? `Add ${chosen.length} items to ${store}` : 'Nothing new to add'}</button></div>
  </>
}


type Slot = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
const SLOTS: Slot[] = ['Dinner', 'Breakfast', 'Lunch', 'Snack']
type Entry = { recipe: string } | { note: string }
type Plan = Record<string, Partial<Record<Slot, Entry>>>
const dkey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
const weekStart = (d: Date) => addDays(d, -((d.getDay() + 6) % 7))
const fmtDay = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const findR = (q: string) => recipes.find(r => r.name.toLowerCase().includes(q))?.slug
function seedPlan(today: Date): Plan {
  const ws = weekStart(today)
  const p: Plan = {}
  const set = (n: number, slot: Slot, e: Entry | undefined, ) => { if (!e) return; const k = dkey(addDays(ws, n)); p[k] = { ...p[k], [slot]: e } }
  const rec = (q: string): Entry | undefined => { const slug = findR(q); return slug ? { recipe: slug } : undefined }
  set(0, 'Dinner', rec('chili')); set(1, 'Dinner', rec('pork chops')); set(2, 'Dinner', rec('chicken & dumplings'))
  set(3, 'Dinner', { note: 'Leftovers' }); set(4, 'Dinner', { note: 'Eating out' }); set(5, 'Dinner', rec('lasagna soup')); set(6, 'Dinner', rec('chicken thighs'))
  set(2, 'Breakfast', rec('banana')); set(6, 'Lunch', { note: 'Naomi picks' })
  return p
}

function SlotCard({ slot, entry, large, onPick, onClear }: { slot: Slot; entry?: Entry; large?: boolean; onPick: () => void; onClear: () => void }) {
  if (!entry) return <button onClick={onPick} className={`flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-border text-sm font-semibold text-primary ${large ? 'h-24' : 'h-14'}`}><Plus className="size-4" />Add {slot.toLowerCase()}</button>
  const r = 'recipe' in entry ? recipes.find(x => x.slug === entry.recipe) : undefined
  return <div className="flex items-center gap-1 rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-2 pl-4 shadow-[0_4px_14px_rgba(80,40,20,0.08)]">
    <button onClick={onPick} aria-label={`Change ${slot.toLowerCase()}`} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 text-left">
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{slot}</span>
        <span className={`block font-serif font-semibold leading-snug ${large ? 'text-lg' : 'text-base'}`}>{r ? r.name : 'note' in entry ? entry.note : ''}</span>
        {r && <span className="mt-1 flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock3 className="size-3.5 text-primary" />{r.time}</span>{!!r.servings && <span className="flex items-center gap-1"><Users className="size-3.5 text-primary" />{r.servings}</span>}</span>}
      </span>
      {r && <span className={`${large ? 'size-20' : 'size-14'} shrink-0 overflow-hidden rounded-full shadow-md ring-4 ring-card`}><PlatePhoto recipe={r} /></span>}
    </button>
    <button onClick={onClear} aria-label={`Remove ${slot.toLowerCase()}`} className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground"><X className="size-4" /></button>
  </div>
}

function PlanView({ today, plan, setPlan, lists, say, onAdd }: { today: Date; plan: Plan; setPlan: (fn: (p: Plan) => Plan) => void; lists: Record<string, Item[]>; say: (m: string) => void; onAdd: (store: string, items: Item[]) => void }) {
  const [mode, setMode] = useState<'tonight' | 'week'>('tonight')
  const [anchor, setAnchor] = useState(today)
  const [picker, setPicker] = useState<null | { date: Date; slot: Slot }>(null)
  const [shop, setShop] = useState(false)
  const step = mode === 'tonight' ? 1 : 7
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart(anchor), i))
  const sameDay = (a: Date, b: Date) => dkey(a) === dkey(b)
  const label = mode === 'tonight' ? (sameDay(anchor, today) ? 'Today' : sameDay(anchor, addDays(today, 1)) ? 'Tomorrow' : sameDay(anchor, addDays(today, -1)) ? 'Yesterday' : anchor.toLocaleDateString('en-US', { weekday: 'long' })) : (sameDay(weekStart(anchor), weekStart(today)) ? 'This week' : `Week of ${days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`)
  const sub = mode === 'tonight' ? anchor.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : `${fmtDay(days[0])} to ${fmtDay(days[6])}`
  const set = (d: Date, slot: Slot, e?: Entry) => setPlan(p => { const k = dkey(d); const day = { ...p[k] }; if (e) day[slot] = e; else delete day[slot]; return { ...p, [k]: day } })
  const weekRecipes = days.flatMap(d => Object.values(plan[dkey(d)] ?? {})).filter((e): e is { recipe: string } => !!e && 'recipe' in e)
  const dinners = days.filter(d => plan[dkey(d)]?.Dinner).length

  return <div className="mx-auto max-w-xl px-4 pt-6">
    <header className="flex items-center justify-between"><h1 className="font-serif text-2xl font-semibold tracking-tight text-primary">Family Hub</h1><div className="flex -space-x-2" aria-label="Family members"><Avatar who="B" /><Avatar who="N" /></div></header>
    <div role="tablist" aria-label="Plan view" className="mt-5 grid grid-cols-2 rounded-full border border-border bg-card p-1">
      {(['tonight', 'week'] as const).map(m => <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`h-11 rounded-full text-sm font-bold ${mode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{m === 'tonight' ? 'Tonight' : 'Week'}</button>)}
    </div>
    <div className="mt-5 flex items-center justify-between">
      <button aria-label={mode === 'tonight' ? 'Previous day' : 'Previous week'} onClick={() => setAnchor(addDays(anchor, -step))} className="flex size-11 items-center justify-center rounded-full border border-border bg-card"><ChevronLeft className="size-5" /></button>
      <div className="text-center"><p className="font-serif text-xl font-semibold">{label}</p><p className="text-xs text-muted-foreground">{sub}</p></div>
      <button aria-label={mode === 'tonight' ? 'Next day' : 'Next week'} onClick={() => setAnchor(addDays(anchor, step))} className="flex size-11 items-center justify-center rounded-full border border-border bg-card"><ChevronRight className="size-5" /></button>
    </div>

    {mode === 'tonight'
      ? <div className="mt-5 space-y-3">{SLOTS.map(slot => <SlotCard key={slot} slot={slot} large={slot === 'Dinner'} entry={plan[dkey(anchor)]?.[slot]} onPick={() => setPicker({ date: anchor, slot })} onClear={() => set(anchor, slot)} />)}</div>
      : <div className="mt-5 space-y-3">
        {days.map(d => {
          const day = plan[dkey(d)] ?? {}
          const others = SLOTS.filter(sl => sl !== 'Dinner' && day[sl])
          const nm = (e?: Entry) => !e ? '' : 'recipe' in e ? (recipes.find(r => r.slug === e.recipe)?.name ?? '') : e.note
          return <section key={dkey(d)} aria-label={fmtDay(d)} className={`overflow-hidden rounded-2xl border bg-card ${sameDay(d, today) ? 'border-primary' : 'border-border'}`}>
            <button onClick={() => { setAnchor(d); setMode('tonight') }} aria-label={`Open ${fmtDay(d)}`} className="flex h-11 w-full items-center justify-between px-4 text-left">
              <span className="font-serif text-base font-semibold">{fmtDay(d)}{sameDay(d, today) && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 font-sans text-[10px] font-bold uppercase text-primary">Today</span>}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
            <div className="border-t border-border px-2 py-2">
              {day.Dinner
                ? <button onClick={() => setPicker({ date: d, slot: 'Dinner' })} aria-label={`Change dinner on ${fmtDay(d)}`} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left"><span className="w-16 shrink-0 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Dinner</span><span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{nm(day.Dinner)}</span></button>
                : <button onClick={() => setPicker({ date: d, slot: 'Dinner' })} className="flex h-12 w-full items-center gap-2 rounded-xl px-2 text-sm font-semibold text-primary"><Plus className="size-4" />Add dinner</button>}
              {others.length > 0 && <p className="px-2 pb-1 text-xs text-muted-foreground">{others.map(sl => `${sl}: ${nm(day[sl])}`).join('  ·  ')}</p>}
            </div>
          </section>
        })}
        <button disabled={!weekRecipes.length} onClick={() => setShop(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-primary-foreground disabled:opacity-50"><ShoppingCart className="size-4" />Add this week's ingredients to a list</button>
        <p className="pb-2 text-center text-xs text-muted-foreground">{dinners} of 7 dinners planned</p>
      </div>}

    {picker && <PlanPicker slot={picker.slot} date={picker.date} onClose={() => setPicker(null)} onPick={e => { set(picker.date, picker.slot, e); setPicker(null) }} />}
    {shop && <WeekShop recipesPlanned={weekRecipes.map(e => e.recipe)} lists={lists} onClose={() => setShop(false)} onAdd={(st, items) => { onAdd(st, items); setShop(false); say(`Added ${items.length} items to ${st}`) }} />}
  </div>
}

function PlanPicker({ slot, date, onClose, onPick }: { slot: Slot; date: Date; onClose: () => void; onPick: (e: Entry) => void }) {
  const [search, setSearch] = useState('')
  const [note, setNote] = useState('')
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', k); const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev }
  }, [onClose])
  const words = useMemo(() => search.toLowerCase().split(/[\s,]+/).filter(w => w.length > 1).map(w => w.replace(/s$/, '')), [search])
  const { full, close } = useMemo(() => {
    const food = recipes.filter(r => r.category !== 'Home & Non-Food' && r.category !== 'Techniques & Skills' && r.ingredients.length > 0)
    if (!words.length) return { full: food.filter(r => r.photo).slice(0, 8).map(r => ({ r, missing: [] as string[] })), close: [] as { r: Recipe; missing: string[] }[] }
    const sc = food.map(r => { const hay = `${r.name} ${r.category} ${r.tags.join(' ')} ${r.ingredients.map(i => i.name).join(' ')}`.toLowerCase(); const missing = words.filter(w => !hay.includes(w)); return { r, missing, hit: words.length - missing.length } }).filter(x => x.hit > 0)
    return { full: sc.filter(x => !x.missing.length), close: sc.filter(x => x.missing.length && x.hit >= Math.ceil(words.length / 2)) }
  }, [words])
  return <div className="fixed inset-0 z-50">
    <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-foreground/40" />
    <div role="dialog" aria-modal="true" aria-label={`Pick ${slot.toLowerCase()}`} className="sheet-up absolute inset-x-0 bottom-0 mx-auto flex max-h-[90vh] max-w-xl flex-col rounded-t-3xl bg-card shadow-2xl">
      <div className="flex items-center justify-between px-5 pb-2 pt-4"><div><h2 className="font-serif text-xl font-semibold">Pick {slot.toLowerCase()}</h2><p className="text-xs text-muted-foreground">{fmtDay(date)}</p></div><button onClick={onClose} aria-label="Close" className="flex size-11 items-center justify-center rounded-full border border-border"><X className="size-4" /></button></div>
      <div className="overflow-y-auto px-5 pb-6">
        <label className="flex h-12 items-center gap-3 rounded-full border border-border bg-background px-4 text-muted-foreground focus-within:border-primary"><Search className="size-4 shrink-0" /><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Dish or ingredient" aria-label="Search recipes" className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" /></label>
        <div className="mt-3 flex flex-wrap gap-2">{['Leftovers', 'Eating out', 'Skip'].map(n => <button key={n} onClick={() => onPick({ note: n })} className="h-9 rounded-full border border-border px-4 text-xs font-semibold text-muted-foreground">{n}</button>)}</div>
        <form onSubmit={e => { e.preventDefault(); if (note.trim()) onPick({ note: note.trim() }) }} className="mt-3 flex gap-2"><input value={note} onChange={e => setNote(e.target.value)} placeholder="Or type a note, e.g. Naomi picks" aria-label="Custom note" className="h-11 min-w-0 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-primary" /><button className="h-11 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Set</button></form>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{words.length ? `${full.length} matches` : 'Recipes'}</p>
        <ul className="mt-2 space-y-3">{full.map(({ r }) => <RecipeRow key={r.slug} r={r} onPick={() => onPick({ recipe: r.slug })} />)}</ul>
        {close.length > 0 && <><p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Close matches</p><ul className="mt-2 space-y-3">{close.map(({ r, missing }) => <RecipeRow key={r.slug} r={r} note={`Missing: ${missing.join(', ')}`} onPick={() => onPick({ recipe: r.slug })} />)}</ul></>}
      </div>
    </div>
  </div>
}

function WeekShop({ recipesPlanned, lists, onClose, onAdd }: { recipesPlanned: string[]; lists: Record<string, Item[]>; onClose: () => void; onAdd: (store: string, items: Item[]) => void }) {
  const [store, setStore] = useState('HEB')
  const [off, setOff] = useState<string[]>([])
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [onClose])
  const rows = useMemo(() => {
    const m = new Map<string, { name: string; amounts: string[]; from: string[] }>()
    for (const slug of [...new Set(recipesPlanned)]) {
      const r = recipes.find(x => x.slug === slug); if (!r) continue
      for (const i of r.ingredients) { if (!i.name.trim()) continue; const k = norm(i.name); const e = m.get(k) ?? { name: i.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), amounts: [], from: [] }; if (i.amount) e.amounts.push(i.amount); e.from.push(r.name); m.set(k, e) }
    }
    return [...m.entries()].map(([k, v]) => ({ k, ...v, dupe: isDupe(v.name, lists[store].filter(x => !x.checked)) }))
  }, [recipesPlanned, lists, store])
  const chosen = rows.filter(r => !r.dupe && !off.includes(r.k))
  const add = () => onAdd(store, chosen.map(r => ({ id: nextId++, name: r.name, qty: r.amounts.join(' + '), aisle: aisleFor(r.name), by: 'B' as const, recipe: r.from.length > 1 ? `${r.from.length} meals` : r.from[0], checked: false })))
  return <div className="fixed inset-0 z-50">
    <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-foreground/40" />
    <div role="dialog" aria-modal="true" aria-label="Add week's ingredients" className="sheet-up absolute inset-x-0 bottom-0 mx-auto flex max-h-[90vh] max-w-xl flex-col rounded-t-3xl bg-card shadow-2xl">
      <div className="flex items-center justify-between px-5 pb-2 pt-4"><h2 className="font-serif text-xl font-semibold">This week's ingredients</h2><button onClick={onClose} aria-label="Close" className="flex size-11 items-center justify-center rounded-full border border-border"><X className="size-4" /></button></div>
      <div className="flex gap-2 overflow-x-auto px-5 pb-2">{STORES.map(st => <button key={st} aria-pressed={store === st} onClick={() => setStore(st)} className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${store === st ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{st}</button>)}</div>
      <ul className="divide-y divide-border overflow-y-auto px-5">
        {rows.map(r => { const on = !r.dupe && !off.includes(r.k); return <li key={r.k}><button disabled={r.dupe} aria-pressed={on} onClick={() => setOff(o => o.includes(r.k) ? o.filter(x => x !== r.k) : [...o, r.k])} className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left disabled:opacity-60">
          <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary ${on ? 'bg-primary text-primary-foreground' : 'text-transparent'}`}><Check className="size-4" /></span>
          <span className="min-w-0 flex-1 text-sm leading-snug"><span className="font-bold">{r.amounts.join(' + ')}</span> {r.name}{r.from.length > 1 && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary">{r.from.length} meals</span>}</span>
          {r.dupe && <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">Already on list</span>}
        </button></li> })}
      </ul>
      <div className="border-t border-border p-4"><button disabled={!chosen.length} onClick={add} className="h-12 w-full rounded-full bg-primary text-sm font-bold text-primary-foreground disabled:opacity-50">{chosen.length ? `Add ${chosen.length} items to ${store}` : 'Nothing new to add'}</button></div>
    </div>
  </div>
}
