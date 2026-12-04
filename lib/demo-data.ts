import { recipes } from './recipes'
import { addDays, aisleFor, dkey, weekStart, type Item, type Plan, type Store } from './hub-shared'
import type { HubState } from './use-hub'

/** Sample data for the public /demo/ page. Nothing here is real or saved. */
export function makeDemoState(): HubState {
  const stores: Store[] = [
    { id: 1, name: 'HEB', flat: false },
    { id: 2, name: 'Amazon', flat: true },
    { id: 3, name: 'Walmart', flat: false },
    { id: 4, name: 'Corner store', flat: true },
  ]
  let id = 1
  const mk = (storeId: number, name: string, qty = '', checked = false, by = 'You', recipe: string | null = null, note = ''): Item =>
    ({ id: id++, storeId, name, qty, aisle: stores.find(s => s.id === storeId)?.flat ? '' : aisleFor(name), recipe, note, by, checked })
  const items: Item[] = [
    mk(1, 'Boneless chicken thighs', '2 lb', false, 'You', 'Instant Pot Chili'),
    mk(1, 'Yellow onions', '3'),
    mk(1, 'Shredded cheddar', '1 bag', false, 'Sam'),
    mk(1, 'Greek yogurt', '', false, 'Sam', null, 'the plain one, not vanilla'),
    mk(1, 'Bananas', '6'),
    mk(1, 'Flour tortillas', '1 pack'),
    mk(1, 'Black beans', '2 cans'),
    mk(1, 'Eggs', '1 dozen', true),
    mk(1, 'Frozen peas', '', true, 'Sam'),
    mk(2, 'Paper towels', '1 pack'),
    mk(2, 'Instant Pot sealing ring', '', false, 'Sam'),
    mk(3, 'Dish soap', ''),
    mk(3, 'Olive oil', '1 bottle'),
    mk(3, 'Rice', '5 lb'),
    mk(4, 'Milk', '1 gallon'),
    mk(4, 'Ice', ''),
  ]
  const food = recipes.filter(r => r.photo && r.ingredients.length > 0 && (r.category === 'Mains' || r.category === 'Sides'))
  const pick = (needle: string) => food.find(r => r.name.toLowerCase().includes(needle)) ?? food[0]
  const dinners = [pick('chili'), pick('dumplings'), pick('lasagna'), pick('pork chops'), pick('brisket'), pick('casserole'), pick('shrimp')]
  const monday = weekStart(new Date())
  const plan: Plan = {}
  dinners.forEach((r, i) => { plan[dkey(addDays(monday, i))] = { Dinner: { recipe: r.slug } } })
  plan[dkey(monday)].Breakfast = { note: 'Oatmeal and fruit' }
  plan[dkey(addDays(monday, 1))].Lunch = { note: 'Leftover chili' }
  plan[dkey(addDays(monday, 5))].Breakfast = { note: 'Pancakes' }
  return { me: 'You', version: 0, stores, items, aisles: {}, plan, ideas: [], history: ['Avocados', 'Butter', 'Garlic', 'Lemons', 'Pasta', 'Sour cream'] }
}
