// Typo-tolerant matching for the grocery list. Pure functions, no React.

/** Edit distance counting a swapped pair of letters as one edit. */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  }
  return d[a.length][b.length]
}

/** How many wrong letters we forgive in a word of this length. Short words must match exactly. */
export const allowed = (len: number) => (len <= 3 ? 0 : len <= 5 ? 1 : 2)

const words = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean)

/** Closest word in the vocabulary, or null when nothing is close enough. */
export function nearestWord(word: string, vocab: Iterable<string>): string | null {
  let best: string | null = null
  let bestD = allowed(word.length) + 1
  for (const v of vocab) {
    if (Math.abs(v.length - word.length) > 2) continue
    const dist = editDistance(word, v)
    if (dist < bestD) { best = v; bestD = dist }
  }
  return best
}

/** "Did you mean" candidates for a typed item name, best first. Returns nothing when the text already matches a candidate exactly. */
export function didYouMean(input: string, names: string[], limit = 3): string[] {
  const inWords = words(input).filter(w => w.length >= 3)
  if (!inWords.length) return []
  const scored: { name: string; score: number }[] = []
  for (const name of names) {
    const nw = words(name)
    if (!nw.length) continue
    let total = 0
    let ok = true
    const used = new Set<number>()
    for (const w of inWords) {
      let bi = -1
      let bd = allowed(w.length) + 1
      nw.forEach((c, i) => { if (used.has(i)) return; const dist = editDistance(w, c); if (dist < bd) { bd = dist; bi = i } })
      if (bi < 0) { ok = false; break }
      used.add(bi)
      total += bd
    }
    if (!ok) continue
    scored.push({ name, score: total + (nw.length - inWords.length) * 0.1 })
  }
  const exact = scored.some(s => s.score <= 0.05 && words(s.name).length === inWords.length)
  if (exact) return []
  return scored.sort((x, y) => x.score - y.score || x.name.length - y.name.length).slice(0, limit).map(s => s.name)
}
