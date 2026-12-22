import { useEffect, useRef, useState } from 'react'
import { logoUrl, makeLogo } from '../lib/logo'
import QRCode from 'qrcode'
import { useT, rupees } from '../lib/i18n'
import { visibleInterval } from '../lib/poll'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { navigate, href, UI2 } from '../lib/router'
import { errorFx, notifyFx, successFx } from '../lib/feedback'
import { EmptyText, HomeBtn, LoadError, Sheet, Tap, toast, TopBar } from '../components/ui'
import { Lid } from '../ui2/Lid'
import { Icon } from '../components/Icon'
import { itemName } from '../components/BillCard'
import { dayWord } from '../lib/when'

type OLine = { id: string; item_id: string | null; name: string; unit: string; qty: number; price: number; available: boolean; items?: { catalog_id: string | null; name_hi: string | null } | null }
type Order = { id: string; token: string; customer_name: string; phone: string; status: string; reason: string | null; created_at: string; order_lines: OLine[] }
type Req = { id: string; item_id: string; name: string; customer_name: string; phone: string; status: string; created_at: string }
const time = (s: string) => new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const wa = (phone: string, msg: string) => `https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${encodeURIComponent(msg)}`

// New-order chime (no audio file needed). Played by useNewOrders when the count of new orders grows.
const chime = notifyFx
let lastNew = -1
// One shared poller for every screen that shows the badge (not one per screen), paused while the app is hidden.
const subs = new Set<(n: number) => void>()
let stopPoll: (() => void) | undefined
let lastCheck = 0
const checkNew = () => { if (Date.now() - lastCheck < 25000) return; lastCheck = Date.now(); void supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'new').then(({ count, error }) => {
  if (error) return
  const c = count ?? 0
  if (lastNew >= 0 && c > lastNew) chime()
  lastNew = c; subs.forEach((f) => f(c))
}) }
/** Count of new orders, polled every 30 s while the app is open and visible; plays a chime when it goes up. */
export function useNewOrders() {
  const [n, setN] = useState(Math.max(0, lastNew))
  useEffect(() => {
    subs.add(setN)
    if (!stopPoll) stopPoll = visibleInterval(checkNew, 30000)
    return () => { subs.delete(setN); if (!subs.size && stopPoll) { stopPoll(); stopPoll = undefined } }
  }, [])
  return n
}

const whole = (x: number) => Math.round(x)
const money = (x: number) => rupees(whole(x))
const lineTot = (l: OLine) => whole(l.qty * l.price)
const sumW = (o: Order) => o.order_lines.filter((l) => l.available).reduce((s, l) => s + lineTot(l), 0)
const initials = (n: string) => (n.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('') || '?').toUpperCase()
const lname = (l: OLine, lang: Parameters<typeof itemName>[1]) => itemName({ ...l, amount: 0, catalog_id: l.items?.catalog_id, name_hi: l.items?.name_hi }, lang)
const Sk = () => <div className="od-list">{[0, 1, 2].map((k) => <div key={k} className="od-card"><i className="vsk" style={{ width: 160, height: 22 }} /><i className="vsk" style={{ width: '80%', height: 18, marginTop: 10 }} /><i className="vsk" style={{ width: '100%', height: 56, marginTop: 14, borderRadius: 14 }} /></div>)}</div>
const STAGE: Record<string, number> = { new: 0, accepted: 1, packing: 2, ready: 3, billing: 4, done: 4 }
const REASONS = ['odRs1', 'odRs2', 'odRs3', 'odRs4'] as const

/** Moves an order one step forward; shared by the list card and the detail footer. Returns true when saved. */
async function advance(o: Order, status: string, storeName: string | undefined, t: (k: never) => string, reason?: string) {
  const { error } = await supabase.rpc('order_action', { p_order: o.id, p_status: status, p_reason: reason ?? null })
  if (error) { errorFx(); toast({ text: (t as (k: string) => string)('saveFailed') }); return false }
  successFx()
  if (status === 'ready') window.open(wa(o.phone, `${storeName}: ${o.customer_name} ji, aapka order taiyaar hai. ${location.origin}/o/${o.token}`), '_blank')
  return true
}

function useAgo(full = false) {
  const { t, lang } = useT()
  return (s: string) => {
    const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000))
    if (m < 1) return t('odNow')
    if (m < 60) return `${m} ${t('odMin')}`
    if (m < 24 * 60) return `${Math.floor(m / 60)} ${t('odHr')}`
    return full ? time(s) : dayWord(s, lang)
  }
}

/** Reject sheet: tap one reason, then confirm. Nothing is pre-selected. */
function RejectSheet({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm: (reason: string) => void }) {
  const { t } = useT()
  const [pick, setPick] = useState('')
  useEffect(() => { if (open) setPick('') }, [open])
  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="h2">{t('odRejectTitle')}</h2>
      <div className="od-rs">{REASONS.map((k) => <Tap key={k} className="od-rc" aria-pressed={pick === k} onClick={() => setPick(k)}>{pick === k && <Icon name="tick" size={22} stroke={3} />}{t(k)}</Tap>)}</div>
      <Tap className="btn primary" disabled={!pick} onClick={() => onConfirm(t(pick as 'odRs1'))}><Icon name="x" size={22} stroke={3} />{t('reject')}</Tap>
      <div className="gap8" />
      <Tap className="btn quiet" onClick={onClose}>{t('back')}</Tap>
    </Sheet>
  )
}

const BAR: Record<string, string> = { new: 'new', accepted: 'act', packing: 'act', ready: 'ok', billing: 'ok', done: 'ok', cancelled: 'off', rejected: 'off' }

export function Orders() {
  const { t, lang } = useT()
  const { store } = useStore()
  const ago = useAgo()
  const [tab, setTab] = useState<'new' | 'active' | 'done'>('new')
  const [showReq, setShowReq] = useState(false)
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [reqs, setReqs] = useState<Req[]>([])
  const [busy, setBusy] = useState('')
  const [q, setQ] = useState('')
  const [rej, setRej] = useState<Order | null>(null)
  const opened = useRef(false)
  const load = () => {
    supabase.from('orders').select('id,token,customer_name,phone,status,reason,created_at,order_lines(id,item_id,name,unit,qty,price,available,items(catalog_id,name_hi))').order('created_at', { ascending: false }).limit(100)
      .then(({ data, error }) => { if (error) setFailed(true); else { setFailed(false); const l = (data ?? []) as unknown as Order[]; setOrders(l)
          // nothing new but some being packed: open on those, not on an empty list (first load only)
          if (!opened.current && !l.some((o) => o.status === 'new') && l.some((o) => groups.active.includes(o.status))) setTab('active')
          opened.current = true } }, () => setFailed(true))
    supabase.from('item_requests').select('id,item_id,name,customer_name,phone,status,created_at').in('status', ['open', 'ordered']).order('created_at', { ascending: false })
      .then(({ data }) => setReqs((data ?? []) as Req[]))
  }
  useEffect(() => visibleInterval(load, 20000), [])
  const groups = { new: ['new'], active: ['accepted', 'packing', 'ready', 'billing'], done: ['done', 'cancelled', 'rejected'] }
  const qq = q.trim().toLowerCase()
  const inTab = (o: Order) => groups[tab].includes(o.status)
  const shown = (orders ?? []).filter(inTab).filter((o) => !qq || o.customer_name.toLowerCase().includes(qq) || o.phone.includes(qq))
  const count = (k: 'new' | 'active' | 'done') => (orders ?? []).filter((o) => groups[k].includes(o.status)).length
  const lidTab = count('new') || !count('active') ? 'new' : 'active' // nothing new: show the orders being packed instead of a lone 0
  const totalShown = shown.filter((o) => o.status !== 'cancelled' && o.status !== 'rejected').reduce((s, o) => s + sumW(o), 0)
  const byItem = Object.values(reqs.reduce<Record<string, { item_id: string; name: string; status: string; people: Req[] }>>((a, r) => {
    (a[r.item_id] ??= { item_id: r.item_id, name: r.name, status: r.status, people: [] }).people.push(r); return a }, {}))
  async function reqStatus(item: string, status: string, people: Req[], name: string) {
    const { error } = await supabase.rpc('request_status', { p_item: item, p_status: status })
    if (error) { errorFx(); return }
    successFx()
    if (status === 'arrived') people.forEach((p, i) => setTimeout(() => window.open(wa(p.phone, `Namaste ${p.customer_name}, aapka maanga hua "${name}" aa gaya hai. 🙏`), '_blank'), i * 600))
    load()
  }
  async function go(o: Order, status: string, reason?: string) {
    setBusy(o.id)
    const ok = await advance(o, status, store?.name, t as never, reason)
    setBusy(''); if (ok) { load(); if (status === 'accepted') toast({ text: t('odTaken') }) }
  }
  const primary = (o: Order) => o.status === 'new' ? { label: t('accept'), icon: 'tick', run: () => go(o, 'accepted') }
    : o.status === 'accepted' ? { label: t('odPackStart'), icon: 'box', run: () => go(o, 'packing') }
    : o.status === 'packing' ? { label: t('odPacked'), icon: 'tick', run: () => go(o, 'ready') }
    : (o.status === 'ready' || o.status === 'billing') ? { label: t('odBillShort'), icon: 'bill', run: () => navigate('/bolo?order=' + o.id) } : null
  const empty = qq ? t('odNoFind') : tab === 'new' ? t('odE1') : tab === 'active' ? t('odE2') : t('odE3')
  const label = tab === 'new' ? t('odNaye') : tab === 'active' ? t('odChal') : t('odHo')
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={t('rowOrders')} right={!UI2 && <Tap className="ib b" aria-label={t('myStore')} onClick={() => navigate('/dukaan')}><Icon name="store" size={24} /></Tap>} />
      <Lid place="online" label={orders && count(lidTab) ? `${count(lidTab)} ${lidTab === 'active' ? t('ordActive') : t(count('new') === 1 ? 'odNewOne' : 'odNewWord')}` : t('ordNew')}
        value={orders ? (count(lidTab) ? money(orders.filter((o) => groups[lidTab].includes(o.status)).reduce((s, o) => s + sumW(o), 0)) : '0') : failed ? '–' : undefined} />
      <div className="vstick"><div className="od-tabs" role="group">
        {(['new', 'active', 'done'] as const).map((k) => <button key={k} aria-pressed={tab === k && !showReq} onClick={() => { setTab(k); setShowReq(false) }}>
          <b>{orders ? count(k) : '–'}</b><span>{t(k === 'new' ? 'ordNew' : k === 'active' ? 'ordActive' : 'ordDone')}</span></button>)}
      </div>
      {!showReq && <label className="od-find"><Icon name="search" size={22} /><input type="search" inputMode="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('odFind')} aria-label={t('odFind')} />
        {q && <Tap className="od-clr" aria-label={t('back')} onClick={() => setQ('')}><Icon name="x" size={22} /></Tap>}</label>}</div>
      {byItem.length > 0 && <Tap className="od-req" aria-pressed={showReq} onClick={() => setShowReq(!showReq)}><Icon name="truck" size={22} />{t('odReqBtn')} {byItem.length}</Tap>}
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
      : shown.length === 0 ? <div className="vempty"><EmptyText s={empty} />{!UI2 && <div style={{ marginTop: 24, width: '100%' }}><HomeBtn /></div>}</div>
      : <>
        {/* v2: the header already says it when it is the same list */}
        {(!UI2 || tab !== lidTab || !!qq) && <p className="od-sum"><b>{shown.length} {label}</b>{totalShown > 0 && <>, {money(totalShown)}</>}</p>}
        <div className="od-list">{shown.map((o) => {
          const lines = o.order_lines
          const names = lines.slice(0, 2).map((l) => lname(l, lang)).join(', ')
          const more = lines.length - 2
          const p = primary(o)
          const open = () => navigate('/orders/' + o.id)
          const dead = o.status === 'cancelled' || o.status === 'rejected'
          return (
            <article key={o.id} className={`od-card b-${BAR[o.status] ?? 'act'}`}>
              <Tap className="od-main" onClick={open}>
                {!UI2 && <i className="od-av" aria-hidden>{initials(o.customer_name)}</i>}
                <span className="od-who"><b>{o.customer_name}</b><span>{o.phone ? `••${o.phone.slice(-4)}, ` : ''}{ago(o.created_at)}</span></span>
                <span className="od-items">{names}{more > 0 ? ` +${more}` : ''}</span>
                <span className="od-ft"><span className={`od-amt ${dead ? 'dead' : ''}`}>{money(sumW(o))}</span>
                  {o.status !== 'new' && <span className={`vchip ${o.status === 'ready' || o.status === 'done' ? 'ok' : ''}`}>{t(('st_' + o.status) as 'st_new')}</span>}</span>
              </Tap>
              <div className={p ? 'od-acts' : 'od-acts one'}>
                {o.status === 'new' && <Tap className="btn outline s" disabled={busy === o.id} onClick={() => setRej(o)}><Icon name="x" size={22} />{t('reject')}</Tap>}
                {o.status !== 'new' && p && <Tap className="btn outline s" onClick={open}><Icon name="chev" size={22} />{t('odDetails')}</Tap>}
                {p && <Tap className="btn primary s" disabled={busy === o.id} onClick={p.run}><Icon name={p.icon} size={22} stroke={3} />{p.label}</Tap>}
                {!p && <Tap className="btn outline s" onClick={open}><Icon name="chev" size={22} />{t('odDetails')}</Tap>}
              </div>
            </article>)
        })}</div>
      </>}
      <RejectSheet open={!!rej} onClose={() => setRej(null)} onConfirm={(r) => { const o = rej!; setRej(null); go(o, 'rejected', r) }} />
    </main>
  )
}

export function OrderDetail({ id }: { id: string }) {
  const { t, lang } = useT()
  const { store } = useStore()
  const ago = useAgo(true)
  const [o, setO] = useState<Order | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [packed, setPacked] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [rej, setRej] = useState(false)
  const load = () => { setFailed(false); return supabase.from('orders').select('id,token,customer_name,phone,status,reason,created_at,order_lines(id,item_id,name,unit,qty,price,available,items(catalog_id,name_hi))').eq('id', id).maybeSingle()
    .then(({ data, error }) => { if (error) setFailed(true); else setO(data as unknown as Order | null) }, () => setFailed(true)) }
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (failed) return <main className="screen v2 has-bar"><TopBar back="/orders" /><LoadError onRetry={() => { setO(undefined); load() }} /></main>
  if (o === undefined) return <main className="screen v2 has-bar"><TopBar back="/orders" /><div className="vstack"><i className="vsk" style={{ height: 120, borderRadius: 18 }} /><Sk /></div></main>
  if (!o) return <main className="screen v2 has-bar"><TopBar back="/orders" /><div className="vempty"><h2>{t('noMatch')}</h2></div><div className="vfoot flat"><HomeBtn className="primary" /></div></main>
  async function go(status: string, reason?: string) {
    setBusy(true); const ok = await advance(o!, status, store?.name, t as never, reason); setBusy(false); if (ok) load()
  }
  async function toggle(l: OLine) { const { error } = await supabase.rpc('order_line_available', { p_line: l.id, p_available: !l.available }); if (error) { errorFx(); return } load() }
  const canEdit = ['new', 'accepted', 'packing'].includes(o.status)
  const canPack = ['accepted', 'packing'].includes(o.status)
  const live = !['cancelled', 'rejected'].includes(o.status)
  const gross = o.order_lines.reduce((s, l) => s + lineTot(l), 0)
  const final = sumW(o)
  const removed = gross - final
  const stage = STAGE[o.status] ?? 0
  const stages = ['odStage1', 'odStage2', 'odStage3', 'odStage4', 'odStage5'] as const
  const tel = o.phone.replace(/\D/g, '')
  const avail = o.order_lines.filter((l) => l.available)
  const nPacked = avail.filter((l) => packed.has(l.id)).length
  const togglePack = (l: OLine) => setPacked((s) => { const n = new Set(s); if (n.has(l.id)) n.delete(l.id); else n.add(l.id); return n })
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/orders" title={t('odOrder')} right={live ? undefined : <span className="vchip">{t(('st_' + o.status) as 'st_new')}</span>} />

      <section className="od-sec">
        <h3 className="od-h">{t('odGrahak')}</h3>
        <div className="od-cust vc">
          {!UI2 && <i className="od-av big" aria-hidden>{initials(o.customer_name)}</i>}
          <span className="t"><b>{o.customer_name}</b><span>{o.phone}</span><span className="ago">{ago(o.created_at)}</span></span>
        </div>
        <div className="vgrid2">
          <a className="btn outline s od-call" href={`tel:${tel}`}><Icon name="phone" size={22} />{t('odCall')}</a>
          <a className="btn outline s od-call wa" href={wa(o.phone, `${store?.name}: ${o.customer_name} ji, `)} target="_blank" rel="noreferrer"><Icon name="wa" size={22} />WhatsApp</a>
        </div>
      </section>

      {!live && o.reason && <section className="od-sec"><h3 className="od-h">{t('odWhy')}</h3><div className="vc vblock"><b style={{ font: '700 20px/28px var(--font)' }}>{o.reason}</b></div></section>}
      <section className="od-sec">
        <h3 className="od-h">{t('odSaaman')} {o.order_lines.length}{canPack && avail.length > 0 && <span className="od-prog">{nPacked}/{avail.length} {t('odPackedN')}</span>}</h3>
        {canPack && <p className="vlab od-hint">{t('odTapPack')}</p>}
        <div className="vc">
          {o.order_lines.map((l) => {
            const ok = packed.has(l.id) && l.available
            const tick = ok || (!canEdit && l.available)
            return (
              <div key={l.id} className={`od-line ${l.available ? '' : 'off'} ${canEdit ? '' : 'ro'}`}>
                <Tap className="od-chk" disabled={!canPack || !l.available} aria-pressed={ok} aria-label={lname(l, lang)} onClick={() => togglePack(l)}>
                  <i className={tick ? 'on' : ''}>{tick && <Icon name="tick" size={22} stroke={3} />}</i>
                  <span className="t"><b>{lname(l, lang)}</b>
                    <span>{UI2 && /^(pc|pcs|nag)$/i.test(l.unit ?? '') ? +l.qty : `${+l.qty} ${l.unit}`} × {money(l.price)}</span>
                    <em>{l.available ? money(lineTot(l)) : t('notAvail')}</em></span>
                </Tap>
                {canEdit && <Tap className="od-no" aria-pressed={!l.available} onClick={() => toggle(l)}><Icon name={l.available ? 'x' : 'undo'} size={20} />{l.available ? t('notAvail') : t('odBack')}</Tap>}
              </div>)
          })}
        </div>
      </section>

      <section className="od-sec">
        <h3 className="od-h">{t('total')}</h3>
        <div className="vc od-tot">
          {removed > 0 && <><div><span>{t('odItemsTotal')}</span><span>{money(gross)}</span></div>
            <div><span>{t('odRemoved')}</span><span>−{money(removed)}</span></div></>}
          <div className="f"><span>{avail.length} {t('odCheez')}</span><b>{money(final)}</b></div>
        </div>
      </section>

      {live && <section className="od-sec">
        <h3 className="od-h">{t('odTime')}</h3>
        <ol className="od-tl" aria-label="status">{stages.map((k, i) => (
          <li key={k} className={i < stage ? 'on' : i === stage ? 'now' : ''}><i>{i <= stage && <Icon name="tick" size={18} stroke={3} />}</i><span>{t(k)}</span></li>))}</ol>
      </section>}

      {(o.status === 'accepted' || o.status === 'packing') && <Tap className="btn outline s od-bill" onClick={() => navigate('/bolo?order=' + o.id)}><Icon name="bill" size={22} />{t('odBillNow')}</Tap>}

      <div className="od-foot">
        {o.status === 'new' && <div className="vgrid2 w">
          <Tap className="btn outline s" disabled={busy} onClick={() => setRej(true)}><Icon name="x" size={22} />{t('reject')}</Tap>
          <Tap className="btn primary s" disabled={busy} onClick={() => go('accepted')}><Icon name="tick" size={22} stroke={3} />{t('accept')}</Tap>
        </div>}
        {o.status === 'accepted' && <Tap className="btn primary" disabled={busy} onClick={() => go('packing')}><Icon name="box" size={22} />{t('odPackStart')}</Tap>}
        {o.status === 'packing' && <Tap className="btn primary" disabled={busy} onClick={() => go('ready')}><Icon name="tick" size={22} stroke={3} />{t('markReady')}</Tap>}
        {(o.status === 'ready' || o.status === 'billing') && <Tap className="btn primary" onClick={() => navigate('/bolo?order=' + o.id)}><Icon name="bill" size={22} />{t('makeBill')}</Tap>}
        {['done', 'cancelled', 'rejected'].includes(o.status) && <HomeBtn className="primary" />}
      </div>
      <RejectSheet open={rej} onClose={() => setRej(false)} onConfirm={(r) => { setRej(false); go('rejected', r) }} />
    </main>
  )
}

// "Meri online dukaan": on/off, link, QR on screen / print / share.
export function MyStore() {
  const { t } = useT()
  const { store, reload } = useStore()
  const [qr, setQr] = useState('')
  const [slug, setSlug] = useState<string | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [on, setOn] = useState(true)
  const [logo, setLogo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const load = () => {
    setFailed(false)
    supabase.from('stores').select('public_slug,online_on,logo_path').maybeSingle().then(({ data, error }) => { if (error) { setFailed(true); return } setSlug(data?.public_slug ?? null); setOn(data?.online_on ?? true); setLogo(data?.logo_path ?? null) }, () => setFailed(true))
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
  async function toggle() {
    const { error } = await supabase.from('stores').update({ online_on: !on }).eq('id', store!.id)
    if (error) { errorFx(); return } successFx(); setOn(!on); reload()
  }
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/orders" title={t('myStore')} />
      {failed ? <LoadError onRetry={() => { setSlug(undefined); load() }} /> : slug === undefined ? <i className="vsk" style={{ height: 300, borderRadius: 18 }} />
        : !slug ? <div className="vempty"><EmptyText s={t('noSlug')} /></div> : <div className="vstack">
        <Tap className="vrow vc" style={{ minHeight: 72 }} onClick={toggle} role="switch" aria-checked={on}><span className="t"><b>{t('onlineOrders')}</b></span><span className={`vchip ${on ? 'ok' : ''}`}>{on ? t('on') : t('off')}</span></Tap>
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
        <Tap className="btn outline" onClick={() => window.print()}><Icon name="print" size={24} />{t('printQr')}</Tap>
      </div>}
      {qr && <img className="qr-print-only" src={qr} alt="" />}
    </main>
  )
}
