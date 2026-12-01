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
import { sampleRecipes } from './sample-recipes'
import { mainsRecipes } from './mains'
import { moreRecipes } from './more-recipes'

export const withBase = (src: string) => (src.startsWith('/') ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${src}` : src)

const slugify = (name: string) => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const fromNotion = generated as unknown as Recipe[]
export const recipes: Recipe[] = fromNotion.length
  ? fromNotion
  : [
      ...sampleRecipes
        .filter(r => r.name === 'Copycat Popeyes Crispy Chicken Sandwiches')
        .map(r => ({ ...r, slug: slugify(r.name), tagline: (r as { tagline?: string }).tagline ?? r.notes }) as Recipe),
      ...mainsRecipes,
      ...moreRecipes,
    ]

export const categories = ['Mains', 'Sides', 'Condiments & Sauces', 'Baked Goods & Breads', 'Desserts', 'Beverages', 'Snacks', 'Techniques & Skills', 'Home & Non-Food']
export const tags = ['Instant Pot', 'Air Fryer', 'Oven', 'Stovetop', 'No-Cook', 'Freezer-Friendly', 'Meal Prep', 'High-Protein', 'Kid-Friendly', 'Quick', 'Make-Ahead']
