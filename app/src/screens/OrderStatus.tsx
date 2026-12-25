import { useCallback, useEffect, useState } from 'react'
import { visibleInterval } from '../lib/poll'
import { orderCode, reasonOf } from '../lib/orders'
import { Bar, CxBrand, CxError, CxLost, CxWait, LangPick, readLang, saveLang, Tabs } from '../components/Cx'
import { Icon } from '../components/Icon'
import { pub } from '../lib/supabase'
import { ask as askFor } from '../lib/early'
import { rupees } from '../lib/basics'
import { Pic } from '../ui2/ItemArt'
import { navigate } from '../lib/router'
import { errorFx } from '../lib/feedback'
import { nameOf, price, qtyText, readCart, saveCart, useCustPage } from '../lib/cust'
import { catOf, clockIn, HOME, hourText, IF_OUT, S, TIMES, W } from '../lib/custText'
import type { L3 as Lang } from '../components/BillCard'

// One order (/o/<token>), for the customer: what is happening now, what to do, what was ordered. It refreshes by itself.
type OS = { shop_address?: string | null; /** when the shop opens next, if it is shut now */ opens?: string | null; mode?: string; address?: string | null; out_at?: string | null; rider?: string | null; delivered_at?: string | null; back?: string | null; store: string; slug: string; phone: string | null; logo?: string | null; status: string; reason: string | null; name: string; at: string; bill: string | null; area?: string | null; ready_by?: string | null; reply_by?: string | null; if_out?: 'call' | 'similar' | 'skip' | null; close_at?: string | null; lines: { item_id: string; name: string; catalog_id: string | null; name_hi: string | null; unit: string; qty: number; price: number; available: boolean; asked_qty?: number | null; asked_name?: string | null }[] }

export function OrderPage({ token }: { token: string }) {
  const [o, setO] = useState<OS | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(() => readLang('en'))
  const [sure, setSure] = useState(false), [actErr, setActErr] = useState('')
  const [ask, setAsk] = useState(false), [open, setOpen] = useState<boolean | null>(null)
  const L = S[lang], H = HOME[lang]
  useCustPage(o?.store)
  const load = useCallback(() => askFor('order_status', { p_token: token }).then(({ data, error }) => { if (error) { setO((p) => { if (p === undefined) setFailed(true); return p }); return }; setFailed(false); setO((data as OS) ?? null) }, () => setO((p) => { if (p === undefined) setFailed(true); return p })), [token])
  useEffect(() => visibleInterval(load, 15000), [load])
  const langs = { lang, onLang: (l: Lang) => { setLang(l); saveLang(l) } }
  async function cancel() {
    setActErr('')
    const { error } = await pub.rpc('customer_edit_order', { p_token: token, p_lines: [], p_cancel: true }).then((r) => r, () => ({ error: true }))
    if (error) { errorFx(); setActErr(L.failed); return }
    setSure(false); load()
  }
  if (!o) return <main className="c"><Bar {...langs} title={failed ? L.order : o === null ? 'Digi Udyog' : undefined} />{failed ? <CxError lang={lang} onRetry={() => { setFailed(false); load() }} /> : o === undefined ? <CxWait /> : <CxLost lang={lang} title={L.none[0]} text={L.none[1]} />}</main>

  const idx = { new: 0, accepted: 1, packing: 2, ready: 3, billing: 3, done: 4 }[o.status as 'new'] ?? -1
  const closed = o.status === 'rejected' || o.status === 'cancelled', ready = idx === 3
  const total = o.lines.filter((l) => l.available).reduce((s, l) => s + l.qty * l.price, 0), cut = o.lines.filter((l) => !l.available).length, moved = o.lines.filter((l) => l.available && (l.asked_name || (l.asked_qty != null && +l.asked_qty !== +l.qty))).length
  const known = reasonOf(o.reason), reason = known?.text[lang] ?? o.reason, code = orderCode(token), loc = lang === 'hi' ? 'hi-IN' : 'en-IN', timeZone = 'Asia/Kolkata'
  const at = new Date(o.at), today = at.toLocaleDateString('en-CA', { timeZone }) === new Date().toLocaleDateString('en-CA', { timeZone })
  const when = `${today ? L.today : at.toLocaleDateString(loc, { day: 'numeric', month: 'short', timeZone })}, ${at.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit', timeZone })}`
  const state = o.status === 'done' ? L.done : o.status === 'cancelled' ? L.cancelled : known?.id === 'noreply' ? TIMES[lang].noreply : known?.id === 'nocollect' || known?.id === 'asked' ? L.ended : L.rejected
  const by = (idx === 1 || idx === 2) && o.ready_by ? (+new Date(o.ready_by) > Date.now() ? TIMES[lang].ready(clockIn(o.ready_by, lang)) : TIMES[lang].late) : ''
  const home = o.mode === 'delivery', given = home && ready && !!o.delivered_at, out = home && ready && !!o.out_at && !given
  const title = closed || idx === 4 ? state : given ? H.given : out ? H.out : home && ready ? (o.back === 'nohome' || o.back === 'noanswer' ? H.back : H.packed) : ready ? L.ready : idx === 0 ? L.sentTo(o.store) : by || L.heads[idx] || L.steps[0]
  const say = closed ? (reason && o.status === 'rejected' && known?.id !== 'noreply' ? `${L.why}: ${reason}. ` : '') + `${L.nothing}.${known?.id === 'oos' && !cut ? ' ' + L.which : ''}` : ''
  const shop = '/s/' + o.slug
  /** the same things again: into the basket, next to what is already there */
  const again = () => { const c = readCart(o.slug); for (const l of o.lines) c[l.item_id] = Math.max(c[l.item_id] ?? 0, Number(l.qty)); saveCart(o.slug, c); navigate(shop + '?v=basket') }
  // later than the usual half hour when the order came while the shop was shut
  const slow = o.reply_by && +new Date(o.reply_by) - +at > 31 * 60e3
  const under = [when, idx === 0 ? (slow ? TIMES[lang].reply(clockIn(o.reply_by!, lang)) : L.auto) : '', idx === 2 ? L.packingNow : idx < 2 ? L.weTell : '', home ? (out && o.rider ? H.by(o.rider) : o.address ?? '') : [o.opens ? W[lang].shut(clockIn(o.opens, lang)) : o.close_at ? L.openTill(hourText(o.close_at)) : '', [o.shop_address, o.shop_address && o.area].filter(Boolean).join(', ')].filter(Boolean).join('. ')]
  const steps = home ? [...L.steps.slice(0, 3), H.last] : L.steps
  const doneTo = [0, 1, 1, 2, 3][idx] ?? 0
  const list = open ?? (closed || idx === 4 || cut + moved > 0), items = L.inside(o.lines.length)
  return (
    <main className="c c-order">
      <header className={`c-ohead${ready ? ' ready' : closed ? ' closed' : ''}`} aria-live="polite">
        <div><i><Icon name={closed ? 'x' : 'tick'} size={30} stroke={3} /></i><h1>{title}</h1></div>
        {say && <p>{say}</p>}
        {!closed && idx < 4 && <div className="c-say-num"><p>{home ? H.code : L.tell}<b className="c-num">{code}</b></p><p>{given ? H.owe : L.toPay}<b>{rupees(total)}</b></p></div>}
        {(closed || idx === 4) && <p>{L.order} {code}, {when}</p>}
      </header>
      <div className="c-body">
        {!closed && idx < 4 && <ol className="c-steps">{steps.map((st, i) => <li key={st} className={i <= doneTo ? 'past' : i === doneTo + 1 ? 'now' : undefined} aria-current={i === doneTo + 1 ? 'step' : undefined}><i>{i <= doneTo && <Icon name="tick" size={18} stroke={3} />}</i><b>{st}</b>{under[i] && <small>{under[i]}</small>}</li>)}</ol>}
        {!closed && cut > 0 && <p className="c-tell">{L.cut(cut)}</p>}
        {!closed && moved > 0 && <p className="c-tell">{L.moved(moved)}</p>}
        {!closed && idx < 4 && o.if_out && <p className="c-chose">{W[lang].chose}: <b>{W[lang].ifOut[IF_OUT.indexOf(o.if_out)]}</b></p>}
        {o.phone && <a className="c-btn wide" href={'tel:' + o.phone}><Icon name="phone" size={22} />{L.call}</a>}
        <section className="c-items">
          <header><button aria-expanded={list} onClick={() => setOpen(!list)}><h2>{items}</h2><Icon name="chev" size={18} /></button>{o.status === 'new' && <button className="c-link" aria-expanded={ask} onClick={() => { setAsk(!ask); setSure(false) }}>{L.changeCancel}</button>}</header>
          {o.status === 'new' && ask && (sure ? <div className="c-sure" role="group" aria-label={L.sure}><p>{L.sure}</p><button className="c-btn" onClick={() => setSure(false)}>{L.no}</button><button className="c-btn" onClick={cancel}>{L.yes}</button></div> : <div className="c-two"><button className="c-btn" onClick={() => navigate(shop + '?v=basket&edit=' + token)}>{L.edit}</button><button className="c-btn" onClick={() => setSure(true)}>{L.cancel}</button></div>)}
          {actErr && <p className="c-tell" role="alert">{actErr}</p>}
          {!list ? <button className="c-thumbs" tabIndex={-1} aria-hidden="true" onClick={() => setOpen(true)}>{o.lines.map((l) => <Pic key={l.item_id} i={l} cat={catOf(l)} size={52} />)}</button>
            : <><ul className={`c-lines plain${closed ? ' gone' : ''}`}>{o.lines.map((l, n) => <li key={n} className={l.available ? undefined : 'gone'}><Pic i={l} cat={catOf(l)} size={52} /><div><b>{nameOf(l, lang)}</b><span>{qtyText(+l.qty, l.unit)} × {price(l.price)}{!l.available && ', ' + L.na}</span>{l.available && l.asked_name ? <span>{L.instead(l.asked_name)}</span> : l.available && l.asked_qty != null && +l.asked_qty !== +l.qty ? <span>{L.asked(+l.asked_qty)}</span> : null}</div><strong>{rupees(l.qty * l.price)}</strong></li>)}</ul>
              {!closed && <p className="c-total"><span>{L.total}</span><b>{rupees(total)}</b></p>}</>}
        </section>
        <div className="c-stack">
          {o.bill && <button className="c-btn main" onClick={() => navigate('/b/' + o.bill)}>{L.bill}</button>}
          {(closed || o.status === 'done') && <button className={`c-btn${o.bill ? '' : ' main'}`} onClick={again}>{L.again}</button>}
        </div>
        <div className="c-olang"><LangPick wide lang={lang} onPick={langs.onLang} /></div>
        <CxBrand photos />
      </div>
      <Tabs lang={lang} on="orders" onGo={(v) => navigate(shop + (v ? '?v=' + v : ''))} />
    </main>
  )
}
