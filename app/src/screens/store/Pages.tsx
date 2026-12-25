import { useEffect, useState } from 'react'
import { CxNote, CxWait, LANGS, Stepper } from '../../components/Cx'
import { Icon } from '../../components/Icon'
import { pub } from '../../lib/supabase'
import { rupees } from '../../lib/basics'
import { navigate } from '../../lib/router'
import { Pic } from '../../ui2/ItemArt'
import { splitSize } from '../../lib/aisle'
import { get, itemsWord, nameOf, nameOk, OPEN, phoneOk, price, put, qtyText, readMine, stepOf, wipeMe } from '../../lib/cust'
import { sumOf, usualRows, useUsual, type Row } from '../../lib/usual'
import { catOf, M, phoneMsg, T, W } from '../../lib/custText'
import type { L3 as Lang } from '../../components/BillCard'
import { sizeOf, type Shop } from './parts'

/** The usual items: what this customer buys here, how often and how much. Tick, change the amount, one press puts them into the basket. */
export function Again({ s }: { s: Shop }) {
  const L = W[s.lang], C = T[s.lang], u = useUsual(s.slug), [mine, setMine] = useState<Record<string, { on?: boolean; qty?: number }>>({})
  if (!u) return <CxWait />
  const rows = usualRows(u, s.byId)
  if (!rows.length) return <CxNote title={readMine().some((m) => m.s === s.slug) ? L.usualT : L.noAgain} text={readMine().some((m) => m.s === s.slug) ? L.waitYes : L.noAgainSub}><button className="c-btn main" onClick={() => s.go({ v: 'aisles' })}>{C.aisles}</button></CxNote>
  const on = (r: Row) => r.state === 'have' && s.d.online_on && (mine[r.item_id]?.on ?? r.usual), qty = (r: Row) => mine[r.item_id]?.qty ?? r.qty
  const set = (r: Row, v: { on?: boolean; qty?: number }) => setMine((m) => ({ ...m, [r.item_id]: { ...m[r.item_id], ...v } }))
  const chosen = rows.filter(on).map((r) => ({ ...r, qty: qty(r) }))
  return <>
    <p className="c-say c-us-say">{L.usualFrom(u.orders)}</p>
    <ul className="c-card c-us">{rows.map((r) => {
      const name = r.item ? s.nm(r.item) : nameOf(r, s.lang), [short, size] = splitSize(name), yes = on(r), inside = s.cart[r.item_id]
      const head = <><Pic i={r.item ?? r} cat={catOf(r.item ?? r)} size={52} /><span className="t"><b>{short}</b><span>{[r.item ? sizeOf(s, r.item, size) : size, r.state === 'gone' ? L.goneHere : r.state === 'out' ? C.out : u.orders > 1 ? L.timesOf(r.times, u.orders) : ''].filter(Boolean).join(', ')}</span>
        {r.state === 'have' && r.was !== undefined && <span>{price(r.item!.price)}, {L.wasP(price(r.was)).toLowerCase()}</span>}{r.state === 'have' && !!inside && <span className="in">{L.inBasket}: {qtyText(inside, r.unit)}</span>}</span></>
      return <li key={r.item_id} className={r.state === 'have' ? undefined : 'gone'}>
        {r.state === 'have' && s.d.online_on ? <button className="c-us-k" role="checkbox" aria-checked={yes} aria-label={name} onClick={() => set(r, { on: !yes })}><i>{yes && <Icon name="tick" size={18} stroke={3} />}</i>{head}</button> : <div className="c-us-k">{head}</div>}
        {r.state === 'have' ? <div className="c-us-r"><strong>{price(r.item!.price * qty(r))}</strong>{yes && <Stepper n={qty(r)} unit={r.unit} label={name} less={C.minus} more={C.plus} onLess={() => { const n = +(qty(r) - stepOf(r)).toFixed(3); if (n > 0) set(r, { qty: n }); else set(r, { on: false }) }} onMore={() => set(r, { qty: +(qty(r) + stepOf(r)).toFixed(3) })} />}</div>
          : r.state === 'out' && <button className="c-btn" onClick={() => s.go({ i: r.item_id })}>{C.ask}</button>}
      </li>
    })}</ul>
    {s.d.online_on && <div className="c-send"><button className="c-btn main two" disabled={!chosen.length} onClick={() => s.addMany(chosen)}><span>{chosen.length ? L.addN(chosen.length) : L.pickOne}</span>{chosen.length > 0 && <span>{rupees(sumOf(chosen))}</span>}</button></div>}
  </>
}

/** the customer's orders, as this phone remembers them */
export function MyOrders({ s }: { s: Shop }) {
  const lang = s.lang, L = M[lang], [mine] = useState(readMine), [st, setSt] = useState<Record<string, { status: string; amt: number }>>({})
  // the latest state, for the newest few only
  useEffect(() => { readMine().slice(0, 6).forEach((m) => pub.rpc('order_status', { p_token: m.t }).then(({ data }) => { const o = data as { status?: string; lines?: { qty: number; price: number; available: boolean }[] } | null; if (o?.status) setSt((x) => ({ ...x, [m.t]: { status: o.status!, amt: (o.lines ?? []).reduce((a, l) => a + (l.available ? l.qty * l.price : 0), 0) } })) }, () => {})) }, [])
  return <>
    {mine.length === 0 ? <CxNote title={L.noOrders}><button className="c-btn main" onClick={() => s.go({ v: 'aisles' })}>{T[lang].aisles}</button></CxNote>
      : <ul className="c-mine">{mine.map((m) => <li key={m.t}><button onClick={() => navigate('/o/' + m.t)}><span><b>{m.n}</b>{new Date(m.at).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, {m.c} {itemsWord(m.c, lang, L.items)}</span><span className="r"><b>{rupees(st[m.t]?.amt || m.amt)}</b>{st[m.t] && <em className={OPEN.has(st[m.t].status) ? 'on' : undefined}>{L.st[st[m.t].status] ?? st[m.t].status}</em>}</span></button></li>)}</ul>}
    {s.d.phone && <div className="c-stack"><a className="c-btn" href={'tel:' + s.d.phone}><Icon name="phone" size={22} />{T[lang].call}</a></div>}
  </>
}

/** language, name and number, and removing them: all of it lives on this phone only */
export function Me({ lang, onLang, onWiped }: { lang: Lang; onLang: (l: Lang) => void; onWiped: () => void }) {
  const L = M[lang], F = T[lang], V = W[lang]
  const [who, setWho] = useState(() => ({ name: get('omni-cust-name'), phone: get('omni-cust-phone') })), [sure, setSure] = useState(false), [gone, setGone] = useState(false)
  const change = (w: { name: string; phone: string }) => { setWho(w); setGone(false); if (!w.name || nameOk(w.name)) put('omni-cust-name', w.name.trim()); if (!w.phone || phoneOk(w.phone)) put('omni-cust-phone', w.phone) }
  return <div className="c-me-p">
    <h2>{F.lang}</h2>
    <div className="c-op" role="group" aria-label={F.lang}>{LANGS.map((x) => <button key={x.id} className={lang === 'hi' ? undefined : 'c-sys'} aria-pressed={lang === x.id} onClick={() => onLang(x.id)}>{x.label}</button>)}</div>
    <h2>{F.details}</h2>
    <div className="c-fields">
      <label><span>{V.name}</span><input autoComplete="name" maxLength={60} value={who.name} onChange={(e) => change({ ...who, name: e.target.value })} /></label>
      <label><span>{V.mobile}</span><input type="tel" autoComplete="tel" inputMode="numeric" maxLength={14} value={who.phone} onChange={(e) => change({ ...who, phone: e.target.value.replace(/[^\d+]/g, '') })} /></label>
      {who.phone && !phoneOk(who.phone) && <em>{phoneMsg(who.phone, lang)}</em>}
    </div>
    <p className="c-say">{L.note}</p>
    {gone ? <p className="c-tell ok" role="status">{L.removed}</p> : sure ? <div className="c-sure" role="group" aria-label={L.sure}><p>{L.sure}</p><button className="c-btn" onClick={() => setSure(false)}>{L.no}</button><button className="c-btn" onClick={() => { wipeMe(); setWho({ name: '', phone: '' }); setSure(false); setGone(true); onWiped() }}>{L.yes}</button></div>
      : (who.name || who.phone || readMine().length > 0) && <button className="c-link" onClick={() => setSure(true)}>{L.wipe}</button>}
  </div>
}
