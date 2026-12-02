'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, Check, ChefHat, Clock3, Heart, Menu, Search, X, Utensils, Wheat, CakeSlice, CupSoda, Salad, CookingPot, Printer, Users, BookmarkCheck, Flame, Soup, Wrench, House, Copy, Camera, Sparkles, ArrowUpRight } from 'lucide-react'
import { recipes, categories, tags, withBase, type Ingredient, type Recipe } from '@/lib/recipes'
import { useFavorites } from '@/lib/favorites'
import { CookMode } from './cook-mode'
import './recipe-print.css'

const quickTags = ['Instant Pot', 'Oven', 'Kid-Friendly', 'Quick', 'Make-Ahead']
const categoryIcon: Record<string, typeof ChefHat> = {
  'All recipes': BookOpen, Favorites: Heart, Mains: CookingPot, Sides: Salad, 'Condiments & Sauces': Soup,
  'Baked Goods & Breads': Wheat, Desserts: CakeSlice, Beverages: CupSoda, Snacks: Utensils,
  'Techniques & Skills': Wrench, 'Home & Non-Food': House,
}
const categoryLabel = (category: string) => category === 'Baked Goods & Breads' ? 'BREADS' : category === 'Condiments & Sauces' ? 'SAUCES' : category === 'Techniques & Skills' ? 'TECHNIQUES' : category === 'Home & Non-Food' ? 'HOME' : category.toUpperCase()
const categoryMenuLabel = (item: string) => item === 'Condiments & Sauces' ? 'Sauces' : item === 'Baked Goods & Breads' ? 'Breads' : item === 'Techniques & Skills' ? 'Techniques' : item === 'Home & Non-Food' ? 'Home' : item

function RecipePhoto({ recipe, className = '' }: { recipe: Recipe; className?: string }) {
  const [failed, setFailed] = useState(!recipe.photo)

  if (failed) {
    return <span className={`flex items-center justify-center bg-[#F2D9C9] text-[#993C1D] ${className}`} aria-hidden="true"><Utensils className="size-10" strokeWidth={1.35} /></span>
  }

  return <img src={withBase(recipe.photo)} alt={`${recipe.name} recipe`} onError={() => setFailed(true)} className={className} />
}

const isFood = (category: string) => category !== 'Home & Non-Food' && category !== 'Techniques & Skills'
// MOCKUP ONLY: sample calories so the layout can be judged. Real estimates replace this before launch.
const sampleCalories = (slug: string) => { let h = 0; for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return 180 + (h % 46) * 10 }

function RecipeCard({ recipe, onSelect, note }: { recipe: Recipe; onSelect: () => void; note?: string }) {
  const { has, toggle } = useFavorites()
  const saved = has(recipe.slug)
  return (
    <article className="relative flex min-h-[10.5rem] items-stretch rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-4 pr-28 shadow-[0_6px_18px_rgba(80,40,20,0.10)] transition hover:shadow-[0_10px_24px_rgba(80,40,20,0.16)] sm:pr-32">
      <div className="flex min-w-0 flex-1 flex-col text-left">
        <button onClick={onSelect} className="text-left">
          <h2 className="font-serif text-base font-semibold leading-snug text-foreground sm:text-[17px]">{recipe.name}</h2>
          {note && <p className="mt-1 text-xs font-semibold text-primary">{note}</p>}
          <ul className="mt-2.5 space-y-1.5 text-xs font-semibold text-foreground">
            <li className="flex items-center gap-2"><Clock3 className="size-3.5 text-primary" />{recipe.time}</li>
            {!!recipe.servings && <li className="flex items-center gap-2"><Users className="size-3.5 text-primary" />{recipe.servings} {recipe.servings === 1 ? 'serving' : 'servings'}</li>}
            {isFood(recipe.category) && <li className="flex items-center gap-2"><Flame className="size-3.5 text-primary" />~{sampleCalories(recipe.slug)} calories</li>}
          </ul>
        </button>
        <div className="mt-auto flex items-center gap-2 pt-3">
          <button onClick={onSelect} aria-label={`Open ${recipe.name}`} className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"><ArrowUpRight className="size-4" /></button>
          <button onClick={() => toggle(recipe.slug)} aria-label={saved ? `Remove ${recipe.name} from saved recipes` : `Save ${recipe.name}`} aria-pressed={saved} className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground">
            <Heart className={`size-4 ${saved ? 'fill-primary text-primary' : ''}`} />
          </button>
        </div>
      </div>
      <button onClick={onSelect} tabIndex={-1} aria-hidden="true" className="absolute -right-3 top-1/2 size-28 -translate-y-1/2 overflow-hidden rounded-full bg-muted shadow-md ring-4 ring-card sm:size-32">
        <RecipePhoto recipe={recipe} className="size-full object-cover" />
      </button>
    </article>
  )
}


function RecipeDetail({ recipe, onBack, onNavigate }: { recipe: Recipe; onBack: () => void; onNavigate: (category: string) => void }) {
  const [checked, setChecked] = useState<number[]>([])
  const { has, toggle, count: favCount } = useFavorites()
  const saved = has(recipe.slug)
  const [copied, setCopied] = useState(false)
  const [cooking, setCooking] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const allIngredientsChecked = checked.length === recipe.ingredients.length
  const servingsLabel = recipe.category === 'Home & Non-Food' ? 'bottle' : recipe.category === 'Techniques & Skills' ? 'batch' : recipe.servings === 1 ? 'serving' : 'servings'
  const yieldText = recipe.yield ?? (recipe.servings ? `${recipe.servings} ${servingsLabel}` : '—')
  const hasGuide = recipe.guide || recipe.steps.some(step => step.details?.length || step.photos?.length || step.callout)
  const cardSteps = recipe.card ?? recipe.steps.map(step => ({ title: step.title, text: step.text }))
  const stats = recipe.times?.length
    ? [...recipe.times, { label: 'Yield', value: yieldText }]
    : [{ label: 'Level', value: recipe.difficulty }, { label: 'Total', value: recipe.time }, { label: 'Yield', value: yieldText }]
  const ingredientGroups = recipe.ingredients.reduce<{ group: string; items: { ingredient: Ingredient; index: number }[] }[]>((groups, ingredient, index) => {
    const group = ingredient.group ?? ''
    const last = groups[groups.length - 1]
    if (last && last.group === group) last.items.push({ ingredient, index })
    else groups.push({ group, items: [{ ingredient, index }] })
    return groups
  }, [])
  const navigate = (item: string) => {
    onNavigate(item)
    setMobileMenuOpen(false)
  }
  const toggleIngredient = (index: number) => {
    setChecked(current => current.includes(index) ? current.filter(item => item !== index) : [...current, index])
  }
  const toggleAllIngredients = () => {
    setChecked(allIngredientsChecked ? [] : recipe.ingredients.map((_, index) => index))
  }
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return <main className="recipe-page min-h-screen bg-card text-foreground">
    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="no-print fixed left-4 top-4 z-40 flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground md:hidden" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen}>{mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}</button>
    {mobileMenuOpen && <button aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} className="no-print fixed inset-0 z-20 bg-foreground/20 md:hidden" />}
    <div className="min-h-screen md:flex">
      <aside className={`detail-sidebar browse-sidebar no-print fixed inset-y-0 left-0 z-30 flex w-[220px] shrink-0 flex-col border-r border-border bg-background px-5 py-8 transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button onClick={onBack} className="mb-10 pl-2 text-left font-serif text-[25px] font-semibold tracking-tight text-primary">Kitchen Wiki</button>
        <p className="mb-3 pl-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">The recipe box</p>
        <nav className="flex flex-col gap-1" aria-label="Recipe categories">
          {['All recipes', 'Favorites', ...categories.slice(0, 7)].map(item => {
            const Icon = categoryIcon[item] || Utensils
            return <button key={item} onClick={() => navigate(item)} className={`flex items-center gap-3 rounded-full px-3 py-2.5 text-left text-sm transition ${item === recipe.category ? 'bg-[#FAECE7] font-semibold text-primary' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}><Icon className="size-4" strokeWidth={1.7} />{categoryMenuLabel(item)}{item === 'Favorites' && favCount > 0 && <span className="ml-auto text-xs">{favCount}</span>}</button>
          })}
          <div className="mx-3 mt-3 border-t border-border pt-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">More</p>
            {categories.slice(7).map(item => {
              const Icon = categoryIcon[item] || Utensils
              return <button key={item} onClick={() => navigate(item)} className={`flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-left text-sm transition ${item === recipe.category ? 'bg-[#FAECE7] font-semibold text-primary' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}><Icon className="size-4" strokeWidth={1.7} />{categoryMenuLabel(item)}{item === 'Favorites' && favCount > 0 && <span className="ml-auto text-xs">{favCount}</span>}</button>
            })}
          </div>
        </nav>
        <div className="mt-auto border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">Good food, kept close.<br /><span className="text-primary">Made for home cooks.</span></div>
      </aside>
      <div className="min-w-0 flex-1 bg-card">
        <header className="detail-topbar no-print mx-auto flex max-w-[1280px] items-center justify-between px-5 py-4 pl-16 sm:px-8 sm:pl-16 md:px-10">
          <button onClick={onBack} className="hidden font-serif text-lg font-semibold tracking-tight text-primary sm:block">Kitchen Wiki</button>
          <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"><ArrowLeft className="size-4" />Back to all recipes</button>
          <button aria-label="Search recipes" onClick={onBack} className="rounded-full border border-border p-2.5 text-muted-foreground hover:text-primary"><Search className="size-4" /></button>
        </header>
        <div className="recipe-content-container mx-auto max-w-[1280px] px-5 pb-10 sm:px-8 md:px-10">
          <div className="recipe-banner h-[200px] overflow-hidden rounded-xl bg-muted sm:h-[260px] lg:h-[320px]">
            <RecipePhoto recipe={recipe} className="size-full object-cover" />
          </div>
          <section className="recipe-summary mx-auto mt-7 max-w-3xl text-center">
            <p className="text-[10px] font-bold tracking-[0.2em] text-primary">{categoryLabel(recipe.category)}</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]">{recipe.name}</h1>
            <div className="recipe-stats mt-6 grid divide-x divide-border border-y border-border" style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}>
              {stats.map(stat => <div key={stat.label} className="min-w-0 px-1 py-3 sm:px-2 sm:py-4"><p className="text-xs text-muted-foreground">{stat.label}</p><p className="mt-1 break-words text-[13px] font-bold leading-tight sm:text-base">{stat.value}</p></div>)}
            </div>
            <p className="mx-auto mt-5 max-w-[520px] font-serif text-base italic leading-relaxed text-muted-foreground sm:text-lg">{recipe.tagline ?? recipe.notes}</p>
            <div className="no-print mt-5 flex items-center justify-center gap-3">
              <button onClick={() => toggle(recipe.slug)} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"><BookmarkCheck className="size-4" />{saved ? 'Recipe saved' : 'Save recipe'}</button>
              <button onClick={() => window.print()} aria-label="Print recipe" title="Print recipe" className="flex size-11 items-center justify-center rounded-full border border-border text-foreground transition hover:border-primary hover:text-primary"><Printer className="size-4" /></button>
              <button onClick={copyLink} aria-label={copied ? 'Link copied' : 'Copy recipe link'} title={copied ? 'Link copied' : 'Copy link'} className="flex size-11 items-center justify-center rounded-full border border-border text-foreground transition hover:border-primary hover:text-primary"><Copy className="size-4" /></button>
            </div>
          </section>
          <div className="recipe-divider no-print mt-8 border-t border-border" />
          {recipe.ingredients.length > 0 && <section className="no-print mx-auto mt-8 max-w-3xl">
            <div className="mb-4 flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Gather & check off</p><h2 className="mt-2 font-serif text-3xl sm:text-4xl">Ingredients</h2></div><span className="shrink-0 text-xs text-muted-foreground">{checked.length}/{recipe.ingredients.length} ready</span></div>
            <ul className="ingredient-checklist">
              <li className="border-b border-border">
                <button type="button" onClick={toggleAllIngredients} aria-pressed={allIngredientsChecked} className="flex w-full items-center gap-3 py-3 text-left text-sm font-semibold text-foreground">
                  <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border border-primary ${allIngredientsChecked ? 'bg-primary text-primary-foreground' : 'text-transparent'}`}>{allIngredientsChecked && <Check className="size-3.5" />}</span>
                  Select all
                </button>
              </li>
              {ingredientGroups.map(({ group, items }) => <li key={group || 'all'} className="border-b border-border last:border-b-0">
                {group && <p className="pt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">{group}</p>}
                <ul>
                  {items.map(({ ingredient, index }) => {
                    const isChecked = checked.includes(index)
                    return <li key={index} className="ingredient-row">
                      <button type="button" onClick={() => toggleIngredient(index)} aria-pressed={isChecked} aria-label={`${isChecked ? 'Uncheck' : 'Check'} ${ingredient.name}`} className="flex w-full items-center gap-3 py-3 text-left">
                        <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border border-primary ${isChecked ? 'bg-primary text-primary-foreground' : 'text-transparent'}`}>{isChecked && <Check className="size-3.5" />}</span>
                        <span className={`text-sm leading-relaxed sm:text-base ${isChecked ? 'text-muted-foreground line-through' : 'text-foreground'}`}><span className="font-bold">{ingredient.amount}</span>{' '}{ingredient.name}</span>
                      </button>
                    </li>
                  })}
                </ul>
              </li>)}
            </ul>
          </section>}
          {cooking && <CookMode recipe={recipe} groups={ingredientGroups} checked={checked} onToggle={toggleIngredient} onClose={() => setCooking(false)} />}
          <section className="step-by-step no-print mx-auto mt-12 max-w-3xl">
            <div className="mb-6"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">{hasGuide ? 'See it in action' : 'From start to finish'}</p><h2 className="mt-2 font-serif text-3xl sm:text-4xl">{hasGuide ? 'Step by step' : 'Directions'}</h2><div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">{recipe.steps.length > 0 && <button type="button" onClick={() => setCooking(true)} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><ChefHat className="size-4" />Cook mode</button>}{hasGuide && <button type="button" onClick={() => document.getElementById('recipe-card')?.scrollIntoView({ behavior: 'smooth' })} className="inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">Jump to recipe card ↓</button>}</div></div>
            <ol>
              {recipe.steps.map((step, index) => <li key={step.title} className="step-photo-item border-b border-border py-7 first:pt-0 last:border-b-0">
                <div className="flex gap-4">
                  <span className="shrink-0 font-serif text-3xl leading-none text-primary sm:text-4xl">{index + 1}</span>
                  <h3 className="text-base font-bold sm:text-lg">{step.title}</h3>
                </div>
                {hasGuide && <div className="mt-4">
                  {step.photos?.length
                    ? <div className={`grid gap-4 ${step.photos.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                        {step.photos.map(photo => <figure key={photo.src}>
                          <img src={withBase(photo.src)} alt={photo.caption ? `${step.title}: ${photo.caption}` : step.title} loading="lazy" className="step-photo aspect-[4/3] w-full rounded-xl object-cover" />
                          {photo.caption && <figcaption className="mt-2 text-sm text-muted-foreground">{photo.caption}</figcaption>}
                        </figure>)}
                      </div>
                    : <div className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl bg-muted text-muted-foreground sm:h-48"><Camera className="size-6" /><span className="text-sm">Step photo coming soon</span></div>}
                </div>}
                <div className={hasGuide ? 'mt-4' : 'mt-2 pl-10 sm:pl-12'}>
                  {!!step.details?.length && <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-7 text-foreground marker:font-bold sm:text-base">{step.details.map(line => <li key={line}>{line}</li>)}</ol>}
                  {!!step.text && <p className="text-sm leading-7 text-muted-foreground sm:text-base">{step.text}</p>}
                  {step.callout && <p className="mt-3 rounded-lg bg-accent px-4 py-3 text-sm leading-relaxed text-foreground sm:text-base"><span className="font-bold text-primary">{step.callout.label}{step.callout.label.endsWith('?') ? '' : ':'}</span> {step.callout.text}</p>}
                </div>
              </li>)}
            </ol>
          </section>
          {hasGuide && <section id="recipe-card" className="recipe-card mx-auto mt-14 max-w-3xl rounded-xl border border-border p-5 sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Recipe card</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl">{recipe.name}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base"><span className="font-bold text-foreground">Yield:</span> {yieldText}{recipe.times?.map(t => <span key={t.label}> · <span className="font-bold text-foreground">{t.label}:</span> {t.value}</span>)}</p>
            {recipe.ingredients.length > 0 && <h3 className="mt-6 font-serif text-xl">Ingredients</h3>}
            {ingredientGroups.map(({ group, items }) => <div key={group || 'all'} className="mt-3">
              {group && <p className="text-sm font-bold">{group}</p>}
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed sm:text-base">{items.map(({ ingredient, index }) => <li key={index}>{ingredient.amount} {ingredient.name}</li>)}</ul>
            </div>)}
            <h3 className="mt-6 font-serif text-xl">Instructions</h3>
            <ol className="mt-3 space-y-4">
              {cardSteps.map((step, index) => <li key={step.title}><p className="text-sm font-bold sm:text-base">{index + 1}. {step.title}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-base">{step.text}</p></li>)}
            </ol>
            {recipe.closing && <p className="mt-4 text-sm font-bold sm:text-base">{recipe.closing}</p>}
            {!!recipe.tips?.length && <><h3 className="mt-6 font-serif text-xl">Important tips</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed sm:text-base">{recipe.tips.map(tip => <li key={tip}>{tip}</li>)}</ul></>}
            {!!recipe.makeAhead?.length && <><h3 className="mt-6 font-serif text-xl">Make-ahead</h3><div className="mt-2 space-y-2 text-sm leading-relaxed sm:text-base">{recipe.makeAhead.map(line => <p key={line}>{line}</p>)}</div></>}
          </section>}
          {(!!recipe.notes || (!hasGuide && (!!recipe.tips?.length || !!recipe.makeAhead?.length))) && <aside className="notes-box mt-10 rounded-xl border border-border bg-accent p-5 sm:p-6"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Kitchen notes</p>
            {!!recipe.notes && <p className="mt-2 font-serif text-sm italic leading-relaxed text-foreground sm:text-base">{recipe.notes}</p>}
            {!hasGuide && !!recipe.tips?.length && <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground sm:text-base">{recipe.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>}
            {!hasGuide && !!recipe.makeAhead?.length && <div className="mt-3 space-y-2 text-sm leading-relaxed text-foreground sm:text-base">{recipe.makeAhead.map(line => <p key={line}>{line}</p>)}</div>}
          </aside>}
          <footer className="mt-10 border-t border-border px-5 py-6 text-center text-xs text-muted-foreground">Made for the love of a home-cooked meal</footer>
        </div>
      </div>
    </div>
  </main>
}

export default function Page() {
  const [selectedRecipe, setSelectedRecipeState] = useState<Recipe | null>(null)
  const setSelectedRecipe = (recipe: Recipe | null) => {
    setSelectedRecipeState(recipe)
    window.history.pushState(null, '', recipe ? `#${recipe.slug}` : window.location.pathname + window.location.search)
  }
  useEffect(() => {
    const fromHash = () => setSelectedRecipeState(recipes.find(r => r.slug === window.location.hash.slice(1)) ?? null)
    fromHash()
    window.addEventListener('popstate', fromHash)
    return () => window.removeEventListener('popstate', fromHash)
  }, [])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All recipes')
  const [tag, setTag] = useState('')
  const [showAllTags, setShowAllTags] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { slugs: favSlugs, count: favCount } = useFavorites()
  const words = useMemo(() => search.toLowerCase().split(/[\s,]+/).filter(w => w.length > 1).map(w => w.replace(/s$/, '')), [search])
  const { matches, partials } = useMemo(() => {
    const inScope = recipes.filter(recipe => (category === 'All recipes' || (category === 'Favorites' ? favSlugs.includes(recipe.slug) : recipe.category === category)) && (!tag || recipe.tags.includes(tag)))
    if (!words.length) return { matches: inScope.map(recipe => ({ recipe, missing: [] as string[] })), partials: [] as { recipe: Recipe; missing: string[] }[] }
    const scored = inScope.map(recipe => {
      const hay = `${recipe.name} ${recipe.category} ${recipe.tags.join(' ')} ${recipe.ingredients.map(i => i.name).join(' ')}`.toLowerCase()
      const missing = words.filter(w => !hay.includes(w))
      return { recipe, missing, hit: words.length - missing.length }
    }).filter(r => r.hit > 0)
    const full = scored.filter(r => !r.missing.length)
    const part = scored.filter(r => r.missing.length && r.hit >= Math.ceil(words.length / 2)).sort((x, y) => y.hit - x.hit)
    return { matches: full, partials: part }
  }, [words, category, tag, favSlugs])
  const filtered = matches
  const featured = useMemo(() => recipes.filter(r => r.photo && isFood(r.category)).slice(0, 6), [])
  const heroPhotos = useMemo(() => recipes.filter(r => r.photo && isFood(r.category)).slice(6, 8), [])
  const showFeatured = !words.length && !tag && category === 'All recipes'
  const changeCategory = (item: string) => { setCategory(item); setTag(''); setMobileMenuOpen(false) }
  if (selectedRecipe) return <RecipeDetail recipe={selectedRecipe} onBack={() => setSelectedRecipe(null)} onNavigate={item => { setCategory(item); setTag(''); setSelectedRecipe(null) }} />

  return <main className="min-h-screen bg-card text-foreground">
    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="no-print fixed left-4 top-4 z-30 flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground md:hidden" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen}>{mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}</button>
    {mobileMenuOpen && <button aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 z-20 bg-foreground/20 md:hidden" />}
    <div className="min-h-screen md:flex">
      <aside className={`browse-sidebar fixed inset-y-0 left-0 z-30 flex w-[220px] shrink-0 flex-col border-r border-border bg-background px-5 py-8 transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button onClick={() => changeCategory('All recipes')} className="mb-10 pl-2 text-left font-serif text-[25px] font-semibold tracking-tight text-primary">Kitchen Wiki</button>
        <p className="mb-3 pl-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">The recipe box</p>
        <nav className="flex flex-col gap-1" aria-label="Recipe categories">
          {['All recipes', 'Favorites', ...categories.slice(0, 7)].map(item => {
            const Icon = categoryIcon[item] || Utensils
            const active = category === item
            return <button key={item} onClick={() => changeCategory(item)} className={`flex items-center gap-3 rounded-full px-3 py-2.5 text-left text-sm transition ${active ? 'bg-[#FAECE7] font-semibold text-primary' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}><Icon className="size-4" strokeWidth={1.7} />{categoryMenuLabel(item)}{item === 'Favorites' && favCount > 0 && <span className="ml-auto text-xs">{favCount}</span>}</button>
          })}
          <div className="mx-3 mt-3 border-t border-border pt-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">More</p>
            {categories.slice(7).map(item => {
              const Icon = categoryIcon[item] || Utensils
              const active = category === item
              return <button key={item} onClick={() => changeCategory(item)} className={`flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-left text-sm transition ${active ? 'bg-[#FAECE7] font-semibold text-primary' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}><Icon className="size-4" strokeWidth={1.7} />{categoryMenuLabel(item)}{item === 'Favorites' && favCount > 0 && <span className="ml-auto text-xs">{favCount}</span>}</button>
            })}
          </div>
        </nav>
        <div className="mt-auto border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">Good food, kept close.<br /><span className="text-primary">Made for home cooks.</span></div>
      </aside>
      <div className="min-w-0 flex-1 bg-card px-4 pb-12 pt-[76px] sm:px-7 md:px-10 md:pt-9 lg:px-14">
        <div className="mx-auto mb-4 max-w-[1280px] rounded-lg bg-accent px-4 py-2 text-center text-xs text-foreground">PREVIEW ONLY: calories shown are sample numbers to judge the layout.</div>
        <header className="mx-auto max-w-[1280px]">
          <section className="relative overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_20%_10%,#ffffff_0%,transparent_55%),radial-gradient(ellipse_at_85%_30%,#F6DCCD_0%,transparent_50%),radial-gradient(ellipse_at_50%_100%,#FAECE7_0%,#FBF8F3_70%)] px-5 pb-10 pt-12 sm:px-10 sm:pt-16">
            {heroPhotos.map((r, i) => <img key={r.slug} src={withBase(r.photo)} alt="" aria-hidden="true" className={`pointer-events-none absolute hidden rounded-full object-cover shadow-lg ring-4 ring-white lg:block ${['-left-10 top-8 size-36', '-right-12 top-6 size-44'][i]}`} />)}
            <div className="relative text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Your family recipe box</p>
              <h1 className="mx-auto mt-3 max-w-3xl font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-5xl lg:text-6xl">{category === 'Favorites' ? 'Your favorites.' : 'Home cooking, kept close to home.'}</h1>
              <p className="mx-auto mt-4 max-w-md text-sm font-medium text-foreground sm:text-base">Browse through {recipes.length} tried-and-true recipes.</p>
              <label className="mx-auto mt-6 flex h-14 max-w-xl items-center gap-3 rounded-full border border-border bg-card px-5 text-muted-foreground shadow-sm focus-within:border-primary"><Search className="size-5 shrink-0" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Try: chicken broth Instant Pot" aria-label="Search recipes by name, ingredient or tag" className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground" />{search && <button aria-label="Clear search" onClick={() => setSearch('')}><X className="size-4" /></button>}</label>
              <p className="mt-2 text-xs text-muted-foreground">Ingredients, tags and dish names all count.</p>
              <button onClick={() => document.getElementById('all-recipes')?.scrollIntoView({ behavior: 'smooth' })} className="mt-5 rounded-xl rounded-br-3xl bg-primary px-7 py-3 text-xs font-bold uppercase tracking-wide text-primary-foreground">More recipes</button>
            </div>
            {showFeatured && <div className="relative mt-10 grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
              {featured.map(recipe => <RecipeCard key={recipe.slug} recipe={recipe} onSelect={() => { setSelectedRecipe(recipe); window.scrollTo({ top: 0 }) }} />)}
            </div>}
          </section>
          <div id="all-recipes" className="mt-9 flex scroll-mt-6 items-end justify-between"><h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">{words.length ? 'Matches' : category === 'All recipes' ? 'All recipes' : categoryMenuLabel(category)}</h2><span className="pb-1 text-xs text-muted-foreground">{filtered.length} recipes</span></div>
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter by tag">
            <button onClick={() => setTag('')} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${!tag ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:border-primary/50'}`}>All</button>
            {(showAllTags ? tags : quickTags).map(item => <button key={item} onClick={() => setTag(tag === item ? '' : item)} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${tag === item ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:border-primary/50'}`}>{item}</button>)}
            <button onClick={() => setShowAllTags(!showAllTags)} className="rounded-full px-3 py-2 text-xs font-semibold text-primary underline decoration-primary/40 underline-offset-4">{showAllTags ? 'Fewer filters' : 'All tags +'}</button>
          </div>
        </header>
        <section className="mx-auto mt-6 grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2 2xl:grid-cols-3 max-w-[1280px] px-1 py-2" aria-label="Recipes">
          {filtered.map(({ recipe }) => <RecipeCard key={recipe.name} recipe={recipe} onSelect={() => { setSelectedRecipe(recipe); window.scrollTo({ top: 0 }) }} />)}
        </section>
        {!!partials.length && <section className="mx-auto mt-10 max-w-[1280px]" aria-label="Close matches">
          <div className="flex items-center gap-2"><Sparkles className="size-4 text-primary" /><h2 className="font-serif text-xl font-semibold">Close matches</h2></div>
          <p className="mt-1 text-sm text-muted-foreground">Missing just a word or two from your search.</p>
          <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2 2xl:grid-cols-3">
            {partials.map(({ recipe, missing }) => <RecipeCard key={recipe.name} recipe={recipe} note={`Missing: ${missing.join(', ')}`} onSelect={() => { setSelectedRecipe(recipe); window.scrollTo({ top: 0 }) }} />)}
          </div>
        </section>}
        {!filtered.length && !partials.length && <div className="mx-auto mt-10 max-w-[1280px] rounded-xl border border-border px-6 py-14 text-center"><Search className="mx-auto size-6 text-muted-foreground" /><p className="mt-3 text-sm text-muted-foreground">{category === 'Favorites' && !search && !tag ? 'No favorites yet. Tap the heart on a recipe to save it here.' : 'No recipes found. Try another search or filter.'}</p></div>}
        <footer className="mx-auto mt-12 max-w-[1280px] border-t border-border pt-5 text-center text-xs text-muted-foreground">Good food, no fuss. A little recipe box for your kitchen.</footer>
      </div>
    </div>
  </main>
}
