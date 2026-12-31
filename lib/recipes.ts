export type Ingredient = { name: string; amount: string; group?: string }
export type RecipeStep = {
  title: string
  text: string
  details?: string[]
  callout?: { label: string; text: string }
  photos?: { src: string; caption: string }[]
}
export type Recipe = {
  name: string
  slug: string
  category: string
  difficulty: 'Easy' | 'Medium' | 'Hard' | ''
  time: string
  servings: number | null
  calories?: number
  yield?: string
  times?: { label: string; value: string }[]
  tags: string[]
  tagline?: string
  notes: string
  photo: string
  ingredients: Ingredient[]
  steps: RecipeStep[]
  card?: { title: string; text: string }[]
  closing?: string
  guide?: boolean
  tips?: string[]
  makeAhead?: string[]
}

import generated from '@/data/recipes.json'

export const withBase = (src: string) => (src.startsWith('/') ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${src}` : src)

const slugify = (name: string) => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// data/recipes.json is the single source of recipes (edited through Pages CMS). Slug is filled in from the name when blank.
export const recipes: Recipe[] = (generated as unknown as Recipe[]).map(r => ({
  ...r,
  slug: r.slug || slugify(r.name),
  tagline: r.tagline ?? r.notes,
  ingredients: r.ingredients ?? [],
  steps: r.steps ?? [],
  tags: r.tags ?? [],
}))

export const categories = ['Mains', 'Sides', 'Sauces & Seasonings', 'Baked Goods & Breads', 'Desserts', 'Beverages', 'Snacks', 'Techniques & Skills', 'Home & Non-Food']
export const tags = ['Keto', 'Instant Pot', 'Air Fryer', 'Oven', 'Stovetop', 'No-Cook', 'Freezer-Friendly', 'Meal Prep', 'High-Protein', 'Kid-Friendly', 'Quick', 'Make-Ahead']
