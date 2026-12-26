import { useEffect, useMemo, useRef, useState } from 'react'
import { useL, useT, rupees } from '../lib/i18n'
import { tapFx } from '../lib/feedback'
import { useStore } from '../lib/store'
import { supabase } from '../lib/supabase'
import { pickBest } from '../voice/pickBest'
import { listen, speechSupported, type ListenError } from '../lib/speech'
import { hear, hearOn, markClash, record } from '../lib/sarvam'
import { acceptSarvam, bestReading, rulesSure, worthPaying } from '../voice/route'
import { hasSubstance } from '../voice/vad'
import { canUndo } from '../lib/prefs'
import { setJust, undoBill } from '../lib/undo'
import { offlineOk } from '../lib/plan'
import { custLabel, invalidateShop, loadShop, shopNow, type Customer, type Shop, type ShopMatchable } from '../lib/shop'
import { parse, parseItems } from '../voice/parse'
import { tokenize } from '../voice/normalize'
import { askAi, needsAi } from '../voice/ai'
import { billLinePayload, buildDraft, draftTotal, lineFrom, lineTotal, linesReady, dropSaid, mergeSaid, netOf, searchItems, withVariant, type Draft, type Line, customItem, distinctItems, keepDraft, keptDraft, openKept, caseSize, openCases, rememberCase } from '../voice/draft'
import { chooseFlavour, recordSales } from '../voice/flavour'
import { correctionRest, removeRest, isConfirm } from '../voice/correction'
import { command } from '../voice/commands'
import { parse as parseQuestion } from '../lib/assistant'
import { goBack, navigate } from '../lib/router'
import { Pic } from '../ui2/ItemArt'
import { errorFx, successFx } from '../lib/feedback'
import { askText, HomeBtn, LoadError, Sheet, Tap, toast, TopBar, type MicProps } from '../components/ui'
import { enqueueBill, enqueuePay, flushQueue, isOffline, isTmp, newClientKey } from '../lib/offlineQueue'
import { askTwin } from '../lib/twice'
import { NumberSheet } from '../components/Pad'
import { Icon } from '../components/Icon'
import { Done } from '../components/Done'
import { splitQty } from '../voice/typed'
import { billMessage } from '../components/BillCard'
import { UpiQr } from '../components/UpiSheet'
import { splitSize } from '../lib/aisle'
import { keepSize } from '../lib/when'
import { newBillOn } from '../lib/barcode'
import { readCache, writeCache } from '../lib/swr'
import { Scan, ScanIcon } from '../ui2/Scan'
import { Shelf } from '../ui2/Shelf'

type Stage = 'listen' | 'review' | 'done'
type Saved = { kind: 'bill'; billId: string; token: string; queued?: boolean; savedAt: number; total: number; discount: number; phone?: string; fromOrder?: boolean; customer: string | null; pay: string; balance: number | null; unrecorded: boolean; lines: Line[] }
  | { kind: 'stock'; lines: Line[] } | { kind: 'payment'; customer: string; amount: number; balance: number; queued?: boolean }

const unitLabel = (u?: string) => ({ kg: 'kg', g: 'g', l: 'L', ml: 'ml', pc: '', pack: 'pkt' } as Record<string, string>)[u ?? ''] ?? ''
// Item name in the owner's language: catalogue has Hindi / Hinglish / English; the shop's own name wins for Hinglish
// a flavour/size entry is always named in full ("Maggi Masala 70g"); old stored shop names don't know the variant
const itemLabel = (m: ShopMatchable, lang: string) => keepSize(lang === 'hi' ? m.hi : lang === 'en' ? m.en : m.family ? m.hinglish : m.shop?.name ?? m.hinglish)
const varLabel = (m: ShopMatchable, lang: string) => (lang === 'hi' ? m.variantHi : m.variant) ?? ''
/** bill text for WhatsApp, one line per item with flavour/size ("Maggi Masala 70g × 2 = ₹28") */
const billText = (shopName: string, lang: string, total: number, lines: Line[], link: string) =>
  billMessage(shopName, lang, total, lines.filter((l) => l.match).map((l) => ({ name: itemLabel(l.match!, lang), qty: l.qty ?? 0, amount: lineTotal(l) })), link)
const sub1 = (s: string, x: string) => s.replace('{x}', x)

/** v3 footer zone: one 88px row (16 + 56 + 16). Optional teal mic on the left (voice only), the action(s) fill the rest. */
function FlFoot({ mic, children }: { mic?: MicProps; children: React.ReactNode }) {
  const { t } = useT()
  return (
    <div className="fl-foot">
      <div className="fl-r">
        {mic && <Tap className={`fl-mic ${mic.listening ? 'on' : ''}`} onClick={mic.onMic} aria-label={mic.micLabel ?? t('mic')}>
          {mic.listening ? <span className="fl-eq" aria-hidden="true"><i /><i /><i /><i /><i /></span> : <Icon name="mic" size={26} />}
        </Tap>}
        {children}
      </div>
    </div>
  )
}
/** What this shop sells most (from its own sales), then its priced items: the one-tap list and Sarvam's hint words. */
export function topItems(shop: Shop, n: number): ShopMatchable[] {
  const count = new Map<string, number>(shop.top ?? [])
  for (const ids of Object.values(shop.flavour)) for (const id of ids) if (!shop.top?.has(id)) count.set(id, (count.get(id) ?? 0) + 1)
  const out: ShopMatchable[] = []
  for (const [id] of [...count].sort((a, b) => b[1] - a[1])) { const m = shop.byMatchId.get(id); if (m && !out.includes(m)) out.push(m); if (out.length >= n) return out }
  for (const m of shop.byMatchId.values()) { if (m.shop && m.shop.price != null && !out.includes(m)) out.push(m); if (out.length >= n) break }
  return out
}

/** /bolo?add=<item>: the bill opens with this item already in it (one tap from Home). */
function firstLine(s: Shop, id: string | null): Line[] {
  const m = id ? s.byMatchId.get(id) : undefined
  if (!m) return []
  return [{ key: 'q0', said: '', match: m, candidates: [m], sure: true, qty: 1, price: m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null, priceSure: m.shop?.price != null || m.shop?.learned_price != null, flavour: chooseFlavour(m, '', s, s.flavour) }]
}

const fmtQty = (q: number | null, u?: string) => q == null ? '?' : `${+q.toFixed(3)}${unitLabel(u) ? ' ' + unitLabel(u) : ''}`

export function Voice() {
  const { t, lang } = useT()
  const { store } = useStore()
  const [stage, setStage] = useState<Stage>('listen')
  const [words, setWords] = useState('')
  const [listening, setListening] = useState(false)
  const [err, setErr] = useState<ListenError | null>(null)
  const [typed, setTyped] = useState('')
  const [shop, setShop] = useState<Shop | null>(null)
  const shopRef = useRef<Shop | null>(null); shopRef.current = shop
  const liveCache = useRef<{ w: string; p: ReturnType<typeof parse> } | null>(null)   // one parse per distinct live text (the mic screen re-renders often)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saved, setSaved] = useState<Saved | null>(null)
  const [appendMode, setAppendMode] = useState(false)
  const [shopErr, setShopErr] = useState(false)
  const stopRef = useRef<{ stop(): void; hold?(): void } | null>(null)
  const runRef = useRef(0)
  const [quiet, setQuiet] = useState<number | null>(null)   // ms before dictation closes after a pause (warning bar)
  const [busy, setBusy] = useState(false)                   // Sarvam is reading the clip: words stay on screen
  const startRef = useRef<(append: boolean) => void>(() => {})
  const adding = useRef(false) // what is being said goes into the open bill (also when an item was pressed while speaking)
  const draftRef = useRef<Draft | null>(null)
  draftRef.current = draft
  const slot = /[?&](stock=1|manual=stock)/.test(location.search) || draft?.intent === 'stock_in' ? 'stock' as const : 'bill' as const
  const billKey = useRef(newClientKey()) // one key per bill, kept with it: a double tap, a retry or a reopened bill never saves twice
  // a bill that opens ready made (by tapping, from an order, an unfinished one): its page shows while the items load, never the speaking page
  const [opening, setOpening] = useState(() => { const q = new URLSearchParams(location.search); return q.has('manual') || q.has('order') || (!q.get('say') && !!keptDraft(slot)) })
  useEffect(() => { if (draft) setOpening(false) }, [draft])
  const [late, setLate] = useState(false) // the mic did not open at once (asking for permission, or no mic): only then offer the text box
  useEffect(() => { const id = setTimeout(() => setLate(true), 900); return () => clearTimeout(id) }, [])
  const [back, setBack] = useState(false) // this bill was left unfinished and has been opened again
  useEffect(() => { if (stage === 'review' && draft && (draft.intent === 'bill' || draft.intent === 'stock_in') && !draft.orderId) keepDraft(slot, draft, billKey.current) }, [draft, stage, slot])
  const reopen = (s: Shop) => { const k = keptDraft(slot); if (!k) return null; billKey.current = k.key; setBack(true); return openKept(k, s) }

  const fetchShop = () => { setShopErr(false); invalidateShop(); loadShop().then((s) => { void s.uniReady; setShop(s) }, () => setShopErr(true)) }
  useEffect(fetchShop, [])

  function start(append = false) {
    const run = ++runRef.current           // a newer start() makes every answer of this one stale
    const live = () => run === runRef.current
    adding.current = append
    setErr(null); setWords(''); setAppendMode(append); setQuiet(null); setBusy(false)
    if (!speechSupported()) { setErr('unsupported'); setStage(append ? 'review' : 'listen'); return }
    setListening(true)
    if (!append) setStage('listen')
    const sl = lang === 'en' ? 'en-IN' : 'hi-IN'
    // Sarvam (server has a key and credit left): record next to the phone's recogniser. Recording is free; the clip is
    // only sent when the rules are not sure of the phone's words (voice/route.ts), so the credit goes where it helps.
    const clip = hearOn() ? record() : null
    let said = ''
    const viaSarvam = async (alts: string[]) => {
      const sh = shopRef.current, nothing = alts.length === 0
      if (!clip) return alts
      if (!nothing && sh && rulesSure(bestReading(alts, sh), sh)) { clip.cancel(); return alts }
      const c = await clip.stop()
      if (!c || !live() || !worthPaying(alts, c.voicedMs)) return alts
      setBusy(true)
      const terms = sh ? [...topItems(sh, 35).map((m) => m.hinglish), ...sh.customers.slice(0, 15).map((x) => x.name), ...topItems(sh, 150).slice(35).map((m) => m.hinglish)] : [] // Sarvam reads the first 50, Google all
      const s2 = await hear(c.blob, sl, terms, c.secs, c.voicedMs)
      if (live()) setBusy(false)
      return s2 && acceptSarvam(s2, nothing, c.secs) ? [s2, ...alts.filter((x) => x !== s2)] : alts
    }
    stopRef.current = listen({
      lang: sl,
      onClash: () => { markClash(); clip?.cancel() },
      onQuiet: (ms) => { if (live()) setQuiet(ms) },
      voicedMs: clip?.voicedMs,
      useful: (txt) => { const sh = shopRef.current; if (!sh) return hasSubstance(txt) ? 1 : 0; const p = parse(txt, sh.index, sh.customers.map((c) => c.name)); return p.items.filter((i) => i.candidates.length).length + (p.customer ? 1 : 0) + (p.amount != null ? 1 : 0) + (p.intent !== 'unknown' && p.intent !== 'bill' ? 1 : 0) + (parseQuestion(txt) || command(txt) ? 1 : 0) },
      isComplete: (txt) => { const sh = shopRef.current; return !!sh && rulesSure(txt, sh) },
      silenceMs: append ? 2000 : 3500, // a new bill: room to think between items (Ho gaya ends it at once); a correction is one short line
      onWords: (w) => { said = w; if (live()) setWords(w) },
      onDone: (text, alts) => {
        if (!live()) return
        setListening(false); setQuiet(null)
        viaSarvam(alts.length ? alts : [text]).then((a) => { if (live()) understand(a[0], adding.current, a) })
      },
      onError: (e) => {
        if (!live()) return
        setListening(false); setQuiet(null)
        // the phone heard nothing but the clip may still hold words (Sarvam hears better in a noisy shop). Heard only small talk: nothing to pay for.
        if (clip && e !== 'denied' && !said) { viaSarvam([]).then((a) => { if (!live()) return; if (a[0]) understand(a[0], adding.current, a); else { setErr(e); errorFx() } }); return }
        clip?.cancel()
        if (e === 'network' && !adding.current) { toast({ text: t('micNoNet') }); navigate('/bolo?manual=1', true); return }
        setErr(e); if (e === 'no-speech' || e === 'other' || e === 'network') errorFx()
      },
    })
  }
  startRef.current = start
  // Start listening as soon as the screen opens (the owner already pressed the mic). ?say= lets tests and demos inject words.
  useEffect(() => {
    const q = new URLSearchParams(location.search), say = q.get('say')
    // no internet: speech needs it on most phones, so go straight to tapping items
    if (!q.get('manual') && !q.get('order') && !say && navigator.onLine === false) { toast({ text: t('micNoNet') }); navigate('/bolo?manual=1', true); return }
    const kept = !q.get('order') && !say && keptDraft(slot)
    if (kept) loadShop().then(async (s) => {
      await Promise.race([s.uniReady, new Promise((r) => setTimeout(r, 4000))])
      setShop(s); const d = reopen(s)!, add = firstLine(s, q.get('add'))[0], had = add && d.lines.find((l) => l.match?.id === add.match!.id)
      setDraft(!add ? d : { ...d, lines: had ? d.lines.map((l) => (l === had ? { ...l, qty: (l.qty ?? 0) + 1 } : l)) : [...d.lines, { ...add, key: 'q' + Date.now() }] })
      setStage('review')
      if (!q.get('manual')) startRef.current(true) // the mic was pressed: keep adding by voice
    }, () => setShopErr(true))
    else if (q.get('manual')) { const now = shopNow(); (now ? Promise.resolve(now) : loadShop()).then((s) => { setShop(s); setDraft({ intent: q.get('manual') === 'stock' ? 'stock_in' : 'bill', heard: '', customerName: null, customer: null, customerSure: true, customerOthers: [], lines: firstLine(s, q.get('add')), amount: null, pay: null }); setStage('review') }, () => setShopErr(true)) }
    else if (q.get('order')) {
      // online order -> bill: available lines become bill lines; customer + phone prefilled
      Promise.all([loadShop(), supabase.from('orders').select('id,status,customer_name,phone,order_lines(item_id,name,unit,qty,price,available)').eq('id', q.get('order')!).maybeSingle()]).then(([s, { data }]) => {
        setShop(s)
        const o = data as { id: string; status: string; customer_name: string; phone: string; order_lines: { item_id: string; qty: number; price: number; available: boolean }[] } | null
        // already billed or closed (an old tab, the back button): show the order instead of billing it twice
        if (!o || ['done', 'cancelled', 'rejected'].includes(o.status)) { navigate(o ? '/orders/' + o.id : '/orders', true); return }
        const lines = o.order_lines.filter((l) => l.available).map((l, i) => {
          const m = [...s.byMatchId.values()].find((x) => x.shop?.id === l.item_id) ?? null
          return { key: 'o' + i, said: '', match: m, candidates: m ? [m] : [], sure: !!m, qty: Number(l.qty), price: Number(l.price), priceSure: true }
        })
        const c = s.customers.find((x) => x.phone === o.phone) ?? null
        setDraft({ intent: 'bill', heard: '', customerName: c?.name ?? o.customer_name, customer: c, customerSure: true, customerOthers: [], lines, amount: null, pay: null, phone: o.phone, orderId: o.id })
        setStage('review')
      }, () => setShopErr(true))
    }
    else if (say) { setWords(say); loadShop().then(() => understand(say, false)) } else start(false)
    return () => stopRef.current?.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function understand(heard: string, append: boolean, alts?: string[]) {
    try { localStorage.setItem('omni-bolo-used', '1') } catch { /* ignore */ } // Home's first-day mic hint is no longer needed
    const s = shop ?? await loadShop()
    setShop(s)
    await Promise.race([s.uniReady, new Promise((r) => setTimeout(r, 4000))])   // the full product list must be in before we guess what was said
    // the phone gives several guesses of what was said: use the one the rules understand best
    const best = alts && alts.length > 1 ? pickBest(alts, s.index, s.customers.map((c) => c.name), { recent: new Set([...Object.keys(s.flavour), ...Object.values(s.flavour).flat()]) }) : null
    const text = best?.text ?? heard
    const cur = draftRef.current // latest bill, not the one from when listening started
    if (append && cur) {
      // more items or corrections while reviewing: same item again = new quantity, otherwise add
      // a name said now (e.g. "Sharma ji ka hai") fills the customer; the rest are items
      if (isConfirm(text)) { setDraft({ ...cur, lines: cur.lines.map((l) => (l.match ? { ...l, sure: true, locked: true } : l)) }); setStage('review'); return }
      const gone = removeRest(text)
      const kept = gone ? dropSaid(cur.lines, parseItems(tokenize(gone), s.index), s) : cur.lines
      if (kept !== cur.lines) { setDraft({ ...cur, lines: kept }); setStage('review'); return }
      const rest = correctionRest(text)
      if (rest !== null) {
        // "nahi, cheeni": swap the item just rejected (the last "Yahi wali?" row, else the last line); never add a second line
        const p = rest ? parseItems(tokenize(rest), s.index).find((x) => x.candidates.length) : null
        const lines = [...cur.lines]
        if (p && lines.length) {
          let t = -1
          for (let i = lines.length - 1; i >= 0; i--) if (!lines[i].sure && !lines[i].locked) { t = i; break }
          if (t < 0) t = lines.length - 1
          const nl = lineFrom(p, s)
          if (nl.match) lines[t] = { ...nl, key: lines[t].key, qty: p.qty != null ? nl.qty : lines[t].qty, sure: true, locked: true }
        }
        setDraft({ ...cur, lines }); setStage('review'); return
      }
      const full = parse(text, s.index, s.customers.map((c) => c.name))
      if (back && full.intent === 'payment') { setDraft(buildDraft(full, s)); setStage('review'); return } // money taken in between: the unfinished bill stays kept
      const items = full.intent === 'bill' || full.intent === 'stock_in' ? full.items : parseItems(tokenize(text), s.index)
      if (full.customer && !cur.customerName && cur.intent === 'bill') { cur.customerName = full.customer; cur.customerSure = full.customerSure; cur.customer = s.customers.find((c) => c.name === full.customer) ?? null }
      const lines = mergeSaid(cur.lines, items, s)
      setDraft({ ...cur, lines, pay: full.pay ?? cur.pay }); setStage('review'); return
    }
    // "Sharma ji ne cheeni wapas ki": a return, not a bill
    if (/\b(wapas|vapas|wapis|return)\b|वापस|लौटा/i.test(text) && !new URLSearchParams(location.search).get('stock')) { navigate('/wapas?q=' + encodeURIComponent(text), true); return }
    // "order bana do", "oreo manga tha, nahi tha", "5 maggi expire ho gayi": a tool, not a bill
    const tool = new URLSearchParams(location.search).get('stock') ? null : command(text)
    if (tool) { navigate(tool, true); return }
    let p = parse(text, s.index, s.customers.map((c) => c.name))
    // opened from the Maal tab: whatever is said is stock coming in
    if (new URLSearchParams(location.search).get('stock') && (p.intent === 'bill' || p.intent === 'unknown') && p.items.length) p = { ...p, intent: 'stock_in', customer: null, customerSure: true }
    // a question ("aaj kitna bika", "aakhri tees dino me kitna bika", "Sharma ji ka udhaar") goes to Poochho, the rules-based answerer.
    // A question word + a question the rules know = a question, even if a number in it ("tees dino") looks like a quantity.
    const askWord = /\b(kitna|kitni|kitne|kya|kaun|kab|kis|how|what|which|when)\b|क्या|कितन|कौन|कब/i.test(text)
    if (!new URLSearchParams(location.search).get('stock') && (p.intent === 'bill' || p.intent === 'unknown' || p.intent === 'query') && (askWord || p.items.every((i) => i.qty == null && i.rupees == null)) && parseQuestion(text)) {
      navigate('/poochho?q=' + encodeURIComponent(text), true); return
    }
    if (p.intent === 'galla') { navigate('/galla' + (p.amount != null ? `?said=${p.amount}` : ''), true); return }
    if (needsAi(p)) {
      setBusy(true)   // the owner's words stay on screen while the helper reads them
      const ai = await askAi(text, s.index, s.customers.map((c) => c.name))
      setBusy(false)
      if (ai && (p.intent === 'unknown' || ai.items.filter((i) => i.candidates.length).length >= p.items.filter((i) => i.candidates.length).length)) p = ai
    }
    const d = buildDraft(p, s)
    setDraft(d); setStage('review')
    if (d.intent === 'bill' && d.lines.length === 0) setTimeout(() => startRef.current(true), 400)
    if (store) supabase.from('usage_events').insert({ store_id: store.id, kind: 'voice', meta: { intent: p.intent, sure: p.sure } }).then(() => {})
  }

  const fix = (line: Line) => (patch: Partial<Line>) => draft && setDraft({ ...draft, lines: draft.lines.map((l) => l.key === line.key ? { ...l, ...patch, locked: true } : l) })

  if (shopErr && !shop) return <div className="app"><main className="screen v2"><TopBar back="/" /><LoadError onRetry={fetchShop} /></main></div>

  if (stage === 'listen' && opening && !draft) return (
    <div className="app"><main className="screen v2 fl-pg" aria-busy="true">
      <TopBar title={slot === 'stock' ? t('plMaalAaya') : lang === 'en' ? 'New bill' : lang === 'hi' ? 'नया बिल' : 'Naya bill'} back="/" />
      <i className="vsk" style={{ height: 56, marginTop: 8 }} /><i className="vsk" style={{ height: 56, marginTop: 24 }} />
      <div className="fl-qg" style={{ marginTop: 68 }}>{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className="vsk" style={{ height: 156, borderRadius: 16 }} />)}</div>
    </main></div>
  )

  // ---------- LISTEN ----------
  // the bill page with the mic open: search on top, the mic box, then the items. Nothing moves when the first item arrives.
  const lost = (stage === 'review') && draft && shop && (draft.intent === 'unknown' || (draft.intent !== 'payment' && draft.intent !== 'bill' && draft.intent !== 'query' && draft.lines.length === 0 && draft.heard !== '')) ? draft.heard : null
  if (stage === 'listen' || lost !== null) {
    const live = listening && shop && words ? (liveCache.current?.w === words ? liveCache.current.p : (liveCache.current = { w: words, p: parse(words, shop.index, shop.customers.map((c) => c.name)) }).p) : null
    const some = !!live && (live.items.length > 0 || !!live.customer)
    const press = (m: ShopMatchable, by = 1) => {
      tapFx()
      const l = firstLine(shop!, m.id)[0] ?? { key: 'q0', said: '', match: m, candidates: [m], sure: true, qty: 1, price: m.lastPrice ?? null, priceSure: false }
      adding.current = true; setAppendMode(true); setErr(null)
      setDraft({ intent: slot === 'stock' ? 'stock_in' : 'bill', heard: '', customerName: null, customer: null, customerSure: true, customerOthers: [], lines: [{ ...l, qty: by }], amount: null, pay: null })
      setStage('review')
    }
    const say = err === 'denied' ? t('micDenied') : err === 'unsupported' ? t('noMicSupport') : err === 'network' ? t('offline') : err ? t('noSpeech') : lost ? `"${lost}"` : undefined
    return (
      <div className={`app ${slot === 'stock' ? 'at-maal' : ''}`}>
        <main className="screen v2 fl-pg">
          <TopBar title={slot === 'stock' ? t('plMaalAaya') : lang === 'en' ? 'New bill' : lang === 'hi' ? 'नया बिल' : 'Naya bill'} back="/" />
          {shop ? <TypeAdd shop={shop} counts={new Map()} onAdd={press} onNew={(said) => void understand(said, false)} whole /> : <i className="vsk ta" style={{ height: 58 }} />}
          <MicBox on={listening || (!late && !err && !busy && !words && lost === null)} busy={busy} words={words} quiet={quiet} eg={t('flSpeakHint')}
            head={say === undefined ? t('micAdd') : err === 'denied' || err === 'unsupported' ? t('micOff') : err === 'network' ? t('netOff') : lost !== null ? t('notUnderstood') : t('notHeard')} sub={say ?? t('micBoxEg')}
            onStart={() => start(false)} onStop={() => stopRef.current?.stop()} onHold={() => { stopRef.current?.hold?.(); setQuiet(null) }} />
          {lost !== null && <div className="vc mb-eg"><p>{t('notUnderstoodBody')}</p><b>"Sharma ji, 2 kilo cheeni"</b><b>"Maal aaya, 10 Aashirvaad atta"</b><b>"Gupta ji ne 500 diye"</b><b>"Cheeni kitni bachi?"</b></div>}
          {live && shop && <LivePreview p={live} shop={shop} />}
          {shop ? <QuickGrid shop={shop} counts={new Map()} strip={some} onAdd={press} /> : <div className="fl-qg fl-quick" style={{ marginTop: 60 }}>{[0, 1, 2, 3, 4, 5].map((k) => <i key={k} className="vsk" style={{ height: 156, borderRadius: 16 }} />)}</div>}
        </main>
      </div>
    )
  }
  // ---------- DONE ----------
  if (stage === 'done' && saved) return <SavedView saved={saved} onUndo={async () => {
    if (saved.kind === 'bill' && saved.billId && await undoBill({ id: saved.billId, at: saved.savedAt, fromOrder: saved.fromOrder }, t)) navigate(saved.fromOrder ? '/orders' : '/', true)
  }} />

  if (!draft || !shop) return null
  const mic: MicProps = { listening, micLabel: listening ? t('micSpeaking') : t('micFix'), onMic: () => listening ? stopRef.current?.stop() : start(true) }

  // ---------- REVIEW: question / unknown ----------
  if (draft.intent === 'query') return <AnswerView draft={draft} mic={mic} />
  if (draft.intent === 'unknown' || (draft.intent !== 'payment' && draft.intent !== 'bill' && draft.lines.length === 0 && draft.heard !== '')) return (
    <div className="app">
      <main className="screen v2 fl-pg">
        <TopBar title={t('notUnderstood')} back="/" />
        <p className="vlab">{t('heard')}: "{draft.heard}"</p>
        <p style={{ marginTop: 16 }}>{t('notUnderstoodBody')}</p>
        <div className="vc" style={{ marginTop: 8, padding: 16, lineHeight: '30px' }}>
          <b>"Sharma ji, 2 kilo cheeni"</b><br /><b>"Maal aaya, 10 Aashirvaad atta"</b><br /><b>"Gupta ji ne 500 diye"</b><br /><b>"Cheeni kitni bachi?"</b>
        </div>
        <TypeBox value={typed} onChange={setTyped} onGo={() => typed.trim() && understand(typed.trim(), false)} />
        <div className="gap16" /><HomeBtn />
      </main>
      <FlFoot mic={{ listening, micLabel: listening ? t('micSpeaking') : t('mic'), onMic: () => start(false) }}><Tap className="btn primary" onClick={() => start(false)}>{t('listenAgain')}</Tap></FlFoot>
    </div>
  )
  if (draft.intent === 'payment') return <PaymentView draft={draft} shop={shop} mic={mic} onSaved={(s) => { setSaved(s); setStage('done') }} />

  // ---------- REVIEW: bill / stock in ----------
  const isBill = draft.intent === 'bill'
  const ready = isBill ? linesReady(draft) && draft.customerSure : draft.lines.length > 0 && draft.lines.every((l) => l.sure && l.match && l.qty != null && l.qty > 0)
  const total = draftTotal(draft)
  const udhaarBlocked = isBill && draft.pay === 'udhaar' && !draft.customerName
  return (
    <ReviewScreen
      draft={draft} setDraft={setDraft} shop={shop} isBill={isBill} ready={ready} total={total} udhaarBlocked={udhaarBlocked}
      fix={fix} mic={mic} listening={listening} words={appendMode ? words : ''} quiet={quiet} micBusy={busy} onHold={() => { stopRef.current?.hold?.(); setQuiet(null) }}
      onSaved={(s) => {
        keepDraft(slot, null, '')
        if ((s.kind === 'bill') && !s.queued) {
          setJust({ id: s.billId, total: s.total, pay: s.pay, at: s.savedAt, fromOrder: s.fromOrder })
          // paid, no name, nothing to warn about: straight home, where "Wapas lein" waits for a minute. A name keeps the page that sends the bill on WhatsApp.
          if (!s.customer && !s.fromOrder && s.pay !== 'udhaar' && !s.unrecorded && !wentBelowZero(s.lines)) { navigate('/', true); return }
        }
        setSaved(s); setStage('done')
      }} billKey={billKey.current}
      onSame={(id) => { keepDraft(slot, null, ''); navigate(isBill ? '/bill/' + id : '/maal', true) }}
      onFresh={back ? () => { stopRef.current?.stop(); runRef.current++; setListening(false); keepDraft(slot, null, ''); billKey.current = newClientKey(); setBack(false); setDraft({ ...draft, heard: '', customerName: null, customer: null, customerSure: true, customerOthers: [], newCustomer: undefined, tag: undefined, phone: undefined, disc: 0, lines: [], amount: null, pay: null }) } : undefined}
    />
  )
}

// While speaking: the bill forms line by line, with the same unit-aware totals as the Check screen.
function LivePreview({ p, shop }: { p: ReturnType<typeof parse>; shop: Shop }) {
  const { lang, t } = useT()
  if (!p.customer && p.items.length === 0) return null
  const lines = p.items.map((i) => ({ i, l: lineFrom({ ...i, qty: i.qty ?? 1 }, shop) }))
  const sofar = lines.reduce((a, { l }) => a + lineTotal(l), 0)
  return (
    <div className="vc">
      {p.customer && <div className="vrow" style={{ minHeight: 56 }}><span className="t"><b>{p.customer}</b></span></div>}
      {lines.map(({ i, l }, k) => (
        <div key={k} className="vrow">
          {l.match && <Pic i={{ name: itemLabel(l.match, 'hinglish'), catalog_id: l.match.id }} size={36} />}
          <span className="t"><b>{l.match ? itemLabel(l.match, lang) : `"${i.said}"`}</b><span>{l.match ? `${fmtQty(l.qty, l.match.shop?.unit ?? l.match.unit)}${l.price != null ? ` × ₹${+l.price.toFixed(2)}` : ''}` : t('whatIsThis')}</span></span>
          {l.price != null && <span className="a">{rupees(lineTotal(l))}</span>}
        </div>
      ))}
      {sofar > 0 && <div className="vrow" style={{ minHeight: 56 }}><span className="t"><b>{t('abTak')}</b></span><span className="a vfig" style={{ fontSize: 24 }}>{rupees(sofar)}</span></div>}
    </div>
  )
}

// a box that grows with the text, so a long order stays readable; Enter sends it
function TypeBox({ value, onChange, onGo, focus }: { value: string; onChange: (v: string) => void; onGo: () => void; focus?: boolean }) {
  const { t } = useT()
  const box = useRef<HTMLTextAreaElement | null>(null)
  const grow = (el: HTMLTextAreaElement | null) => { box.current = el; if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px' } }
  useEffect(() => { if (focus) box.current?.focus() }, [focus]) // mic off: cursor straight into the box (autoFocus only works on first mount)
  return (
    <div className="field fl-type">
      <label htmlFor="typed" className="vlab">{t('typeInstead')}</label>
      <div className="fl-tr">
        <textarea id="typed" className="input" rows={1} enterKeyHint="go" ref={grow} value={value} placeholder={t('typeHint')}
          onChange={(e) => { onChange(e.target.value.replace(/\n/g, ' ')); grow(e.target) }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onGo() } }} />
        <Tap className="btn primary small" disabled={!value.trim()} onClick={onGo}>{t('next')}</Tap>
      </div>
    </div>
  )
}

// ---------- bill / stock review card ----------
function ReviewScreen({ draft, setDraft, shop, isBill, ready, total, udhaarBlocked, fix, mic, listening, words, quiet, micBusy, onHold, onSaved, onSame, billKey, onFresh }: {
  draft: Draft; setDraft: (d: Draft) => void; shop: Shop; isBill: boolean; ready: boolean; total: number; udhaarBlocked: boolean
  fix: (l: Line) => (p: Partial<Line>) => void; mic: MicProps; listening: boolean; words: string; quiet: number | null; micBusy: boolean; onHold: () => void; onSaved: (s: Saved) => void; /** it was already entered, on this phone or another: drop this copy */ onSame: (billId?: string | null) => void; billKey: string; /** the bill was reopened: throw it away and start a new one */ onFresh?: () => void
}) {
  const { t, lang } = useT()
  const [pick, setPick] = useState<Line | null>(null)
  const [pad, setPad] = useState<{ line: Line; field: 'qty' | 'price' | 'case' } | null>(null)
  const disc = draft.disc ?? 0, setDisc = (n: number) => setDraft({ ...draft, disc: n })
  const [discOpen, setDiscOpen] = useState(false)
  const [custOpen, setCustOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState<'check' | 'pay' | 'upi'>('check')
  const [noNet, setNoNet] = useState(false) // the save failed: no internet and no offline saving in this plan
  const [due, setDue] = useState(false) // taking old udhaar from this customer, before the bill
  const { store } = useStore()
  const custPending = isBill && !draft.customerSure
  const prevBal = draft.customer?.balance ?? 0
  const net = netOf(total, disc)

  async function save(pay: Draft['pay'] = draft.pay) {
    if (busy) return
    setBusy(true); setNoNet(false)
    const lines = draft.lines.map(billLinePayload)
    const payload = { customer: draft.customerName, customer_id: draft.customer?.id ?? null, order_id: draft.orderId ?? null, new_customer: !!draft.newCustomer, tag: draft.tag ?? null, phone: draft.phone ?? draft.customer?.phone ?? null, pay, discount: disc, voice_text: draft.heard, lines, client_key: billKey }
    // a person added offline is not on the server yet: this bill waits behind the one that adds them
    const later = isBill && (isTmp(payload.customer_id) || navigator.onLine === false)
    const send = (more: object) => isBill ? supabase.rpc('save_bill', { p: { ...payload, ...more } }) : supabase.rpc('add_stock', { p: { reason: 'stock_in', lines, ...more } })
    let res = later ? { error: { message: 'offline' }, data: null } : await send({ ask: true })
    const twin = await askTwin(res.error, lang, who ?? '') // the same bill or stock was entered minutes ago: ask, never save it twice
    if (twin?.say === 'fresh') res = await send({ same_ok: true })
    setBusy(false)
    if (twin?.say === 'same') { invalidateShop(); onSame(twin.twin.bill_id); return }
    if (twin?.say === 'back') return
    if (res.error) {
      // no internet: keep the bill on this phone, it goes through when the net is back
      if (isBill && (later || isOffline(res.error))) {
        // saving with the net down is a paid feature; the bill stays on screen, ready to save again (same key: never twice)
        if (!offlineOk() && !isTmp(payload.customer_id)) { errorFx(); setNoNet(true); return }
        enqueueBill(payload); invalidateShop(); if (navigator.onLine !== false) void flushQueue()
        successFx()
        onSaved({ kind: 'bill', billId: '', token: '', queued: true, savedAt: Date.now(), total: net, discount: disc, fromOrder: !!draft.orderId, phone: '', customer: draft.customerName, pay: pay ?? 'cash', balance: null, unrecorded: false, lines: draft.lines })
        return
      }
      errorFx(); toast({ text: t('saveFailed') }); return
    }
    successFx(); invalidateShop()
    // flavour engine learns what this shop really sold (kept on this phone, and by the server through save_bill)
    // what was heard vs what was saved (and which rows the owner had to fix): shows where recognition really fails
    if (store) supabase.from('usage_events').insert({ store_id: store.id, kind: 'voice_save', meta: { heard: draft.heard, lines: draft.lines.map((l) => ({ said: l.said, id: l.match?.id ?? null, fixed: !!l.locked })) } }).then(() => {})
    if (isBill && shop) shop.flavour = recordSales(shop.flavour, draft.lines.filter((l) => l.match).map((l) => ({ family: l.match!.family, id: l.match!.id })), shop.shopKey)
    if (isBill) {
      const r = res.data as { bill_id: string; share_token: string; total: number; balance: number | null; has_unrecorded: boolean }
      onSaved({ kind: 'bill', billId: r.bill_id, token: r.share_token, savedAt: Date.now(), total: Number(r.total), discount: disc, fromOrder: !!draft.orderId, phone: (draft.phone ?? draft.customer?.phone ?? '').replace(/\D/g, ''), customer: draft.customer ? custLabel(draft.customer) : draft.customerName, pay: pay ?? 'cash', balance: r.balance == null ? null : Number(r.balance), unrecorded: r.has_unrecorded, lines: draft.lines })
    } else onSaved({ kind: 'stock', lines: draft.lines })
  }

  const fixFirst = () => (document.querySelector('.fl-it.q,.fl-qc') ?? document.querySelector('.fl-p.need'))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  useEffect(() => { if (!ready) setTimeout(() => { const u = document.querySelectorAll('.fl-it.q'); const last = u[u.length - 1]; if (last && last.getBoundingClientRect().bottom > window.innerHeight - 140) last.scrollIntoView({ block: 'center' }) }, 300) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const goPay = () => { setDraft({ ...draft, pay: null }); setStep('pay'); window.scrollTo(0, 0) } // nothing is pre-selected for money
  const choose = (p: 'cash' | 'upi' | 'udhaar') => { setDraft({ ...draft, pay: p }); if (p === 'upi') { setStep('upi'); window.scrollTo(0, 0) } }
  // the owner picked this item for a row (from "Yahi wali?" or the full list): price comes from the shop, flavour is chosen by the engine
  const applyMatch = (line: Line, m: ShopMatchable) => {
    const size = line.cases ? caseSize(m, line.cases.word) : null
    const pr = m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null
    const patch = { match: m, sure: true, ...(line.priceSaid ? {} : { price: pr, priceSure: m.shop?.price != null || m.shop?.learned_price != null }), qty: line.cases ? line.qty : line.qty ?? 1, flavour: chooseFlavour(m, '', shop, shop.flavour), ...(size ? openCases({ ...line, price: line.priceSaid ? line.price : pr }, size) : {}) }
    if (line.key === 'new') setDraft({ ...draft, lines: [...draft.lines, { key: 'n' + Date.now(), said: '', candidates: [m], price: pr, priceSure: false, ...patch }] })
    else fix(line)(patch)
  }
  // one tap = one more of it (or as many as were typed): a new row, or added to the row already in the bill
  const addOne = (m: ShopMatchable, by = 1) => {
    const l = draft.lines.find((x) => x.match?.id === m.id)
    if (l) fix(l)({ qty: +((l.qty ?? 0) + by).toFixed(3) })
    else applyMatch({ key: 'new', said: '', match: null, candidates: [], sure: true, qty: by, price: null, priceSure: false }, m)
  }
  const counts = new Map(draft.lines.filter((l) => l.match).map((l) => [l.match!.id, l.qty ?? 0]))
  // the new bill page (src/lib/barcode.ts says who has it): the shelf to pick from, then the bill; a spoken bill opens on the bill
  const isNew = isBill && newBillOn()
  const [onShelf, setOnShelf] = useState(draft.heard === '' && !draft.orderId)
  const [scan, setScan] = useState(false)
  const lessOne = (m: ShopMatchable) => { const l = draft.lines.find((x) => x.match?.id === m.id); if (!l) return; if ((l.qty ?? 0) > 1) fix(l)({ qty: +((l.qty ?? 0) - 1).toFixed(3) }); else setDraft({ ...draft, lines: draft.lines.filter((x) => x !== l) }) }
  const [strip] = useState(draft.heard !== '') // a spoken bill: one row to add from; a bill made by pressing: the whole grid. Never changes while the bill is open.
  const usual = useMemo(() => topItems(shop, 24), [shop])
  const quick = usual.slice(0, 12)
  // v3: one status line under the total and a footer that says why it is locked ("Pehle atta chuno")
  const nm = (l: Line) => (l.match ? itemLabel(l.match, lang) : l.said || '?')
  const unsure = draft.lines.find((l) => !l.sure || !l.match)
  const noPrice = isBill ? draft.lines.find((l) => l.match && l.price == null) : undefined
  const noSize = draft.lines.find((l) => l.match && l.sure && l.cases && l.qty == null) // "2 bori": what does one hold?
  const lockWhy = draft.lines.length === 0 ? t('flFirstAdd') : custPending ? t('flFirstCust') : unsure ? sub1(t('flFirstSure'), nm(unsure)) : noSize ? caseAsk(noSize, t) : noPrice ? sub1(t('flFirstPrice'), nm(noPrice)) : t('flFirstFix')

  // the counter reminder: they are standing here, so say what is still owed (no phone number needed)
  const c0 = isBill && draft.customerSure ? draft.customer : null
  const days = c0?.since ? Math.floor((Date.now() - new Date(c0.since).getTime()) / 86400e3) : 0
  const dueKey = useRef('')
  async function takeDue(n: number) {
    if (!c0 || !(n > 0)) return
    dueKey.current ||= newClientKey()
    const p = { customer_id: c0.id, amount: n, client_key: dueKey.current }
    const later = isTmp(c0.id) || (navigator.onLine === false && offlineOk())
    let { error } = later ? { error: null } : await supabase.rpc('pay_udhaar', { p: { ...p, ask: true } })
    const twin = await askTwin(error, lang, custLabel(c0))
    if (twin?.say === 'fresh') ({ error } = await supabase.rpc('pay_udhaar', { p: { ...p, same_ok: true } }))
    // already written by the other phone: show what is really owed now
    else if (twin?.say === 'same') {
      dueKey.current = ''; invalidateShop()
      const { data } = await supabase.from('customer_balances').select('balance').eq('id', c0.id).maybeSingle()
      if (data) setDraft({ ...draft, customer: { ...c0, balance: Number(data.balance) } })
      return
    } else if (twin) return
    if (error) { errorFx(); toast({ text: isOffline(error) ? t('netDown') : t('saveFailed') }); return }
    if (later) enqueuePay(p)
    dueKey.current = ''; successFx(); invalidateShop(); toast({ text: `${t('paySaved')}, ${rupees(n)}` })
    setDraft({ ...draft, customer: { ...c0, balance: c0.balance - n } })
  }
  const dueCard = c0 && prevBal > 0 && (
    <section className="fl-due" role="note">
      <span className="t"><b>{sub1(t('dueT'), rupees(prevBal))}</b>{days >= 1 && <span>{days === 1 ? t('dueD1') : t('dueD').replace('{n}', String(days))}</span>}</span>
      <Tap className="btn outline s" onClick={() => setDue(true)}><Icon name="cash" size={22} />{t('dueGot')}</Tap>
    </section>
  )
  const noNetNote = noNet && <div className="vnote" role="alert"><b>{t('noNetKeep')}</b><Tap className="btn outline s" onClick={() => navigate('/plans')}>{t('phonesPlans')}</Tap></div>

  const pickers = (
    <>
      <NumberSheet open={due} title={c0 ? `${custLabel(c0)}: ${t('dueGot')}` : ''} initial={prevBal > 0 ? prevBal : null} unit="₹" onClose={() => setDue(false)} onDone={(n) => void takeDue(n)} />
      <NumberSheet open={discOpen} title={t('discount')} initial={disc || null} unit="₹" onClose={() => setDiscOpen(false)} onDone={(n) => setDisc(Math.min(Math.round(n), total))} />
      <CustomerPicker open={custOpen} shop={shop} current={draft.customerName} onClose={() => setCustOpen(false)}
        onPick={(name, c) => { setDraft({ ...draft, customerName: name, customer: c, customerSure: true }); setCustOpen(false) }} />
    </>
  )

  const who = draft.customer ? custLabel(draft.customer) : draft.customerName // "Sharma ji gali 4", so two Sharmas never look the same

  // ---------- UPI: the QR, nothing else ----------
  if (isBill && step === 'upi') {
    const upiId = store?.upi_id ?? null
    const back = () => { setDraft({ ...draft, pay: null }); setStep('check') }
    return (
      <div className="app">
        <main className="screen v2 fl-pg fl-upi">
          <TopBar title={t('upiTitle')} onBack={back} />
          <div className="fl-upihead"><span className="fl-sh">{who ?? t('walkInShort')}</span><div className="fl-tot">{rupees(net)}</div></div>
          {upiId
            ? <><p className="fl-stat">{t('showQr')}</p>
                <UpiQr upi={upiId} name={store?.name ?? ''} amount={net} />
                <p className="fl-upiid">{upiId}</p></>
            : <p className="fl-stat">{t('upiMissingBody')}</p>}
          {noNetNote}
        </main>
        <div className="fl-foot"><div className="fl-r">
          <Tap className="btn outline fl-back" onClick={back}><Icon name="back" size={22} />{t('change')}</Tap>
          <Tap className="btn primary" disabled={busy} onClick={() => save('upi')}><Icon name="tick" size={22} stroke={2.6} />{busy ? t('saving') : t('upiGot')}</Tap>
        </div></div>
        {pickers}
      </div>
    )
  }

  // ---------- PAY ----------
  if (isBill && step === 'pay') {
    const nmc = who
    const help = !draft.pay ? t('flPayHelp') : udhaarBlocked ? t('udhaarNeedsName') : ''
    return (
      <div className="app">
        <main className="screen v2 fl-pg">
          <TopBar title={t('flPayTitle')} onBack={() => setStep('check')} />
          <section className="fl-sum">
            <p className="fl-sh">{nmc ?? t('walkInShort')}</p>
            {disc > 0 && <div className="fl-sr"><span>{t('flSubtotal')}</span><b>{rupees(total)}</b></div>}
            <Tap className="fl-sr fl-sd" onClick={() => setDiscOpen(true)}>
              <span>{t('flChhoot')}</span>{disc > 0 ? <b>− {rupees(disc)}</b> : <span className="fl-plus"><Icon name="plus" size={20} /></span>}
            </Tap>
            <div className="fl-sr t"><span>{t('flTotal')}, {draft.lines.length === 1 ? t('itemsN1') : t('itemsN').replace('{n}', String(draft.lines.length))}</span><strong className="fl-tv">{rupees(net)}</strong></div>
          </section>
          <h2 className="fl-lab">{t('pickMoney')}</h2>
          <div className="fl-tiles">
            {(['cash', 'upi', 'udhaar'] as const).map((p) => (
              <Tap key={p} className={`fl-tile ${p === 'udhaar' ? 'ud' : ''}`} aria-pressed={draft.pay === p} onClick={() => choose(p)}>
                <Icon name={p === 'cash' ? 'cash' : p === 'upi' ? 'qr' : 'book'} size={28} />{t(p)}
              </Tap>
            ))}
          </div>
          {help && <p className="fl-help" aria-live="polite">{help}</p>}
          {noNetNote}
          {nmc && (
            <div className="fl-card fl-cust">
              <div className="fl-crow"><span className="fl-av" aria-hidden="true">{Array.from(nmc.trim())[0]?.toUpperCase()}</span>
                <span className="t"><b>{nmc}</b><span>{draft.pay === 'udhaar' ? `${rupees(prevBal)} → ${rupees(prevBal + net)}` : t('prevUdhaar')}</span></span>
                {draft.pay !== 'udhaar' && prevBal > 0 && <span className="a ud">{rupees(prevBal)}</span>}</div>
              {draft.pay !== 'upi' && <div className="fl-crow ph">
                <label htmlFor="ph" className="fl-sh">WhatsApp</label>
                <input id="ph" className="input fl-in" inputMode="tel" maxLength={13} placeholder="98xxxxxxxx" value={draft.phone ?? draft.customer?.phone ?? ''}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value.replace(/[^\d+]/g, '') })} /></div>}
            </div>
          )}
        </main>
        <div className="fl-foot">
          {!draft.pay ? <button type="button" className="btn fl-lock" aria-disabled="true"><Icon name="lock" size={22} /><span>{t('flPayFirst')}</span></button>
            : udhaarBlocked ? <Tap className="btn primary" onClick={() => setCustOpen(true)}><Icon name="user" size={22} />{t('addName')}</Tap>
            : <Tap className={`btn primary ${draft.pay === 'udhaar' ? 'ud' : ''}`} disabled={busy} onClick={() => save()}><Icon name="tick" size={22} stroke={2.6} />{busy ? t('saving') : sub1(t('saveAmt'), `${rupees(net)} ${t(draft.pay)}`)}</Tap>}
        </div>
        {pickers}
      </div>
    )
  }

  // ---------- CHECK ----------
  const quickPay = draft.orderId ? null : draft.pay === 'udhaar' ? (udhaarBlocked ? null : 'udhaar') : draft.pay ?? (draft.customerName ? null : 'cash')
  const n = draft.lines.length
  const L2 = (hg: string, hi: string, en: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg)
  const nStr = n === 0 ? '' : n === 1 ? t('itemsN1') : t('itemsN').replace('{n}', String(n)) // 0: the status line already says "no items yet"
  const newItem = (said = '') => setPick({ key: 'new', said, match: null, candidates: [], sure: true, qty: 1, price: null, priceSure: false })
  // version 2 has no separate payment page: the three ways to pay are the save buttons
  const payNow = (p: 'cash' | 'upi' | 'udhaar') => {
    if (p === 'upi') return choose(p)
    if (p === 'udhaar' && !draft.customerName) { setDraft({ ...draft, pay: p }); setCustOpen(true); return }
    void save(p)
  }
  const talk = () => { setOnShelf(false); if (!listening) mic.onMic!() }
  const openScan = () => { if (listening) mic.onMic!(); setScan(true) }
  const dock = <div className="nbl-d">
    <Tap className="btn say" onClick={() => { setScan(false); talk() }}><Icon name="mic" size={28} />{L2('Bolo', 'बोलो', 'Speak')}</Tap>
    <Tap className="btn primary" disabled={n === 0} onClick={() => { setScan(false); setOnShelf(false); window.scrollTo(0, 0) }}><span><small>{n ? nStr : L2('Bill khaali hai', 'बिल ख़ाली है', 'Bill is empty')}</small>{n > 0 && <b>{rupees(net)}</b>}</span>{n > 0 && <u>{L2('Bill dekhein', 'बिल देखें', 'See bill')}<Icon name="chev" size={20} /></u>}</Tap>
  </div>
  const row = (l: Line) => <LineRow key={l.key} l={l} big={isNew} isBill={isBill} onPick={() => setPick(l)} onChoose={(m) => applyMatch(l, m)} onPad={(field) => setPad({ line: l, field })} fix={fix(l)} onRemove={() => setDraft({ ...draft, lines: draft.lines.filter((x) => x.key !== l.key) })} />
  const askName = async () => { const tg = await askText({ title: t('tagAsk') }) ?? ''; setDraft({ ...draft, customer: null, newCustomer: true, tag: tg.trim() || undefined, customerSure: true }) }
  const shelf = isNew && onShelf && !listening && !micBusy
  return (
    <div className={`app ${isBill ? '' : 'at-maal'} ${isNew ? 'nbapp' : ''}`}>
      <main className={`screen v2 fl-pg ${isNew ? `nbl ${shelf ? 'nbl-s' : ''}` : ''}`}>
        <TopBar title={isNew ? <Tap className="nbl-h" onClick={() => setCustOpen(true)}><b>{who ?? L2('Naya bill', 'नया बिल', 'New bill')}</b><small>{draft.customerName ? L2('Grahak badlein', 'ग्राहक बदलें', 'Change customer') : L2('Grahak ka naam jodein', 'ग्राहक का नाम जोड़ें', 'Add customer name')}</small></Tap> : isBill ? (who ?? L2('Naya bill', 'नया बिल', 'New bill')) : n === 0 ? t('plMaalAaya') : t('stockInTitle')} back="/" onBack={isNew && !shelf ? () => { if (listening) mic.onMic!(); setOnShelf(true) } : undefined} right={isBill && !isNew && <Tap className="pl-topbtn" onClick={() => setCustOpen(true)}>{draft.customerName ? t('change') : t('addName')}</Tap>} />
        
        {onFresh && n > 0 && <div className="fl-kept" role="status"><span>{isBill ? L2('Adhoora bill wapas khola', 'अधूरा बिल वापस खोला', 'Your unfinished bill') : L2('Adhoori list wapas kholi', 'अधूरी लिस्ट वापस खोली', 'Your unfinished list')}</span><Tap className="ulink" onClick={onFresh}>{L2('Naya shuru karein', 'नया शुरू करें', 'Start new')}</Tap></div>}
        {noNetNote}
        {!shelf && dueCard}
        {isBill && draft.customerName && !draft.customer && draft.customerOthers.length > 1 && !draft.customerSure && (
          <div className="fl-card fl-qc">
            <p className="fl-qt">{t('whichOne')}</p>
            {draft.customerOthers.map((c) => <Tap key={c.id} className="fl-pk" onClick={() => setDraft({ ...draft, customer: c, customerName: c.name, customerSure: true, newCustomer: false })}>
              <span>{custLabel(c)}</span>{c.balance > 0 && <span className="ud">{rupees(c.balance)}</span>}</Tap>)}
            <Tap className="fl-pk" onClick={askName}><span><Icon name="plus" size={20} /> {t('newOne')} {draft.customerName}</span></Tap>
          </div>
        )}
        {isBill && !draft.customerSure && draft.customerName && draft.customerOthers.length <= 1 && (
          <div className="fl-card fl-qc">
            <p className="fl-qt">{t('thisName')}</p>
            <div className="fl-ch">
              <Tap className="btn s primary" onClick={() => setDraft({ ...draft, customerSure: true })}><Icon name="tick" size={22} stroke={2.6} />{t('yes')}</Tap>
              <Tap className="btn s outline" onClick={() => {
                const extra = parseItems(tokenize(draft.customerName!), shop.index).map((p) => lineFrom({ ...p, qty: p.qty ?? 1 }, shop))
                setDraft({ ...draft, customerName: null, customer: null, customerSure: true, lines: [...extra, ...draft.lines] })
              }}>{t('itsAnItem')}</Tap>
            </div>
          </div>
        )}

        {isNew && !shelf && <div className="nbl-m">
          <Tap onClick={() => { if (listening) mic.onMic!(); setOnShelf(true); window.scrollTo(0, 0) }}><Icon name="plus" size={28} />{L2('Aur saaman', 'और सामान', 'Add items')}</Tap>
          <Tap onClick={openScan}><ScanIcon size={28} />Scan</Tap>
          <Tap className="say" disabled={listening || micBusy} onClick={talk}><Icon name="mic" size={28} />{L2('Bolo', 'बोलो', 'Speak')}</Tap>
        </div>}
        {(!isNew || shelf) && <TypeAdd shop={shop} counts={counts} onAdd={addOne} onNew={newItem} right={isNew && <Tap className="nbl-sc" onClick={openScan}><ScanIcon />Scan</Tap>} />}
        {shelf && <Shelf shop={shop} usual={usual} counts={counts} label={(m) => itemLabel(m, lang)} onAdd={addOne} onLess={lessOne} />}
        {(!isNew || (!shelf && (listening || micBusy))) && <MicBox on={listening} busy={micBusy} words={words} quiet={quiet} eg={t(n ? 'fixEg' : 'flSpeakHint')} head={t(n ? 'micFix' : 'micAdd')} sub={t(n ? 'fixEg' : 'micBoxEg')} onStart={mic.onMic!} onStop={mic.onMic!} onHold={onHold} />}
        {shelf ? null : n === 0
          ? (quick.length > 0) ? null : <div className="fl-card fl-empty"><Icon name="mic" size={28} /><p>{t('sayItems')}</p></div>
          : <div className="fl-card fl-list">
              {draft.lines.map(row)}
            </div>}
        
        {!isNew && <QuickGrid shop={shop} counts={counts} strip={strip} onAdd={addOne} onAll={() => newItem()} />}
        <div className="fl-add">
          {!isNew && (!quick.length) && <Tap className="btn outline s" onClick={() => newItem()}><Icon name="plus" size={22} />{t('addItemBtn')}</Tap>}
          
        </div>
        {isBill && !shelf && draft.customer && <Tap className="ulink fl-notme" onClick={askName}>{t('notThisOne')}</Tap>}
      </main>
      {scan && <ScanBill shop={shop} lines={draft.lines} row={row} dock={dock} onAdd={addOne} onClose={() => setScan(false)} label={(m) => itemLabel(m, lang)} />}
      <div className={`fl-foot ${isNew && !shelf ? 'nbl-f' : ''}`}>
        {shelf ? dock : ready
          ? (isBill
              ? <>
                  <div className="fl-sumr">
                    <span>{nStr}<Tap className={isNew ? 'nbl-c' : 'ulink'} onClick={() => setDiscOpen(true)}>{disc > 0 ? `${t('flChhoot')} − ${rupees(disc)}` : t('flChhoot')}</Tap></span>
                    <strong aria-label={t('flTotal')}>{rupees(net)}</strong>
                  </div>
                  <div className="fl-pays">{(['cash', 'upi', 'udhaar'] as const).map((p) => <Tap key={p} className={`btn ${p === 'udhaar' ? 'ud' : 'primary'}`} disabled={busy} onClick={() => payNow(p)}><Icon name={p === 'cash' ? 'cash' : p === 'upi' ? 'qr' : 'book'} size={28} />{t(p)}</Tap>)}</div>
                </>
              : isBill
              ? (quickPay
                  // the way of paying was said ("Sharma ji ... udhaar"), or a walk-in with no name (mostly cash): one tap saves it. Aage still offers the rest.
                  ? <div className="fl-r"><Tap className="btn outline fl-back" onClick={goPay}>{t('next')}<Icon name="chev" size={22} stroke={2.6} /></Tap>
                      <Tap className={`btn primary ${quickPay === 'udhaar' ? 'ud' : ''}`} disabled={busy} onClick={() => quickPay === 'upi' ? choose('upi') : save(quickPay)}><Icon name={quickPay === 'cash' ? 'cash' : quickPay === 'upi' ? 'qr' : 'book'} size={22} />{busy ? t('saving') : t(quickPay === 'cash' ? 'flCashSave' : quickPay === 'upi' ? 'flUpiGo' : 'flUdSave')}</Tap></div>
                  : <Tap className="btn primary" onClick={goPay}>{t('next')}<Icon name="chev" size={22} stroke={2.6} /></Tap>)
              : <Tap className="btn primary" disabled={busy} onClick={() => save()}><Icon name="tick" size={22} stroke={2.6} />{busy ? t('saving') : t('stockAdd')}</Tap>)
          : <button type="button" className="btn fl-lock" aria-disabled="true" onClick={fixFirst}><Icon name="lock" size={22} /><span>{lockWhy}</span></button>}
      </div>

      <ItemPicker open={!!pick} line={pick} shop={shop} counts={counts} onClose={() => setPick(null)}
        onPick={(m) => { if (!pick) return; if (pick.key === 'new') addOne(m); else { applyMatch(pick, m); setPick(null) } }} />
      <NumberSheet open={!!pad} title={pad?.field === 'case' ? `${pad.line.match ? itemLabel(pad.line.match, lang) : ''}: ${caseAsk(pad.line, t)}` : pad?.field === 'price' ? `${pad.line.match?.hinglish ?? ''}, ${t('priceAsk')}` : `${pad?.line.match?.hinglish ?? ''}, ${t('qtyAsk')}`}
        initial={pad ? (pad.field === 'case' ? caseSize(pad.line.match, pad.line.cases!.word) : pad.field === 'price' ? pad.line.price && +pad.line.price.toFixed(2) : pad.line.qty) : null} unit={pad && pad.field !== 'price' ? unitLabel(pad.line.match?.unit) : '₹'}
        onClose={() => setPad(null)} onDone={(n) => pad && fix(pad.line)(pad.field === 'case' ? opened(pad.line, n) : pad.field === 'price' ? { price: n, priceSure: true } : { qty: n })} />
      {pickers}
    </div>
  )
}

/** Scanning into the open bill. A code this shop has taught is added at once; one other shops know is asked about; a new one is taught here, once. */
function ScanBill({ shop, lines, row, dock, onAdd, onClose, label }: { shop: Shop; lines: Line[]; row: (l: Line) => React.ReactNode; dock: React.ReactNode; onAdd: (m: ShopMatchable) => void; onClose: () => void; label: (m: ShopMatchable) => string }) {
  const { L } = useL()
  const codes = useRef<Record<string, string>>(readCache('codes') ?? {})
  const taught = useRef(new Map<string, ShopMatchable>())
  const [ask, setAsk] = useState<{ code: string; guess: ShopMatchable | null } | null>(null)
  const [last, setLast] = useState('')
  const [pick, setPick] = useState(false)
  useEffect(() => { supabase.rpc('codes_all').then(({ data }) => { if (data) { codes.current = { ...(data as Record<string, string>) }; writeCache('codes', data) } }) }, [])
  const put = (m: ShopMatchable) => { successFx(); setAsk(null); setLast(m.id); onAdd(m) }
  const teach = (code: string, m: ShopMatchable) => {
    taught.current.set(code, m); setPick(false); put(m)
    supabase.rpc('code_save', { p_code: code, p_item: { ...billLinePayload({ key: '', said: '', match: m, candidates: [], sure: true, qty: 1, price: null, priceSure: false }) } })
      .then(({ error }) => { if (error) toast({ text: L('Bill mein jud gaya, par barcode yaad nahi hua', 'बिल में जुड़ गया, पर बारकोड याद नहीं हुआ', 'Added to the bill, but the barcode was not remembered') }) })
  }
  const onCode = (code: string) => {
    if (ask || pick) return // one question at a time
    const m = taught.current.get(code) ?? shop.byMatchId.get(codes.current[code] ?? '')
    if (m) { put(m); return }
    tapFx(); setAsk({ code, guess: null })
    supabase.rpc('code_guess', { p_code: code }).then(({ data }) => { const g = typeof data === 'string' ? shop.byMatchId.get(data) : undefined; if (g) setAsk((a) => (a?.code === code ? { code, guess: g } : a)) })
  }
  const shown = [...lines].sort((a, b) => +(b.match?.id === last) - +(a.match?.id === last)).slice(0, 4)
  return (
    <>
      <Scan onCode={onCode} onClose={onClose}>
        <div className="scn-l">
          {ask ? <section className="scn-q" role="alert">
            <h2>{ask.guess ? L('Kya yeh hai?', 'क्या यह है?', 'Is it this?') : L('Naya barcode. Yeh kya hai?', 'नया बारकोड। यह क्या है?', 'New barcode. What is it?')}</h2>
            {ask.guess ? <div className="vrow"><Pic i={{ name: ask.guess.hinglish, catalog_id: ask.guess.id }} size={48} /><span className="t"><b>{label(ask.guess)}</b></span></div> : <p>{L('Ek baar bata dein, agli baar khud pehchan lega.', 'एक बार बता दें, अगली बार ख़ुद पहचान लेगा।', 'Tell it once and it will know next time.')}</p>}
            <div className="scn-k">{ask.guess && <Tap className="btn primary" onClick={() => teach(ask.code, ask.guess!)}>{L('Haan, jodein', 'हाँ, जोड़ें', 'Yes, add')}</Tap>}<Tap className={`btn ${ask.guess ? 'outline' : 'primary'}`} onClick={() => setPick(true)}>{L('Saaman chunein', 'सामान चुनें', 'Choose item')}</Tap><Tap className="btn outline" onClick={() => setAsk(null)}>{L('Rehne dein', 'रहने दें', 'Skip')}</Tap></div>
          </section>
          : <><h2 role="status">{last ? L('Bill mein jud gaya', 'बिल में जुड़ गया', 'Added to the bill') : L('Barcode ko khaane mein laayein', 'बारकोड को खाने में लाएँ', 'Bring the barcode into the frame')}</h2>{shown.map(row)}</>}
        </div>
        {dock}
      </Scan>
      <ItemPicker open={pick} line={{ key: 'code', said: '', match: null, candidates: [], sure: true, qty: 1, price: null, priceSure: false }} shop={shop} counts={new Map()} onClose={() => setPick(false)} onPick={(m) => { if (ask) teach(ask.code, m) }} />
    </>
  )
}

type T = ReturnType<typeof useT>['t']
const caseAsk = (l: Line, t: T) => t('caseAsk').replace('{w}', t(`case_${l.cases!.word}`)).replace('{u}', unitLabel(l.match?.shop?.unit ?? l.match?.unit) || t('casePc'))
const opened = (l: Line, size: number): Partial<Line> => { if (l.match) rememberCase(l.match, l.cases!.word, size); return openCases(l, size) }

function LineRow({ l, big, isBill, onPick, onChoose, onPad, fix, onRemove }: { l: Line; /** the new bill page: size and rate under the name, the amount above the buttons */ big?: boolean; isBill: boolean; onPick: () => void; onChoose: (m: ShopMatchable) => void; onPad: (f: 'qty' | 'price' | 'case') => void; fix: (p: Partial<Line>) => void; onRemove: () => void }) {
  const { t, lang } = useT()
  const [flOpen, setFlOpen] = useState(false)
  const unit = l.match?.shop?.unit ?? l.match?.unit
  const step = l.match?.loose && (unit === 'kg' || unit === 'l') ? 0.5 : 1
  const name = l.match ? itemLabel(l.match, lang) : `"${l.said}"`
  const priceOf = (m: ShopMatchable) => m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null
  const opt = (m: ShopMatchable) => { const p = m.id === l.match?.id && l.price != null ? l.price : priceOf(m); return <>{itemLabel(m, lang)}{p != null && <small>₹{+p.toFixed(2)}</small>}</> }
  // "Yahi wali?": the guess first, then the next best, one tap each. Nothing is decided until the owner taps.
  if (!l.match) return (
    <div className="fl-it q">
      <b className="fl-n">{name}</b><span className="fl-a">?</span>
      <p className="fl-qt">{t('flWhichItem')}</p>
      {l.candidates.length > 0 && <div className="fl-ch">{distinctItems(l.candidates, true).slice(0, l.kind ? 4 : 2).map((m) => <Tap key={m.id} className="fl-opt" onClick={() => onChoose(m)}>{opt(m)}</Tap>)}</div>}
      <div className="fl-ch"><Tap className="btn s primary" onClick={onPick}>{t('pickItem')}</Tap><Tap className="btn s outline" onClick={onRemove}><Icon name="x" size={22} />{t('remove')}</Tap></div>
    </div>
  )
  if (!l.sure) {
    const opts = distinctItems([l.match, ...l.candidates.filter((c) => c.id !== l.match!.id)], true).slice(0, 2)
    return (
      <div className="fl-it q">
        <b className="fl-n">{name}<span className="fl-qn">, {l.cases ? `${+l.cases.n} ${t(`case_${l.cases.word}`)}` : fmtQty(l.qty, unit)}</span></b><span className="fl-a">?</span>
        <p className="fl-qt">{t('flYahi')}</p>
        <div className="fl-ch">
          {opts.map((m) => <Tap key={m.id} className="fl-opt" onClick={() => (m.id === l.match!.id ? fix({ sure: true }) : onChoose(m))}>{opt(m)}</Tap>)}
          {opts.length < 2 && <Tap className="btn s outline" onClick={onPick}><Icon name="x" size={22} />{t('nahi')}</Tap>}
        </div>
        {opts.length > 1 && <Tap className="fl-more" onClick={onPick}>{t('flOther')}</Tap>}
      </div>
    )
  }
  // "2 bori": one tap says what a bori holds; it is remembered for this item
  if (l.cases && l.qty == null) return (
    <div className="fl-it q">
      <b className="fl-n">{name}<span className="fl-qn">, {+l.cases.n} {t(`case_${l.cases.word}`)}</span></b><span className="fl-a">?</span>
      <p className="fl-qt">{caseAsk(l, t)}</p>
      <div className="fl-ch fl-ch4">
        {(unit === 'kg' ? { bori: [50, 30, 25], katta: [25, 30, 50], peti: [10, 20, 25], carton: [10, 20, 25] }[l.cases.word] : [12, 24, 48]).map((x) => <Tap key={x} className="fl-opt" onClick={() => fix(opened(l, x))}>{x}</Tap>)}
        <Tap className="btn s outline" onClick={() => onPad('case')}>{t('caseOther')}</Tap>
      </div>
    </div>
  )
  const [base, size] = big && l.price != null && l.priceSure ? splitSize(name) : [name, '']
  const inOne = l.cases ? caseSize(l.match, l.cases.word) : null
  const priceTxt = l.price == null ? t('priceAsk') : `₹${+l.price.toFixed(2)} ${unitLabel(unit) ? '/ ' + unitLabel(unit) : ''}`.trim()
  return (
    <div className="fl-it">
      <Pic i={{ name: itemLabel(l.match, 'hinglish'), catalog_id: l.match.id }} size={40} />
      <Tap className="fl-n fl-nb" onClick={onPick} aria-label={`${name}, ${t('change')}`}>{base}</Tap>
      
      {isBill
        ? <Tap className={`fl-p ${l.price == null || !l.priceSure ? 'need' : ''}`} onClick={() => onPad('price')}>{big && l.price != null && l.priceSure ? [size, priceTxt.replace(' /', '/')].filter(Boolean).join(', ') : (l.price != null) && l.priceSure ? <><b>{rupees(lineTotal(l))}</b>{l.qty !== 1 && <small>₹{+l.price.toFixed(2)}/{unitLabel(unit) || t('casePc')}</small>}</> : priceTxt}{l.price != null && !l.priceSure && `, ${t('priceCheck')}`}</Tap>
        : <span />}
      {big && l.price != null && <strong className="nbl-a">{rupees(lineTotal(l))}</strong>}
      <div className="fl-step">
        <Tap aria-label="minus" onClick={() => (l.qty ?? 0) - step <= 0 ? onRemove() : fix({ qty: +((l.qty ?? 0) - step).toFixed(3) })}><Icon name="minus" size={22} /></Tap>
        <Tap aria-label="quantity" className="qv" onClick={() => onPad('qty')}><><b>{l.qty == null ? '?' : +l.qty.toFixed(3)}</b>{(!big || unitLabel(unit)) && <small>{unitLabel(unit) || t('casePc')}</small>}</></Tap>
        <Tap aria-label="plus" onClick={() => fix({ qty: +((l.qty ?? 0) + step).toFixed(3) })}><Icon name="plus" size={22} /></Tap>
      </div>
      {l.cases && inOne && l.qty === l.cases.n * inOne && <Tap className="fl-case" onClick={() => onPad('case')}>{t('caseIn').replace('{n}', String(+l.cases.n)).replace('{w}', t(`case_${l.cases.word}`)).replace('{x}', fmtQty(inOne, unit) + (unit === 'pc' ? ' ' + t('casePc') : ''))}</Tap>}
      {l.flavour && l.match && (
        // flavour engine: never a blocking question. Auto-picked flavour shown as a small chip; a shop that really sells a mix gets the top few as one-tap choices.
        <div className="fl-flv">
          {l.flavour.ask && <span className="fl-qn">{t('flWhich')}</span>}
          {(l.flavour.ask ?? [l.match]).map((m) => <Tap key={m.id} className={`btn s ${l.flavour!.ask && m.id === l.match!.id ? 'primary' : 'outline'}`} onClick={() => (l.flavour!.ask ? fix(withVariant(l, m)) : setFlOpen(true))}>
            {l.flavour!.ask && m.id === l.match!.id && <Icon name="tick" size={22} stroke={2.6} />}{varLabel(m, lang)}{!l.flavour!.ask && `, ${t('flChange')}`}</Tap>)}
          {l.flavour.ask && <Tap className="btn s outline" onClick={() => setFlOpen(true)}>{t('flChange')}</Tap>}
        </div>
      )}
      {l.flavour && (
        <Sheet open={flOpen} onClose={() => setFlOpen(false)}>
          <h2 className="h2">{t('flTitle')}</h2><div className="gap8" />
          <div className="stack" style={{ marginTop: 8, maxHeight: '60vh', overflowY: 'auto' }}>
            {l.flavour.options.map((m) => (
              <Tap key={m.id} className="rowb" style={{ minHeight: 56, ...(m.id === l.match?.id ? { boxShadow: 'inset 0 0 0 2px var(--ac)' } : {}) }} onClick={() => { fix(withVariant(l, m)); setFlOpen(false) }}>
                <span className="grow">{varLabel(m, lang)}</span>{m.id === l.match?.id && <Icon name="tick" size={22} stroke={3} />}</Tap>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}

/** What sells most, one press each. */
function QuickGrid({ shop, counts, strip, onAdd, onAll }: { shop: Shop; counts: Map<string, number>; strip: boolean; onAdd: (m: ShopMatchable) => void; onAll?: () => void }) {
  const { t, lang } = useT()
  const { L } = useL()
  const quick = useMemo(() => topItems(shop, 24).slice(0, 12), [shop])
  if (!quick.length) return null
  return (
          <section className="fl-quick" aria-label={t('quickAdd')}>
            <header className="hm-h"><h2>{L('Dabakar jodein', 'दबाकर जोड़ें', 'Tap to add')}</h2>{onAll && <Tap onClick={onAll}>{L('Sab maal', 'सब माल', 'All items')}<Icon name="chev" size={18} /></Tap>}</header>
            <div className={`fl-qg ${strip ? 'strip' : ''}`}>
              {quick.map((m) => {
                const c = counts.get(m.id), pr = m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null
                return <Tap key={m.id} className={`fl-q ${c ? 'on' : ''}`} onClick={() => onAdd(m)}>
                  <Pic i={{ name: itemLabel(m, 'hinglish'), catalog_id: m.id }} size={64} />
                  <span className="nm">{itemLabel(m, lang)}</span>
                  <span className="sb">{c ? <b>× {+c.toFixed(3)}</b> : pr != null ? `₹${+pr.toFixed(2)}` : <Icon name="plus" size={18} />}</span>
                </Tap>
              })}
            </div>
          </section>
  )
}

/** The mic, always in the same place under the search box: closed it is one big button, open it shows the words as they come. */
function MicBox({ on, busy, words, quiet, eg, head, sub, onStart, onStop, onHold }: { on: boolean; busy: boolean; words: string; quiet: number | null; eg: string; head: string; sub: string; onStart: () => void; onStop: () => void; onHold: () => void }) {
  const { t } = useT()
  if (!on && !busy) return <Tap className="mb" onClick={onStart}><i aria-hidden="true"><Icon name="mic" size={28} /></i><span className="t"><b>{head}</b><span role="status">{sub}</span></span></Tap>
  return (
    <section className="mb on">
      <p className="mb-h" role="status"><span className="mb-w" aria-hidden="true">{[10, 20, 14, 24, 12].map((h, k) => <i key={k} style={{ height: h }} />)}</span>{busy ? t('understanding') : quiet != null ? t('flKeepTalking') : `${t('sunRaha')}…`}</p>
      <div className={`mb-t ${words ? '' : 'eg'}`} aria-live="polite"><p>{words || eg}</p></div>
      {!busy && <div className="mb-b">
        {quiet != null && <button type="button" className="btn hold" onClick={onHold}><span style={{ transform: `scaleX(${Math.min(1, quiet / 1800)})` }} />{t('flHoldS')}</button>}
        <Tap className="btn go" onClick={onStop}><Icon name="tick" size={22} stroke={2.6} />{t('hoGaya')}</Tap>
      </div>}
    </section>
  )
}

/** Typing a bill: the list changes with every letter, "2 maggi" adds two, Enter takes the first. The box empties and stays ready for the next item. */
function TypeAdd({ shop, counts, onAdd, onNew, whole, right }: { right?: React.ReactNode; shop: Shop; counts: Map<string, number>; onAdd: (m: ShopMatchable, by: number) => void; onNew: (said: string) => void; whole?: boolean }) {
  const { t, lang } = useT()
  const { L } = useL()
  const [q, setQ] = useState('')
  const box = useRef<HTMLInputElement>(null)
  const { text, qty, part } = splitQty(q)
  const list = useMemo(() => (text ? searchItems(text, shop, 6) : []), [text, shop])
  const by = (m: ShopMatchable) => (qty == null || (part && !m.loose) ? 1 : qty)
  const add = (m: ShopMatchable) => { onAdd(m, by(m)); setQ(''); box.current?.focus() }
  return (
    <div className="ta">
      <label className="pl-search"><Icon name="search" size={22} /><input ref={box} type="search" enterKeyHint="done" autoComplete="off" autoCorrect="off" spellCheck={false} value={q} placeholder={right ? L('Saaman likhein', 'सामान लिखें', 'Type an item') : L('Likhkar jodein, jaise 2 maggi', 'लिखकर जोड़ें, जैसे 2 मैगी', 'Type to add, like 2 maggi')} aria-label={L('Likhkar jodein', 'लिखकर जोड़ें', 'Type to add')}
        onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key !== 'Enter') return; if (whole && q.trim() && (!list[0] || q.trim().split(/\s+/).length > 3)) { e.preventDefault(); onNew(q.trim()) } else if (list[0]) { e.preventDefault(); add(list[0]) } }} />
        {q && <Tap className="od-clr" aria-label={t('remove')} onClick={() => { setQ(''); box.current?.focus() }}><Icon name="x" size={22} /></Tap>}{!q && right}</label>
      {text && <div className="vc ta-l">
        {list.map((m) => { const pr = m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null, u = unitLabel(m.shop?.unit ?? m.unit), has = counts.get(m.id); return (
          // the finger must not take the cursor out of the box, or the keyboard would close after every item
          <Tap key={m.id} className="vrow" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => add(m)}>
            <Pic i={{ name: itemLabel(m, 'hinglish'), catalog_id: m.id }} size={36} />
            <span className="t"><b>{itemLabel(m, lang)}</b><span>{[pr != null ? `₹${+pr.toFixed(2)}${u ? '/' + u : ''}` : '', has ? L(`bill mein ${+has.toFixed(3)}`, `बिल में ${+has.toFixed(3)}`, `${+has.toFixed(3)} in bill`) : ''].filter(Boolean).join(', ')}</span></span>
            <span className="ta-p"><Icon name="plus" size={20} />{+by(m).toFixed(3)}</span>
          </Tap>) })}
        <Tap className="vrow ta-n" onClick={() => { setQ(''); onNew(whole ? q.trim() : text) }}><Icon name={whole ? 'chev' : 'plus'} size={22} /><span className="t">{whole ? L(`"${q.trim()}" samjhein`, `"${q.trim()}" समझें`, `Read "${q.trim()}"`) : L(`"${text}" naya jodein`, `"${text}" नया जोड़ें`, `Add "${text}" as new`)}</span></Tap>
      </div>}
    </div>
  )
}

function ItemPicker({ open, line, shop, counts, onClose, onPick }: { open: boolean; line: Line | null; shop: Shop; counts: Map<string, number>; onClose: () => void; onPick: (m: ShopMatchable) => void }) {
  const { t, lang } = useT()
  const [q, setQ] = useState('')
  const multi = line?.key === 'new'   // adding items: the list stays open, each tap adds one more; fixing a row: one tap and done
  const list = q.trim() ? searchItems(q, shop, 8) : multi ? topItems(shop, 12) : (line?.candidates.length ? distinctItems(line.candidates) : line?.said ? searchItems(line.said, shop, 8) : topItems(shop, 12))
  const close = () => { setQ(''); setOwn(null); onClose() }
  const L3 = (hg: string, hi: string, en: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg)
  const [own, setOwn] = useState<{ name: string; unit: string } | null>(null)
  const word = q.trim() || line?.said || ''
  if (own) {
    const near = own.name.trim().length > 1 ? searchItems(own.name, shop, 3) : []
    return (
      <Sheet open={open} onClose={close}>
        <h2 className="h2">{L3('Apna saaman jodein', 'अपना सामान जोड़ें', 'Add your own item')}</h2><div className="gap8" />
        <label className="vlab">{L3('Saaman ka naam', 'सामान का नाम', 'Item name')}<input className="input" autoFocus maxLength={60} value={own.name} onChange={(e) => setOwn({ ...own, name: e.target.value })} /></label>
        <div className="vseg vseg3" role="group" aria-label={L3('Kaise bikta hai', 'कैसे बिकता है', 'Sold by')} style={{ marginTop: 12 }}>{([['pc', L3('Nag / packet', 'नग / पैकेट', 'Piece')], ['kg', L3('Kilo', 'किलो', 'Kilo')], ['l', L3('Litre', 'लीटर', 'Litre')]] as const).map(([u, w]) => <button key={u} aria-pressed={own.unit === u} onClick={() => setOwn({ ...own, unit: u })}>{w}</button>)}</div>
        {near.length > 0 && <><p className="lab" style={{ margin: '16px 0 0' }}>{L3('Kahin yeh to nahi? List mein pehle se hai', 'कहीं यह तो नहीं? लिस्ट में पहले से है', 'Is it one of these? Already in the list')}</p>
          <div className="stack">{near.map((m) => <Tap key={m.id} className="rowb" onClick={() => { setOwn(null); setQ(''); onPick(m) }}><Pic i={{ name: m.hinglish, catalog_id: m.id }} size={36} /><span className="grow">{itemLabel(m, lang)}</span><span className="chev"><Icon name="chev" size={20} /></span></Tap>)}</div></>}
        <Tap className="btn primary" style={{ marginTop: 16 }} disabled={own.name.trim().length < 2} onClick={() => { const m = customItem(own.name, own.unit, shop); setOwn(null); setQ(''); onPick(m) }}><Icon name="plus" size={22} />{L3('Naya saaman jodein', 'नया सामान जोड़ें', 'Add new item')}</Tap>
        <Tap className="btn quiet" onClick={() => setOwn(null)}>{t('back')}</Tap>
      </Sheet>
    )
  }
  return (
    <Sheet open={open} onClose={close}>
      <h2 className="h2">{multi ? t('addItemBtn') : t('pickItem')}</h2><div className="gap8" />
      <input className="input" value={q} placeholder={t('searchItem')} onChange={(e) => setQ(e.target.value)} />
      {multi && !q.trim() && <p className="lab" style={{ margin: '10px 0 0' }}>{t('quickAdd')}</p>}
      <div className="stack" style={{ marginTop: 12 }}>
        {list.map((m) => {
          const c = multi ? counts.get(m.id) : undefined
          const pr = m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null
          return (
            <Tap key={m.id} className="rowb" style={{ minHeight: 60, ...(c ? { boxShadow: 'inset 0 0 0 2px var(--ac)' } : {}) }} onClick={() => { if (!multi) setQ(''); onPick(m) }}>
              <Pic i={{ name: m.hinglish, catalog_id: m.id }} size={40} /><span className="grow">{itemLabel(m, lang)}<span className="lab" style={{ display: 'block', fontSize: 17, fontWeight: 500, lineHeight: '22px' }}>{lang === 'hi' ? m.hinglish : m.hi}{pr != null ? `, ₹${+pr.toFixed(2)}` : ''}</span></span>
              {multi ? (c ? <b style={{ fontSize: 20 }}>× {+c.toFixed(3)}</b> : <Icon name="plus" size={22} />) : <span className="chev"><Icon name="chev" size={20} /></span>}
            </Tap>
          )
        })}
      </div>
      <Tap className="btn outline" style={{ marginTop: 14 }} onClick={() => setOwn({ name: word, unit: 'pc' })}><Icon name="plus" size={22} />{word ? L3(`"${word}" naya jodein`, `"${word}" नया जोड़ें`, `Add "${word}" as new`) : L3('Apna saaman jodein', 'अपना सामान जोड़ें', 'Add your own item')}</Tap>
      {multi && <Tap className="btn primary" style={{ marginTop: 14, width: '100%' }} onClick={close}><Icon name="tick" size={22} stroke={2.6} />{t('hoGaya')}</Tap>}
    </Sheet>
  )
}

function CustomerPicker({ open, shop, current, onClose, onPick }: { open: boolean; shop: Shop; current: string | null; onClose: () => void; onPick: (name: string | null, c: Customer | null) => void }) {
  const { t } = useT()
  const [q, setQ] = useState('')
  const list = shop.customers.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="h2">{t('billWhose')}</h2><div className="gap8" />
      <div style={{ display: 'flex', gap: 10 }}>
        <input className="input" value={q} placeholder={current ?? t('addName')} onChange={(e) => setQ(e.target.value)} />
        <Tap className="btn primary small" style={{ minWidth: 72 }} disabled={!q.trim()} onClick={() => { onPick(q.trim(), shop.customers.find((c) => c.name.toLowerCase() === q.trim().toLowerCase()) ?? null); setQ('') }}>{t('ok')}</Tap>
      </div>
      <div className="stack" style={{ marginTop: 12 }}>
        {list.map((c) => <Tap key={c.id} className="rowb" style={{ minHeight: 60 }} onClick={() => { onPick(c.name, c); setQ('') }}><span className="grow">{custLabel(c)}</span>{c.balance > 0 && <span style={{ color: 'var(--ud)' }}>{rupees(c.balance)}</span>}</Tap>)}
        <Tap className="rowb" style={{ minHeight: 60, boxShadow: 'inset 0 0 0 2px var(--line)', background: 'none' }} onClick={() => onPick(null, null)}><span className="grow lab">{t('walkIn')}</span></Tap>
      </div>
    </Sheet>
  )
}

// ---------- udhaar payment ----------
function PaymentView({ draft, shop, mic, onSaved }: { draft: Draft; shop: Shop; mic: MicProps; onSaved: (s: Saved) => void }) {
  const { t, lang } = useT()
  const [cust, setCust] = useState<Customer | null>(draft.customer)
  const [amount, setAmount] = useState<number | null>(draft.amount)
  const [padOpen, setPadOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const payKey = useRef(newClientKey()) // one key per payment: saving again after a lost reply never counts it twice
  const choices = cust ? [] : (draft.customerOthers.length ? draft.customerOthers : shop.customers.filter((c) => c.balance > 0).slice(0, 5))
  async function save() {
    if (!cust || !amount) return
    setBusy(true)
    const p = { customer_id: cust.id, amount, client_key: payKey.current }
    const later = isTmp(cust.id) || navigator.onLine === false
    let { data, error } = later ? { data: null, error: { message: 'offline' } } : await supabase.rpc('pay_udhaar', { p: { ...p, ask: true } })
    const twin = await askTwin(error, lang, custLabel(cust))
    if (twin?.say === 'fresh') ({ data, error } = await supabase.rpc('pay_udhaar', { p: { ...p, same_ok: true } }))
    setBusy(false)
    if (twin?.say === 'same') { invalidateShop(); navigate('/udhaar/' + cust.id, true); return }
    if (twin?.say === 'back') return
    if (error && (later || isOffline(error)) && !offlineOk() && !isTmp(cust.id)) { errorFx(); toast({ text: t('noNetKeep') }); return }
    if (error && (later || isOffline(error))) { enqueuePay(p); successFx(); invalidateShop(); if (!later) void flushQueue(); onSaved({ kind: 'payment', customer: custLabel(cust), amount, balance: cust.balance - amount, queued: true }); return }
    if (error) { errorFx(); toast({ text: t('saveFailed') }); return }
    successFx(); invalidateShop()
    onSaved({ kind: 'payment', customer: custLabel(cust), amount, balance: Number((data as { balance: number }).balance) })
  }
  return (
    <div className="app at-udhaar">
      <main className="screen v2 fl-pg">
        <TopBar title={t('paymentTitle')} back="/" right={cust ? <Tap className="vwho" onClick={() => setCust(null)}><Icon name="user" size={20} />{cust.name}</Tap> : undefined} />
        {!cust && (
          <>
            <p className="vlab" style={{ marginBottom: 12 }}>{draft.customerName ? `"${draft.customerName}", ` : ''}{t('noSuchCustomer')}</p>
            <div className="vc">
              {choices.map((c) => <Tap key={c.id} className="vrow" onClick={() => setCust(c)}><span className="vav">{(Array.from(c.name.trim())[0] ?? '•').toUpperCase()}</span><span className="t"><b>{c.name}</b></span><span className="a ud">{rupees(c.balance)}</span></Tap>)}
            </div>
          </>
        )}
        {cust && <div className="vc">
          <Tap className="vrow" style={{ minHeight: 88 }} onClick={() => setPadOpen(true)}><span className="vlab">{t('amount')}</span><span style={{ flex: 1 }} /><span className="vmid">{amount ? rupees(amount) : '?'}</span></Tap>
          <div className="vrow" style={{ minHeight: 56 }}><span className="t"><b style={{ fontWeight: 600 }}>{t('balanceNow')}</b></span><span className="a ud">{rupees(cust.balance)}</span></div>
          <div className="vrow" style={{ minHeight: 56 }}><span className="t"><b style={{ fontWeight: 600 }}>{t('balanceAfter')}</b></span><span className="a ud">{rupees(cust.balance - (amount ?? 0))}</span></div>
        </div>}
      </main>
      <FlFoot mic={mic}>
        <Tap className="btn primary" disabled={!cust || !amount || busy} onClick={save}><Icon name="tick" size={24} stroke={2.6} />{busy ? t('saving') : `${t('payDo')}${amount ? ', ' + rupees(amount) : ''}`}</Tap>
      </FlFoot>
      <NumberSheet open={padOpen} title={t('amount')} initial={amount} unit="₹" onClose={() => setPadOpen(false)} onDone={setAmount} />
    </div>
  )
}

// ---------- "Cheeni kitni bachi?": the answer shows on screen, it is not read aloud ----------
function AnswerView({ draft, mic }: { draft: Draft; mic: MicProps }) {
  const { t, lang } = useT()
  const m = draft.lines[0]?.match
  return (
    <div className="app">
      <main className="screen v2 fl-pg">
        <TopBar title={t('answerTitle')} back="/" />
        <p className="vlab">{t('heard')}: "{draft.heard}"</p>
        {m?.shop?.stock_known ? <Done icon="box" title={itemLabel(m, lang)} sub={t('stockLeft')} big={fmtQty(Math.max(0, m.shop.stock), m.shop.unit)}
          rows={m.shop.price != null ? [[lang === 'en' ? 'Selling price' : lang === 'hi' ? 'बेचने का दाम' : 'Bechne ka daam', `₹${+(+m.shop.price).toFixed(2)}`]] : []}>
          <Tap className="btn vo" onClick={() => navigate('/bolo?manual=stock')}><Icon name="stockin" size={24} />{t('plMaalAaya')}</Tap></Done> : <div className="vc vcenter" style={{ marginTop: 16, padding: '32px 24px' }}>
          {m && <div className="h2">{lang === 'hi' ? m.hi : m.shop?.name ?? m.hinglish}</div>}
          {m?.shop?.stock_known
            ? <><div className="vbig" style={{ marginTop: 8 }}>{fmtQty(Math.max(0, m.shop.stock), m.shop.unit)}</div><div className="vlab">{t('stockLeft')}</div></>
            : <p style={{ marginTop: 8 }}>{m ? t('stockUnknown') : t('notUnderstood')}</p>}
        </div>}
      </main>
      <FlFoot mic={mic}><HomeBtn className="outline fl-home" /><Tap className="btn primary" onClick={() => goBack()}>{t('ok')}</Tap></FlFoot>
    </div>
  )
}

// ---------- after ✓ ----------
// lines that took the shop's stock below zero (the stock we hold in the app was already low or zero)
const wentBelowZero = (lines: Line[]) => lines.some((l) => l.match?.shop?.stock_known && l.qty != null && l.match.shop.stock - l.qty < 0)

function SavedView({ saved, onUndo }: { saved: Saved; onUndo: () => void }) {
  const { t, lang } = useT()
  const { store } = useStore()
  const link = saved.kind === 'bill' ? `${location.origin}/b/${saved.token}` : ''
  // WhatsApp text lists every line with its flavour/size ("Maggi Masala 70g x 2 = ₹28")
  const waText = saved.kind === 'bill' ? encodeURIComponent(billText(store?.name ?? '', lang, saved.total, saved.lines, link)) : ''
  const wa = saved.kind === 'bill' ? `https://wa.me/${saved.phone ? (saved.phone.length === 10 ? '91' + saved.phone : saved.phone) : ''}?text=${waText}` : ''
  const ud = saved.kind === 'bill' && saved.pay === 'udhaar' && !!saved.customer && saved.balance != null
  const negative = saved.kind === 'bill' && wentBelowZero(saved.lines)
  const title = saved.kind === 'bill' ? (saved.queued ? t('queuedTitle') : ud ? t('wroteUdhaar') : t('billSavedV2')) : saved.kind === 'stock' ? t('stockAdded') : t('paySaved')
  const payWord = saved.kind === 'bill' ? (saved.pay === 'upi' ? 'UPI' : saved.pay === 'udhaar' ? t('udhaar') : 'Cash') : ''
  const big = saved.kind === 'bill' ? saved.total : saved.kind === 'payment' ? saved.amount : null
  const billNo = saved.kind === 'bill' && !saved.queued && saved.token ? sub1(t('flBillNo'), saved.token.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase()) : ''
  const pill = saved.kind === 'bill' ? [saved.customer ?? '', payWord].filter(Boolean).join(', ') : saved.kind === 'payment' ? saved.customer : ''
  const khata = ud ? { who: saved.kind === 'bill' ? saved.customer ?? '' : '', bal: saved.kind === 'bill' ? saved.balance ?? 0 : 0 } : saved.kind === 'payment' ? { who: saved.customer, bal: saved.balance } : null
  const lines: [React.ReactNode, React.ReactNode, boolean?][] = saved.kind === 'payment' ? [] : saved.lines.filter((l) => l.match).map((l) => {
    const u = l.match!.shop?.unit ?? l.match!.unit, known = l.match!.shop?.stock_known
    return [<>{itemLabel(l.match!, lang)}{saved.kind === 'bill' && <small>{fmtQty(l.qty, u)}</small>}{saved.kind === 'stock' && known && <small>{t('stockLeft')}: {fmtQty(+(l.match!.shop!.stock + (l.qty ?? 0)).toFixed(3), u)}</small>}</>, saved.kind === 'bill' ? rupees(lineTotal(l)) : `+ ${fmtQty(l.qty, u)}`]
  })
  const rows: typeof lines = saved.kind === 'payment'
    ? [[t('balanceNow'), rupees(saved.balance + saved.amount)], [t('paySaved'), `− ${rupees(saved.amount)}`], [t('newBal'), rupees(saved.balance), true]]
    : saved.kind === 'stock' ? lines
    : [...lines, ...(saved.discount > 0 ? [[t('flChhoot'), `− ${rupees(saved.discount)}`] as typeof lines[number]] : []), [t('flTotal'), rupees(saved.total), true], ...(khata?.who ? [[`${khata.who}: ${t('newBal')}`, rupees(khata.bal)] as typeof lines[number]] : [])]
  return (
    <div className={`app at-${ud || saved.kind === 'payment' ? 'udhaar' : saved.kind === 'stock' ? 'maal' : 'bill'}`}>
      <main className="screen v2 fl-pg fl-pg2 fl-saved">
        <div className="fl-st"><h1>{billNo}</h1><Tap className="ib" aria-label={t('goHome')} onClick={() => navigate('/', true)}><Icon name="x" size={24} /></Tap></div>
        <Done icon={saved.kind === 'bill' && saved.queued ? 'cloudOff' : 'tick'} title={title} big={big != null ? rupees(big) : undefined} sub={pill || undefined} rows={rows}>
          {saved.kind === 'bill' && saved.queued && <p className="fl-stat">{t('queuedToast')}</p>}
          {saved.kind === 'payment' && saved.queued && <p className="fl-stat">{t('syncLater')}</p>}
          {saved.kind === 'bill' && saved.unrecorded && <p className="fl-stat">{t('unrecordedNote')}</p>}
        </Done>
        
        {negative && <div className="fl-note"><b>{t('stockWasZero')}</b><Tap className="btn s outline" onClick={() => navigate('/maal')}>{t('openMaal')}</Tap></div>}
        {saved.kind === 'bill' && !saved.queued && canUndo(saved.savedAt) && (
          <div className="fl-undo">
            <span>{t('oops')}</span>
            <Tap className="btn outline s" onClick={onUndo}><Icon name="undo" size={22} />{t('undoBill')}</Tap>
          </div>
        )}
        {saved.kind !== 'bill' && !(saved.kind === 'payment' && saved.queued) && <div className="fl-undo"><span>{t('oops')}</span><Tap className="btn outline s" onClick={() => navigate('/galti')}><Icon name="undo" size={22} />{lang === 'en' ? 'Undo' : lang === 'hi' ? 'वापस लें' : 'Wapas lein'}</Tap></div>}
      </main>
      <div className="fl-foot fl-foot2">
        {saved.kind === 'bill' && !saved.queued && <a className="btn fl-wa tap" href={wa} target="_blank" rel="noreferrer"><Icon name="wa" size={24} />{t('waSend')}</a>}
        <div className="fl-r fl-r2">
          {/* after a bill the next customer is usually waiting: the next bill is the big button, home is the x at the top */}
          {saved.kind === 'bill' ? <Tap className="btn primary say" onClick={() => navigate('/bolo?n=' + Date.now(), true)}><Icon name="mic" size={22} />{t('nextBill')}</Tap> : <HomeBtn className="primary" />}
          {saved.kind === 'bill' ? <Tap className="btn outline" onClick={() => navigate(saved.billId ? '/bill/' + saved.billId : '/bill', true)}><Icon name="receipt" size={22} />{lang === 'en' ? 'See bill' : lang === 'hi' ? 'बिल देखें' : 'Bill dekhein'}</Tap>
            : saved.kind === 'stock' ? <Tap className="btn outline" onClick={() => navigate('/maal', true)}><Icon name="box" size={22} />{t('tabMaal')}</Tap>
            : <Tap className="btn outline" onClick={() => navigate('/udhaar', true)}><Icon name="book" size={22} />{t('tabUdhaar')}</Tap>}
        </div>
      </div>
    </div>
  )
}
