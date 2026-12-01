// Pulls recipes from the Notion "Kitchen Wiki" database into data/recipes.json
// and downloads their images into public/notion/ (Notion image links expire after ~1 hour).
//
// Needs: NOTION_TOKEN (read-only integration shared with the database).
// Optional: NOTION_DATA_SOURCE_ID, NOTION_DATABASE_ID
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const DATA_SOURCE_ID = process.env.NOTION_DATA_SOURCE_ID || '0078dab0-4262-4f30-b285-33588b4dadc1'
const DATABASE_ID = process.env.NOTION_DATABASE_ID || '6e5f5f7b-fdfc-41cb-b10b-0cdc3dad114d'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// ---------- parsing (pure, testable) ----------

export const slugify = (name) =>
  name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const plain = (rich = []) => rich.map((t) => t.plain_text).join('').trim()
const cleanTag = (t) => (t.startsWith('Quick') ? 'Quick' : t)

// Splits "<b>Title:</b> text" style steps (bold lead-in) into title + text.
function splitStep(rich = []) {
  const first = rich[0]
  if (first?.annotations?.bold) {
    const title = first.plain_text.replace(/[:.\s]+$/, '').trim()
    const text = rich.slice(1).map((t) => t.plain_text).join('').replace(/^[:.\s]+/, '').trim()
    if (title && text) return { title, text }
  }
  const all = plain(rich)
  const m = all.match(/^<b>(.+?)<\/b>:?\s*(.*)$/s) // Notion text typed with literal tags
  if (m) return { title: m[1].replace(/[:.\s]+$/, ''), text: m[2].trim() }
  const words = all.split(/\s+/)
  return { title: words.slice(0, 3).join(' '), text: all }
}

// "1 lb ground beef" -> amount "1 lb", name "ground beef"
const UNITS = 'cups?|c|tbsp|tsp|tablespoons?|teaspoons?|lbs?|pounds?|oz|ounces?|g|kg|ml|l|cans?|jars?|cloves?|stalks?|slices?|pinch|dash|sticks?|packages?|bunch(?:es)?|heads?'
const FRACTION = '[\\d¼½¾⅓⅔⅛]+(?:[\\s/.\\-–][\\d¼½¾⅓⅔⅛]+)*'
const AMOUNT_RE = new RegExp(`^(${FRACTION}(?:\\s*(?:${UNITS})\\b\\.?)?(?:\\s*\\([^)]*\\))?)\\s+(.+)$`, 'i')
export function splitIngredient(line) {
  const m = line.match(AMOUNT_RE)
  return m ? { amount: m[1].trim(), name: m[2].trim() } : { amount: '', name: line.trim() }
}

/** blocks: flat list of Notion block objects (children already inlined for toggles). */
export function parseBlocks(blocks, imageFor) {
  const out = { tagline: '', ingredients: [], steps: [], noteLines: [], stepPhotos: [] }
  let section = 'intro'
  for (const b of blocks) {
    if (b.type === 'heading_1' || b.type === 'heading_2' || b.type === 'heading_3') {
      const h = plain(b[b.type].rich_text).toLowerCase()
      if (h.startsWith('ingredient')) section = 'ingredients'
      else if (/^(steps|directions|method|instructions)/.test(h)) section = 'steps'
      else if (h.startsWith('note') || h.startsWith('tip')) section = 'notes'
      else if (h.includes('photo')) section = 'photos'
      else section = 'other'
      continue
    }
    const rich = b[b.type]?.rich_text
    if (b.type === 'image') {
      const src = imageFor(b)
      if (!src) continue
      const caption = plain(b.image.caption)
      if (section === 'steps' || section === 'photos') out.stepPhotos.push({ src, caption, afterStep: out.steps.length })
      else if (section === 'intro') out.stepPhotos.push({ src, caption, hero: true })
      continue
    }
    if (!rich) continue
    const text = plain(rich)
    if (!text) continue
    if (section === 'intro' && b.type === 'paragraph') out.tagline ||= text
    else if (section === 'ingredients' && (b.type === 'bulleted_list_item' || b.type === 'to_do' || b.type === 'paragraph'))
      out.ingredients.push(splitIngredient(text))
    else if (section === 'steps' && (b.type === 'numbered_list_item' || b.type === 'paragraph' || b.type === 'bulleted_list_item'))
      out.steps.push(splitStep(rich))
    else if (section === 'notes') out.noteLines.push(text)
  }
  return out
}

export function buildRecipe(page, parsed, heroPhoto) {
  const p = page.properties
  const name = plain(p.Name?.title)
  const steps = parsed.steps.map((s) => ({ ...s }))
  // attach photos to the step they follow (an image after step N belongs to step N)
  for (const ph of parsed.stepPhotos.filter((x) => !x.hero)) {
    const idx = Math.min(Math.max(ph.afterStep - 1, 0), steps.length - 1)
    if (idx >= 0) (steps[idx].photos ||= []).push({ src: ph.src, caption: ph.caption })
  }
  const notes = [plain(p.Notes?.rich_text), ...parsed.noteLines].filter(Boolean).join(' ')
  return {
    name,
    slug: slugify(name),
    category: p.Category?.select?.name || 'Mains',
    difficulty: p.Difficulty?.select?.name || 'Easy',
    time: plain(p.Time?.rich_text).replace(/\\~|~/g, '').replace(/\s*\(.*\)\s*$/, '') || '—',
    servings: p.Servings?.number ?? null,
    tags: (p.Tags?.multi_select || []).map((t) => cleanTag(t.name)),
    tagline: parsed.tagline || undefined,
    notes,
    photo: heroPhoto || '',
    ingredients: parsed.ingredients,
    steps,
  }
}

// ---------- Notion API ----------

async function api(token, method, url, body, version = '2022-06-28') {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`https://api.notion.com${url}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Notion-Version': version, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, (Number(res.headers.get('retry-after')) || 2) * 1000))
      continue
    }
    if (!res.ok) throw Object.assign(new Error(`${method} ${url} -> ${res.status} ${await res.text()}`), { status: res.status })
    return res.json()
  }
  throw new Error(`Gave up on ${url} (rate limited)`)
}

async function queryAll(token) {
  const pages = []
  const attempts = [
    ['2025-09-03', `/v1/data_sources/${DATA_SOURCE_ID}/query`],
    ['2022-06-28', `/v1/databases/${DATABASE_ID}/query`],
  ]
  let lastErr
  for (const [version, url] of attempts) {
    try {
      let cursor
      do {
        const r = await api(token, 'POST', url, { page_size: 100, start_cursor: cursor }, version)
        pages.push(...r.results)
        cursor = r.has_more ? r.next_cursor : undefined
      } while (cursor)
      return pages
    } catch (e) {
      lastErr = e
      if (![400, 404].includes(e.status)) throw e
    }
  }
  throw lastErr
}

async function children(token, id) {
  const all = []
  let cursor
  do {
    const r = await api(token, 'GET', `/v1/blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`)
    for (const b of r.results) {
      all.push(b)
      if (b.has_children && !['child_page', 'child_database'].includes(b.type)) all.push(...(await children(token, b.id)))
    }
    cursor = r.has_more ? r.next_cursor : undefined
  } while (cursor)
  return all
}

async function download(url, fallbackExt = '.jpg') {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`image ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const ct = res.headers.get('content-type') || ''
  const ext = ct.includes('png') ? '.png' : ct.includes('webp') ? '.webp' : ct.includes('gif') ? '.gif' : ct.includes('jpeg') ? '.jpg' : fallbackExt
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12)
  const file = `${hash}${ext}`
  await fs.writeFile(path.join(root, 'public/notion', file), buf)
  return `/notion/${file}`
}

async function main() {
  const token = process.env.NOTION_TOKEN
  if (!token) {
    console.log('NOTION_TOKEN not set - leaving data/recipes.json as is (site will use demo recipes if it is empty).')
    return
  }
  await fs.rm(path.join(root, 'public/notion'), { recursive: true, force: true })
  await fs.mkdir(path.join(root, 'public/notion'), { recursive: true })

  const pages = (await queryAll(token)).filter((p) => !p.archived && !p.in_trash)
  console.log(`Found ${pages.length} recipes in Notion`)
  const recipes = []
  for (const page of pages) {
    const blocks = await children(token, page.id)
    // download every image first, then parse
    const saved = new Map()
    for (const b of blocks.filter((x) => x.type === 'image')) {
      const url = b.image.type === 'file' ? b.image.file.url : b.image.external.url
      try { saved.set(b.id, await download(url)) } catch (e) { console.warn(`  skipped an image on "${plain(page.properties.Name.title)}": ${e.message}`) }
    }
    const parsed = parseBlocks(blocks, (b) => saved.get(b.id))
    let hero = parsed.stepPhotos.find((x) => x.hero)?.src
    const coverUrl = page.cover?.type === 'file' ? page.cover.file.url : page.cover?.external?.url
    if (!hero && coverUrl) { try { hero = await download(coverUrl) } catch {} }
    if (!hero) {
      const fileProp = Object.values(page.properties).find((v) => v.type === 'files' && v.files.length)
      const u = fileProp?.files[0]?.type === 'file' ? fileProp.files[0].file.url : fileProp?.files[0]?.external?.url
      if (u) { try { hero = await download(u) } catch {} }
    }
    const recipe = buildRecipe(page, parsed, hero)
    if (!recipe.name) continue
    recipes.push(recipe)
    console.log(`  ${recipe.name}: ${recipe.ingredients.length} ingredients, ${recipe.steps.length} steps, photo ${recipe.photo ? 'yes' : 'no'}`)
  }
  recipes.sort((a, b) => a.name.localeCompare(b.name))
  await fs.writeFile(path.join(root, 'data/recipes.json'), JSON.stringify(recipes, null, 2) + '\n')
  console.log(`Wrote data/recipes.json (${recipes.length} recipes)`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1) })
}
