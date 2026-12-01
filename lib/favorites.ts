'use client'

import { useSyncExternalStore } from 'react'

// Favorites are saved in this browser (localStorage), shared by the card hearts,
// the "Save recipe" button and the Favorites menu entry.
const KEY = 'kitchen-wiki-favorites'
const empty: string[] = []
let cache: string[] | null = null
const listeners = new Set<() => void>()

const read = (): string[] => {
  try {
    const raw = window.localStorage.getItem(KEY)
    const value = raw ? JSON.parse(raw) : []
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

const getSnapshot = () => (cache === null ? (cache = read()) : cache)

const subscribe = (callback: () => void) => {
  listeners.add(callback)
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) { cache = null; callback() }
  }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(callback); window.removeEventListener('storage', onStorage) }
}

const write = (next: string[]) => {
  cache = next
  try { window.localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode: keep in memory only */ }
  listeners.forEach(listener => listener())
}

export function useFavorites() {
  const slugs = useSyncExternalStore(subscribe, getSnapshot, () => empty)
  return {
    slugs,
    count: slugs.length,
    has: (slug: string) => slugs.includes(slug),
    toggle: (slug: string) => write(slugs.includes(slug) ? slugs.filter(item => item !== slug) : [...slugs, slug]),
  }
}
