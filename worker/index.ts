// Members-area API for Kitchen Wiki. Static pages are served by the assets binding;
// only /api/* reaches this Worker (see run_worker_first in wrangler.jsonc).
import { AISLES, SLOTS, norm } from '../lib/hub-shared'
import recipeData from '../data/recipes.json'

interface Env {
  DB: D1Database
  ASSETS: Fetcher
  TEAM_DOMAIN: string // e.g. yourteam.cloudflareaccess.com
  POLICY_AUD: string // Application Audience (AUD) tag from the Access application
  DEV_USER?: string // local testing only: acts as this signed-in email
  ANTHROPIC_API_KEY?: string // secret, set in the Cloudflare dashboard
  AI_MODEL?: string
  AI_URL?: string // local testing only
}

// ---------- Cook with a persona ----------
const DAILY_AI_CAP = 150
type R = { slug: string; name: string; category?: string; tags?: string[]; time?: string; difficulty?: string; calories?: number; ingredients?: { name: string }[] }
/** One short line per recipe so the whole library fits in the prompt for a fraction of a cent. */
const LIBRARY = ((Array.isArray(recipeData) ? recipeData : (recipeData as { recipes: R[] }).recipes) as R[])
  .map(r => `${r.slug} | ${r.name} | ${r.category ?? ''} | ${(r.tags ?? []).join(', ')} | ${r.time ?? ''}${r.calories ? ` | ${r.calories} cal` : ''} | ${(r.ingredients ?? []).map(i => i.name).slice(0, 14).join('; ')}`)
  .join('\n')

const APP_RULES = `You are running inside the Kitchen Wiki family app, chatting on a phone. Keep replies short and easy to scan: short paragraphs, simple lists, no tables, no headings larger than bold text.

The family's recipe library is listed below, one recipe per line as: slug | name | category | tags | time | ingredients. Prefer recipes from the library. When you suggest or point to one, write its slug in double square brackets right after the name, like Arroz con Pollo [[arroz-con-pollo]], so the app can link it. Only use slugs from the list. If you suggest something that is not in the library, label it "new idea" and do not give it a slug.\n\nSome library recipes are only parts of a meal (categories Condiments & Sauces, Sides, Snacks, Beverages). Never present one of those as the whole dinner. When a meal is built from parts, name the meal as a plan (for example taco night) and list each library recipe it uses by name with its own link, plus anything else it needs. Ignore recipes in the category Home & Non-Food; they are not cooking.

When your reply includes groceries the family would still need to buy, finish with one final line in exactly this form (the app turns it into an Add to List button and hides the line): <shopping>item one, item two, item three</shopping>. Leave it out when nothing needs buying.

Follow your own workflow exactly as written. Where it says to wait for the family's choice before going further, wait.`

async function cook(req: Request, env: Env, db: D1Database): Promise<Response> {
  if (!env.ANTHROPIC_API_KEY) return bad('The cooking assistant is not set up yet.', 503)
  const b = await body(req)
  const slug = b ? str(b.persona, 40) : ''
  const raw = b && Array.isArray(b.messages) ? b.messages : []
  const messages = raw.slice(-20).map(m => m as { role?: unknown; content?: unknown })
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role as 'user' | 'assistant', content: (m.content as string).slice(0, 4000) }))
  if (!slug || !messages.length || messages[messages.length - 1].role !== 'user') return bad('Bad request')
  const persona = await db.prepare('SELECT name, prompt FROM personas WHERE slug = ?').bind(slug).first<{ name: string; prompt: string }>()
  if (!persona) return bad('Unknown cook', 404)

  const day = new Date().toISOString().slice(0, 10)
  const used = await db.prepare('INSERT INTO ai_usage (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1 RETURNING n').bind(day).first<{ n: number }>()
  if ((used?.n ?? 0) > DAILY_AI_CAP) return bad('Daily limit reached for the cooking assistant. Try again tomorrow.', 429)

  let res: Response
  try {
    res = await fetch(env.AI_URL || 'https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: env.AI_MODEL || 'claude-haiku-5-5',
        max_tokens: 1800,
        system: [{ type: 'text', text: `${persona.prompt}\n\n${APP_RULES}\n\nLIBRARY:\n${LIBRARY}`, cache_control: { type: 'ephemeral' } }],
        messages,
      }),
    })
  } catch { return bad('Could not reach the cooking assistant. Try again.', 502) }
  if (!res.ok) return bad(res.status === 401 ? 'The cooking assistant key was not accepted.' : res.status === 429 ? 'The cooking assistant is busy. Try again in a minute.' : 'The cooking assistant had a problem. Try again.', 502)
  const out = (await res.json()) as { content?: { type: string; text?: string }[] }
  const reply = (out.content ?? []).filter(c => c.type === 'text').map(c => c.text ?? '').join('').trim()
  return reply ? json({ reply }) : bad('The cooking assistant sent an empty answer. Try again.', 502)
}

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
const bad = (msg: string, status = 400) => json({ error: msg }, status)

// ---------- Cloudflare Access JWT check ----------
type Jwk = JsonWebKey & { kid: string }
let jwksCache: { at: number; keys: Jwk[] } | null = null

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const parseJson = (bytes: Uint8Array) => JSON.parse(new TextDecoder().decode(bytes))

async function getKeys(team: string, force = false): Promise<Jwk[]> {
  if (!force && jwksCache && Date.now() - jwksCache.at < 3600_000) return jwksCache.keys
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`)
  if (!res.ok) throw new Error('certs')
  const body = (await res.json()) as { keys: Jwk[] }
  jwksCache = { at: Date.now(), keys: body.keys }
  return body.keys
}

/** Returns the signed-in email, or null. Never trusts a plain header: the Access JWT signature, audience, issuer and expiry are all checked. */
async function whoIs(req: Request, env: Env): Promise<string | null> {
  if (env.DEV_USER) return env.DEV_USER
  if (!env.TEAM_DOMAIN || !env.POLICY_AUD) return null
  const token = req.headers.get('Cf-Access-Jwt-Assertion')
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const header = parseJson(b64url(parts[0])) as { kid?: string; alg?: string }
    const claims = parseJson(b64url(parts[1])) as { aud?: string[] | string; iss?: string; exp?: number; email?: string }
    if (header.alg !== 'RS256') return null
    let keys = await getKeys(env.TEAM_DOMAIN)
    let jwk = keys.find(k => k.kid === header.kid)
    if (!jwk) { keys = await getKeys(env.TEAM_DOMAIN, true); jwk = keys.find(k => k.kid === header.kid) }
    if (!jwk) return null
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`))
    if (!ok) return null
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
    if (!aud.includes(env.POLICY_AUD)) return null
    if (claims.iss !== `https://${env.TEAM_DOMAIN}`) return null
    if (!claims.exp || claims.exp * 1000 < Date.now()) return null
    return claims.email ? claims.email.toLowerCase() : null
  } catch { return null }
}

// ---------- helpers ----------
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const aisleOk = (a: string, flat: boolean) => flat ? a === '' : (AISLES as readonly string[]).includes(a)
const bump = (db: D1Database) => db.prepare('UPDATE meta SET version = version + 1 WHERE id = 1')

async function body(req: Request): Promise<Record<string, unknown> | null> {
  try { const v = await req.json(); return v && typeof v === 'object' ? (v as Record<string, unknown>) : null } catch { return null }
}

async function storeOf(db: D1Database, id: unknown) {
  if (typeof id !== 'number') return null
  return db.prepare('SELECT id, name, flat FROM stores WHERE id = ?').bind(id).first<{ id: number; name: string; flat: number }>()
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req)
    const email = await whoIs(req, env)
    if (!email) return bad('Not signed in', 401)
    const db = env.DB
    const path = url.pathname.slice(5).replace(/\/$/, '')
    const method = req.method

    // Cheap poll: one row read. Clients refetch the full state only when this changes.
    if (path === 'version' && method === 'GET') {
      const r = await db.prepare('SELECT version FROM meta WHERE id = 1').first<{ version: number }>()
      return json({ version: r?.version ?? 0 })
    }

    if (path === 'state' && method === 'GET') {
      const from = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('from') ?? '') ? url.searchParams.get('from')! : '0000-00-00'
      const [stores, items, aisles, plan, history, meta] = await db.batch([
        db.prepare('SELECT id, name, flat FROM stores ORDER BY sort, id'),
        db.prepare('SELECT id, store_id, name, qty, aisle, recipe, note, added_by, checked FROM items ORDER BY id DESC'),
        db.prepare('SELECT store_id, key, aisle FROM aisle_memory'),
        db.prepare('SELECT date, slot, kind, value FROM plan WHERE date >= ?').bind(from),
        db.prepare('SELECT name FROM history ORDER BY uses DESC, last_used DESC LIMIT 300'),
        db.prepare('SELECT version FROM meta WHERE id = 1'),
      ])
      return json({
        me: email,
        version: (meta.results[0] as { version: number }).version,
        stores: (stores.results as { id: number; name: string; flat: number }[]).map(s => ({ id: s.id, name: s.name, flat: !!s.flat })),
        items: (items.results as { id: number; store_id: number; name: string; qty: string; aisle: string; recipe: string | null; note: string; added_by: string; checked: number }[]).map(i => ({ id: i.id, note: i.note, storeId: i.store_id, name: i.name, qty: i.qty, aisle: i.aisle, recipe: i.recipe, by: i.added_by, checked: !!i.checked })),
        aisles: Object.fromEntries((aisles.results as { store_id: number; key: string; aisle: string }[]).map(a => [`${a.store_id}|${a.key}`, a.aisle])),
        plan: (plan.results as { date: string; slot: string; kind: string; value: string }[]).map(p => ({ date: p.date, slot: p.slot, kind: p.kind, value: p.value })),
        history: (history.results as { name: string }[]).map(h => h.name),
      })
    }

    if (path === 'items' && method === 'POST') {
      const b = await body(req)
      if (!b) return bad('Bad request')
      const store = await storeOf(db, b.storeId)
      if (!store) return bad('Unknown list', 404)
      const raw = Array.isArray(b.items) ? b.items : [b]
      if (raw.length < 1 || raw.length > 100) return bad('Between 1 and 100 items')
      const now = Date.now()
      const stmts: D1PreparedStatement[] = []
      for (const r of raw as Record<string, unknown>[]) {
        const name = str(r.name, 120)
        if (!name) return bad('Item needs a name')
        const aisle = str(r.aisle, 40)
        if (!aisleOk(aisle, !!store.flat)) return bad('Unknown aisle')
        stmts.push(db.prepare('INSERT INTO items (store_id, name, qty, aisle, recipe, added_by, checked, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)').bind(store.id, name, str(r.qty, 60), aisle, str(r.recipe, 120) || null, email, now))
        stmts.push(db.prepare('INSERT INTO history (name, uses, last_used) VALUES (?, 1, ?) ON CONFLICT(name) DO UPDATE SET uses = uses + 1, last_used = excluded.last_used').bind(name.slice(0, 120), now))
      }
      stmts.push(bump(db))
      await db.batch(stmts)
      return json({ ok: true })
    }

    const itemMatch = path.match(/^items\/(\d+)$/)
    if (itemMatch && method === 'PATCH') {
      const id = Number(itemMatch[1])
      const b = await body(req)
      if (!b) return bad('Bad request')
      const item = await db.prepare('SELECT i.id, i.name, i.store_id, s.flat FROM items i JOIN stores s ON s.id = i.store_id WHERE i.id = ?').bind(id).first<{ id: number; name: string; store_id: number; flat: number }>()
      if (!item) return bad('Not found', 404)
      const stmts: D1PreparedStatement[] = []
      if (typeof b.checked === 'boolean') stmts.push(db.prepare('UPDATE items SET checked = ? WHERE id = ?').bind(b.checked ? 1 : 0, id))
      if (typeof b.note === 'string') stmts.push(db.prepare('UPDATE items SET note = ? WHERE id = ?').bind(str(b.note, 200), id))
      if (typeof b.aisle === 'string') {
        const aisle = str(b.aisle, 40)
        if (item.flat || !aisleOk(aisle, false)) return bad('Unknown aisle')
        stmts.push(db.prepare('UPDATE items SET aisle = ? WHERE id = ?').bind(aisle, id))
        const key = norm(item.name)
        if (key) stmts.push(db.prepare('INSERT INTO aisle_memory (store_id, key, aisle) VALUES (?, ?, ?) ON CONFLICT(store_id, key) DO UPDATE SET aisle = excluded.aisle').bind(item.store_id, key, aisle))
      }
      if (!stmts.length) return bad('Nothing to change')
      stmts.push(bump(db))
      await db.batch(stmts)
      return json({ ok: true })
    }
    if (itemMatch && method === 'DELETE') {
      await db.batch([db.prepare('DELETE FROM items WHERE id = ?').bind(Number(itemMatch[1])), bump(db)])
      return json({ ok: true })
    }

    if (path === 'items' && method === 'DELETE') {
      const storeId = Number(url.searchParams.get('storeId'))
      if (!Number.isInteger(storeId) || url.searchParams.get('checked') !== '1') return bad('Bad request')
      await db.batch([db.prepare('DELETE FROM items WHERE store_id = ? AND checked = 1').bind(storeId), bump(db)])
      return json({ ok: true })
    }

    if (path === 'plan' && method === 'PUT') {
      const b = await body(req)
      const date = b ? str(b.date, 10) : ''
      const slot = b ? str(b.slot, 20) : ''
      if (!b || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !(SLOTS as readonly string[]).includes(slot)) return bad('Bad request')
      if (b.entry === null) {
        await db.batch([db.prepare('DELETE FROM plan WHERE date = ? AND slot = ?').bind(date, slot), bump(db)])
        return json({ ok: true })
      }
      const e = b.entry as Record<string, unknown> | undefined
      const kind = e && typeof e.recipe === 'string' ? 'recipe' : e && typeof e.note === 'string' ? 'note' : ''
      const value = e ? str(kind === 'recipe' ? e.recipe : e.note, 160) : ''
      if (!kind || !value) return bad('Bad request')
      await db.batch([db.prepare('INSERT INTO plan (date, slot, kind, value) VALUES (?, ?, ?, ?) ON CONFLICT(date, slot) DO UPDATE SET kind = excluded.kind, value = excluded.value').bind(date, slot, kind, value), bump(db)])
      return json({ ok: true })
    }

    if (path === 'stores' && method === 'POST') {
      const b = await body(req)
      const name = b ? str(b.name, 40) : ''
      if (!b || !name) return bad('List needs a name')
      try {
        await db.batch([db.prepare('INSERT INTO stores (name, flat, sort) VALUES (?, ?, (SELECT COALESCE(MAX(sort), 0) + 1 FROM stores))').bind(name, b.flat ? 1 : 0), bump(db)])
      } catch { return bad('A list with that name already exists', 409) }
      return json({ ok: true })
    }

    if (path === 'personas' && method === 'GET') {
      const rows = await db.prepare('SELECT slug, name, emoji, blurb FROM personas ORDER BY sort, id').all()
      return json({ personas: rows.results })
    }

    if (path === 'cook' && method === 'POST') return cook(req, env, db)

    return bad('Not found', 404)
  },
}
