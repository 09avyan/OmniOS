import { useEffect, useRef, useState } from 'react'
import { logoUrl, makeLogo } from '../lib/logo'
import QRCode from 'qrcode'
import { useL, useT, rupees, type Lang } from '../lib/i18n'
import { visibleInterval } from '../lib/poll'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { navigate, href, UI2 } from '../lib/router'
import { Pic } from '../ui2/ItemArt'
import { errorFx, successFx } from '../lib/feedback'
import { backWord, useDelivery } from '../lib/delivery'
import { minsLeft, noShows, orderCode, packedOf, phone10, READY_IN, REASONS, reasonOf, refreshOrders, savePacked, STAGES, stageOf, type Stage } from '../lib/orders'
import { LoadError, NotFound, Sheet, Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { itemName } from '../components/BillCard'
import { onIphone, pushOff, pushOn, pushState, type PushState } from '../lib/push'
import { dayWord, whenBy } from '../lib/when'

type OLine = { id: string; item_id: string | null; name: string; unit: string; qty: number; price: number; available: boolean; asked_qty?: number | null; asked_name?: string | null; items?: { catalog_id: string | null; name_hi: string | null } | null }
export type Order = { id: string; token: string; customer_name: string; phone: string; status: string; reason: string | null; bill_id: string | null; mode?: 'pickup' | 'delivery'; address?: string | null; area?: string | null; rider?: string | null; out_at?: string | null; delivered_at?: string | null; paid?: string | null; back_reason?: string | null; created_at: string; updated_at: string; ready_by: string | null; reply_by: string | null; if_out?: 'call' | 'similar' | 'skip' | null; order_lines: OLine[] }
type Req = { id: string; item_id: string; name: string; customer_name: string; phone: string; status: string; created_at: string }
export const COLS = 'id,token,customer_name,phone,status,reason,bill_id,mode,address,area,rider,out_at,delivered_at,paid,back_reason,created_at,updated_at,ready_by,reply_by,if_out,order_lines(id,item_id,name,unit,qty,price,available,asked_qty,asked_name,items(catalog_id,name_hi))'
const time = (s: string) => new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const wa = (phone: string, msg: string) => `https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${encodeURIComponent(msg)}`

const whole = (x: number) => Math.round(x)
const money = (x: number) => rupees(whole(x))
const lineTot = (l: OLine) => whole(l.qty * l.price)
export const sumW = (o: Order) => o.order_lines.filter((l) => l.available).reduce((s, l) => s + lineTot(l), 0)
const initials = (n: string) => (Array.from(n.trim())[0] ?? '?').toUpperCase()
export const lname = (l: OLine, lang: Parameters<typeof itemName>[1]) => itemName({ ...l, amount: 0, catalog_id: l.items?.catalog_id, name_hi: l.items?.name_hi }, lang)
const Sk = () => <div className="od-list">{[0, 1, 2].map((k) => <div key={k} className="od-card"><i className="vsk" style={{ width: 160, height: 22 }} /><i className="vsk" style={{ width: '80%', height: 18, marginTop: 10 }} /><i className="vsk" style={{ width: '100%', height: 56, marginTop: 14, borderRadius: 14 }} /></div>)}</div>

/** Everything the shop can do to an order, for the list and the order's own page. */
export function useOrderMoves(reload: () => unknown) {
  const { t } = useT()
  const { L } = useL()
  const { store } = useStore()
  const [busy, setBusy] = useState('')
  const accept = (o: Order, min: number) => run(o, supabase.rpc('order_accept', { p_order: o.id, p_min: min, p_seen: o.updated_at }))
  const later = (o: Order) => run(o, supabase.rpc('order_later', { p_order: o.id, p_min: 10 }))
  const move = (o: Order, status: string, reason?: string) => run(o, supabase.rpc('order_action', { p_order: o.id, p_status: status, p_reason: reason ?? null }))
  async function run(o: Order, call: PromiseLike<{ error: { message: string } | null }>) {
    setBusy(o.id)
    const { error } = await call
    refreshOrders(); await reload(); setBusy('') // the buttons wait for the fresh order, so a quick second press never meets the old one
    if (error) {
      errorFx()
      toast({ text: /changed/.test(error.message) ? L('Grahak ne abhi order badla hai. Naya order dekh kar haan karein.', 'ग्राहक ने अभी ऑर्डर बदला है। नया ऑर्डर देखकर हाँ करें।', 'The customer just changed this order. Look again, then accept.') : /bad_step/.test(error.message) ? L('Yeh order beech mein badal gaya. Dobara dekhein.', 'यह ऑर्डर बीच में बदल गया। दोबारा देखें।', 'This order changed meanwhile. Please look again.') : t('saveFailed') })
      return false
    }
    successFx()
    return true
  }
  const send = (o: Order, rider: string | null) => run(o, supabase.rpc('order_send', { p_order: o.id, p_rider: rider }))
  const readyMsg = (o: Order) => wa(o.phone, o.mode === 'delivery' ? L(
    `${store?.name}: ${o.customer_name} ji, aapka order #${orderCode(o.token)} pack ho gaya. Kul ${money(sumW(o))}. Jald aapke ghar pahunchega. ${location.origin}/o/${o.token}`,
    `${store?.name}: ${o.customer_name} जी, आपका ऑर्डर #${orderCode(o.token)} पैक हो गया। कुल ${money(sumW(o))}। जल्द आपके घर पहुँचेगा। ${location.origin}/o/${o.token}`,
    `${store?.name}: ${o.customer_name}, your order #${orderCode(o.token)} is packed. Total ${money(sumW(o))}. It will reach your home soon. ${location.origin}/o/${o.token}`) : L(
    `${store?.name}: ${o.customer_name} ji, aapka order #${orderCode(o.token)} taiyaar hai. Kul ${money(sumW(o))}. Dukaan se le jaayein. ${location.origin}/o/${o.token}`,
    `${store?.name}: ${o.customer_name} जी, आपका ऑर्डर #${orderCode(o.token)} तैयार है। कुल ${money(sumW(o))}। दुकान से ले जाएँ। ${location.origin}/o/${o.token}`,
    `${store?.name}: ${o.customer_name}, your order #${orderCode(o.token)} is ready. Total ${money(sumW(o))}. Please pick it up at the shop. ${location.origin}/o/${o.token}`))
  const own = (o: Order) => run(o, supabase.rpc('order_go', { p_order: o.id })) // the shop takes it itself
  return { busy, move, accept, later, readyMsg, send, own }
}

export function useAgo(full = false) {
  const { t, lang } = useT()
  return (s: string) => {
    const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000))
    if (m < 1) return t('odNow')
    if (m < 60) return `${m} ${t('odMin')}`
    if (m < 24 * 60) return `${Math.floor(m / 60)} ${t('odHr')}`
    return full ? time(s) : dayWord(s, lang)
  }
}

const atHome = (o: Order) => o.mode === 'delivery'
const place = (o: Order) => [o.address, o.area].filter(Boolean).join(', ')
/** Where a delivery stands, in one line, for the card and the order's page. */
function Trip({ o, full }: { o: Order; full?: boolean }) {
  const { L } = useL(), ago = useAgo(), { staff } = useDelivery(false)
  if (!atHome(o)) return null
  const who = staff?.find((s) => s.id === o.rider)?.name ?? L('Staff', 'स्टाफ़', 'Staff')
  return <>
    <span className="od-when od-home"><Icon name="truck" size={20} /><span>{full ? place(o) : L('Ghar bhejna hai', 'घर भेजना है', 'Home delivery') + (o.area ? `, ${o.area}` : '')}</span></span>
    {o.status === 'ready' && (o.delivered_at ? <span className="od-when"><Icon name="book" size={20} />{L('Saaman de diya, paise baaki hain', 'सामान दे दिया, पैसे बाकी हैं', 'Delivered, still to be paid')}</span>
      : o.out_at ? <span className="od-when"><Icon name="clock" size={20} />{o.rider ? L(`${who} le gaye, ${ago(o.out_at)}`, `${who} ले गए, ${ago(o.out_at)}`, `${who} has it, ${ago(o.out_at)}`) : L(`Raste mein, ${ago(o.out_at)}`, `रास्ते में, ${ago(o.out_at)}`, `On the way, ${ago(o.out_at)}`)}</span>
      : o.back_reason && <span className="od-when"><Icon name="alert" size={20} />{L('Wapas aaya', 'वापस आया', 'Came back')}: {backWord(o.back_reason, L)}</span>)}
    {o.status === 'done' && o.delivered_at && <span className="od-when"><Icon name="tick" size={20} />{L(`${who} ne pahunchaya`, `${who} ने पहुँचाया`, `Delivered by ${who}`)}</span>}
  </>
}
/** Who takes this order to the customer. */
function SendSheet({ o, onClose, onPick }: { o: Order | null; onClose: () => void; onPick: (id: string | null) => void }) {
  const { L } = useL(), { staff, failed, load } = useDelivery(!!o)
  return <Sheet open={!!o} onClose={onClose}>{o && <>
    <h2 className="h2">{L('Kaun le jayega?', 'कौन ले जाएगा?', 'Who will take it?')}</h2>
    <p className="vlab">{place(o)}</p>
    {!staff ? failed ? <LoadError onRetry={load} /> : <i className="vsk" style={{ height: 56, margin: '12px 0', borderRadius: 14 }} />
      : <div className="od-rs">{staff.map((s) => <Tap key={s.id} className="od-rc" onClick={() => onPick(s.id)}><span>{s.name}{s.out > 0 && `, ${L(`${s.out} order raste mein`, `${s.out} ऑर्डर रास्ते में`, `${s.out} on the way`)}`}</span><Icon name="chev" size={20} /></Tap>)}</div>}
    <Tap className="btn outline" onClick={() => onPick(null)}><Icon name="store" size={22} />{L('Dukaan se khud le ja rahe hain', 'दुकान से ख़ुद ले जा रहे हैं', 'The shop takes it itself')}</Tap><div className="gap8" />
    <Tap className="btn quiet" onClick={onClose}>{L('Wapas', 'वापस', 'Back')}</Tap>
  </>}</Sheet>
}

/** Taking an order: one tap on when it will be ready. The customer sees that time at once. */
export function AcceptSheet({ o, onClose, onPick }: { o: Order | null; onClose: () => void; onPick: (min: number) => void }) {
  const { t } = useT()
  const { L } = useL()
  return (
    <Sheet open={!!o} onClose={onClose}>
      <h2 className="h2">{L('Kitni der mein taiyaar hoga?', 'कितनी देर में तैयार होगा?', 'Ready in how long?')}</h2>
      <p className="vlab">{L('Grahak ko yeh time dikhega.', 'ग्राहक को यह समय दिखेगा।', 'The customer will see this time.')}</p>
      <div className="od-min">{READY_IN.map((m) => <Tap key={m} className="btn outline" onClick={() => onPick(m)}>{m < 60 ? L(`${m} minute`, `${m} मिनट`, `${m} minutes`) : L('1 ghanta', '1 घंटा', '1 hour')}</Tap>)}</div>
      <Tap className="btn quiet" onClick={onClose}>{t('back')}</Tap>
    </Sheet>
  )
}
/** This phone's order notifications. null while the phone is being asked. */
function usePush() {
  const { lang } = useT()
  const { L } = useL()
  const [st, setSt] = useState<PushState | null>(null)
  useEffect(() => { pushState().then(setSt, () => setSt('no')) }, [])
  const flip = async () => {
    if (st === 'on') { await pushOff(); setSt('off'); return }
    try {
      const s = await pushOn(lang); setSt(s)
      if (s === 'on') { successFx(); toast({ text: L('Ab order aate hi phone batayega', 'अब ऑर्डर आते ही फ़ोन बताएगा', 'Your phone will now tell you about new orders') }) }
    } catch { errorFx(); toast({ text: L('Chalu nahi hua, dobara koshish karein', 'चालू नहीं हुआ, दोबारा कोशिश करें', 'Could not turn it on, try again') }) }
  }
  return { st, flip }
}
function useNoShows() {
  const [gone, setGone] = useState<Record<string, number>>({})
  useEffect(() => { noShows().then(setGone, () => {}) }, [])
  return (o: Order) => gone[phone10(o.phone)] ?? 0
}
type Say = ReturnType<typeof useL>['L']
/** More than the usual half hour left: the order came while the shop was closed. */
const replyWord = (by: string, L: Say, lang: Lang) => { const m = minsLeft(by), at = whenBy(by, lang); return m > 30 ? L(`${at} tak jawab dein`, `${at} तक जवाब दें`, `Answer by ${at}`) : m < 1 ? L('Abhi jawab dein', 'अभी जवाब दें', 'Answer now') : L(`${m} minute mein jawab dein`, `${m} मिनट में जवाब दें`, `Answer within ${m} min`) }
const readyWord = (by: string, L: Say, lang: Lang) => { const at = whenBy(by, lang); return L(`${at} tak taiyaar karna hai`, `${at} तक तैयार करना है`, `To be ready by ${at}`) }
/** The lines under an order: when to answer or finish, and whether this customer did not come before. */
function OrderNotes({ o, gone }: { o: Order; gone: number }) {
  const { L } = useL(), { lang } = useT()
  const waited = Math.floor((Date.now() - +new Date(o.updated_at)) / 864e5)
  const st = stageOf(o.status), when = st === 'new' && o.reply_by ? replyWord(o.reply_by, L, lang) : st === 'pack' && o.ready_by ? readyWord(o.ready_by, L, lang) : ''
  return <>
    {when && <span className="od-when"><Icon name="clock" size={20} />{st === 'pack' && o.ready_by && +new Date(o.ready_by) < Date.now() ? L('Der ho gayi: ', 'देर हो गई: ', 'Late: ') : ''}{when}</span>}
    {st === 'ready' && !atHome(o) && waited > 0 && <span className="od-when"><Icon name="clock" size={20} />{L(`${waited} din se rakha hai, koi lene nahi aaya`, `${waited} दिन से रखा है, कोई लेने नहीं आया`, `Waiting for ${waited} ${waited === 1 ? 'day' : 'days'}, not collected`)}</span>}
    {gone > 0 && st !== 'old' && <span className="od-when"><Icon name="alert" size={20} />{L(`Pehle ${gone} order lene nahi aaye`, `पहले ${gone} ऑर्डर लेने नहीं आए`, `${gone} earlier ${gone === 1 ? 'order' : 'orders'} not collected`)}</span>}
  </>
}

/** What the customer asked for, when the bag holds something else. */
function Was({ l }: { l: OLine }) {
  const { L } = useL()
  const less = l.asked_qty != null && +l.asked_qty !== +l.qty
  return l.asked_name ? <span>{L(`${l.asked_name} ki jagah`, `${l.asked_name} की जगह`, `Instead of ${l.asked_name}`)}</span> : less ? <span>{L(`${+l.asked_qty!} maange the`, `${+l.asked_qty!} माँगे थे`, `${+l.asked_qty!} asked`)}</span> : null
}

type Alt = { id: string; name: string; name_hi: string | null; catalog_id: string | null; unit: string; price: number | null; learned_price: number | null }
/** One item of an order is short: give fewer, give a similar one, or leave it out. */
function LineSheet({ l, o, onClose, onDone }: { l: OLine | null; o: Order; onClose: () => void; onDone: () => void }) {
  const { t, lang } = useT()
  const { L } = useL()
  const [n, setN] = useState(1)
  const [q, setQ] = useState('')
  const [alts, setAlts] = useState<Alt[]>([])
  const [busy, setBusy] = useState(false)
  const id = l?.id, max = l ? +(l.asked_name ? l.qty : l.asked_qty ?? l.qty) : 1
  useEffect(() => { if (id) { setN(Math.max(1, Math.ceil(max) - 1)); setQ(''); setAlts([]) } }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const w = q.replace(/[^\p{L}\p{M}\p{N} ]/gu, ' ').trim()
    if (w.length < 2) { setAlts([]); return }
    let on = true
    const wait = setTimeout(() => { void supabase.from('items').select('id,name,name_hi,catalog_id,unit,price,learned_price').or(`name.ilike.*${w}*,name_hi.ilike.*${w}*`).order('name').limit(8)
      .then(({ data }) => { if (on) setAlts(((data ?? []) as Alt[]).filter((x) => x.id !== l?.item_id && (x.price ?? x.learned_price) != null)) }) }, 250)
    return () => { on = false; clearTimeout(wait) }
  }, [q]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!l) return null
  const ask = /^(pc|pcs|nag)$/i.test(l.unit ?? '') ? max : `${max} ${l.unit}`
  const save = async (call: PromiseLike<{ error: unknown }>) => { setBusy(true); const { error } = await call; setBusy(false); if (error) { errorFx(); toast({ text: t('saveFailed') }); return } successFx(); onDone() }
  const set = (p_qty: number, p_item?: string) => save(supabase.rpc('order_line_set', { p_line: l.id, p_qty, p_item: p_item ?? null }))
  return (
    <Sheet open onClose={onClose}>
      <h2 className="h2">{lname(l, lang)}</h2>
      <p className="vlab">{L(`Grahak ne ${ask} maanga hai.`, `ग्राहक ने ${ask} माँगा है।`, `The customer asked for ${ask}.`)} {o.if_out === 'call' ? L('Badalne se pehle call karein.', 'बदलने से पहले कॉल करें।', 'Call before you change it.') : o.if_out === 'similar' ? L('Milta-julta chalega.', 'मिलता-जुलता चलेगा।', 'A similar one is fine.') : ''}</p>
      {o.if_out === 'call' && <a className="btn outline tap" style={{ textDecoration: 'none', marginTop: 12 }} href={`tel:${o.phone.replace(/\D/g, '')}`}><Icon name="phone" size={22} />{o.customer_name}</a>}
      {max > 1 && <div className="od-few"><Tap aria-label={L('Ek kam', 'एक कम', 'One less')} disabled={n <= 1} onClick={() => setN(n - 1)}><Icon name="minus" size={24} /></Tap><b aria-live="polite">{n}</b><Tap aria-label={L('Ek zyada', 'एक ज़्यादा', 'One more')} disabled={n >= max} onClick={() => setN(n + 1)}><Icon name="plus" size={24} /></Tap>
        <Tap className="btn primary" disabled={busy} onClick={() => set(n)}>{L(`${n} de rahe hain`, `${n} दे रहे हैं`, `Give ${n}`)}</Tap></div>}
      <input className="input" type="search" style={{ marginTop: 16 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Milta-julta saaman dhoondhein', 'मिलता-जुलता सामान ढूँढें', 'Find a similar item')} aria-label={L('Milta-julta saaman', 'मिलता-जुलता सामान', 'Similar item')} />
      {alts.map((x) => <Tap key={x.id} className="vrow" disabled={busy} onClick={() => set(+l.qty, x.id)}><Pic i={{ name: x.name, catalog_id: x.catalog_id }} size={40} /><span className="t"><b>{lname({ ...l, name: x.name, items: x }, lang)}</b></span><span className="a">{money((x.price ?? x.learned_price)!)}</span></Tap>)}
      <div className="gap16" />
      <Tap className="btn outline" disabled={busy} onClick={() => save(supabase.rpc('order_line_available', { p_line: l.id, p_available: false }))}>{L('Bilkul nahi hai', 'बिल्कुल नहीं है', 'Not available at all')}</Tap>
      <Tap className="btn quiet" onClick={onClose}>{t('back')}</Tap>
    </Sheet>
  )
}

/** Closing an order: tap one reason, then confirm. Nothing is pre-selected. */
export function RejectSheet({ stage, onClose, onConfirm }: { stage: Stage | null; onClose: () => void; onConfirm: (reason: string) => void }) {
  const { t, lang } = useT()
  const { L } = useL()
  const [pick, setPick] = useState('')
  useEffect(() => { if (stage) setPick('') }, [stage])
  return (
    <Sheet open={!!stage} onClose={onClose}>
      <h2 className="h2">{stage === 'new' ? t('odRejectTitle') : L('Order kyon band karna hai?', 'ऑर्डर क्यों बंद करना है?', 'Why close this order?')}</h2>
      <p className="vlab">{L('Grahak ko yahi wajah dikhegi.', 'ग्राहक को यही वजह दिखेगी।', 'The customer will see this reason.')}</p>
      <div className="od-rs">{REASONS.filter((r) => stage && r.when.includes(stage)).map((r) => <Tap key={r.id} className="od-rc" aria-pressed={pick === r.id} onClick={() => setPick(r.id)}>{r.text[lang]}{pick === r.id && <Icon name="tick" size={22} stroke={3} />}</Tap>)}</div>
      <Tap className="btn primary" disabled={!pick} onClick={() => onConfirm(REASONS.find((r) => r.id === pick)!.text[lang])}>{stage === 'new' ? t('reject') : L('Order band karein', 'ऑर्डर बंद करें', 'Close the order')}</Tap>
      <div className="gap8" />
      <Tap className="btn quiet" onClick={onClose}>{t('back')}</Tap>
    </Sheet>
  )
}

const BAR: Record<Stage, string> = { new: 'new', pack: 'act', ready: 'ok', old: 'off' }

export function Orders() {
  const { t, lang } = useT()
  const { L } = useL()
  const ago = useAgo()
  const [tab, setTab] = useState<Stage>('new')
  const [showReq, setShowReq] = useState(false)
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [reqs, setReqs] = useState<Req[]>([])
  const [q, setQ] = useState('')
  const [rej, setRej] = useState<Order | null>(null)
  const [on, setOn] = useState(true)
  const opened = useRef(false)
  const load = () => {
    const got = supabase.from('orders').select(COLS).order('created_at', { ascending: false }).limit(100)
      .then(({ data, error }) => { if (error) setFailed(true); else { setFailed(false); const l = (data ?? []) as unknown as Order[]; setOrders(l)
          // nothing new but some still open: start on those, not on an empty list (first load only)
          if (!opened.current) setTab(STAGES.slice(0, 3).find((s) => l.some((o) => stageOf(o.status) === s)) ?? 'new')
          opened.current = true } }, () => setFailed(true))
    supabase.from('item_requests').select('id,item_id,name,customer_name,phone,status,created_at').in('status', ['open', 'ordered']).order('created_at', { ascending: false })
      .then(({ data }) => setReqs((data ?? []) as Req[]))
    return got
  }
  useEffect(() => visibleInterval(load, 20000), [])
  useEffect(() => { supabase.from('stores').select('online_on').maybeSingle().then(({ data }) => { if (data) setOn(data.online_on !== false) }) }, [])
  const { busy, move, accept, readyMsg, send, own } = useOrderMoves(load), [go, setGo] = useState<Order | null>(null)
  const { staff } = useDelivery(!!orders?.some(atHome)) // who carries what, and whether there is any staff to choose from
  const push = usePush(), gone = useNoShows()
  const [acc, setAcc] = useState<Order | null>(null)
  const words: Record<Stage, string> = { new: t('ordNew'), pack: L('Pack karein', 'पैक करें', 'To pack'), ready: t('st_ready'), old: L('Purane', 'पुराने', 'Past') }
  const list = (s: Stage) => (orders ?? []).filter((o) => stageOf(o.status) === s)
  const mine = list(tab), qq = q.trim().toLowerCase()
  const find = mine.length > 6 || !!qq
  const shown = mine.filter((o) => !qq || o.customer_name.toLowerCase().includes(qq) || o.phone.includes(qq) || orderCode(o.token).toLowerCase().includes(qq.replace('#', '')))
  const byItem = Object.values(reqs.reduce<Record<string, { item_id: string; name: string; status: string; people: Req[] }>>((a, r) => {
    (a[r.item_id] ??= { item_id: r.item_id, name: r.name, status: r.status, people: [] }).people.push(r); return a }, {}))
  async function reqStatus(item: string, status: string, people: Req[], name: string) {
    const { error } = await supabase.rpc('request_status', { p_item: item, p_status: status })
    if (error) { errorFx(); return }
    successFx()
    if (status === 'arrived') people.forEach((p, i) => setTimeout(() => window.open(wa(p.phone, `Namaste ${p.customer_name}, aapka maanga hua "${name}" aa gaya hai. 🙏`), '_blank'), i * 600))
    load()
  }
  async function take(o: Order, min: number) {
    if (await accept(o, min)) toast({ text: L(`Order #${orderCode(o.token)} le liya`, `ऑर्डर #${orderCode(o.token)} ले लिया`, `Order #${orderCode(o.token)} accepted`), action: { label: words.pack, run: () => navigate('/orders/' + o.id) } })
  }
  const empty: Record<Stage, string> = {
    new: L('Abhi koi naya order nahi. Aate hi ghanti bajegi.', 'अभी कोई नया ऑर्डर नहीं। आते ही घंटी बजेगी।', 'No new orders. A bell rings when one comes.'),
    pack: L('Pack karne ko kuch nahi.', 'पैक करने को कुछ नहीं।', 'Nothing to pack.'),
    ready: L('Koi order lene ke liye nahi rakha.', 'कोई ऑर्डर लेने के लिए नहीं रखा।', 'No order is waiting to be picked up.'),
    old: t('odE3'),
  }
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={t('rowOrders')} right={<Tap className="ib b" aria-label={t('myStore')} onClick={() => navigate('/dukaan')}><Icon name="store" size={24} /></Tap>} />
      <div className="vstick"><div className="od-tabs four" role="group">
        {STAGES.map((k) => <button key={k} aria-pressed={tab === k && !showReq} onClick={() => { setTab(k); setShowReq(false); setQ('') }}>
          {k !== 'old' && <b>{orders ? list(k).length : '–'}</b>}<span>{words[k]}</span></button>)}
      </div>
      {!showReq && find && <label className="od-find"><Icon name="search" size={22} /><input type="search" inputMode="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Naam, phone ya order number', 'नाम, फ़ोन या ऑर्डर नंबर', 'Name, phone or order number')} aria-label={L('Naam, phone ya order number', 'नाम, फ़ोन या ऑर्डर नंबर', 'Name, phone or order number')} />
        {q && <Tap className="od-clr" aria-label={t('back')} onClick={() => setQ('')}><Icon name="x" size={22} /></Tap>}</label>}</div>
      {!on && <Tap className="vrow vc need" onClick={() => navigate('/dukaan')}><i><Icon name="alert" size={24} /></i><span className="t"><b>{L('Online order band hain', 'ऑनलाइन ऑर्डर बंद हैं', 'Online orders are off')}</b><span>{L('Chalu karne ke liye dabayein', 'चालू करने के लिए दबाएँ', 'Tap to turn them on')}</span></span><Icon name="chev" size={20} /></Tap>}
      {on && push.st === 'off' && <Tap className="vrow vc od-bell" onClick={push.flip}><Icon name="bell" size={24} /><span className="t"><b>{L('Naye order ki khabar', 'नए ऑर्डर की ख़बर', 'New order alerts')}</b><span>{L('App band ho tab bhi. Dabayein', 'ऐप बंद हो तब भी। दबाएँ', 'Even when closed. Tap')}</span></span><Icon name="chev" size={20} /></Tap>}
      {byItem.length > 0 && <Tap className="od-req" aria-pressed={showReq} onClick={() => setShowReq(!showReq)}><Icon name="asked" size={24} /><span className="grow">{t('odReqBtn')}</span><span className="vchip">{byItem.length}</span></Tap>}
      {showReq ? <div className="vstack">{byItem.map((g) => (
        <div key={g.item_id} className="vc vblock">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}><b style={{ font: '700 20px/28px var(--font)' }}>{g.name}</b><span className="vchip">{g.people.length} {t('peopleAsked')}</span></div>
          <p className="vlab" style={{ marginTop: 4 }}>{g.people.map((p) => `${p.customer_name} (${time(p.created_at)})`).join(', ')}</p>
          <div className="vgrid2" style={{ marginTop: 12 }}>
            {g.status === 'open' && <Tap className="btn outline s" onClick={() => reqStatus(g.item_id, 'ordered', g.people, g.name)}><Icon name="truck" size={22} />{t('willOrder')}</Tap>}
            <Tap className="btn primary s" onClick={() => reqStatus(g.item_id, 'arrived', g.people, g.name)}><Icon name="tick" size={22} stroke={3} />{t('arrivedTell')}</Tap>
          </div>
        </div>))}</div>
      : failed && !orders ? <LoadError onRetry={() => { setFailed(false); load() }} />
      : !orders ? <Sk />
      : shown.length === 0 ? <div className="vc od-none"><p>{qq ? t('odNoFind') : empty[tab]}</p>
          {tab === 'new' && on && <Tap className="btn outline s" onClick={() => navigate('/dukaan')}><Icon name="qr" size={24} />{L('Dukaan ka link bhejein', 'दुकान का लिंक भेजें', 'Share the shop link')}</Tap>}</div>
      : <div className="od-list">{shown.map((o) => {
          const lines = o.order_lines, some = lines.filter((l) => l.available), st = stageOf(o.status), dead = o.status === 'cancelled' || o.status === 'rejected'
          const done = st === 'pack' ? some.filter((l) => packedOf(o.id).has(l.id)).length : 0
          const open = () => navigate('/orders/' + o.id)
          return (
            <article key={o.id} className={`od-card b-${BAR[st]}`}>
              <Tap className="od-main" onClick={open}>
                <i className="od-av" aria-hidden>{initials(o.customer_name)}</i>
                <span className="od-who"><b>{o.customer_name}</b><span>{ago(o.created_at)}</span></span>
                <span className="od-items">#{orderCode(o.token)}, {some.length} {t('odCheez')}: {lines.slice(0, 2).map((l) => lname(l, lang)).join(', ')}{lines.length > 2 ? ` +${lines.length - 2}` : ''}</span>
                {UI2 && <span className="od-ps">{lines.slice(0, 5).map((l) => <Pic key={l.id} i={{ name: lname(l, 'hinglish'), catalog_id: l.items?.catalog_id ?? null }} size={40} />)}{lines.length > 5 && <b>+{lines.length - 5}</b>}</span>}
                <Trip o={o} /><OrderNotes o={o} gone={gone(o)} />
                <span className="od-ft"><span className={`od-amt ${dead ? 'dead' : ''}`}>{money(sumW(o))}</span>
                  {st === 'pack' && done > 0 ? <span className="vchip">{done}/{some.length} {t('odPackedN')}</span> : st === 'old' && <span className="vchip">{reasonOf(o.reason)?.id === 'noreply' ? L('Jawab nahi diya', 'जवाब नहीं दिया', 'Not answered') : t(('st_' + o.status) as 'st_new')}</span>}</span>
              </Tap>
              {st !== 'old' && <div className={st === 'pack' ? 'od-acts one' : 'od-acts'}>
                {st === 'new' && <><Tap className="btn outline s" disabled={busy === o.id} onClick={() => setRej(o)}>{t('reject')}</Tap>
                  <Tap className="btn primary s" disabled={busy === o.id} onClick={() => setAcc(o)}><Icon name="tick" size={22} stroke={3} />{t('accept')}</Tap></>}
                {st === 'pack' && <Tap className="btn primary s" onClick={open}><Icon name="box" size={24} />{words.pack}</Tap>}
                {st === 'ready' && <><a className="btn outline s tap" style={{ textDecoration: 'none' }} href={readyMsg(o)} target="_blank" rel="noreferrer">{L('Batayein', 'बताएँ', 'Tell them')}</a>
                  {atHome(o) && !o.delivered_at ? o.out_at ? <Tap className="btn outline s" onClick={open}>{L('Dekhein', 'देखें', 'See')}</Tap> : <Tap className="btn primary s" disabled={busy === o.id} onClick={() => staff && !staff.length ? own(o) : setGo(o)}><Icon name="truck" size={22} />{L('Bhejein', 'भेजें', 'Send')}</Tap>
                    : <Tap className="btn primary s" onClick={() => navigate('/bolo?order=' + o.id)}>{t('odBillShort')}</Tap>}</>}
              </div>}
            </article>)
        })}</div>}
      <AcceptSheet o={acc} onClose={() => setAcc(null)} onPick={(m) => { const o = acc!; setAcc(null); void take(o, m) }} />
      <SendSheet o={go} onClose={() => setGo(null)} onPick={(r) => { const o = go!; setGo(null); void (r ? send(o, r) : own(o)) }} />
      <RejectSheet stage={rej && stageOf(rej.status)} onClose={() => setRej(null)} onConfirm={(r) => { const o = rej!; setRej(null); void move(o, 'rejected', r) }} />
    </main>
  )
}

export function OrderDetail({ id }: { id: string }) {
  const { t, lang } = useT()
  const { L } = useL()
  const { store } = useStore()
  const ago = useAgo(true)
  const [o, setO] = useState<Order | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [packed, setPacked] = useState(() => packedOf(id))
  const [rej, setRej] = useState(false)
  const [left, setLeft] = useState(false)
  const load = () => supabase.from('orders').select(COLS).eq('id', id).maybeSingle()
    .then(({ data, error }) => { if (error && error.code !== '22P02') setFailed(true); else { setFailed(false); setO((data ?? null) as unknown as Order | null) } }, () => setFailed(true))
  // the customer can still change or cancel a new order, so the page keeps itself fresh
  useEffect(() => visibleInterval(load, 15000), [id]) // eslint-disable-line react-hooks/exhaustive-deps
  const { busy, move, accept, later, readyMsg, send, own } = useOrderMoves(load), [go, setGo] = useState(false)
  const { staff } = useDelivery(!!o && atHome(o))
  const [acc, setAcc] = useState(false)
  const [edit, setEdit] = useState<OLine | null>(null)
  const gone = useNoShows()
  if (failed && !o) return <main className="screen v2 has-bar"><TopBar back="/orders" /><LoadError onRetry={() => { setO(undefined); setFailed(false); load() }} /></main>
  if (o === undefined) return <main className="screen v2 has-bar"><TopBar back="/orders" /><div className="vstack"><i className="vsk" style={{ height: 120, borderRadius: 18 }} /><Sk /></div></main>
  if (!o) return <NotFound back="/orders" title={t('rowOrders')} text={L('Yeh order nahi mila', 'यह ऑर्डर नहीं मिला', 'This order was not found')} all={L('Sabhi order dekhein', 'सभी ऑर्डर देखें', 'See all orders')} />
  const st = stageOf(o.status), idx = o.status === 'done' ? 4 : STAGES.indexOf(st)
  const live = o.status !== 'cancelled' && o.status !== 'rejected'
  const canPack = st === 'pack', canEdit = canPack || st === 'new'
  const avail = o.order_lines.filter((l) => l.available), final = sumW(o)
  const gross = o.order_lines.reduce((s, l) => s + lineTot(l), 0)
  const nPacked = avail.filter((l) => packed.has(l.id)).length
  const bill = () => navigate('/bolo?order=' + o.id)
  async function toggle(l: OLine) { const { error } = await supabase.rpc('order_line_available', { p_line: l.id, p_available: !l.available }); if (error) errorFx(); load() }
  function tick(l: OLine) {
    const n = new Set(packed); if (n.has(l.id)) n.delete(l.id); else n.add(l.id)
    setPacked(n); savePacked(o!.id, n)
    if (o!.status === 'accepted') void move(o!, 'packing') // the first tick is the start of packing; the customer sees it
  }
  const reason = reasonOf(o.reason)?.text[lang] ?? o.reason
  const steps = [L('Naya', 'नया', 'New'), L('Packing', 'पैकिंग', 'Packing'), t('st_ready'), L('Bill', 'बिल', 'Bill')]
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/orders" title={`${t('odOrder')} #${orderCode(o.token)}`} />
      {live
        ? <ol className="od-st vc" aria-label={t('odTime')}>{steps.map((k, i) => <li key={k} className={i < idx ? 'on' : i === idx ? 'now' : ''} aria-current={i === idx ? 'step' : undefined}><i>{i < idx ? <Icon name="tick" size={18} stroke={3} /> : i + 1}</i><span>{k}</span></li>)}</ol>
        : <div className="vc od-shut" role="status"><b>{o.status === 'cancelled' ? L('Grahak ne order radd kiya', 'ग्राहक ने ऑर्डर रद्द किया', 'The customer cancelled') : reasonOf(o.reason)?.id === 'noreply' ? L('Samay par jawab nahi diya, order band ho gaya', 'समय पर जवाब नहीं दिया, ऑर्डर बंद हो गया', 'Not answered in time, so it closed') : L('Aapne order band kiya', 'आपने ऑर्डर बंद किया', 'You closed this order')}</b>{reason && reasonOf(o.reason)?.id !== 'noreply' && <p className="vlab">{reason}</p>}</div>}

      <section className="od-who2 vc">
        <span className="t"><b>{o.customer_name}</b><span>{o.phone}</span><span>{ago(o.created_at)}</span>
          {o.if_out && <span>{L('Agar kuch khatam ho', 'अगर कुछ खत्म हो', 'If something is finished')}: {o.if_out === 'call' ? L('pehle call karein', 'पहले कॉल करें', 'call first') : o.if_out === 'similar' ? L('milta-julta de dein', 'मिलता-जुलता दे दें', 'give a similar one') : L('chhod dein', 'छोड़ दें', 'leave it out')}</span>}</span>
        <a className="ib tap" href={`tel:${o.phone.replace(/\D/g, '')}`} aria-label={t('odCall')}><Icon name="phone" size={24} /></a>
        <a className="ib tap" href={wa(o.phone, `${store?.name}: ${o.customer_name} ji, order #${orderCode(o.token)}: `)} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Icon name="wa" size={24} /></a>
        <div className="od-notes"><Trip o={o} full /><OrderNotes o={o} gone={gone(o)} /></div>
      </section>

      <section className="od-sec">
        <h3 className="od-h">{t('odSaaman')}{canPack && avail.length > 0 && <span className="od-prog">{nPacked}/{avail.length} {t('odPackedN')}</span>}</h3>
        <div className="vc">
          {canPack && <p className="vlab od-hint">{t('odTapPack')}</p>}
          {o.order_lines.map((l) => {
            const ok = packed.has(l.id) && l.available
            return (
              <div key={l.id} className={`od-line ${l.available ? '' : 'off'} ${canPack ? '' : 'ro'}`}>
                <Tap className="od-chk" disabled={!canPack || !l.available} aria-pressed={canPack ? ok : undefined} onClick={() => tick(l)}>
                  <i className={ok ? 'on' : ''}>{ok && <Icon name="tick" size={22} stroke={3} />}</i>
                  <span className="t"><b>{lname(l, lang)}</b>
                    <span>{/^(pc|pcs|nag)$/i.test(l.unit ?? '') ? +l.qty : `${+l.qty} ${l.unit}`} × {money(l.price)}</span>{l.available && <Was l={l} />}</span>
                </Tap>
                <span className="od-r"><em>{l.available ? money(lineTot(l)) : t('notAvail')}</em>
                  {canEdit && <Tap className="od-no" aria-pressed={!l.available} aria-label={`${lname(l, lang)}: ${l.available ? UI2 ? L('Kam hai ya nahi hai', 'कम है या नहीं है', 'Less or not available') : t('notAvail') : t('odBack')}`} onClick={() => UI2 && l.available ? setEdit(l) : toggle(l)}>{l.available ? UI2 ? L('Kam / nahi hai', 'कम / नहीं है', 'Less / none') : t('notAvail') : t('odBack')}</Tap>}</span>
              </div>)
          })}
        </div>
      </section>
      <div className="vc od-tot">
        {gross > final && <><div><span>{t('odItemsTotal')}</span><span>{money(gross)}</span></div>
          <div><span>{t('odRemoved')}</span><span>−{money(gross - final)}</span></div></>}
        <div className="f"><span>{t('total')}, {avail.length} {t('odCheez')}</span><b>{money(final)}</b></div>
      </div>

      {canEdit && !avail.length && <p className="vc od-none">{L('Is order mein koi saaman nahi bacha. Order band karein, grahak ko pata chal jayega.', 'इस ऑर्डर में कोई सामान नहीं बचा। ऑर्डर बंद करें, ग्राहक को पता चल जाएगा।', 'No item is left in this order. Close it, and the customer will know.')}</p>}
      <div className="od-foot">
        {canEdit && !avail.length ? <Tap className="btn primary" disabled={!!busy} onClick={() => setRej(true)}>{L('Order band karein', 'ऑर्डर बंद करें', 'Close the order')}</Tap>
        : st === 'new' ? <div className="vgrid2 w">
          <Tap className="btn outline" disabled={!!busy} onClick={() => setRej(true)}>{t('reject')}</Tap>
          <Tap className="btn primary" disabled={!!busy} onClick={() => setAcc(true)}><Icon name="tick" size={22} stroke={3} />{t('accept')}</Tap>
        </div>
        : canPack && UI2 && nPacked === avail.length ? <a className="btn primary tap" style={{ textDecoration: 'none' }} href={readyMsg(o)} target="_blank" rel="noreferrer" onClick={() => void move(o, 'ready')}><Icon name="wa" size={24} />{L('Taiyaar, grahak ko batayein', 'तैयार, ग्राहक को बताएँ', 'Ready, tell the customer')}</a>
        : canPack ? <Tap className={`btn ${nPacked === avail.length ? 'primary' : 'outline'}`} disabled={!!busy} onClick={() => nPacked === avail.length ? move(o, 'ready') : setLeft(true)}><Icon name="tick" size={22} stroke={3} />{t('odPacked')}</Tap>
        : st === 'ready' ? <div className="vgrid2 w">
          <a className="btn outline tap" style={{ textDecoration: 'none' }} href={readyMsg(o)} target="_blank" rel="noreferrer"><Icon name="wa" size={24} />{L('Batayein', 'बताएँ', 'Tell them')}</a>
          {atHome(o) && !o.delivered_at && !o.out_at ? <Tap className="btn primary" disabled={!!busy} onClick={() => staff && !staff.length ? own(o) : setGo(true)}><Icon name="truck" size={24} />{L('Bhejein', 'भेजें', 'Send')}</Tap>
            : atHome(o) && !o.delivered_at && o.rider ? <Tap className="btn outline" disabled={!!busy} onClick={() => send(o, null)}><Icon name="undo" size={24} />{L('Wapas aaya', 'वापस आया', 'Came back')}</Tap>
            : <Tap className="btn primary" onClick={bill}>{t('odBillShort')}</Tap>}
        </div>
        : o.bill_id ? <Tap className="btn outline" onClick={() => navigate('/bill/' + o.bill_id)}><Icon name="bill" size={24} />{L('Bill dekhein', 'बिल देखें', 'See the bill')}</Tap> : null}
      </div>
      {canPack && avail.length > 0 && <div className="vc od-more">
        {UI2 && o.ready_by && <Tap className="vrow" disabled={!!busy} onClick={() => later(o)}><Icon name="clock" size={24} /><span className="t"><b>{L('10 minute aur chahiye', '10 मिनट और चाहिए', '10 more minutes')}</b><span>{L('Grahak ko naya time dikhega', 'ग्राहक को नया समय दिखेगा', 'The customer sees the new time')}</span></span></Tap>}
        {UI2 && nPacked === avail.length && <Tap className="vrow" disabled={!!busy} onClick={() => move(o, 'ready')}><Icon name="tick" size={24} /><span className="t"><b>{L('Taiyaar, message nahi bhejna', 'तैयार, मैसेज नहीं भेजना', 'Ready, without a message')}</b></span></Tap>}
        <Tap className="vrow" onClick={bill}><Icon name="bill" size={24} /><span className="t"><b>{t('odBillNow')}</b></span><Icon name="chev" size={20} /></Tap>
        <Tap className="vrow" onClick={() => setRej(true)}><Icon name="x" size={24} /><span className="t"><b>{L('Order band karein', 'ऑर्डर बंद करें', 'Close the order')}</b></span><Icon name="chev" size={20} /></Tap>
      </div>}
      {st === 'ready' && <div className="vc od-more">
        {atHome(o) && o.out_at && !o.rider && !o.delivered_at && <Tap className="vrow" disabled={!!busy} onClick={() => send(o, null)}><Icon name="undo" size={24} /><span className="t"><b>{L('Wapas aaya', 'वापस आया', 'Came back')}</b></span></Tap>}
        {atHome(o) && !o.delivered_at && (!o.out_at || !!o.rider) && <Tap className="vrow" onClick={bill}><Icon name="bill" size={24} /><span className="t"><b>{L('Khud diya, bill banayein', 'ख़ुद दिया, बिल बनाएँ', 'I gave it myself, make the bill')}</b></span><Icon name="chev" size={20} /></Tap>}
        {atHome(o) && !!o.rider && o.out_at && !o.delivered_at && <Tap className="vrow" onClick={() => setGo(true)}><Icon name="truck" size={24} /><span className="t"><b>{L('Doosre staff ko dein', 'दूसरे स्टाफ़ को दें', 'Give it to someone else')}</b></span><Icon name="chev" size={20} /></Tap>}
        <Tap className="vrow" onClick={() => move(o, 'packing')}><Icon name="undo" size={24} /><span className="t"><b>{L('Wapas packing mein', 'वापस पैकिंग में', 'Back to packing')}</b></span></Tap>
        <Tap className="vrow" onClick={() => setRej(true)}><Icon name="x" size={24} /><span className="t"><b>{atHome(o) ? L('Order band karein', 'ऑर्डर बंद करें', 'Close the order') : L('Lene nahi aaye, band karein', 'लेने नहीं आए, बंद करें', 'Not collected, close it')}</b></span><Icon name="chev" size={20} /></Tap>
      </div>}
      <SendSheet o={go ? o : null} onClose={() => setGo(false)} onPick={(r) => { setGo(false); void (r ? send(o, r) : own(o)) }} />
      <LineSheet l={edit} o={o} onClose={() => setEdit(null)} onDone={() => { setEdit(null); load() }} />
      <Sheet open={left} onClose={() => setLeft(false)}>
        <h2 className="h2">{L(`${avail.length - nPacked} saaman par tick nahi hai`, `${avail.length - nPacked} सामान पर टिक नहीं है`, `${avail.length - nPacked} ${avail.length - nPacked === 1 ? 'item is' : 'items are'} not ticked`)}</h2>
        <p className="vlab">{avail.filter((l) => !packed.has(l.id)).slice(0, 4).map((l) => lname(l, lang)).join(', ')}</p>
        <div className="gap16" />
        <Tap className="btn primary" onClick={() => { setLeft(false); void move(o, 'ready') }}>{L('Sab thaile mein hai, taiyaar', 'सब थैले में है, तैयार', 'All in the bag, ready')}</Tap>
        <div className="gap8" />
        <Tap className="btn quiet" onClick={() => setLeft(false)}>{t('back')}</Tap>
      </Sheet>
      <AcceptSheet o={acc ? o : null} onClose={() => setAcc(false)} onPick={(m) => { setAcc(false); void accept(o, m) }} />
      <RejectSheet stage={rej ? st : null} onClose={() => setRej(false)} onConfirm={(r) => { setRej(false); void move(o, 'rejected', r) }} />
    </main>
  )
}

// "Meri online dukaan": on/off, link, QR on screen / print / share.
export function MyStore() {
  const { t } = useT()
  const { L } = useL()
  const push = usePush()
  const [hrs, setHrs] = useState({ open_at: '08:00', close_at: '21:00' })
  const { store, reload } = useStore()
  const [qr, setQr] = useState('')
  const [slug, setSlug] = useState<string | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [on, setOn] = useState(true)
  const [phoneOn, setPhoneOn] = useState(true)
  const [logo, setLogo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const load = () => {
    setFailed(false)
    supabase.from('stores').select('public_slug,online_on,logo_path,open_at,close_at,show_phone').maybeSingle().then(({ data, error }) => { if (error) { setFailed(true); return } setSlug(data?.public_slug ?? null); setOn(data?.online_on ?? true); setPhoneOn(data?.show_phone ?? true); setLogo(data?.logo_path ?? null); if (data) setHrs({ open_at: String(data.open_at).slice(0, 5), close_at: String(data.close_at).slice(0, 5) }) }, () => setFailed(true))
  }
  // owner picks a photo -> squared and shrunk on the phone -> <store_id>/logo.* in the public logos bucket
  async function upload(f?: File) {
    if (!f || !store) return
    setBusy(true)
    try {
      const b = await makeLogo(f), ext = b.type === 'image/png' ? 'png' : 'webp', name = `${store.id}/logo.${ext}`
      const up = await supabase.storage.from('logos').upload(name, b, { upsert: true, contentType: b.type, cacheControl: '3600' })
      if (up.error) throw up.error
      const path = `${name}?v=${Date.now()}`
      const { error } = await supabase.from('stores').update({ logo_path: path }).eq('id', store.id)
      if (error) throw error
      successFx(); setLogo(path); toast({ text: t('logoDone') })
    } catch { errorFx(); toast({ text: t('logoFail') }) } finally { setBusy(false); if (fileRef.current) fileRef.current.value = '' }
  }
  async function removeLogo() {
    if (!store) return
    const { error } = await supabase.from('stores').update({ logo_path: null }).eq('id', store.id)
    if (error) { errorFx(); return }
    successFx(); setLogo(null)
    supabase.storage.from('logos').remove([`${store.id}/logo.webp`, `${store.id}/logo.png`]).then(() => {}, () => {}) // the file too; a leftover is harmless
  }
  useEffect(load, [])
  const link = slug ? `${location.origin}/s/${slug}` : ''
  useEffect(() => { if (link) QRCode.toDataURL(link, { width: 480, margin: 1, color: { dark: '#1F1A14', light: '#FFFFFF' } }).then(setQr) }, [link])
  async function saveHours(p: Partial<typeof hrs>) {
    if (!Object.values(p)[0]) return // the time was cleared: keep the old one
    const old = hrs; setHrs({ ...hrs, ...p })
    const { error } = await supabase.from('stores').update(p).eq('id', store!.id)
    if (error) { errorFx(); setHrs(old); toast({ text: t('saveFailed') }) } else { successFx(); toast({ text: t('saved') }) }
  }
  async function toggle() {
    const { error } = await supabase.from('stores').update({ online_on: !on }).eq('id', store!.id)
    if (error) { errorFx(); return } successFx(); setOn(!on); reload()
  }
  async function togglePhone() {
    const { error } = await supabase.from('stores').update({ show_phone: !phoneOn }).eq('id', store!.id)
    if (error) { errorFx(); toast({ text: t('saveFailed') }) } else { successFx(); setPhoneOn(!phoneOn); toast({ text: t('saved') }) }
  }
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/orders" title={t('myStore')} />
      {failed ? <LoadError onRetry={() => { setSlug(undefined); load() }} /> : slug === undefined ? <i className="vsk" style={{ height: 300, borderRadius: 18 }} />
        : !slug ? <div className="vempty"><h2>{t('noSlug')}</h2></div> : <div className="vstack">
        <Tap className="vrow vc" style={{ minHeight: 72 }} onClick={toggle} role="switch" aria-checked={on}><span className="t"><b>{t('onlineOrders')}</b></span><span className={`pl-sw ${on ? 'on' : ''}`} aria-hidden="true" /></Tap>
        {push.st && <Tap className="vrow vc od-sw" role="switch" aria-checked={push.st === 'on'} aria-disabled={push.st === 'no' || push.st === 'blocked'} onClick={() => { if (push.st === 'on' || push.st === 'off') void push.flip() }}><span className="t"><b>{L('Naye order ki khabar', 'नए ऑर्डर की ख़बर', 'New order alerts')}</b>
          <span>{push.st === 'blocked' ? L('Phone ne roka hai. Browser ki settings mein Notifications ko Allow karein.', 'फ़ोन ने रोका है। ब्राउज़र की सेटिंग में Notifications को Allow करें।', 'Blocked on this phone. Allow notifications in the browser settings.')
            : push.st === 'no' ? onIphone() ? L('iPhone par pehle app ko Home Screen par jodein.', 'iPhone पर पहले ऐप को होम स्क्रीन पर जोड़ें।', 'On iPhone, first add the app to the Home Screen.') : L('Is phone par nahi chalega. App khula rakhein, ghanti bajegi.', 'इस फ़ोन पर नहीं चलेगा। ऐप खुला रखें, घंटी बजेगी।', 'Not possible on this phone. Keep the app open and the bell will ring.')
            : L('App band ho tab bhi', 'ऐप बंद हो तब भी', 'Even with the app closed')}</span></span>{(push.st === 'on' || push.st === 'off') && <span className={`pl-sw ${push.st === 'on' ? 'on' : ''}`} aria-hidden="true" />}</Tap>}
        <div className="vc vblock">
          <b>{L('Dukaan ka time', 'दुकान का समय', 'Shop hours')}</b>
          <div className="od-hrs">
            <label><span className="vlab">{L('Khulti hai', 'खुलती है', 'Opens')}</span><input type="time" value={hrs.open_at} onChange={(e) => saveHours({ open_at: e.target.value })} /></label>
            <label><span className="vlab">{L('Band hoti hai', 'बंद होती है', 'Closes')}</span><input type="time" value={hrs.close_at} onChange={(e) => saveHours({ close_at: e.target.value })} /></label>
          </div>
          <p className="vlab">{L('30 minute mein jawab na mile to order apne aap band hota hai. Raat ke order ka time dukaan khulne se ginte hain.', '30 मिनट में जवाब न मिले तो ऑर्डर अपने आप बंद होता है। रात के ऑर्डर का समय दुकान खुलने से गिनते हैं।', 'An order closes by itself if not answered in 30 minutes. For orders at night, the time counts from opening.')}</p>
        </div>
        <Tap className="vrow vc" style={{ minHeight: 72 }} onClick={togglePhone} role="switch" aria-checked={phoneOn}><span className="t"><b>{L('Online dukaan par mera phone number dikhayein', 'ऑनलाइन दुकान पर मेरा फ़ोन नंबर दिखाएँ', 'Show my phone number on my online shop')}</b></span><span className={`pl-sw ${phoneOn ? 'on' : ''}`} aria-hidden="true" /></Tap>
        <div className="vc vblock vlogo">
          <span className="vlogo-img">{logoUrl(logo) ? <img src={logoUrl(logo)} alt="" /> : <Icon name="camera" size={28} />}</span>
          <span className="t"><b>{t('logoTitle')}</b><small>{t('logoHint')}</small></span>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
          <div className="vlogo-acts">
            <Tap className="btn outline s" disabled={busy} onClick={() => fileRef.current?.click()}><Icon name="camera" size={22} />{busy ? t('logoBusy') : logo ? t('logoChange') : t('logoAdd')}</Tap>
            {logo && !busy && <Tap className="btn outline s" onClick={removeLogo}><Icon name="x" size={22} />{t('logoRemove')}</Tap>}
          </div>
        </div>
        <div className="vc vblock vcenter">
          <div className="vfig">{store?.name}</div>
          {qr && <div className="vqr"><img src={qr} alt="QR" /></div>}
          <p className="vlab" style={{ wordBreak: 'break-all', marginTop: 16 }}>{link}</p>
          <a className="btn outline tap" style={{ textDecoration: 'none', marginTop: 12 }} href={href('/s/' + slug)} target="_blank" rel="noreferrer"><Icon name="eye" size={24} />{t('seeAsCust')}</a>
        </div>
        <a className="btn wa tap" style={{ textDecoration: 'none' }} href={`https://wa.me/?text=${encodeURIComponent(`${store?.name} se ab online order karein, dukaan se le jaayein: ${link}`)}`} target="_blank" rel="noreferrer"><Icon name="wa" size={24} />{t('shareStore')}</a>
        <div className="vc rw od-ways"><h2>{L('Bina QR ke bhi grahak kholein', 'बिना QR के भी ग्राहक खोलें', 'Without the QR too')}</h2>
          {[
            { i: 'grid' as const, b: L('Link copy karein', 'लिंक कॉपी करें', 'Copy the link'), s: L('Google Maps par apni dukaan ke “Website” mein bhi yahi daalein', 'Google Maps पर अपनी दुकान के “Website” में भी यही डालें', 'Also paste it as “Website” of your shop on Google Maps'), x: link },
            { i: 'wa' as const, b: L('WhatsApp Business ka auto jawab', 'WhatsApp Business का ऑटो जवाब', 'WhatsApp Business auto reply'), s: L('Copy karke Greeting message mein daalein. Naye grahak ko link apne aap jayega', 'कॉपी करके Greeting message में डालें। नए ग्राहक को लिंक अपने आप जाएगा', 'Copy it into Greeting message. New customers get the link by themselves'), x: L(`Namaste! ${store?.name} mein swagat hai. Saaman yahan chunein, taiyaar milega: ${link}`, `नमस्ते! ${store?.name} में स्वागत है। सामान यहाँ चुनें, तैयार मिलेगा: ${link}`, `Welcome to ${store?.name}. Choose your items here and we keep them ready: ${link}`) },
          ].map((w) => <Tap key={w.b} onClick={() => navigator.clipboard.writeText(w.x).then(() => { successFx(); toast({ text: L('Copy ho gaya', 'कॉपी हो गया', 'Copied') }) }, () => { errorFx(); toast({ text: w.x }) })}><i><Icon name={w.i} size={22} /></i><span className="t"><b>{w.b}</b><span>{w.s}</span></span></Tap>)}
          <p>{L('Grahak ', 'ग्राहक ', 'A customer can open ')}<b>{location.host}/s</b>{phoneOn ? L(' kholkar dukaan ka naam ya aapka phone number likhe, to bhi dukaan khulegi.', ' खोलकर दुकान का नाम या आपका फ़ोन नंबर लिखे, तो भी दुकान खुलेगी।', ' and write your shop name or phone number.') : L(' kholkar dukaan ka naam likhe, to bhi dukaan khulegi.', ' खोलकर दुकान का नाम लिखे, तो भी दुकान खुलेगी।', ' and write your shop name.')}</p>
        </div>
        <Tap className="btn outline" onClick={() => window.print()}><Icon name="print" size={24} />{t('printQr')}</Tap>
      </div>}
      {qr && <div className="qr-print-only"><b>{store?.name}</b>{L('Ghar baithe order karein. Scan karein:', 'घर बैठे ऑर्डर करें। स्कैन करें:', 'Order from home. Scan:')}<img src={qr} alt="" />{L('Ya phone mein likhein: ', 'या फ़ोन में लिखें: ', 'Or type: ')}{link.replace(/^https?:\/\//, '')}</div>}
    </main>
  )
}
