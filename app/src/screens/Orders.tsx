import { useEffect, useRef, useState } from 'react'
import { logoUrl, makeLogo } from '../lib/logo'
import QRCode from 'qrcode'
import { useL, useT, rupees } from '../lib/i18n'
import { visibleInterval } from '../lib/poll'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { navigate, href } from '../lib/router'
import { errorFx, successFx } from '../lib/feedback'
import { orderCode, packedOf, REASONS, reasonOf, refreshOrders, savePacked, STAGES, stageOf, type Stage } from '../lib/orders'
import { HomeBtn, LoadError, Sheet, Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { itemName } from '../components/BillCard'
import { dayWord } from '../lib/when'

type OLine = { id: string; item_id: string | null; name: string; unit: string; qty: number; price: number; available: boolean; items?: { catalog_id: string | null; name_hi: string | null } | null }
type Order = { id: string; token: string; customer_name: string; phone: string; status: string; reason: string | null; bill_id: string | null; created_at: string; order_lines: OLine[] }
type Req = { id: string; item_id: string; name: string; customer_name: string; phone: string; status: string; created_at: string }
const COLS = 'id,token,customer_name,phone,status,reason,bill_id,created_at,order_lines(id,item_id,name,unit,qty,price,available,items(catalog_id,name_hi))'
const time = (s: string) => new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const wa = (phone: string, msg: string) => `https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${encodeURIComponent(msg)}`

const whole = (x: number) => Math.round(x)
const money = (x: number) => rupees(whole(x))
const lineTot = (l: OLine) => whole(l.qty * l.price)
const sumW = (o: Order) => o.order_lines.filter((l) => l.available).reduce((s, l) => s + lineTot(l), 0)
const initials = (n: string) => (n.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('') || '?').toUpperCase()
const lname = (l: OLine, lang: Parameters<typeof itemName>[1]) => itemName({ ...l, amount: 0, catalog_id: l.items?.catalog_id, name_hi: l.items?.name_hi }, lang)
const Sk = () => <div className="od-list">{[0, 1, 2].map((k) => <div key={k} className="od-card"><i className="vsk" style={{ width: 160, height: 22 }} /><i className="vsk" style={{ width: '80%', height: 18, marginTop: 10 }} /><i className="vsk" style={{ width: '100%', height: 56, marginTop: 14, borderRadius: 14 }} /></div>)}</div>

/** Everything the shop can do to an order, for the list and the order's own page. */
function useOrderMoves(reload: () => void) {
  const { t } = useT()
  const { L } = useL()
  const { store } = useStore()
  const [busy, setBusy] = useState('')
  async function move(o: Order, status: string, reason?: string) {
    setBusy(o.id)
    const { error } = await supabase.rpc('order_action', { p_order: o.id, p_status: status, p_reason: reason ?? null })
    setBusy('')
    refreshOrders(); reload()
    if (error) {
      errorFx()
      toast({ text: /bad_step/.test(error.message) ? L('Yeh order beech mein badal gaya. Dobara dekhein.', 'यह ऑर्डर बीच में बदल गया। दोबारा देखें।', 'This order changed meanwhile. Please look again.') : t('saveFailed') })
      return false
    }
    successFx()
    return true
  }
  const readyMsg = (o: Order) => wa(o.phone, L(
    `${store?.name}: ${o.customer_name} ji, aapka order #${orderCode(o.token)} taiyaar hai. Kul ${money(sumW(o))}. Dukaan se le jaayein. ${location.origin}/o/${o.token}`,
    `${store?.name}: ${o.customer_name} जी, आपका ऑर्डर #${orderCode(o.token)} तैयार है। कुल ${money(sumW(o))}। दुकान से ले जाएँ। ${location.origin}/o/${o.token}`,
    `${store?.name}: ${o.customer_name}, your order #${orderCode(o.token)} is ready. Total ${money(sumW(o))}. Please pick it up at the shop. ${location.origin}/o/${o.token}`))
  return { busy, move, readyMsg }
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

/** Closing an order: tap one reason, then confirm. Nothing is pre-selected. */
function RejectSheet({ stage, onClose, onConfirm }: { stage: Stage | null; onClose: () => void; onConfirm: (reason: string) => void }) {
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
    supabase.from('orders').select(COLS).order('created_at', { ascending: false }).limit(100)
      .then(({ data, error }) => { if (error) setFailed(true); else { setFailed(false); const l = (data ?? []) as unknown as Order[]; setOrders(l)
          // nothing new but some still open: start on those, not on an empty list (first load only)
          if (!opened.current) setTab(STAGES.slice(0, 3).find((s) => l.some((o) => stageOf(o.status) === s)) ?? 'new')
          opened.current = true } }, () => setFailed(true))
    supabase.from('item_requests').select('id,item_id,name,customer_name,phone,status,created_at').in('status', ['open', 'ordered']).order('created_at', { ascending: false })
      .then(({ data }) => setReqs((data ?? []) as Req[]))
  }
  useEffect(() => visibleInterval(load, 20000), [])
  useEffect(() => { supabase.from('stores').select('online_on').maybeSingle().then(({ data }) => { if (data) setOn(data.online_on !== false) }) }, [])
  const { busy, move, readyMsg } = useOrderMoves(load)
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
  async function take(o: Order) {
    if (await move(o, 'accepted')) toast({ text: L(`Order #${orderCode(o.token)} le liya`, `ऑर्डर #${orderCode(o.token)} ले लिया`, `Order #${orderCode(o.token)} accepted`), action: { label: words.pack, run: () => navigate('/orders/' + o.id) } })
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
                <span className="od-ft"><span className={`od-amt ${dead ? 'dead' : ''}`}>{money(sumW(o))}</span>
                  {st === 'pack' && done > 0 ? <span className="vchip">{done}/{some.length} {t('odPackedN')}</span> : st === 'old' && <span className="vchip">{t(('st_' + o.status) as 'st_new')}</span>}</span>
              </Tap>
              {st !== 'old' && <div className={st === 'pack' ? 'od-acts one' : 'od-acts'}>
                {st === 'new' && <><Tap className="btn outline s" disabled={busy === o.id} onClick={() => setRej(o)}>{t('reject')}</Tap>
                  <Tap className="btn primary s" disabled={busy === o.id} onClick={() => take(o)}><Icon name="tick" size={22} stroke={3} />{t('accept')}</Tap></>}
                {st === 'pack' && <Tap className="btn primary s" onClick={open}><Icon name="box" size={24} />{words.pack}</Tap>}
                {st === 'ready' && <><a className="btn outline s tap" style={{ textDecoration: 'none' }} href={readyMsg(o)} target="_blank" rel="noreferrer">{L('Batayein', 'बताएँ', 'Tell them')}</a>
                  <Tap className="btn primary s" onClick={() => navigate('/bolo?order=' + o.id)}>{t('odBillShort')}</Tap></>}
              </div>}
            </article>)
        })}</div>}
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
  const load = () => { void supabase.from('orders').select(COLS).eq('id', id).maybeSingle()
    .then(({ data, error }) => { if (error) setFailed(true); else { setFailed(false); setO(data as unknown as Order | null) } }, () => setFailed(true)) }
  // the customer can still change or cancel a new order, so the page keeps itself fresh
  useEffect(() => visibleInterval(load, 15000), [id]) // eslint-disable-line react-hooks/exhaustive-deps
  const { busy, move, readyMsg } = useOrderMoves(load)
  if (failed && !o) return <main className="screen v2 has-bar"><TopBar back="/orders" /><LoadError onRetry={() => { setO(undefined); setFailed(false); load() }} /></main>
  if (o === undefined) return <main className="screen v2 has-bar"><TopBar back="/orders" /><div className="vstack"><i className="vsk" style={{ height: 120, borderRadius: 18 }} /><Sk /></div></main>
  if (!o) return <main className="screen v2 has-bar"><TopBar back="/orders" /><div className="vempty"><h2>{t('noMatch')}</h2></div><div className="vfoot flat"><HomeBtn className="primary" /></div></main>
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
        : <div className="vc od-shut" role="status"><b>{o.status === 'cancelled' ? L('Grahak ne order radd kiya', 'ग्राहक ने ऑर्डर रद्द किया', 'The customer cancelled') : L('Aapne order band kiya', 'आपने ऑर्डर बंद किया', 'You closed this order')}</b>{reason && <p className="vlab">{reason}</p>}</div>}

      <section className="od-who2 vc">
        <span className="t"><b>{o.customer_name}</b><span>{o.phone}</span><span>{ago(o.created_at)}</span></span>
        <a className="ib tap" href={`tel:${o.phone.replace(/\D/g, '')}`} aria-label={t('odCall')}><Icon name="phone" size={24} /></a>
        <a className="ib tap" href={wa(o.phone, `${store?.name}: ${o.customer_name} ji, order #${orderCode(o.token)}: `)} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Icon name="wa" size={24} /></a>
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
                    <span>{/^(pc|pcs|nag)$/i.test(l.unit ?? '') ? +l.qty : `${+l.qty} ${l.unit}`} × {money(l.price)}</span></span>
                </Tap>
                <span className="od-r"><em>{l.available ? money(lineTot(l)) : t('notAvail')}</em>
                  {canEdit && <Tap className="od-no" aria-pressed={!l.available} aria-label={`${lname(l, lang)}: ${l.available ? t('notAvail') : t('odBack')}`} onClick={() => toggle(l)}>{l.available ? t('notAvail') : t('odBack')}</Tap>}</span>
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
          <Tap className="btn primary" disabled={!!busy} onClick={() => move(o, 'accepted')}><Icon name="tick" size={22} stroke={3} />{t('accept')}</Tap>
        </div>
        : canPack ? <Tap className={`btn ${nPacked === avail.length ? 'primary' : 'outline'}`} disabled={!!busy} onClick={() => nPacked === avail.length ? move(o, 'ready') : setLeft(true)}><Icon name="tick" size={22} stroke={3} />{t('odPacked')}</Tap>
        : st === 'ready' ? <div className="vgrid2 w">
          <a className="btn outline tap" style={{ textDecoration: 'none' }} href={readyMsg(o)} target="_blank" rel="noreferrer"><Icon name="wa" size={24} />{L('Batayein', 'बताएँ', 'Tell them')}</a>
          <Tap className="btn primary" onClick={bill}>{t('odBillShort')}</Tap>
        </div>
        : o.bill_id ? <Tap className="btn outline" onClick={() => navigate('/bill/' + o.bill_id)}><Icon name="bill" size={24} />{L('Bill dekhein', 'बिल देखें', 'See the bill')}</Tap> : null}
      </div>
      {canPack && avail.length > 0 && <div className="vc od-more">
        <Tap className="vrow" onClick={bill}><Icon name="bill" size={24} /><span className="t"><b>{t('odBillNow')}</b></span><Icon name="chev" size={20} /></Tap>
        <Tap className="vrow" onClick={() => setRej(true)}><Icon name="x" size={24} /><span className="t"><b>{L('Order band karein', 'ऑर्डर बंद करें', 'Close the order')}</b></span><Icon name="chev" size={20} /></Tap>
      </div>}
      {st === 'ready' && <div className="vc od-more">
        <Tap className="vrow" onClick={() => move(o, 'packing')}><Icon name="undo" size={24} /><span className="t"><b>{L('Wapas packing mein', 'वापस पैकिंग में', 'Back to packing')}</b></span></Tap>
        <Tap className="vrow" onClick={() => setRej(true)}><Icon name="x" size={24} /><span className="t"><b>{L('Lene nahi aaye, band karein', 'लेने नहीं आए, बंद करें', 'Not collected, close it')}</b></span><Icon name="chev" size={20} /></Tap>
      </div>}
      <Sheet open={left} onClose={() => setLeft(false)}>
        <h2 className="h2">{L(`${avail.length - nPacked} saaman par tick nahi hai`, `${avail.length - nPacked} सामान पर टिक नहीं है`, `${avail.length - nPacked} ${avail.length - nPacked === 1 ? 'item is' : 'items are'} not ticked`)}</h2>
        <p className="vlab">{avail.filter((l) => !packed.has(l.id)).slice(0, 4).map((l) => lname(l, lang)).join(', ')}</p>
        <div className="gap16" />
        <Tap className="btn primary" onClick={() => { setLeft(false); void move(o, 'ready') }}>{L('Sab thaile mein hai, taiyaar', 'सब थैले में है, तैयार', 'All in the bag, ready')}</Tap>
        <div className="gap8" />
        <Tap className="btn quiet" onClick={() => setLeft(false)}>{t('back')}</Tap>
      </Sheet>
      <RejectSheet stage={rej ? st : null} onClose={() => setRej(false)} onConfirm={(r) => { setRej(false); void move(o, 'rejected', r) }} />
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
        : !slug ? <div className="vempty"><h2>{t('noSlug')}</h2></div> : <div className="vstack">
        <Tap className="vrow vc" style={{ minHeight: 72 }} onClick={toggle} role="switch" aria-checked={on}><span className="t"><b>{t('onlineOrders')}</b></span><span className={`pl-sw ${on ? 'on' : ''}`} aria-hidden="true" /></Tap>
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
