import { dice, extendIndex, type Matchable, type MatchIndex } from '../voice/match'
import { fold, phonKey, skelKey, soundKey } from '../voice/normalize'
// Universe lookup: one fetch (cached forever by hash), then every spoken word resolves with a single map lookup.
/** A flavour and/or pack size of an item (Maggi -> "Masala 70g"). `en` is always the same as `hinglish`. */
export type UVariant = { id: string; hinglish: string; hi: string; en: string; aliases: string[]; default: boolean; /** old stand-alone item ids this variant replaced (stock/bills made before v6 still land here) */ legacy: string[] }
export type UItem = { id: string; hinglish: string; hi: string; en: string; category: string; unit: string; loose: boolean; brand: string | null; variants: UVariant[]; /** variant that was asked for; the default one when only the item name was said; null if the item has no variants */ variant: UVariant | null }
type PVariant = [string, string, string[]?, string[]?]
type Row = [string, string, string, string, number, number, number, number, string[], number?, PVariant[]?]
/** Unpacked, ready to use: one Row per item (see the file header of scripts/build-universe.mjs for what the file stores). */
export type Packed = { v: number; c: string[]; u: string[]; b: string[]; i: Row[] }
type PName = number[] | [string, string]
/** The file as downloaded (format p2): names are numbers into the word lists e (English) / h (Hindi). */
export type PackedFile = { v: number; p: 2; c: string[]; u: string[]; b: string[]; e: string; h: string; I: string; X: string; t: unknown[][]; i: unknown[][] }
export const norm = (s: string) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '').replace(/(\p{L})\1+/gu, '$1')
/** variant id = slug of its hinglish name (not shipped in the file) */
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '')
// Fields the file leaves out because they can be derived (keeps it small): item id = slug(hinglish), en = hinglish, a size-only variant's Hindi name.
const SZ: Record<string, string> = { g: 'ग्राम', kg: 'किलो', ml: 'मिली', l: 'लीटर', pcs: 'पीस', pc: 'पीस' }
/** "500g" -> "500 ग्राम", "Rs 10" -> "₹10"; null when the name is not only sizes (keep in step with scripts/build-universe.mjs) */
export function autoHi(name: string): string | null {
  const out: string[] = [], t = name.split(' ')
  for (let i = 0; i < t.length; i++) {
    let m
    if (t[i].toLowerCase() === 'rs' && /^\d+$/.test(t[i + 1] ?? '')) { out.push('₹' + t[++i]); continue }
    if ((m = /^(\d+(?:\.\d+)?)(g|kg|ml|l)$/i.exec(t[i]))) { out.push(m[1] + ' ' + SZ[m[2].toLowerCase()]); continue }
    if (/^\d+$/.test(t[i]) && /^(pcs|pc)$/i.test(t[i + 1] ?? '')) { out.push(t[i] + ' ' + SZ.pcs); i++; continue }
    return null
  }
  return out.join(' ')
}
const vhi = (v: PVariant) => v[1] || autoHi(v[0]) || v[0]
/** Aliases of one item: an alias is the name with up to 3 words edited ("2" "4" "1" "e" = word 2 keeps its first 4 and last 1 letters, the middle becomes "e"),
 *  "^" = the name turned one word round, "=text" = written out (keep in step with scripts/build-universe.mjs). */
function aliasesOf(name: string, s: string): string[] {
  if (!s) return []
  const nt = name.toLowerCase().split(' ')
  return s.split('|').map((a) => {
    if (a === '^') return [...nt.slice(1), nt[0]].join(' ')
    if (a[0] === '=') return a.slice(1)
    const t = nt.slice()
    for (const e of a.split(' ')) { const i = e.charCodeAt(0) - 48, p = e.charCodeAt(1) - 48, q = e.charCodeAt(2) - 48; t[i] = nt[i].slice(0, p) + e.slice(3) + (q ? nt[i].slice(nt[i].length - q) : '') }
    return t.join(' ')
  })
}
/** Turns the downloaded file into rows, a slice at a time (so the phone stays smooth); `next()` gives the next row. */
function unpacker(p: PackedFile): () => Row {
  const E = p.e.split('|'), H = p.h.split('|'), I = p.I.split('|'), X = p.X.split('|'), shared: (PVariant[] | undefined)[] = []
  let n = 0, ii = 0, xi = 0
  const words = (x: number[], L: string[]) => { let s = L[x[0]]; for (let k = 1; k < x.length; k++) s += ' ' + L[x[k]]; return s }
  const nm = (x: PName): [string, string] => (typeof x[0] === 'number' ? [words(x as number[], E), words(x as number[], H)] : (x as [string, string]))
  const auto = new Map<string, string | null>()
  const vrow = (x: PName, a = '', leg: string[] = []): PVariant => {
    const [h, hi] = nm(x), al = aliasesOf(h, a)
    let au = auto.get(h); if (au === undefined) auto.set(h, (au = autoHi(h)))
    const v: PVariant = [h, hi === au ? '' : hi]
    if (al.length || leg.length) v.push(al); if (leg.length) v.push(leg)
    return v
  }
  return () => {
    const r = p.i[n++] as [PName, number, number, string, (number | unknown[])?], [h, hi] = nm(r[0]), f = r[1]
    const row: Row = [f & 256 ? I[ii++] : slug(h), h, hi, f & 512 ? X[xi++] : h, f & 31, (f >> 5) & 3, (f >> 7) & 1, r[2] - 1, r[3] ? aliasesOf(h, r[3]) : []]
    const vl = r[4]
    if (!vl) return row
    if (typeof vl === 'number') {
      // lists of variants that many items share (250g / 500g ...) are unpacked once; rows only read them
      const t = p.t[vl - 1] as unknown[]
      row.push(t[0] as number, (shared[vl] ??= t.slice(1).map((e) => vrow(e as PName))))
    } else row.push(vl[0] as number, vl.slice(1).map((e) => vrow((e as unknown[])[0] as PName, (e as unknown[])[1] as string | undefined, (e as unknown[])[2] as string[] | undefined)))
    return row
  }
}
/** Unpack everything at once (tests, scripts). The app uses unpackUniverseAsync. */
export function unpackUniverse(p: PackedFile): Packed {
  const next = unpacker(p), i: Row[] = []
  while (i.length < p.i.length) i.push(next())
  return { v: p.v, c: p.c, u: p.u, b: p.b, i }
}
const yieldNow = (): Promise<void> => { const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler; return s?.yield ? s.yield() : new Promise((r) => setTimeout(r, 0)) }
/** Same, in slices of about 6 ms with a break in between, so opening the app never freezes a cheap phone for one long stretch. */
export async function unpackUniverseAsync(p: PackedFile): Promise<Packed> {
  const next = unpacker(p), i: Row[] = []
  while (i.length < p.i.length) {
    const t0 = performance.now()
    do { for (let k = 0; k < 32 && i.length < p.i.length; k++) i.push(next()) } while (i.length < p.i.length && performance.now() - t0 < 6)
    if (i.length < p.i.length) await yieldNow()
  }
  return { v: p.v, c: p.c, u: p.u, b: p.b, i }
}
let data: Packed | null = null, dataFile: string | null = null
let loading: Promise<Packed> | null = null
let keyMap: Map<string, [number, number][]> | null = null, keyFor: Packed | null = null
const fetchPointer = (): Promise<{ v: number; file: string }> => fetch('/universe/u.json', { cache: 'no-cache' }).then((r) => r.json())
const fetchFile = (file: string): Promise<PackedFile> => fetch(file, { cache: 'force-cache' }).then((r) => r.json())
/** The Universe for the voice matcher: the copy saved on this phone when there is one (instant, works offline), else the network.
 *  Called only when billing needs it, never at app start. */
export function loadUniverse(): Promise<Packed> {
  if (data) return Promise.resolve(data)
  return (loading ??= new Promise<Packed>((ok, fail) => warmUniverse(() => ok(data!), (e) => { loading = null; fail(e) })))
}
const variantsOf = (r: Row): UVariant[] => (r[10] ?? []).map((v, k) => ({ id: slug(v[0]), hinglish: v[0], hi: vhi(v), en: v[0], aliases: v[2] ?? [], default: k === r[9], legacy: v[3] ?? [] }))
/** One Universe item (with the variant that was asked for, default when vi is -1). */
export const universeItem = (d: Packed, n: number, vi = -1): UItem => {
  const r = d.i[n], variants = variantsOf(r)
  const variant = variants.length ? variants[vi >= 0 ? vi : (r[9] ?? 0)] : null
  return { id: r[0], hinglish: r[1], hi: r[2], en: r[3], category: d.c[r[4]], unit: d.u[r[5]], loose: r[6] === 1, brand: r[7] < 0 ? null : d.b[r[7]], variants, variant }
}

// A variant name is "<flavour> <size>" ("Masala 70g"), "<size>" ("750ml", "Rs 10") or just "<flavour>" ("Chicken").
const SIZE = /\b(\d+(?:\.\d+)?)\s?(kg|g|ml|l)\b|\brs (\d+)\b/i
const SIZE_G = new RegExp(SIZE.source, 'gi')
/** size words as people say them: "70g" -> "70 gram", "1L" -> "1 litre", "Rs 10" -> "10 rupaye" */
function sizeForms(tok: string): string[] {
  const m = SIZE.exec(tok); if (!m) return [tok]
  // one spoken form per unit: the matcher's letter-pair scoring already covers gm/gram, kg/kilo, liter/litre, rupee/rupaye (keeps the index small)
  if (m[3]) return [tok, m[3] + ' rupaye', m[3] + ' wala']
  const n = m[1], u = m[2].toLowerCase()
  return [tok, ...(u === 'g' ? [n + ' gram'] : u === 'kg' ? [n + ' kilo'] : u === 'l' ? [n + ' litre'] : [])]
}
/** Per-variant spoken parts, once per item: the full name, the flavour alone and the size alone (each only on the FIRST variant that has it, so "maggi masala" picks the default masala, not a random size). */
function variantForms(r: Row): string[][] {
  const seenFlavour = new Set<string>(), seenSize = new Set<string>()
  return (r[10] ?? []).map((v) => {
    const forms = [v[0], ...(v[2] ?? [])]
    const sizes = [...v[0].matchAll(SIZE_G)].map((m) => m[0])
    const flavour = v[0].replace(SIZE_G, ' ').replace(/\s+/g, ' ').trim()
    if (flavour && sizes.length && !seenFlavour.has(norm(flavour))) { seenFlavour.add(norm(flavour)); forms.push(flavour) }
    if (sizes.length) { const k = norm(sizes.join('')); if (!seenSize.has(k)) { seenSize.add(k); for (const x of sizes) forms.push(...sizeForms(x)) } }
    return forms
  })
}
/** Aliases worth their own index entry: one per distinct pronunciation. A spelling that sounds the same as the name or an earlier alias
 *  ("meda" next to "maida") already scores 0.9+ through the matcher's sound key, so indexing it again only slows every lookup.
 *  (findInUniverse still keeps every spelling in its exact map.) */
const spokenCache = new WeakMap<Row, string[]>()
function spokenAliases(r: Row): string[] {
  let a = spokenCache.get(r); if (a) return a
  const seen = new Set([r[1], r[2], r[3]].map((x) => soundKey(x)))
  spokenCache.set(r, (a = r[8].filter((x) => { const k = soundKey(x); if (seen.has(k)) return false; seen.add(k); return true })))
  return a
}
/** What the item is called when a flavour/size is added: its names plus the 2 shortest aliases that are really another name (not a respelling of the main one). */
const parentNames = (r: Row) => { const f = fold(r[1]); return [...new Set([r[1], r[3], ...r[8].filter((a) => a.length >= 3 && dice(fold(a), f) < 0.6).sort((a, b) => a.length - b.length).slice(0, 2)])] }
/** Spoken phrases that name one variant: "<item> <form>" and "<form> <item>" for each of the item's own names. */
function variantPhrases(parents: string[], forms: string[], lean = false): string[] {
  // "<item> <form>" for every form; "<form> <item>" ("chicken maggi") only for the item's main name and only for the full variant name and
  // flavour words; short aliases ("coke 250ml") get every "<alias> <form>", the longer second name only the full variant name. Keeps the index small and matching fast.
  const out: string[] = []
  // lean (voice index of the other variants): no reversed order and no spoken size words; the matcher's letter-pair scoring covers "280 gram" vs "280g"
  if (lean) forms = forms.filter((f) => !/\d (gram|kilo|litre|rupaye|wala)$/.test(f))
  parents.forEach((p, k) => { for (const f of k === 0 || p.length <= 8 ? forms : forms.slice(0, 1)) { out.push(p + ' ' + f); if (!lean && k === 0 && (f === forms[0] || !/\d/.test(f))) out.push(f + ' ' + p) } })
  return out
}
const formsCache = new WeakMap<Row, string[][]>()
const formsOf = (r: Row) => { let f = formsCache.get(r); if (!f) formsCache.set(r, (f = variantForms(r))); return f }

/** All Universe items matching a spoken/typed name (exact alias, O(1)). Empty if not loaded or unknown.
 *  The item name alone gives the default variant; "<item> <flavour>", "<item> <size>" give that variant (`variant`). */
export function findInUniverse(word: string): UItem[] {
  if (!data) return []
  if (!keyMap || keyFor !== data) {
    keyFor = data; const km = keyMap = new Map()
    const add = (a: string, n: number, vi: number) => { const k = norm(a); if (!k) return; const l = km.get(k); if (!l) km.set(k, [[n, vi]]); else if (!l.some((x: [number, number]) => x[0] === n && x[1] === vi)) l.push([n, vi]) }
    data.i.forEach((r, n) => {
      for (const a of [r[1], r[2], r[3], r[0].replace(/-/g, ' '), ...r[8]]) add(a, n, -1)
      if (!r[10]) return
      const parents = parentNames(r), forms = formsOf(r)
      r[10].forEach((v, k) => { for (const a of variantPhrases(parents, forms[k])) add(a, n, k); add(r[2] + ' ' + vhi(v), n, k) })
    })
  }
  const hit = keyMap.get(norm(word))
  if (!hit) return []
  const seen = new Set<number>(), out: UItem[] = []
  for (const [n, vi] of hit) { if (seen.has(n)) continue; seen.add(n); out.push(universeItem(data, n, vi)) }
  return out
}

/** One thing the voice matcher can match: an item, or one variant of it (see Matchable in voice/match.ts). */
export type UMatchable = Matchable
/** Universe items in the voice matcher's shape (with aliases), to grow the catalogue index.
 *  An item with variants is a FAMILY: the default variant keeps the parent id (u:<item>) and also answers to the bare parent name
 *  ("Maggi" = Maggi Masala 70g); every other variant is its own entry u:<item>:<variant-id> named "<item> <variant>". */
const mm = new WeakMap<Packed, UMatchable[]>()
function buildRow(d: Packed, n: number): UMatchable[] {
    const r = d.i[n], out: UMatchable[] = []
    const base = { unit: d.u[r[5]], loose: r[6] === 1, brand: r[7] < 0 ? null : d.b[r[7]] }
    const vs = r[10]
    if (!vs) { out.push({ id: 'u:' + r[0], hinglish: r[1], hi: r[2], en: r[3], ...base, aliases: spokenAliases(r), rank: n * 1000 }); return out }
    const parents = parentNames(r), forms = formsOf(r), pid = 'u:' + r[0], dflt = r[9] ?? 0
    vs.forEach((v, k) => {
      const names = { hinglish: r[1] + ' ' + v[0], hi: r[2] + ' ' + vhi(v), en: r[3] + ' ' + v[0], rank: n * 1000 + k }
      const aka = (v[3] ?? []).map((x) => 'u:' + x)
      if (k === dflt) out.push({ id: pid, ...names, ...base, aliases: [r[1], r[2], r[3], ...spokenAliases(r), ...variantPhrases(parents, forms[k])], family: pid, variant: v[0], variantHi: vhi(v), generic: [r[1], r[2], r[3], ...r[8]], ...(aka.length ? { aka } : {}) })
      else out.push({ id: pid + ':' + slug(v[0]), ...names, ...base, aliases: variantPhrases(parents.slice(0, 2), forms[k], true), family: pid, variant: v[0], variantHi: vhi(v), ...(aka.length ? { aka } : {}) })
    })
  return out
}
const build = (d: Packed): UMatchable[] => d.i.flatMap((_, n) => buildRow(d, n))
export function universeMatchables(): UMatchable[] {
  if (!data) return []
  let m = mm.get(data); if (!m) mm.set(data, (m = build(data)))
  return m
}
const LS = 'omni-universe-v14'
/** Start-up: use the copy saved on this phone instantly (works offline), refresh in the background. The saved copy is the downloaded file itself
 *  (about a third the size of the unpacked rows), and when its name (= content hash) matches the server's nothing is downloaded or unpacked again. */
export function warmUniverse(onReady: () => void, onFail?: (e: unknown) => void) {
  let cached: Promise<boolean> = Promise.resolve(false), cachedFile: string | null = null
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k?.startsWith('omni-universe-') && k !== LS) localStorage.removeItem(k) } // older versions took 1-2 MB each
    const c = localStorage.getItem(LS)
    if (c && !data) {
      const o = JSON.parse(c) as { f: string; p: PackedFile }
      if (o.p?.p === 2) { cachedFile = o.f; cached = unpackUniverseAsync(o.p).then((d) => { if (!data) { data = d; dataFile = o.f; onReady() } return true }).catch(() => false) }
    }
  } catch { /* storage blocked */ }
  fetchPointer().then(async (m) => {
    if (m.file === (dataFile ?? cachedFile) && await cached) return
    const p = await fetchFile(m.file), d = await unpackUniverseAsync(p)
    data = d; dataFile = m.file
    try { localStorage.setItem(LS, JSON.stringify({ f: m.file, p })) } catch { /* full */ }
    onReady()
  }).catch(async (e) => { if (!(await cached)) onFail?.(e) }) // offline with a saved copy is fine; offline without one is a failure
}

// ---- The big list without indexing all of it (indexing 40,000 entries took about 40 s and 180 MB on a cheap phone) ----
// A small word index over every item finds the few rows that could answer a phrase; only those join the voice matcher's index.

/** Run `step` for 0..n-1 in slices of about 12 ms, so the screen never freezes. */
async function sliced(n: number, step: (i: number) => void, pause = yieldNow) {
  for (let i = 0; i < n;) {
    const t0 = performance.now()
    do { step(i++) } while (i < n && performance.now() - t0 < 12)
    if (i < n) await pause()
  }
}
const wordsIn = (s: string) => s.toLowerCase().split(/[\s()&,+/-]+/).filter(Boolean)
const pairs = (s: string) => { const g = new Set<string>(); for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2)); return g }
const add = <K,>(m: Map<K, number[]>, k: K, v: number) => { const l = m.get(k); if (!l) m.set(k, [v]); else if (l[l.length - 1] !== v) l.push(v) }
const namesOfRow = (r: Row) => [r[1], r[2], r[3], ...r[8]]

export type Finder = {
  /** rows with a name or spelling equal to the phrase */ exact: (p: string) => number[]
  /** rows with a name starting with the phrase's words (several products share a brand word: the owner is then asked) */ starting: (p: string, max: number) => number[]
  /** rows whose words come closest to what was said or typed, best first */ near: (p: string, max: number) => number[]
}
export async function universeFinder(d: Packed): Promise<Finder> {
  const ids = new Map<string, number>(), words: string[] = [], rows: number[][] = [], exact = new Map<string, number[]>()
  const len = new Uint8Array(d.i.length)
  await sliced(d.i.length, (n) => {
    const r = d.i[n], own = namesOfRow(r)
    len[n] = Math.min(255, wordsIn(r[1]).length)
    for (const x of own) add(exact, fold(x), n)
    for (const x of [...own, ...(r[10] ?? []).flatMap((v) => [v[0], v[1] ?? '', ...(v[2] ?? [])])]) for (const w of wordsIn(x)) {
      let i = ids.get(w); if (i === undefined) { ids.set(w, (i = words.length)); words.push(w); rows.push([]) }
      const l = rows[i]; if (l[l.length - 1] !== n) l.push(n)
    }
  })
  const byPhon = new Map<string, number[]>(), bySkel = new Map<string, number[]>(), byPair = new Map<string, number[]>()
  const size = new Uint8Array(words.length)
  await sliced(words.length, (i) => {
    const k = phonKey(words[i]); if (!k) return
    add(byPhon, k, i); const sk = skelKey(k); if (sk.length >= 3) add(bySkel, sk, i)
    const g = pairs(k); size[i] = Math.min(255, g.size)
    for (const x of g) add(byPair, x, i)
  })
  /** words of the list that could be this spoken word -> how alike (0..1) */
  const alike = (q: string) => {
    const out = new Map<number, number>(), put = (i: number, s: number) => { if (s > (out.get(i) ?? 0)) out.set(i, s) }
    const own = ids.get(q); if (own !== undefined) put(own, 1)
    const k = phonKey(q)
    for (const i of byPhon.get(k) ?? []) put(i, 0.95)
    const g = pairs(k), hits = new Map<number, number>()
    for (const x of g) for (const i of byPair.get(x) ?? []) hits.set(i, (hits.get(i) ?? 0) + 1)
    for (const [i, h] of hits) { const s = (2 * h) / (g.size + size[i]); if (s >= 0.6) put(i, s * 0.9) }
    const sk = skelKey(k); if (sk.length >= 3) for (const i of bySkel.get(sk) ?? []) put(i, 0.7)
    if (q.length >= 3) for (let i = 0; i < words.length; i++) if (words[i].startsWith(q)) put(i, 0.8) // half-typed word
    return out
  }
  const score = new Float32Array(d.i.length), one = new Float32Array(d.i.length)
  return {
    exact: (p) => exact.get(fold(p)) ?? [],
    starting: (p, max) => {
      const w = wordsIn(p)[0], i = w === undefined ? undefined : ids.get(w), out: number[] = []
      for (const n of i === undefined ? [] : rows[i]) { if (namesOfRow(d.i[n]).some((x) => x.toLowerCase().startsWith(p + ' '))) out.push(n); if (out.length >= max) break }
      return out
    },
    near: (p, max) => {
      const said = wordsIn(p), touched: number[] = []
      // "parle g" may be written "parleg" in the list, and the other way round
      const asked = said.length > 1 && said.length < 4 ? [...said, said.join('')] : said
      for (const q of asked) {
        const here: number[] = []
        for (const [i, s] of alike(q)) {
          const v = s * Math.log(1 + d.i.length / rows[i].length) // a rare word tells more than "masala"
          for (const n of rows[i]) { if (one[n] === 0) here.push(n); if (v > one[n]) one[n] = v }
        }
        for (const n of here) { if (score[n] === 0) touched.push(n); score[n] += one[n]; one[n] = 0 }
      }
      const out = touched.sort((a, b) => score[b] - score[a] || len[a] - len[b] || a - b).slice(0, max)
      for (const n of touched) score[n] = 0
      return out
    },
  }
}

/** Joins big-list items to the voice index only when needed. `keep` drops what the shop's list already has, `dress` adds the shop's row and price. */
export function lazyUniverse(d: Packed, find: Finder, index: MatchIndex, byMatchId: Map<string, Matchable>, keep: (m: UMatchable) => boolean, dress: (m: UMatchable) => UMatchable) {
  const done = new Uint8Array(d.i.length), asked = new Set<string>()
  let byId: Map<string, number> | null = null
  const addRows = (ns: number[]) => {
    const fresh: UMatchable[] = []
    for (const n of ns) if (!done[n]) { done[n] = 1; for (const m of buildRow(d, n)) if (keep(m)) fresh.push(dress(m)) }
    if (!fresh.length) return false
    extendIndex(index, fresh); for (const m of fresh) byMatchId.set(m.id, m)
    return true
  }
  /** rows holding these matcher ids ("u:maggi-70:oats", old ids too) */
  const rowsOf = (matchIds: Iterable<string>) => {
    if (!byId) { byId = new Map(); for (let n = 0; n < d.i.length; n++) { byId.set(d.i[n][0], n); for (const v of d.i[n][10] ?? []) for (const old of v[3] ?? []) byId.set(old, n) } }
    const out: number[] = []
    for (const id of matchIds) { const n = id.startsWith('u:') ? byId.get(id.split(':')[1]) : undefined; if (n !== undefined) out.push(n) }
    return out
  }
  index.more = (p, best) => {
    if (asked.has(p)) return false
    asked.add(p)
    const ns = [...find.exact(p), ...find.starting(p, 12), ...(best < 0.99 ? find.near(p, NEAR) : [])]
    return addRows(ns)
  }
  return { addRows, rowsOf,
    // a timer between background slices: scheduler.yield() runs ahead of the screen's own timers, and the screen waited until the whole list was in
    fill: (ns: number[]) => sliced(ns.length, (i) => { addRows([ns[i]]) }, () => new Promise<void>((r) => setTimeout(r, 0))) }
}
const NEAR = 30
