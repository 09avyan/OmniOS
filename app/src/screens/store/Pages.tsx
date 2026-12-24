import { useEffect, useState } from 'react'
import { CxNote, LANGS } from '../../components/Cx'
import { Icon } from '../../components/Icon'
import { pub } from '../../lib/supabase'
import { rupees } from '../../lib/i18n'
import { navigate } from '../../lib/router'
import { Pic } from '../../ui2/ItemArt'
import { splitSize } from '../../lib/aisle'
import { get, getJson, itemsWord, nameOk, OPEN, phoneOk, price, put, readMine, wipeMe, type Item } from '../../lib/cust'
import { catOf, M, phoneMsg, T, W } from '../../lib/custText'
import type { L3 as Lang } from '../../components/BillCard'
import { AddKey, sizeOf, type Shop } from './parts'

/** what this phone has bought at this shop, newest first */
export function Again({ s }: { s: Shop }) {
  const L = W[s.lang]
  const items = getJson<string[]>('omni-bought-' + s.slug, []).map((id) => s.byId.get(id)).filter((i): i is Item => !!i)
  const last = new Map(getJson<{ item_id: string; qty: number }[]>('omni-last-order-' + s.slug, []).map((l) => [l.item_id, Number(l.qty)]))
  const have = items.filter((i) => i.in_stock), qty = (i: Item) => last.get(i.id) ?? 1
  if (!items.length) return <CxNote title={L.noAgain} text={L.noAgainSub}><button className="c-btn main" onClick={() => s.go({ v: 'aisles' })}>{T[s.lang].aisles}</button></CxNote>
  return <>
    <ul className="c-card c-lines c-again">{items.map((i) => { const [name, size] = splitSize(s.nm(i)); return <li key={i.id} className={i.in_stock ? undefined : 'gone'}><Pic i={i} cat={catOf(i)} size={52} /><div><b>{name}</b><span>{sizeOf(s, i, size)}</span></div><strong>{price(i.price)}</strong>{i.in_stock ? <AddKey s={s} i={i} /> : <span className="c-no">{T[s.lang].out}</span>}</li> })}</ul>
    {s.d.online_on && have.length > 0 && <div className="c-send"><button className="c-btn main two" onClick={() => s.addMany(have.map((i) => ({ item_id: i.id, qty: qty(i) })))}><span>{L.addAll}</span><span>{rupees(have.reduce((a, i) => a + qty(i) * Number(i.price), 0))}</span></button></div>}
  </>
}

/** the customer's orders, as this phone remembers them */
export function MyOrders({ s }: { s: Shop }) {
  const lang = s.lang, L = M[lang], [mine] = useState(readMine), [st, setSt] = useState<Record<string, string>>({})
  // the latest state, for the newest few only
  useEffect(() => { readMine().slice(0, 6).forEach((m) => pub.rpc('order_status', { p_token: m.t }).then(({ data }) => { const v = (data as { status?: string } | null)?.status; if (v) setSt((x) => ({ ...x, [m.t]: v })) }, () => {})) }, [])
  return <>
    {mine.length === 0 ? <CxNote title={L.noOrders}><button className="c-btn main" onClick={() => s.go({ v: 'aisles' })}>{T[lang].aisles}</button></CxNote>
      : <ul className="c-mine">{mine.map((m) => <li key={m.t}><button onClick={() => navigate('/o/' + m.t)}><span><b>{m.n}</b>{new Date(m.at).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, {m.c} {itemsWord(m.c, lang, L.items)}</span><span className="r"><b>{rupees(m.amt)}</b>{st[m.t] && <em className={OPEN.has(st[m.t]) ? 'on' : undefined}>{L.st[st[m.t]] ?? st[m.t]}</em>}</span></button></li>)}</ul>}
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
    <div className="c-op" role="group" aria-label={F.lang}>{LANGS.map((x) => <button key={x.id} aria-pressed={lang === x.id} onClick={() => onLang(x.id)}>{x.label}</button>)}</div>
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
