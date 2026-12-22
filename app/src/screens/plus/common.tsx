import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useL, type Say } from '../../lib/i18n'
import { supabase } from '../../lib/supabase'
import { readCache, swr, markDirty } from '../../lib/swr'
import { usePlan } from '../../lib/plan'
import { navigate } from '../../lib/router'
import { listen, speechSupported } from '../../lib/speech'
import { loadShop, type Shop, type ShopMatchable } from '../../lib/shop'
import { lineFrom, searchItems } from '../../voice/draft'
import { parseItems } from '../../voice/parse'
import { tokenize } from '../../voice/normalize'
import { itemsSaid } from '../../voice/commands'
import { errorFx, successFx } from '../../lib/feedback'
import { LoadError, Tap, toast, TopBar } from '../../components/ui'
import { NumberSheet } from '../../components/Pad'
import { Icon } from '../../components/Icon'

// What every Pilot Plus tool shares: the locked page, loading data, sending on WhatsApp, and catching items by voice.

export type { Say }
export { useL }
export const qtyText = (n: number, unit?: string | null) => `${+(+n).toFixed(3)}${unit && unit !== 'pc' ? ' ' + unit : ''}`
export const rsPaise = (p: number) => '₹' + Math.round(p / 100).toLocaleString('en-IN')
export const daysSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400e3))
export const waTo = (phone: string | null | undefined, text: string) => {
  const p = (phone ?? '').replace(/\D/g, '')
  return `https://wa.me/${p ? (p.length === 10 ? '91' + p : p) : ''}?text=${encodeURIComponent(text)}`
}

/** Each tool: name and what it does, in one place (Home, the Plans page and the locked page all use it). */
export const TOOLS: { feature: string; path: string; icon: string; name: [string, string, string]; why: [string, string, string] }[] = [
  { feature: 'day_close', path: '/galla', icon: 'cash', name: ['Din band karein', 'दिन बंद करें', 'Close the day'], why: ['Galla bolo, din ka hisaab save: kitna hona chahiye, kitna nikla, udhaar kitna gaya aur aaya.', 'गल्ला बोलो, दिन का हिसाब सेव: कितना होना चाहिए, कितना निकला, उधार कितना गया और आया।', 'Say the cash in the drawer and the day is saved: expected, counted, udhaar given and collected.'] },
  { feature: 'order_list', path: '/mangwana', icon: 'cart', name: ['Order list', 'ऑर्डर लिस्ट', 'Order list'], why: ['Jo khatam ho raha hai uski list khud banti hai, supplier ke hisaab se. Ek tap mein WhatsApp.', 'जो ख़त्म हो रहा है उसकी लिस्ट ख़ुद बनती है, सप्लायर के हिसाब से। एक टैप में WhatsApp।', 'A list of what is running out makes itself, split by supplier. Send it on WhatsApp in one tap.'] },
  { feature: 'asked_list', path: '/mangi', icon: 'bag', name: ['Mangi par nahi thi', 'माँगी पर नहीं थी', 'Asked for, not in shop'], why: ['Grahak ne jo maanga aur nahi tha, bolkar likh lo. Hafte mein pata chalega kya rakhna chahiye.', 'ग्राहक ने जो माँगा और नहीं था, बोलकर लिख लो। हफ़्ते में पता चलेगा क्या रखना चाहिए।', 'Say what customers asked for that you did not have. See each week what you should start keeping.'] },
  { feature: 'month_khata', path: '/mahina', icon: 'book', name: ['Mahine ka khata', 'महीने का खाता', 'Monthly khata'], why: ['Har grahak ka poore mahine ka hisaab, ek tap mein WhatsApp par.', 'हर ग्राहक का पूरे महीने का हिसाब, एक टैप में WhatsApp पर।', "Each customer's full month, sent on WhatsApp in one tap."] },
  { feature: 'rate_alert', path: '/rate', icon: 'chart', name: ['Rate badla', 'रेट बदला', 'Rate changed'], why: ['Kharid ka rate badhe to turant pata chale, aur naya bechne ka daam bhi.', 'ख़रीद का रेट बढ़े तो तुरंत पता चले, और नया बेचने का दाम भी।', 'Know at once when your buying price goes up, with a new selling price to match.'] },
  { feature: 'damage', path: '/kharab', icon: 'alert', name: ['Expiry aur kharab maal', 'एक्सपायरी और ख़राब माल', 'Expired and damaged'], why: ['Kharab maal bolkar likho. Supplier ke hisaab se list bane, paisa wapas maango.', 'ख़राब माल बोलकर लिखो। सप्लायर के हिसाब से लिस्ट बने, पैसा वापस माँगो।', 'Say what expired or broke. Get a list for each supplier and claim the money back.'] },
  { feature: 'dead_stock', path: '/ruka', icon: 'box', name: ['Ruka hua maal', 'रुका हुआ माल', 'Stock not selling'], why: ['Jo 30 din se nahi bika, aur usme kitna paisa phansa hai.', 'जो 30 दिन से नहीं बिका, और उसमें कितना पैसा फँसा है।', 'What has not sold in 30 days, and how much money is stuck in it.'] },
  { feature: 'gullak', path: '/gullak', icon: 'lock', name: ['Bachat gullak', 'बचत गुल्लक', 'Savings box'], why: ['Kisi kaam ke liye roz thoda alag rakho. Roz kitna rakhna hai, app batayega.', 'किसी काम के लिए रोज़ थोड़ा अलग रखो। रोज़ कितना रखना है, ऐप बताएगा।', 'Put a little aside each day for a goal. The app tells you how much.'] },
]
export const pick = (x: [string, string, string], lang: string) => (lang === 'en' ? x[2] : lang === 'hi' ? x[1] : x[0])
/** What the paid plan for this shop costs, from the database ("₹149"). */
export function usePlusPrice() {
  const { plan } = usePlan()
  const p = plan?.plans.find((x) => x.month > 0)
  return p ? { name: p.name, rs: rsPaise(p.month) } : null
}

/** One line of what Plus adds, with the way to it. Never blocks what the free plan already does. */
export function PlusNote({ children }: { children: ReactNode }) {
  const { L } = useL()
  return <div className="vc pt-plus"><p>{children}</p><Tap className="btn outline s" onClick={() => navigate('/plans')}>{L('Plan dekhein', 'प्लान देखें', 'See the plan')}</Tap></div>
}

function Locked({ feature }: { feature: string }) {
  const { L, lang } = useL()
  const price = usePlusPrice()
  const x = TOOLS.find((k) => k.feature === feature)!
  return (
    <div className="vempty pt-lock">
      <span className="pt-lock-i"><Icon name={x.icon} size={40} /></span>
      <h2>{pick(x.name, lang)}</h2>
      <p>{pick(x.why, lang)}</p>
      {price && <p className="pt-lock-p">{L(`Yeh ${price.name} mein hai, ${price.rs} mahina. Baaki sab free chalta rahega.`, `यह ${price.name} में है, ${price.rs} महीना। बाकी सब फ़्री चलता रहेगा।`, `This is in ${price.name}, ${price.rs} a month. Everything else stays free.`)}</p>}
      <Tap className="btn outline pl-one" onClick={() => navigate('/plans')}>{L('Plan dekhein', 'प्लान देखें', 'See the plan')}</Tap>
      <Tap className="btn quiet" onClick={() => history.length > 1 ? history.back() : navigate('/')}>{L('Abhi nahi', 'अभी नहीं', 'Not now')}</Tap>
    </div>
  )
}

/** A tool's page: title, the locked page when the plan does not have it, loading and error states. */
export function ToolPage<T>({ feature, title, data, children }: { feature: string; title?: string; data: Tool<T>; children: (v: T) => ReactNode }) {
  const { lang } = useL()
  const x = TOOLS.find((k) => k.feature === feature)!
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={title ?? pick(x.name, lang)} />
      {data.locked ? <Locked feature={feature} /> : data.failed ? <LoadError onRetry={data.load} />
        : data.v === undefined ? <div className="vstack" aria-busy="true"><i className="vsk" style={{ height: 120, borderRadius: 18 }} /><i className="vsk" style={{ height: 220, borderRadius: 18 }} /></div>
        : children(data.v)}
    </main>
  )
}

export type Tool<T> = { v: T | undefined; set: (v: T) => void; failed: boolean; locked: boolean; load: () => void }
/** Load a tool's data (the kept copy first). The database decides who may use it: error 'plan' = not in this plan. */
export function useTool<T>(feature: string, fn: string, args?: Record<string, unknown>): Tool<T> {
  const key = 'pt:' + fn + (args ? JSON.stringify(args) : '')
  const { plan } = usePlan()
  const no = !!plan && !plan.features.includes(feature)
  const [v, setV] = useState<T | undefined>(() => (no ? undefined : readCache<T>(key)))
  const [failed, setFailed] = useState(false)
  const [locked, setLocked] = useState(no)
  const load = useCallback(() => {
    setFailed(false)
    swr<T>(key, async () => { const { data, error } = await supabase.rpc(fn, args); if (error) throw error; return data as T }, setV)
      .catch((e: { message?: string }) => { if (e?.message === 'plan') setLocked(true); else if (readCache<T>(key) === undefined) setFailed(true) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  useEffect(() => { setLocked(no); if (no) return; setV(readCache<T>(key)); load() }, [key, no, load])
  return { v, set: setV, failed, locked, load }
}
/** Run a tool's change; says so when it did not save. */
export async function run<T = unknown>(fn: string, args: Record<string, unknown>, L: Say): Promise<{ ok: boolean; data: T | null }> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error?.message === 'plan') { toast({ text: L('Yeh paid plan mein hai', 'यह पेड प्लान में है', 'This is in the paid plan'), action: { label: L('Dekhein', 'देखें', 'See'), run: () => navigate('/plans') } }); return { ok: false, data: null } }
  if (error) { errorFx(); toast({ text: L('Save nahi hua. Net dekh kar dobara karein.', 'सेव नहीं हुआ। नेट देखकर दोबारा करें।', 'Not saved. Check the internet and try again.') }); return { ok: false, data: null } }
  successFx(); markDirty()
  return { ok: true, data: data as T }
}

export type Caught = { key: string; name: string; name_hi: string | null; unit: string; item_id: string | null; catalog_id: string | null; loose: boolean; said: string; qty: number }
let n = 0
export function caughtFrom(m: ShopMatchable | null, said: string, qty: number): Caught {
  const s = m?.shop
  return { key: 'c' + ++n, name: m ? s?.name ?? m.hinglish : said.charAt(0).toUpperCase() + said.slice(1), name_hi: m ? s?.name_hi ?? m.hi : null, unit: s?.unit ?? m?.unit ?? 'pc', item_id: s?.id ?? null, catalog_id: m && !m.id.startsWith('shop:') ? m.id : null, loose: m?.loose ?? false, said, qty }
}
/** Items named in a sentence, each with the quantity said (else 1). A name the shop does not know is kept as said. */
export function itemsIn(text: string, shop: Shop, withQty: boolean): Caught[] {
  const rest = itemsSaid(text, withQty)
  if (!rest) return []
  return parseItems(tokenize(rest), shop.index).filter((p) => p.said.trim() || p.candidates.length).map((p) => {
    const l = lineFrom({ ...p, qty: p.qty ?? 1 }, shop)
    // unsure guess of something the shop may simply not have: keep the owner's own word
    return caughtFrom(l.match && (withQty || l.sure) ? l.match : null, p.said, l.qty ?? 1)
  })
}

/** "Bolo" + type box that turns speech into item rows; the owner looks, removes what is wrong, saves with one tap. */
export function ItemCatcher({ withQty = false, first, eg, saveLabel, onSave }: { withQty?: boolean; first?: string | null; eg: string; saveLabel: (n: number) => string; onSave: (rows: Caught[]) => Promise<boolean> }) {
  const { L, lang } = useL()
  const [shop, setShop] = useState<Shop | null>(null)
  const [rows, setRows] = useState<Caught[]>([])
  const [text, setText] = useState('')
  const [live, setLive] = useState(false)
  const [heard, setHeard] = useState('')
  const [miss, setMiss] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pad, setPad] = useState<Caught | null>(null)
  const stop = useRef<{ stop(): void } | null>(null)
  useEffect(() => () => stop.current?.stop(), [])
  const [reading, setReading] = useState(false)
  const add = async (said: string) => {
    setReading(true); setMiss(false)
    try { await read(said) } finally { setReading(false) }
  }
  const read = async (said: string) => {
    const s = shop ?? await loadShop().catch(() => null)
    if (!s) { setMiss(true); return }
    setShop(s)
    await Promise.race([s.uniReady, new Promise((r) => setTimeout(r, 1200))])
    const got = itemsIn(said, s, withQty)
    setMiss(!got.length)
    if (got.length) setRows((x) => [...x, ...got.filter((g) => !x.some((y) => y.name === g.name))])
  }
  useEffect(() => { loadShop().then(setShop, () => {}); if (first) void add(first) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const mic = () => {
    if (live) { stop.current?.stop(); return }
    setLive(true); setMiss(false); setHeard('')
    stop.current = listen({ lang: lang === 'en' ? 'en-IN' : 'hi-IN', silenceMs: 2200, onWords: setHeard, onDone: (tx) => { setLive(false); setHeard(''); void add(tx) }, onError: () => { setLive(false); setMiss(true) } })
  }
  const label = (r: Caught) => (lang === 'hi' && r.name_hi) || r.name
  return (
    <section className="vc pt-catch">
      {rows.map((r) => (
        <div key={r.key} className="pt-row">
          <span className="t"><b>{label(r)}</b></span>
          {withQty && <Tap className="btn outline s" onClick={() => setPad(r)}>{qtyText(r.qty, r.unit) + (r.unit === 'pc' ? L(' nag', ' नग', ' pc') : '')}</Tap>}
          <Tap className="ib" aria-label={L('Hatayein', 'हटाएँ', 'Remove')} onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))}><Icon name="x" size={22} /></Tap>
        </div>
      ))}
      {rows.length > 0 && <Tap className="btn primary" disabled={busy} onClick={async () => { setBusy(true); const ok = await onSave(rows); setBusy(false); if (ok) setRows([]) }}><Icon name="tick" size={22} stroke={2.6} />{saveLabel(rows.length)}</Tap>}
      {speechSupported() && <Tap className={`btn ${rows.length ? 'outline' : 'vo'} ${live ? 'on' : ''}`} onClick={mic}><Icon name="mic" size={24} />{live ? L('Sun raha hoon…', 'सुन रहा हूँ…', 'Listening…') : rows.length ? L('Aur bolo', 'और बोलो', 'Say more') : L('Bolkar jodein', 'बोलकर जोड़ें', 'Speak to add')}</Tap>}
      <p className="hs-hint" role="status">{live && heard ? `“${heard}”` : reading ? L('Dekh raha hoon…', 'देख रहा हूँ…', 'Looking it up…') : miss ? L('Samajh nahi aaya. Dobara bolein ya neeche likhein.', 'समझ नहीं आया। दोबारा बोलें या नीचे लिखें।', 'Did not get that. Say it again or type below.') : eg}</p>
      <form className="pt-type" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { void add(text); setText('') } }}>
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} aria-label={L('Saaman likhein', 'सामान लिखें', 'Type an item')} placeholder={L('Ya yahan likhein', 'या यहाँ लिखें', 'Or type here')} />
        <Tap type="submit" className="btn outline s" disabled={!text.trim()}>{L('Jodein', 'जोड़ें', 'Add')}</Tap>
      </form>
      {shop && text.trim().length >= 2 && <div className="pt-hints">{searchItems(text, shop, 3).map((m) => <Tap key={m.id} className="btn outline s" onClick={() => { setRows((x) => [...x, caughtFrom(m, text.trim(), 1)]); setText('') }}>{lang === 'hi' ? m.hi : m.shop?.name ?? m.hinglish}</Tap>)}</div>}
      <NumberSheet open={!!pad} title={pad ? label(pad) : ''} initial={pad?.qty ?? null} unit={pad && pad.unit !== 'pc' ? pad.unit : undefined} onClose={() => setPad(null)} onDone={(q) => { const k = pad!.key; setRows((x) => x.map((y) => (y.key === k ? { ...y, qty: q } : y))) }} />
    </section>
  )
}
/** Lines as damage_add / asked_add want them. */
export const payloadOf = (rows: Caught[]) => rows.map((r) => ({ item_id: r.item_id, catalog_id: r.catalog_id, name: r.name, name_hi: r.name_hi, unit: r.unit, loose: r.loose, said: r.said, qty: r.qty }))
export const saidParam = () => new URLSearchParams(location.search).get('say')
