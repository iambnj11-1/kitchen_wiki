'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, ShoppingCart, SquarePen } from 'lucide-react'
import { recipes, withBase } from '@/lib/recipes'
import { useHub } from '@/lib/use-hub'
import { DEMO_COOK, demoCookReply } from '@/lib/demo-api'
import { HubShell, Sheet, useToast } from '@/components/hub/common'

type Persona = { slug: string; name: string; emoji: string; blurb: string }
type Msg = { role: 'user' | 'assistant'; content: string }

const KEY = (slug: string) => `kw-cook-v1:${slug}`
const STARTERS = ['Three quick, veggie-forward dinners for tonight', 'Here is what we have in the fridge: ', 'Rate a meal we made']

const SHOPPING = /<shopping>([\s\S]*?)<\/shopping>/i
const shoppingOf = (t: string) => (SHOPPING.exec(t)?.[1] ?? '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 30)
const clean = (t: string) => t.replace(SHOPPING, '').replace(/<shopping>[\s\S]*$/i, '').trim()

/** Inline text: **bold** and [[recipe-slug]] links. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[\[[a-z0-9-]+\]\])/g).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    const m = /^\[\[([a-z0-9-]+)\]\]$/.exec(part)
    if (m) {
      const r = recipes.find(x => x.slug === m[1])
      return r ? <a key={i} href={withBase(`/#${r.slug}`)} className="inline-block max-w-full truncate rounded-full bg-accent px-2.5 py-0.5 align-bottom text-[13px] font-bold text-primary no-underline">{r.name} ›</a> : null
    }
    return part
  })
}

type Item = { text: string; desc: string[]; subs: string[] }
type Block = { kind: 'p'; text: string } | { kind: 'ul' | 'ol'; start: number; items: Item[] }
const NUM = /^(\s*)(\d+)[.)]\s+(.*)$/
const BUL = /^(\s*)[-*•]\s+(.*)$/

/** Turns the reply into paragraphs and lists. A numbered idea keeps its own description and bullets together. */
function parse(text: string): Block[] {
  const blocks: Block[] = []
  let para: string[] = []
  let item: Item | null = null // the numbered idea we are inside
  let gap = false
  const flush = () => { if (para.length) blocks.push({ kind: 'p', text: para.join('\n') }); para = [] }
  for (const line of clean(text).split('\n')) {
    if (!line.trim()) { gap = true; flush(); continue }
    const n = NUM.exec(line), u = BUL.exec(line)
    const last = blocks[blocks.length - 1]
    if (n) {
      flush()
      item = { text: n[3], desc: [], subs: [] }
      if (last?.kind === 'ol') last.items.push(item)
      else blocks.push({ kind: 'ol', start: Number(n[2]), items: [item] })
    } else if (u) {
      flush()
      if (item && (u[1].length > 0 || !gap || last?.kind === 'ol')) item.subs.push(u[2])
      else {
        item = null
        if (last?.kind === 'ul') last.items.push({ text: u[2], desc: [], subs: [] })
        else blocks.push({ kind: 'ul', start: 1, items: [{ text: u[2], desc: [], subs: [] }] })
      }
    } else if (item && (!gap || /^\s/.test(line))) item.desc.push(line.trim())
    else { item = null; para.push(line) }
    gap = false
  }
  flush()
  return blocks
}

function Body({ text }: { text: string }) {
  return <>{parse(text).map((b, i) => {
    if (b.kind === 'p') return <p key={i} className="my-2 first:mt-0 last:mb-0">{b.text.split('\n').map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l)}</span>)}</p>
    const Tag = b.kind
    return <Tag key={i} start={b.kind === 'ol' ? b.start : undefined} className={`my-2 space-y-2.5 pl-5 ${b.kind === 'ol' ? 'list-decimal' : 'list-disc'}`}>{b.items.map((it, j) => <li key={j}>{inline(it.text)}{it.desc.map((d, k) => <span key={k} className="mt-0.5 block text-[14px] text-muted-foreground">{inline(d)}</span>)}{it.subs.length > 0 && <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[14px] text-muted-foreground">{it.subs.map((x, k) => <li key={k}>{inline(x)}</li>)}</ul>}</li>)}</Tag>
  })}</>
}

export function CookPage({ demo = false }: { demo?: boolean }) {
  const { state, status, pending, error, actions } = useHub(demo)
  const [personas, setPersonas] = useState<Persona[] | null>(null)
  const [pick, setPick] = useState<string>('')
  useEffect(() => {
    if (demo) { setPersonas([DEMO_COOK]); setPick(DEMO_COOK.slug); return }
    fetch('/api/personas').then(r => r.json()).then((d: { personas?: Persona[] }) => { setPersonas(d.personas ?? []); if (d.personas?.length === 1) setPick(d.personas[0].slug) }).catch(() => setPersonas([]))
  }, [demo])
  const persona = personas?.find(p => p.slug === pick)
  return <HubShell current="cook" status={status} pending={pending} error={error} hasData={!!state} demo={demo}>
    {state && personas && (persona
      ? <Chat key={persona.slug} demo={demo} persona={persona} stores={state.stores} actions={actions} onSwitch={personas.length > 1 ? () => setPick('') : undefined} />
      : <div className="mx-auto max-w-xl px-4 pt-8">
          <h1 className="font-serif text-2xl font-semibold">Who is cooking with you?</h1>
          {personas.length === 0 && <p className="mt-4 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">No cooks are set up yet.</p>}
          <ul className="mt-4 space-y-3">{personas.map(p => <li key={p.slug}><button onClick={() => setPick(p.slug)} className="flex w-full items-center gap-4 rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-4 text-left shadow-[0_4px_14px_rgba(80,40,20,0.08)]"><span className="text-3xl">{p.emoji}</span><span><span className="block font-serif text-lg font-semibold">{p.name}</span><span className="block text-sm text-muted-foreground">{p.blurb}</span></span></button></li>)}</ul>
        </div>)}
  </HubShell>
}

function Chat({ demo, persona, stores, actions, onSwitch }: { demo: boolean; persona: Persona; stores: { id: number; name: string }[]; actions: ReturnType<typeof useHub>['actions']; onSwitch?: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [buying, setBuying] = useState<string[] | null>(null)
  const { say, node } = useToast()
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { if (demo) return; try { const raw = localStorage.getItem(KEY(persona.slug)); if (raw) setMsgs(JSON.parse(raw) as Msg[]) } catch { /* ignore */ } }, [persona.slug, demo])
  useEffect(() => { if (!demo) { try { localStorage.setItem(KEY(persona.slug), JSON.stringify(msgs.slice(-30))) } catch { /* ignore */ } } end.current?.scrollIntoView({ block: 'end' }) }, [msgs, busy, persona.slug, demo])

  const send = async (content: string) => {
    const t = content.trim()
    if (!t || busy) return
    const next: Msg[] = [...msgs, { role: 'user', content: t }]
    setMsgs(next); setText(''); setErr(''); setBusy(true)
    if (demo) { window.setTimeout(() => { setMsgs([...next, { role: 'assistant', content: demoCookReply(t) }]); setBusy(false) }, 700); return }
    try {
      const res = await fetch('/api/cook', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ persona: persona.slug, messages: next }) })
      const data = (await res.json()) as { reply?: string; error?: string }
      if (!res.ok || !data.reply) setErr(data.error ?? 'Something went wrong. Try again.')
      else setMsgs([...next, { role: 'assistant', content: data.reply }])
    } catch { setErr("Couldn't reach the server. Check your connection.") }
    setBusy(false)
  }

  const lastShopping = useMemo(() => { const m = msgs[msgs.length - 1]; return m?.role === 'assistant' ? shoppingOf(m.content) : [] }, [msgs])

  return <div className="mx-auto max-w-xl px-4 pb-28 pt-4">
    <div className="mb-3 flex items-center justify-between gap-2">
      <button onClick={onSwitch} disabled={!onSwitch} className="flex items-center gap-2 font-serif text-lg font-semibold"><span className="text-2xl">{persona.emoji}</span>{persona.name}</button>
      {msgs.length > 0 && <button onClick={() => { setMsgs([]); setErr('') }} className="flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-bold text-muted-foreground"><SquarePen className="size-3.5" />New chat</button>}
    </div>

    {msgs.length === 0 && <div className="rounded-2xl bg-gradient-to-br from-card to-[#FBEFE6] p-5 shadow-[0_4px_14px_rgba(80,40,20,0.08)]">
      <p className="font-serif text-lg font-semibold">Hi, I'm {persona.name}.</p>
      <p className="mt-1 text-sm text-muted-foreground">{persona.blurb || 'Tell me what you have and I will help you decide what to cook.'}</p>
      <div className="mt-4 flex flex-wrap gap-2">{STARTERS.map(s => <button key={s} onClick={() => (s.endsWith(': ') ? setText(s) : send(s))} className="rounded-full border border-border bg-card px-3.5 py-2 text-left text-[13px] font-semibold">{s.trim().replace(/:$/, '…')}</button>)}</div>
    </div>}

    <ul className="space-y-3">{msgs.map((m, i) => <li key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
      <div className={m.role === 'user' ? 'max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] text-primary-foreground' : 'max-w-full rounded-2xl rounded-bl-md bg-gradient-to-br from-card to-[#FBEFE6] px-4 py-3 text-[15px] leading-relaxed shadow-[0_4px_14px_rgba(80,40,20,0.08)]'}>
        {m.role === 'user' ? m.content : <Body text={m.content} />}
        {m.role === 'assistant' && i === msgs.length - 1 && lastShopping.length > 0 && <button onClick={() => setBuying(lastShopping)} className="mt-3 flex h-10 items-center gap-2 rounded-xl rounded-br-3xl bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground"><ShoppingCart className="size-4" />Add {lastShopping.length} to list</button>}
      </div>
    </li>)}</ul>

    {busy && <p className="mt-3 text-sm font-semibold text-muted-foreground" role="status">{persona.name} is thinking…</p>}
    {err && <p role="alert" className="mt-3 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-primary">{err}</p>}
    {demo && <p className="mb-16 mt-4 text-center text-xs text-muted-foreground">Example answers. The real cooks answer from your pantry and your recipes.</p>}
    <div ref={end} />

    <form onSubmit={e => { e.preventDefault(); send(text) }} className="fixed inset-x-0 bottom-16 z-20 border-t border-border bg-card/95 px-4 py-3 backdrop-blur md:bottom-0">
      <div className="mx-auto flex max-w-xl gap-2">
        <input value={text} onChange={e => setText(e.target.value)} placeholder={`Ask ${persona.name}…`} aria-label={`Message ${persona.name}`} maxLength={1500} className="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-5 text-base outline-none focus:border-primary" />
        <button disabled={busy || !text.trim()} aria-label="Send" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><ArrowUp className="size-5" /></button>
      </div>
    </form>

    {buying && <Sheet title="Add to which list?" label="Add to list" onClose={() => setBuying(null)}>
      <p className="px-5 pb-2 text-sm text-muted-foreground">{buying.join(', ')}</p>
      <ul className="px-3 pb-6">{stores.map(s => <li key={s.id}><button onClick={() => { actions.addItems(s.id, buying.map(name => ({ name, qty: '' }))); say(`Added ${buying.length} to ${s.name}`); setBuying(null) }} className="flex h-12 w-full items-center rounded-xl px-3 text-left text-[15px] font-semibold hover:bg-accent">{s.name}</button></li>)}</ul>
    </Sheet>}
    {node}
  </div>
}
