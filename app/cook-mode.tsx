'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, ListChecks, X } from 'lucide-react'
import { withBase, type Ingredient, type Recipe } from '@/lib/recipes'

type Group = { group: string; items: { ingredient: Ingredient; index: number }[] }

export function CookMode({ recipe, groups, checked, onToggle, onClose }: {
  recipe: Recipe
  groups: Group[]
  checked: number[]
  onToggle: (index: number) => void
  onClose: () => void
}) {
  const [step, setStep] = useState(0)
  const [showIngredients, setShowIngredients] = useState(false)
  const touchX = useRef<number | null>(null)
  const total = recipe.steps.length
  const current = recipe.steps[step]
  const last = step === total - 1

  const go = (delta: number) => setStep(value => Math.min(total - 1, Math.max(0, value + delta)))

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = previousOverflow }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the screen awake while cooking (not every browser supports this; it is skipped quietly if not).
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null
    let cancelled = false
    const request = async () => {
      try {
        const wakeLock = (navigator as unknown as { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock
        if (wakeLock && !cancelled) lock = await wakeLock.request('screen')
      } catch {}
    }
    const onVisible = () => { if (document.visibilityState === 'visible') request() }
    request()
    document.addEventListener('visibilitychange', onVisible)
    return () => { cancelled = true; document.removeEventListener('visibilitychange', onVisible); lock?.release().catch(() => {}) }
  }, [])

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchX.current === null) return
    const delta = event.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(delta) > 60) go(delta < 0 ? 1 : -1)
  }

  return <div role="dialog" aria-modal="true" aria-label={`Cook mode: ${recipe.name}`} className="no-print fixed inset-0 z-50 flex flex-col bg-background">
    <header className="flex items-center gap-3 border-b border-border px-4 py-3">
      <button type="button" onClick={onClose} aria-label="Exit cook mode" className="grid size-10 shrink-0 place-items-center rounded-full border border-border"><X className="size-5" /></button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold uppercase tracking-[0.15em] text-primary">Step {step + 1} of {total}</p>
        <p className="truncate font-serif text-base">{recipe.name}</p>
      </div>
      <button type="button" onClick={() => setShowIngredients(true)} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold"><ListChecks className="size-4" />Ingredients</button>
    </header>
    <div className="h-1 bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} /></div>

    <main className="flex-1 overflow-y-auto" onTouchStart={event => { touchX.current = event.touches[0].clientX }} onTouchEnd={onTouchEnd}>
      <div className="mx-auto max-w-2xl px-5 py-6">
        {!!current.photos?.length && <div className="mb-6 space-y-3">
          {current.photos.map(photo => <img key={photo.src} src={withBase(photo.src)} alt={current.title} className="aspect-[4/3] w-full rounded-xl object-cover" />)}
        </div>}
        <h2 className="font-serif text-3xl leading-tight sm:text-4xl">{current.title}</h2>
        {!!current.details?.length && <ol className="mt-4 list-decimal space-y-3 pl-6 text-xl leading-9 marker:font-bold">{current.details.map(line => <li key={line}>{line}</li>)}</ol>}
        {!!current.text && <p className="mt-4 text-xl leading-9">{current.text}</p>}
        {current.callout && <p className="mt-5 rounded-lg bg-accent px-4 py-3 text-lg leading-8"><span className="font-bold text-primary">{current.callout.label}{current.callout.label.endsWith('?') ? '' : ':'}</span> {current.callout.text}</p>}
        {last && !!recipe.closing && <p className="mt-6 text-lg leading-8 text-muted-foreground">{recipe.closing}</p>}
      </div>
    </main>

    <footer className="flex gap-3 border-t border-border px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <button type="button" onClick={() => go(-1)} disabled={step === 0} className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-xl border border-border text-lg font-semibold disabled:opacity-40"><ChevronLeft className="size-5" />Back</button>
      {last
        ? <button type="button" onClick={onClose} className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-lg font-semibold text-primary-foreground"><Check className="size-5" />Done</button>
        : <button type="button" onClick={() => go(1)} className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-lg font-semibold text-primary-foreground">Next<ChevronRight className="size-5" /></button>}
    </footer>

    {showIngredients && <div className="absolute inset-0 z-10 flex flex-col justify-end bg-black/40" onClick={() => setShowIngredients(false)}>
      <div className="max-h-[80%] overflow-y-auto rounded-t-2xl bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]" onClick={event => event.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between"><h3 className="font-serif text-2xl">Ingredients</h3><button type="button" onClick={() => setShowIngredients(false)} className="h-10 rounded-full border border-border px-4 text-sm font-semibold">Close</button></div>
        {groups.map(({ group, items }) => <div key={group || 'all'} className="mb-3">
          {group && <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-primary">{group}</p>}
          <ul>{items.map(({ ingredient, index }) => <li key={index}>
            <button type="button" onClick={() => onToggle(index)} aria-pressed={checked.includes(index)} className="flex w-full items-center gap-3 py-2.5 text-left text-lg">
              <span className={`grid size-6 shrink-0 place-items-center rounded-full border ${checked.includes(index) ? 'border-primary bg-primary text-primary-foreground' : 'border-border'}`}>{checked.includes(index) && <Check className="size-4" />}</span>
              <span className={checked.includes(index) ? 'text-muted-foreground line-through' : ''}><b>{ingredient.amount}</b> {ingredient.name}</span>
            </button>
          </li>)}</ul>
        </div>)}
      </div>
    </div>}
  </div>
}
