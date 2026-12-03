import { recipes } from './recipes'

/** Pretend server for the public /demo/ page. Runs in the browser, saves nothing outside this tab, and never calls the real API. */

export type DemoPantry = { id: number; name: string; qty: string; location: string; note: string; by: string; staple: boolean; out: boolean }
const KEY = 'kw-demo-pantry-v1'

const seed = (): DemoPantry[] => {
  let id = 1
  const p = (name: string, qty: string, location: string, staple = false, out = false): DemoPantry => ({ id: id++, name, qty, location, note: '', by: 'You', staple, out })
  return [
    p('Eggs', '1 dozen', 'Fridge'), p('Milk', '1/2 gallon', 'Fridge'), p('Cheddar', '1 bag', 'Fridge'), p('Chicken thighs', '2 lb', 'Freezer'),
    p('Frozen peas', '1 bag', 'Freezer'), p('Black beans', '2 cans', 'Pantry'), p('Rice', '5 lb', 'Pantry'), p('Pasta', '2 boxes', 'Pantry'),
    p('Salt', '', 'Pantry', true), p('Olive oil', '', 'Pantry', true), p('Garlic', '', 'Pantry', true), p('Butter', '', 'Fridge', true, true),
  ]
}
const read = (): DemoPantry[] => { try { const raw = sessionStorage.getItem(KEY); if (raw) return JSON.parse(raw) as DemoPantry[] } catch { /* ignore */ } return seed() }
const write = (rows: DemoPantry[]) => { try { sessionStorage.setItem(KEY, JSON.stringify(rows)) } catch { /* private mode: edits last until reload */ } return rows }

const NUMBER_WORDS: Record<string, string> = { a: '1', an: '1', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', a_dozen: '1 dozen' }
const UNITS = /^(cans?|bags?|boxes|box|jars?|bottles?|packs?|loaf|loaves|bunch(?:es)?|lbs?|pounds?|oz|dozen|gallons?)\b/i

/** Very small typed-text reader for the demo: "two cans of black beans, a dozen eggs and milk". */
function readText(text: string) {
  return text.split(/,|\band\b|\n/i).map(s => s.trim()).filter(Boolean).slice(0, 12).map(chunk => {
    const m = /^(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six)\s+(.*)$/i.exec(chunk)
    let qty = '', name = chunk
    if (m) {
      const n = NUMBER_WORDS[m[1].toLowerCase()] ?? m[1]
      const rest = m[2].replace(/^of\s+/i, '')
      const u = UNITS.exec(rest)
      if (u) { qty = `${n} ${u[1].toLowerCase()}`; name = rest.slice(u[0].length).replace(/^\s*of\s+/i, '').trim() || rest } else { qty = n; name = rest }
    }
    name = name.replace(/\.$/, '')
    return { name: name.charAt(0).toUpperCase() + name.slice(1), qty, location: /milk|egg|cheese|yogurt|butter|lettuce|cream/i.test(name) ? 'Fridge' : /frozen|ice cream/i.test(name) ? 'Freezer' : 'Pantry' }
  })
}

export const SAMPLE_VOICE = { heard: 'two cans of black beans, a dozen eggs and a gallon of milk', items: [{ name: 'Black beans', qty: '2 cans', location: 'Pantry' }, { name: 'Eggs', qty: '1 dozen', location: 'Fridge' }, { name: 'Milk', qty: '1 gallon', location: 'Fridge' }] }
export const SAMPLE_RECEIPT = { heard: 'Sample receipt', items: [{ name: 'Bananas', qty: '6', location: 'Other' }, { name: 'Greek yogurt', qty: '1 tub', location: 'Fridge' }, { name: 'Flour tortillas', qty: '1 pack', location: 'Pantry' }, { name: 'Ground beef', qty: '1 lb', location: 'Fridge' }] }
export const SAMPLE_SCAN = { code: '0 12345 67890 5', name: 'Tomato sauce', qty: '1 can', known: true }

export async function demoApi(path: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const method = init?.method ?? 'GET'
  if (path === 'pantry' && method === 'GET') return { items: read() }
  if (path === 'pantry/parse') {
    let text = ''
    try { text = (JSON.parse(String(init?.body)) as { text?: string }).text ?? '' } catch { /* ignore */ }
    return { heard: text, items: readText(text) }
  }
  if (path === 'pantry' && method === 'POST') {
    const { items } = JSON.parse(String(init?.body)) as { items: { name: string; qty: string; location: string; staple?: boolean }[] }
    const rows = read()
    let next = Math.max(0, ...rows.map(r => r.id)) + 1
    for (const i of items) rows.push({ id: next++, name: i.name.trim(), qty: i.qty ?? '', location: i.location || 'Pantry', note: '', by: 'You', staple: !!i.staple, out: false })
    write(rows)
    return { ok: true }
  }
  const m = /^pantry\/(\d+)$/.exec(path)
  if (m) {
    const id = Number(m[1])
    const rows = read()
    if (method === 'DELETE') { write(rows.filter(r => r.id !== id)); return { ok: true } }
    if (method === 'PATCH') {
      const b = JSON.parse(String(init?.body)) as Partial<DemoPantry>
      write(rows.map(r => (r.id === id ? { ...r, ...b, ...(typeof b.staple === 'boolean' ? { out: false } : {}) } : r)))
      return { ok: true }
    }
  }
  throw new Error('Not part of the demo.')
}

/** Canned Cook replies. The real Cook calls the AI; the demo only shows what an answer looks like. */
export const DEMO_COOK = { slug: 'demo', name: 'Sample cook', emoji: '🍳', blurb: 'This is a demo with example answers. The real cooks answer from your pantry and your recipes.' }

export function demoCookReply(question: string): string {
  const used = new Set<string>()
  const pick = (...needles: string[]) => {
    for (const n of needles) { const r = recipes.find(x => x.name.toLowerCase().includes(n) && !used.has(x.slug)); if (r) { used.add(r.slug); return r } }
    return undefined
  }
  const nameOf = (r: { slug: string } | undefined, fallback: string) => (r ? `[[${r.slug}]]` : `**${fallback}**`)
  if (/rate|made|loved|liked/i.test(question)) return `Nice. Tell me what you made and how it went, and I'll say what I'd change next time.\n\nThe real cooks compare it to the recipe and what's in your pantry.`
  if (/fridge|have|pantry/i.test(question)) {
    const chili = pick('chili'), rice = pick('rice', 'casserole')
    return `From the sample pantry (eggs, cheddar, black beans, rice, chicken thighs) here are three easy ideas:\n\n1. ${nameOf(chili, 'Chicken and bean chili')}\n   - Uses the thighs and beans you already have\n2. ${nameOf(rice, 'Chicken and rice bowls')}\n   - Thighs, rice and the black beans\n3. **Cheesy bean quesadillas**\n   - Needs tortillas\n\n<shopping>Flour tortillas, Limes, Cilantro</shopping>`
  }
  const soup = pick('soup'), pasta = pick('lasagna', 'pasta', 'spaghetti')
  return `Three quick, veggie-forward dinners for tonight:\n\n1. ${nameOf(soup, 'Vegetable soup')}\n   - Mostly pantry staples\n2. ${nameOf(pasta, 'Veggie pasta')}\n   - Make it ahead and bake when you're ready\n3. **Fried rice with peas and eggs**\n   - Ten minutes, one pan\n\n<shopping>Green onions, Soy sauce, Carrots</shopping>`
}
