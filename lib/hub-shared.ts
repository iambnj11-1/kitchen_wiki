// Pure helpers shared by the members screens and the Worker. No React or browser APIs in here.
import { nearestWord } from './fuzzy'

export const AISLES = ['Produce', 'Meat & Seafood', 'Dairy & Eggs', 'Canned & Pantry', 'Frozen', 'Bakery'] as const
export const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const
export type Slot = (typeof SLOTS)[number]

export type Store = { id: number; name: string; flat: boolean }
export type Item = { id: number; storeId: number; name: string; qty: string; aisle: string; recipe: string | null; note: string; by: string; checked: boolean }
export type Entry = { recipe: string } | { note: string }
export type Idea = { id: string; entry: Entry; slot: Slot; assigned: string | null }
export type Plan = Record<string, Partial<Record<Slot, Entry>>>

const has = (s: string, words: string[]) => words.some(w => s.includes(w))

const PANTRY = ['broth', 'stock', 'soup', 'crushed', 'diced tomato', 'canned', 'tomato sauce', 'tomato paste', 'beans', 'noodle', 'pasta', 'rice', 'flour', 'sugar', 'oil', 'salt', 'seasoning', 'powder', 'cumin', 'paprika', 'cinnamon', 'cocoa', 'mayo', 'mustard', 'ketchup', 'vinegar', 'honey', 'peanut butter', 'granola', 'sauce', 'relish', 'horseradish', 'yeast', 'baking soda', 'vanilla', 'cornstarch', 'popcorn', 'pickle', 'black pepper', 'pepper flake', 'cayenne', 'ground pepper', 'garlic powder', 'onion powder', 'chili powder', 'garlic salt']
const BAKERY = ['bun', 'bread', 'biscuit', 'tortilla', 'brioche']
const DAIRY = ['milk', 'cream', 'cheese', 'ricotta', 'mozzarella', 'parmesan', 'butter', 'yogurt', 'egg', 'velveeta', 'buttermilk']
const MEAT = ['chicken', 'beef', 'pork', 'shrimp', 'fish', 'bacon', 'brisket', 'sausage', 'thigh', 'tilapia', 'ground meat', 'protein']
const PRODUCE = ['onion', 'garlic', 'banana', 'broccoli', 'pepper', 'jalape', 'cilantro', 'lime', 'lemon', 'carrot', 'potato', 'celery', 'chive', 'rosemary', 'thyme', 'apple', 'lettuce', 'tomato', 'fruit', 'veg']
const KEYWORD_WORDS = [...new Set(['frozen', ...PANTRY, ...BAKERY, ...DAIRY, ...MEAT, ...PRODUCE].flatMap(k => k.split(' ')).filter(w => w.length >= 5))]

function matchAisle(s: string): string | null {
  if (s.includes('frozen')) return 'Frozen'
  if (has(s, PANTRY)) return 'Canned & Pantry'
  if (has(s, BAKERY)) return 'Bakery'
  if (has(s, DAIRY)) return 'Dairy & Eggs'
  if (has(s, MEAT)) return 'Meat & Seafood'
  if (has(s, PRODUCE)) return 'Produce'
  return null
}

/** Guess the aisle from the item name. Used until someone moves an item (then the store remembers). Forgives small typos like "fronze peas". */
export function aisleFor(raw: string): string {
  const s = raw.toLowerCase()
  const hit = matchAisle(s)
  if (hit) return hit
  const fixed = s.split(/\s+/).map(w => (w.length >= 5 ? nearestWord(w, KEYWORD_WORDS) ?? w : w)).join(' ')
  return (fixed !== s && matchAisle(fixed)) || 'Canned & Pantry'
}

const STOP = new Set(['boneless', 'skinless', 'fresh', 'large', 'small', 'medium', 'chopped', 'diced', 'minced', 'shredded', 'frozen', 'whole', 'cooked', 'uncooked', 'of', 'and', 'or', 'the', 'a', 'cut', 'into', 'pieces', 'optional'])

/** Normalised key for an item name: "Boneless, skinless chicken breasts" and "chicken breast" match. */
export const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(w => w.replace(/s$/, '')).join(' ')

export const isDupe = (name: string, items: { name: string }[]) => items.some(i => { const a = norm(i.name), b = norm(name); return !!a && !!b && (a === b || (a.length > 3 && b.length > 3 && (a.includes(b) || b.includes(a)))) })

const FRAC: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 }
function fmtQty(n: number) {
  const q = Math.round(n * 4) / 4
  const whole = Math.floor(q)
  const frac = q - whole
  const f = frac === 0.25 ? '¼' : frac === 0.5 ? '½' : frac === 0.75 ? '¾' : ''
  if (!whole && f) return f
  return `${whole || ''}${f ? ' ' + f : ''}`.trim() || '¼'
}
/** Scale a leading number or fraction in an ingredient amount ("1 1/2 cups" x 2 = "3 cups"). */
export function scaleAmount(amount: string, factor: number) {
  if (!amount || factor === 1) return amount
  const m = amount.match(/^(\d+\s+)?(\d+\/\d+|\d+(?:\.\d+)?|[¼½¾⅓⅔⅛])(?![–\-\d])/)
  if (!m) return amount
  const whole = m[1] ? parseFloat(m[1]) : 0
  const p = m[2]
  const v = FRAC[p] ?? (p.includes('/') ? Number(p.split('/')[0]) / Number(p.split('/')[1]) : parseFloat(p))
  return fmtQty((whole + v) * factor) + amount.slice(m[0].length)
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// ---- dates (local time, YYYY-MM-DD keys) ----
export const dkey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const weekStart = (d: Date) => addDays(d, -((d.getDay() + 6) % 7))
export const fmtDay = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

/** True when this dish or note is already waiting on the Ideas list (ideas given a day don't count). */
export const hasIdea = (ideas: Idea[] | undefined, entry: Entry) =>
  (ideas ?? []).some(i => i.assigned === null && ('recipe' in entry ? 'recipe' in i.entry && i.entry.recipe === entry.recipe : 'note' in i.entry && i.entry.note.trim().toLowerCase() === entry.note.trim().toLowerCase()))
