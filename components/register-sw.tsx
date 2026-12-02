'use client'

import { useEffect } from 'react'

/** Turns on offline support on the members site only (the public GitHub copy has a base path and no members area). */
export function RegisterSW() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BASE_PATH || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])
  return null
}
