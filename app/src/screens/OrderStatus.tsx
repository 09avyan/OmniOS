import { useCallback, useEffect, useState } from 'react'
import { visibleInterval } from '../lib/poll'
import { orderCode, reasonOf } from '../lib/orders'
import { Bar, CxBrand, CxError, CxNote, CxWait, readLang, saveLang, Tabs } from '../components/Cx'
import { Icon } from '../components/Icon'
import { pub } from '../lib/supabase'
import { rupees } from '../lib/i18n'
import { Pic } from '../ui2/ItemArt'
import { navigate } from '../lib/router'
import { errorFx } from '../lib/feedback'
import { nameOf, price, qtyText, readCart, saveCart, useCustPage } from '../lib/cust'
import { catOf, clockIn, S, TIMES } from '../lib/custText'
import type { L3 as Lang } from '../components/BillCard'

// One order (/o/<token>), for the customer: what is happening now, what to do, what was ordered. It refreshes by itself.
type OS = { store: string; slug: string; phone: string | null; logo?: string | null; status: string; reason: string | null; name: string; at: string; bill: string | null; area?: string | null; ready_by?: string | null; reply_by?: string | null; lines: { item_id: string; name: string; catalog_id: string | null; name_hi: string | null; unit: string; qty: number; price: number; available: boolean }[] }

export function OrderPage({ token }: { token: string }) {
  const [o, setO] = useState<OS | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(() => readLang('en'))
  const [sure, setSure] = useState(false), [actErr, setActErr] = useState('')
  const L = S[lang]
  useCustPage(o?.store)
  const load = useCallback(() => pub.rpc('order_status', { p_token: token }).then(({ data, error }) => { if (error) { setO((p) => { if (p === undefined) setFailed(true); return p }); return }; setFailed(false); setO((data as OS) ?? null) }, () => setO((p) => { if (p === undefined) setFailed(true); return p })), [token])
  useEffect(() => visibleInterval(load, 15000), [load])
  const langs = { lang, onLang: (l: Lang) => { setLang(l); saveLang(l) } }
  async function cancel() {
    setActErr('')
    const { error } = await pub.rpc('customer_edit_order', { p_token: token, p_lines: [], p_cancel: true }).then((r) => r, () => ({ error: true }))
    if (error) { errorFx(); setActErr(L.failed); return }
    setSure(false); load()
  }
  if (!o) return <main className="c"><Bar {...langs} title={failed ? L.order : o === null ? L.none[0] : undefined} />{failed ? <CxError lang={lang} onRetry={() => { setFailed(false); load() }} /> : o === undefined ? <CxWait /> : <CxNote title={L.none[0]} text={L.none[1]} />}</main>

  const idx = { new: 0, accepted: 1, packing: 2, ready: 3, billing: 3, done: 4 }[o.status as 'new'] ?? -1
  const closed = o.status === 'rejected' || o.status === 'cancelled', ready = idx === 3
  const total = o.lines.filter((l) => l.available).reduce((s, l) => s + l.qty * l.price, 0), cut = o.lines.filter((l) => !l.available).length
  const known = reasonOf(o.reason), reason = known?.text[lang] ?? o.reason, code = orderCode(token), when = new Date(o.at).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const state = ready ? L.ready : o.status === 'done' ? L.done : o.status === 'cancelled' ? L.cancelled : o.status === 'rejected' ? (known?.id === 'noreply' ? TIMES[lang].noreply : known?.id === 'nocollect' || known?.id === 'asked' ? L.ended : L.rejected) : L.heads[idx] ?? L.steps[0]
  const shop = '/s/' + o.slug
  /** the same things again: into the basket, next to what is already there */
  const again = () => { const c = readCart(o.slug); for (const l of o.lines) c[l.item_id] = Math.max(c[l.item_id] ?? 0, Number(l.qty)); saveCart(o.slug, c); navigate(shop + '?v=basket') }
  const by = (idx === 1 || idx === 2) && o.ready_by && +new Date(o.ready_by) > Date.now() ? TIMES[lang].ready(clockIn(o.ready_by, lang)) : ''
  const say = closed ? (reason && o.status === 'rejected' && known?.id !== 'noreply' ? `${L.why}: ${reason}. ` : '') + `${L.nothing}.${known?.id === 'oos' && !cut ? ' ' + L.which : ''}`
    : idx === 0 ? (o.reply_by ? TIMES[lang].reply(clockIn(o.reply_by, lang)) : L.wait)
    : by ? state : (idx === 1 || idx === 2) && o.ready_by ? TIMES[lang].late : ''
  return (
    <main className="c c-order">
      <Bar {...langs} title={o.store} sub={o.area} onBack={() => navigate(shop)} />
      <div className="c-body">
        <section className="c-state" aria-live="polite"><h2>{by || state}</h2>{say && <p>{say}</p>}{!closed && cut > 0 && <p>{L.cut(cut)}</p>}</section>
        {!closed && idx < 4 && <><div className={`c-tag${ready ? ' ready' : ''}`}><div><span>{L.tell}</span><b className="c-num">{code}</b></div><div><span>{L.payThere}</span><b>{rupees(total)}</b></div></div>
        <ol className="c-steps">{L.steps.map((st, i) => <li key={st} className={i < idx ? 'past' : i === idx ? 'now' : undefined} aria-current={i === idx ? 'step' : undefined}><i>{i < idx && <Icon name="tick" size={20} stroke={3} />}</i>{st}{i === 0 && <small>{when}</small>}</li>)}</ol></>}
        <details className="c-open" open={closed || idx === 4 || cut > 0}><summary>{L.inside(o.lines.length)}<Icon name="chev" size={20} /></summary>
          {(closed || idx === 4) && <p className="c-say">{L.order} #{code}, {when}</p>}
          <ul className={`c-lines plain${closed ? ' gone' : ''}`}>{o.lines.map((l) => <li key={l.item_id} className={l.available ? undefined : 'gone'}><Pic i={l} cat={catOf(l)} size={54} /><div><b>{nameOf(l, lang)}</b><span>{qtyText(+l.qty, l.unit)} × {price(l.price)}{!l.available && ', ' + L.na}</span></div><strong>{rupees(l.qty * l.price)}</strong></li>)}</ul>
          {!closed && <p className="c-total"><span>{L.total}</span><b>{rupees(total)}</b></p>}
        </details>
        {actErr && <p className="c-tell" role="alert">{actErr}</p>}
        <div className="c-stack">
          {o.bill && <button className="c-btn main" onClick={() => navigate('/b/' + o.bill)}>{L.bill}</button>}
          {(closed || o.status === 'done') && <button className={`c-btn${o.bill ? '' : ' main'}`} onClick={again}>{L.again}</button>}
          {o.status === 'new' && <button className="c-btn" onClick={() => navigate(shop + '?edit=' + token)}>{L.edit}</button>}
          {o.phone && <a className="c-btn" href={'tel:' + o.phone}><Icon name="phone" size={22} />{L.call}</a>}
          {o.status === 'new' && (sure ? <div className="c-sure" role="group" aria-label={L.sure}><p>{L.sure}</p><button className="c-btn" onClick={() => setSure(false)}>{L.no}</button><button className="c-btn" onClick={cancel}>{L.yes}</button></div> : <button className="c-link" onClick={() => setSure(true)}>{L.cancel}</button>)}
          {!closed && idx < 4 && <p className="c-say">{L.live}</p>}
        </div>
        <CxBrand photos />
      </div>
      <Tabs lang={lang} on="orders" onGo={(v) => navigate(shop + (v ? '?v=' + v : ''))} />
    </main>
  )
}
