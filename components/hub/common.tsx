'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Calendar, Clock3, Users, Utensils, X, ShoppingCart, ChefHat, Refrigerator } from 'lucide-react'
import { withBase, type Recipe } from '@/lib/recipes'
import { useFavorites } from '@/lib/favorites'
import { TopNav } from '@/components/top-nav'
import type { HubStatus } from '@/lib/use-hub'

export function Avatar({ who }: { who: string }) {
  const letter = (who.trim()[0] ?? '?').toUpperCase()
  const warm = (who.charCodeAt(0) || 0) % 2 === 0
  return <span aria-label={`Added by ${who}`} title={who} className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${warm ? 'bg-primary text-primary-foreground' : 'bg-[#E9C9B8] text-[#71321d]'}`}>{letter}</span>
}

export function PlatePhoto({ recipe }: { recipe: Recipe }) {
  const [failed, setFailed] = useState(!recipe.photo)
  if (failed) return <span className="flex size-full items-center justify-center bg-[#F2D9C9] text-primary" aria-hidden="true"><Utensils className="size-6" /></span>
  return <img src={withBase(recipe.photo)} alt="" onError={() => setFailed(true)} className="size-full object-cover" />
}

export function RecipeRow({ r, note, onPick }: { r: Recipe; note?: string; onPick: () => void }) {
  return <li><button onClick={onPick} className="flex min-h-[5.5rem] w-full items-center gap-3 rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-3 pl-4 text-left shadow-[0_4px_14px_rgba(80,40,20,0.08)]">
    <span className="min-w-0 flex-1">
      <span className="block font-serif text-base font-semibold leading-snug">{r.name}</span>
      {note && <span className="mt-0.5 block text-xs font-semibold text-primary">{note}</span>}
      <span className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock3 className="size-3.5 text-primary" />{r.time}</span>{!!r.servings && <span className="flex items-center gap-1"><Users className="size-3.5 text-primary" />{r.servings}</span>}</span>
    </span>
    <span className="size-[4.5rem] shrink-0 overflow-hidden rounded-full shadow-md ring-4 ring-card"><PlatePhoto recipe={r} /></span>
  </button></li>
}

/** Bottom sheet: closes on Escape or a tap outside, and stops the page behind it from scrolling. */
export function Sheet({ title, subtitle, label, onClose, children }: { title: string; subtitle?: string; label?: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev }
  }, [onClose])
  return <div className="fixed inset-0 z-50">
    <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-foreground/40" />
    <div role="dialog" aria-modal="true" aria-label={label ?? title} className="sheet-up absolute inset-x-0 bottom-0 mx-auto flex max-h-[90vh] max-w-xl flex-col rounded-t-3xl bg-card shadow-2xl">
      <div className="flex items-center justify-between px-5 pb-2 pt-4"><div className="min-w-0"><h2 className="font-serif text-xl font-semibold">{title}</h2>{subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}</div><button onClick={onClose} aria-label="Close" className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border"><X className="size-4" /></button></div>
      {children}
    </div>
  </div>
}

export function useToast() {
  const [toast, setToast] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const say = (m: string) => { setToast(m); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(''), 2600) }
  const node = toast ? <div role="status" className="fixed bottom-44 left-1/2 z-40 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-foreground px-5 py-2.5 text-center text-sm font-semibold text-background shadow-lg md:bottom-28">{toast}</div> : null
  return { say, node }
}


/** Phone tab bar for the members app. Shown on the recipe pages too, so the same tabs are always at your thumb. */
export function BottomNav({ current }: { current: 'recipes' | 'list' | 'plan' | 'cook' | 'pantry' }) {
  const tab = (active: boolean) => `flex h-16 flex-col items-center justify-center gap-1 text-xs ${active ? 'font-bold text-primary' : 'font-semibold text-muted-foreground'}`
  return <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur md:hidden">
    <div className="mx-auto grid max-w-xl grid-cols-5 pb-[env(safe-area-inset-bottom)]">
      <a href={withBase('/list/')} aria-current={current === 'list' ? 'page' : undefined} className={tab(current === 'list')}><ShoppingCart className="size-5" />Lists</a>
      <a href={withBase('/')} aria-current={current === 'recipes' ? 'page' : undefined} className={tab(current === 'recipes')}><Utensils className="size-5" />Recipes</a>
      <a href={withBase('/plan/')} aria-current={current === 'plan' ? 'page' : undefined} className={tab(current === 'plan')}><Calendar className="size-5" />Meal Plan</a>
      <a href={withBase('/cook/')} aria-current={current === 'cook' ? 'page' : undefined} className={tab(current === 'cook')}><ChefHat className="size-5" />Cook</a>
      <a href={withBase('/pantry/')} aria-current={current === 'pantry' ? 'page' : undefined} className={tab(current === 'pantry')}><Refrigerator className="size-5" />Pantry</a>
    </div>
  </nav>
}

const goHome = () => { window.location.href = withBase('/') }

/** Page frame for the members screens: top menu, phone tabs, and the loading / signed-out / offline states. */
export function HubShell({ current, status, error, hasData, children, demo = false, pending = 0 }: { current: 'list' | 'plan' | 'cook' | 'pantry'; status: HubStatus; error: string; hasData: boolean; children: ReactNode; demo?: boolean; pending?: number }) {
  const { count } = useFavorites()
  const message = (title: string, text: string) => <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-border bg-card px-6 py-10 text-center"><p className="font-serif text-lg font-semibold">{title}</p><p className="mt-2 text-sm text-muted-foreground">{text}</p></div>
  return <main className="min-h-screen bg-card pb-36 text-foreground md:pb-16">
    {demo
      ? <header className="border-b border-border bg-card"><div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3"><a href={withBase('/')} className="font-serif text-xl font-semibold text-primary">Kitchen Wiki</a><div className="flex items-center gap-0.5 rounded-full border border-border p-1 text-[13px] font-bold sm:text-sm">{(['list', 'plan', 'pantry', 'cook'] as const).map(t => <a key={t} href={withBase(`/demo/?tab=${t}`)} aria-current={current === t ? 'page' : undefined} className={`rounded-full px-2.5 py-1.5 sm:px-3.5 ${current === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{t === 'list' ? 'Lists' : t === 'plan' ? 'Plan' : t === 'pantry' ? 'Pantry' : 'Cook'}</a>)}</div></div><p className="bg-accent px-4 py-2 text-center text-xs font-semibold text-primary">Demo with sample data. Tap around, nothing is saved. <a href={withBase('/')} className="underline underline-offset-2">See the recipes</a></p></header>
      : <TopNav category="" favCount={count} onNavigate={goHome} current={current} />}
    {(status === 'offline' && hasData) && <p role="status" className="bg-accent px-4 py-2 text-center text-xs font-semibold text-primary">{pending ? `Offline. ${pending} ${pending === 1 ? 'change' : 'changes'} will sync when you're back online.` : 'Offline. Trying again…'}</p>}
    {(status !== 'offline' && pending > 0 && hasData) && <p role="status" className="bg-accent px-4 py-2 text-center text-xs font-semibold text-primary">Syncing {pending} {pending === 1 ? 'change' : 'changes'}…</p>}
    {error && <p role="alert" className="bg-accent px-4 py-2 text-center text-xs font-semibold text-primary">{error}</p>}
    {status === 'loading' && !hasData && message('Loading…', 'Getting your lists.')}
    {status === 'signedout' && message('Please sign in', 'This part of Kitchen Wiki is for members. Reload the page to sign in.')}
    {status === 'unavailable' && message('Not available on this site', 'Lists and the meal plan run on the members version of Kitchen Wiki. This copy of the site only has the recipes.')}
    {status === 'offline' && !hasData && message("Can't reach the server", 'Check your connection. This page will keep trying.')}
    {hasData && children}
    {!demo && <BottomNav current={current} />}
  </main>
}
