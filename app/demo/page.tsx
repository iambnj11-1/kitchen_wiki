'use client'

import { useEffect, useState } from 'react'
import { ListScreen } from '@/components/hub/list-screen'
import { PlanPage } from '@/components/hub/plan-screen'

/** Public sample of Lists and Meal Plan. Runs in the browser with sample data. Nothing is saved and no login is needed. */
export default function DemoPage() {
  const [tab, setTab] = useState<'list' | 'plan' | null>(null)
  useEffect(() => { setTab(new URLSearchParams(window.location.search).get('tab') === 'plan' ? 'plan' : 'list') }, [])
  if (!tab) return null
  return tab === 'plan' ? <PlanPage demo /> : <ListScreen demo />
}
