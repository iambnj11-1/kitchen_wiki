import { withBase } from './recipes'

/** The members app (no base path) links to its own pages. The public copy points the same menu at the sample demo. */
export const IS_MEMBERS = !process.env.NEXT_PUBLIC_BASE_PATH
export const appHref = (tab: 'list' | 'plan' | 'cook' | 'pantry') => (IS_MEMBERS ? withBase(`/${tab}/`) : withBase(`/demo/?tab=${tab}`))
