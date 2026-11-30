import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useT, rupees } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { errorFx, successFx } from '../lib/feedback'
import { askText, HomeBtn, LoadError, Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { itemName } from '../components/BillCard'

type OLine = { id: string; item_id: string | null; name: string; unit: string; qty: number; price: number; available: boolean; items?: { catalog_id: string | null; name_hi: string | null } | null }
type Order = { id: string; token: string; customer_name: string; phone: string; status: string; reason: string | null; created_at: string; order_lines: OLine[] }
type Req = { id: string; item_id: string; name: string; customer_name: string; phone: string; status: string; created_at: string }
const time = (s: string) => new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const sum = (o: Order) => o.order_lines.filter((l) => l.available).reduce((s, l) => s + l.qty * l.price, 0)
const wa = (phone: string, msg: string) => `https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${encodeURIComponent(msg)}`

// New-order chime (no audio file needed). Played by useNewOrders when the count of new orders grows.
function chime() { try { const c = new AudioContext(); [660, 880, 990].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.08, c.currentTime + i * 0.15); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.15 + 0.3); o.connect(g).connect(c.destination); o.start(c.currentTime + i * 0.15); o.stop(c.currentTime + i * 0.15 + 0.3) }) } catch { /* no audio */ } }
let lastNew = -1
/** Count of new orders, polled every 20 s while the app is open; plays a chime when it goes up. */
export function useNewOrders() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const check = () => supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'new').then(({ count }) => {
      const c = count ?? 0
      if (lastNew >= 0 && c > lastNew) chime()
      lastNew = c; setN(c)
    })
    check(); const t = setInterval(check, 20000); return () => clearInterval(t)
  }, [])
  return n
}

const r2 = (x: number) => Math.round(x * 100) / 100
const Sk = () => <div className="od-list">{[0, 1, 2].map((k) => <div key={k} className="od-card"><i className="vsk" style={{ width: 160, height: 22 }} /><i className="vsk" style={{ width: '80%', height: 18, marginTop: 10 }} /><i className="vsk" style={{ width: '100%', height: 56, marginTop: 14, borderRadius: 14 }} /></div>)}</div>
const STAGE: Record<string, number> = { new: 0, accepted: 1, packing: 2, ready: 3, billing: 4, done: 4 }

/** Moves an order one step forward; shared by the list card and the detail footer. Returns true when saved. */
async function advance(o: Order, status: string, storeName: string | undefined, t: (k: never) => string, reason?: string) {
  const { error } = await supabase.rpc('order_action', { p_order: o.id, p_status: status, p_reason: reason ?? null })
  if (error) { errorFx(); toast({ text: (t as (k: string) => string)('saveFailed') }); return false }
  successFx()
  if (status === 'ready') window.open(wa(o.phone, `${storeName}: ${o.customer_name} ji, aapka order taiyaar hai. ${location.origin}/o/${o.token}`), '_blank')
  return true
}

function useAgo() {
  const { t } = useT()
  return (s: string) => {
    const m = Math.max(0, Math.round((Date.now() - new Date(s).getTime()) / 60000))
    if (m < 1) return t('odNow')
    if (m < 60) return `${m} ${t('odMin')}`
    if (m < 24 * 60) return `${Math.floor(m / 60)} ${t('odHr')}`
    return time(s)
  }
}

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
  const load = () => {
    supabase.from('orders').select('id,token,customer_name,phone,status,reason,created_at,order_lines(id,item_id,name,unit,qty,price,available,items(catalog_id,name_hi))').order('created_at', { ascending: false }).limit(100)
      .then(({ data, error }) => { if (error) setFailed(true); else { setFailed(false); setOrders((data ?? []) as unknown as Order[]) } }, () => setFailed(true))
    supabase.from('item_requests').select('id,item_id,name,customer_name,phone,status,created_at').in('status', ['open', 'ordered']).order('created_at', { ascending: false })
      .then(({ data }) => setReqs((data ?? []) as Req[]))
  }
  useEffect(() => { load(); const i = setInterval(load, 20000); return () => clearInterval(i) }, [])
  const groups = { new: ['new'], active: ['accepted', 'packing', 'ready', 'billing'], done: ['done', 'cancelled', 'rejected'] }
  const shown = (orders ?? []).filter((o) => groups[tab].includes(o.status))
  const count = (k: 'new' | 'active' | 'done') => (orders ?? []).filter((o) => groups[k].includes(o.status)).length
  const totalShown = r2(shown.filter((o) => o.status !== 'cancelled' && o.status !== 'rejected').reduce((s, o) => s + sum(o), 0))
  // requests grouped by item: how many people want it, and who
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
    setBusy(''); if (ok) load()
  }
  const primary = (o: Order) => o.status === 'new' ? { label: t('accept'), icon: 'tick', run: () => go(o, 'accepted') }
    : o.status === 'accepted' ? { label: t('odPackStart'), icon: 'box', run: () => go(o, 'packing') }
    : o.status === 'packing' ? { label: t('odPacked'), icon: 'tick', run: () => go(o, 'ready') }
    : (o.status === 'ready' || o.status === 'billing') ? { label: t('makeBill'), icon: 'bill', run: () => navigate('/bolo?order=' + o.id) } : null
  const empty = tab === 'new' ? t('odE1') : tab === 'active' ? t('odE2') : t('odE3')
  const label = tab === 'new' ? t('odNaye') : tab === 'active' ? t('odChal') : t('odHo')
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={t('rowOrders')} right={<Tap className="ib b" aria-label={t('myStore')} onClick={() => navigate('/dukaan')}><Icon name="store" size={24} /></Tap>} />
      <div className="od-tabs" role="group">
        {(['new', 'active', 'done'] as const).map((k) => <button key={k} aria-pressed={tab === k && !showReq} onClick={() => { setTab(k); setShowReq(false) }}>
          <b>{orders ? count(k) : '–'}</b><span>{t(k === 'new' ? 'ordNew' : k === 'active' ? 'ordActive' : 'ordDone')}</span></button>)}
      </div>
      {byItem.length > 0 && <Tap className="od-req" aria-pressed={showReq} onClick={() => setShowReq(!showReq)}><Icon name="truck" size={22} />{t('odReqBtn')} · {byItem.length}</Tap>}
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
      : shown.length === 0 ? <div className="vempty"><h2>{empty}</h2><div style={{ marginTop: 24, width: '100%' }}><HomeBtn /></div></div>
      : <>
        <p className="od-sum"><b>{shown.length} {label}</b>{totalShown > 0 && <> · {rupees(totalShown)}</>}</p>
        <div className="od-list">{shown.map((o) => {
          const lines = o.order_lines
          const names = lines.slice(0, 2).map((l) => itemName({ ...l, amount: 0, catalog_id: l.items?.catalog_id, name_hi: l.items?.name_hi }, lang)).join(', ')
          const more = lines.length - 2
          const p = primary(o)
          const open = () => navigate('/orders/' + o.id)
          return (
            <article key={o.id} className="od-card">
              <Tap className="od-main" onClick={open}>
                <span className="od-top"><b>{o.customer_name}</b><span className={`vchip ${o.status === 'ready' || o.status === 'done' ? 'ok' : ''}`}>{t(('st_' + o.status) as 'st_new')}</span></span>
                <span className="od-sub">{o.phone ? `••${o.phone.slice(-4)} · ` : ''}{ago(o.created_at)}</span>
                <span className="od-items">{names}{more > 0 ? ` +${more}` : ''}</span>
                <span className="od-amt">{rupees(sum(o))}</span>
              </Tap>
              <div className={p ? 'od-acts' : 'od-acts one'}>
                {o.status === 'new' && <Tap className="btn outline s" disabled={busy === o.id} onClick={async () => { const r = await askText({ title: t('rejectWhy') }); if (r !== null) go(o, 'rejected', r) }}><Icon name="x" size={22} />{t('reject')}</Tap>}
                {o.status !== 'new' && p && <Tap className="btn outline s" onClick={open}><Icon name="chev" size={22} />{t('odDetails')}</Tap>}
                {p && <Tap className="btn primary s" disabled={busy === o.id} onClick={p.run}><Icon name={p.icon} size={22} stroke={3} />{p.label}</Tap>}
                {!p && <Tap className="btn outline s" onClick={open}><Icon name="chev" size={22} />{t('odDetails')}</Tap>}
              </div>
            </article>)
        })}</div>
      </>}
    </main>
  )
}

export function OrderDetail({ id }: { id: string }) {
  const { t, lang } = useT()
  const { store } = useStore()
  const ago = useAgo()
  const [o, setO] = useState<Order | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [packed, setPacked] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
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
  const live = !['cancelled', 'rejected'].includes(o.status)
  const gross = r2(o.order_lines.reduce((s, l) => s + l.qty * l.price, 0))
  const final = r2(sum(o))
  const removed = r2(gross - final)
  const stage = STAGE[o.status] ?? 0
  const stages = ['odStage1', 'odStage2', 'odStage3', 'odStage4', 'odStage5'] as const
  const tel = o.phone.replace(/\D/g, '')
  const togglePack = (l: OLine) => setPacked((s) => { const n = new Set(s); n.has(l.id) ? n.delete(l.id) : n.add(l.id); return n })
  return (
    <main className="screen v2 has-foot2">
      <TopBar back="/orders" title={o.customer_name} />
      <p className="vlab" style={{ marginTop: -4 }}>{ago(o.created_at)}</p>
      {live ? <ol className="od-tl" aria-label="status">{stages.map((k, i) => (
        <li key={k} className={i < stage ? 'on' : i === stage ? 'now' : ''}><i>{i <= stage && <Icon name="tick" size={18} stroke={3} />}</i><span>{t(k)}</span></li>))}</ol>
        : <div className="vc vblock"><span className="vchip">{t(('st_' + o.status) as 'st_new')}</span>{o.reason && <p className="vlab" style={{ marginTop: 8 }}>{t('odWhy')}: {o.reason}</p>}</div>}

      <div className="od-cust vc">
        <span className="t"><b>{o.customer_name}</b><span>{o.phone}</span></span>
        <a className="ib b" aria-label={t('odCall')} href={`tel:${tel}`}><Icon name="phone" size={24} /></a>
        <a className="ib b od-wa" aria-label="WhatsApp" href={wa(o.phone, `${store?.name}: ${o.customer_name} ji, `)} target="_blank" rel="noreferrer"><Icon name="wa" size={24} /></a>
      </div>

      {canEdit && o.status !== 'new' && <p className="vlab od-hint">{t('odTapPack')}</p>}
      <div className="vc">
        {o.order_lines.map((l) => {
          const ok = packed.has(l.id) && l.available
          return (
            <div key={l.id} className={`od-line ${l.available ? '' : 'off'}`}>
              <Tap className="od-chk" disabled={!canEdit || !l.available || o.status === 'new'} aria-pressed={ok} aria-label={itemName({ ...l, amount: 0, catalog_id: l.items?.catalog_id, name_hi: l.items?.name_hi }, lang)} onClick={() => togglePack(l)}>
                <i>{(ok || (!canEdit && l.available)) && <Icon name="tick" size={20} stroke={3} />}</i>
                <span className="t"><b>{itemName({ ...l, amount: 0, catalog_id: l.items?.catalog_id, name_hi: l.items?.name_hi }, lang)} × {+l.qty}</b><span>{l.available ? rupees(r2(l.qty * l.price)) : t('notAvail')}</span></span>
              </Tap>
              {canEdit && <Tap className="od-no" aria-pressed={!l.available} onClick={() => toggle(l)}><Icon name={l.available ? 'x' : 'undo'} size={20} />{l.available ? t('notAvail') : t('available')}</Tap>}
            </div>)
        })}
      </div>

      <div className="vc od-tot">
        {removed > 0 && <><div><span>{t('odItemsTotal')}</span><span>{rupees(gross)}</span></div>
          <div><span>{t('odRemoved')}</span><span>−{rupees(removed)}</span></div></>}
        <div className="f"><span>{t('total')}</span><b>{rupees(final)}</b></div>
      </div>

      {(o.status === 'accepted' || o.status === 'packing') && <Tap className="btn outline s od-bill" onClick={() => navigate('/bolo?order=' + o.id)}><Icon name="bill" size={22} />{t('odBillNow')}</Tap>}

      <div className="vfoot flat">
        {o.status === 'new' && <div className="vgrid2 w">
          <Tap className="btn outline s" disabled={busy} onClick={async () => { const r = await askText({ title: t('rejectWhy') }); if (r !== null) go('rejected', r) }}><Icon name="x" size={22} />{t('reject')}</Tap>
          <Tap className="btn primary s" disabled={busy} onClick={() => go('accepted')}><Icon name="tick" size={22} stroke={3} />{t('accept')}</Tap>
        </div>}
        {o.status === 'accepted' && <Tap className="btn primary" disabled={busy} onClick={() => go('packing')}><Icon name="box" size={22} />{t('odPackStart')}</Tap>}
        {o.status === 'packing' && <Tap className="btn primary" disabled={busy} onClick={() => go('ready')}><Icon name="tick" size={22} stroke={3} />{t('markReady')}</Tap>}
        {(o.status === 'ready' || o.status === 'billing') && <Tap className="btn primary" onClick={() => navigate('/bolo?order=' + o.id)}><Icon name="bill" size={22} />{t('makeBill')}</Tap>}
        {['done', 'cancelled', 'rejected'].includes(o.status) && <HomeBtn className="primary" />}
      </div>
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
  const load = () => {
    setFailed(false)
    supabase.from('stores').select('public_slug,online_on').maybeSingle().then(({ data, error }) => { if (error) { setFailed(true); return } setSlug(data?.public_slug ?? null); setOn(data?.online_on ?? true) }, () => setFailed(true))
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
        : !slug ? <div className="vempty"><h2>{t('noSlug')}</h2></div> : <div className="vstack">
        <Tap className="vrow vc" style={{ minHeight: 72 }} onClick={toggle} role="switch" aria-checked={on}><span className="t"><b>{t('onlineOrders')}</b></span><span className={`vchip ${on ? 'ok' : ''}`}>{on ? t('on') : t('off')}</span></Tap>
        <div className="vc vblock vcenter">
          <div className="vfig">{store?.name}</div>
          {qr && <div className="vqr"><img src={qr} alt="QR" /></div>}
          <p className="vlab" style={{ wordBreak: 'break-all', marginTop: 16 }}>{link}</p>
        </div>
        <a className="btn wa tap" style={{ textDecoration: 'none' }} href={`https://wa.me/?text=${encodeURIComponent(`${store?.name} se ab online order karein, dukaan se le jaayein: ${link}`)}`} target="_blank" rel="noreferrer"><Icon name="wa" size={24} />{t('shareStore')}</a>
        <Tap className="btn outline" onClick={() => window.print()}><Icon name="print" size={24} />{t('printQr')}</Tap>
      </div>}
      {qr && <img className="qr-print-only" src={qr} alt="" />}
    </main>
  )
}
