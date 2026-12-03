'use client'

import { useEffect, useState } from 'react'
import { ListScreen } from '@/components/hub/list-screen'
import { PlanPage } from '@/components/hub/plan-screen'
import { PantryPage } from '@/components/hub/pantry-screen'
import { CookPage } from '@/components/hub/cook-screen'

type Tab = 'list' | 'plan' | 'pantry' | 'cook'
const TABS: Tab[] = ['list', 'plan', 'pantry', 'cook']

/** Public sample of Lists, Meal Plan, Pantry and Cook. Runs in the browser with sample data. Nothing is saved and no login is needed. */
export default function DemoPage() {
  const [tab, setTab] = useState<Tab | null>(null)
  useEffect(() => { const t = new URLSearchParams(window.location.search).get('tab') as Tab; setTab(TABS.includes(t) ? t : 'list') }, [])
  if (!tab) return null
  if (tab === 'plan') return <PlanPage demo />
  if (tab === 'pantry') return <PantryPage demo />
  if (tab === 'cook') return <CookPage demo />
  return <ListScreen demo />
}
