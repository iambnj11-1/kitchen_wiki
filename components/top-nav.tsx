'use client'

import { useEffect, useState } from 'react'
import { BookOpen, CakeSlice, ChefHat, ChevronDown, CookingPot, CupSoda, Heart, House, Menu, Salad, Soup, Utensils, Wheat, Wrench, X } from 'lucide-react'
import { withBase } from '@/lib/recipes'

export const categoryIcon: Record<string, typeof ChefHat> = {
  'All recipes': BookOpen, Favorites: Heart, Mains: CookingPot, Sides: Salad, 'Condiments & Sauces': Soup,
  'Baked Goods & Breads': Wheat, Desserts: CakeSlice, Beverages: CupSoda, Snacks: Utensils,
  'Techniques & Skills': Wrench, 'Home & Non-Food': House,
}
export const categoryMenuLabel = (item: string) => item === 'Condiments & Sauces' ? 'Sauces' : item === 'Baked Goods & Breads' ? 'Breads' : item === 'Techniques & Skills' ? 'Techniques' : item === 'Home & Non-Food' ? 'Home' : item

const recipeMenu = ['Mains', 'Sides', 'Condiments & Sauces', 'Baked Goods & Breads', 'Desserts', 'Beverages', 'Snacks']

export function TopNav({ category, favCount, onNavigate, current = 'home' }: { category: string; favCount: number; onNavigate: (category: string) => void; current?: 'home' | 'list' | 'plan' | 'cook' | 'pantry' }) {
  const [open, setOpen] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const inRecipes = current === 'home' && (recipeMenu.includes(category) || category === 'Techniques & Skills')
  const link = (active: boolean) => `rounded-full px-3 py-2 text-sm font-semibold transition ${active ? 'text-primary' : 'text-foreground hover:text-primary'}`
  const soon = 'inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-muted-foreground'
  const go = (item: string) => { onNavigate(item); setOpen(false); setMobile(false) }
  const menuItem = (item: string, extra = '') => {
    const Icon = categoryIcon[item] || Utensils
    return <button key={item} role="menuitem" onClick={() => go(item)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-accent ${category === item ? 'font-semibold text-primary' : 'text-foreground'} ${extra}`}><Icon className="size-4" strokeWidth={1.7} />{categoryMenuLabel(item)}</button>
  }
  return <nav aria-label="Main" className={`no-print sticky top-0 z-30 border-b border-border/60 bg-card/90 backdrop-blur transition-shadow duration-300 ${scrolled ? 'shadow-md' : ''}`}>
    <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-4 sm:px-8 md:px-10">
      <button onClick={() => go('All recipes')} className="font-serif text-2xl font-semibold tracking-tight text-primary">Kitchen Wiki</button>
      <div className="hidden items-center gap-1 md:flex">
        <button onClick={() => go('All recipes')} className={link(current === 'home' && category === 'All recipes')}>Home</button>
        <div className="relative">
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" className={`${link(inRecipes)} inline-flex items-center gap-1`}>Recipes<ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} /></button>
          {open && <>
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-10 cursor-default" />
            <div role="menu" className="absolute left-0 top-full z-20 mt-2 w-56 rounded-2xl border border-border bg-card p-2 shadow-lg">
              {recipeMenu.map(item => menuItem(item))}
              <div className="mt-1 border-t border-border pt-1">{menuItem('Techniques & Skills')}</div>
            </div>
          </>}
        </div>
        <a href={withBase('/list/')} aria-current={current === 'list' ? 'page' : undefined} className={link(current === 'list')}>List</a>
        <a href={withBase('/plan/')} aria-current={current === 'plan' ? 'page' : undefined} className={link(current === 'plan')}>Meal Plan</a>
        <a href={withBase('/cook/')} aria-current={current === 'cook' ? 'page' : undefined} className={link(current === 'cook')}>Cook</a>
        <a href={withBase('/pantry/')} aria-current={current === 'pantry' ? 'page' : undefined} className={link(current === 'pantry')}>Pantry</a>
        <span className={soon} title="Coming soon">Pantry<span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">Soon</span></span>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => go('Favorites')} aria-label={`Favorites${favCount ? `, ${favCount} saved` : ''}`} className={`flex h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition ${category === 'Favorites' ? 'border-primary bg-accent text-primary' : 'border-border text-foreground hover:border-primary hover:text-primary'}`}><Heart className={`size-4 ${category === 'Favorites' ? 'fill-primary' : ''}`} />{favCount > 0 && <span>{favCount}</span>}</button>
        <button onClick={() => setMobile(!mobile)} aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} className="flex size-10 items-center justify-center rounded-full border border-border text-foreground md:hidden">{mobile ? <X className="size-5" /> : <Menu className="size-5" />}</button>
      </div>
    </div>
    {mobile && <div className="border-t border-border bg-card px-5 pb-5 pt-3 md:hidden">
      <button onClick={() => go('All recipes')} className={`block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${current === 'home' && category === 'All recipes' ? 'text-primary' : 'text-foreground'}`}>Home</button>
      <p className="px-3 pt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Recipes</p>
      <div role="menu">{recipeMenu.map(item => menuItem(item))}{menuItem('Techniques & Skills')}</div>
      <a href={withBase('/list/')} className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${current === 'list' ? 'text-primary' : 'text-foreground'}`}>List</a>
      <a href={withBase('/plan/')} className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${current === 'plan' ? 'text-primary' : 'text-foreground'}`}>Meal Plan</a>
      <a href={withBase('/cook/')} className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${current === 'cook' ? 'text-primary' : 'text-foreground'}`}>Cook</a>
      <a href={withBase('/pantry/')} className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${current === 'pantry' ? 'text-primary' : 'text-foreground'}`}>Pantry</a>
      <p className="px-3 py-2.5 text-sm font-semibold text-muted-foreground">Pantry <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-primary">Soon</span></p>
    </div>}
  </nav>
}
