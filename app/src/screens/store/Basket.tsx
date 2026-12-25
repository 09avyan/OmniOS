import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { CxNote } from '../../components/Cx'
import { rupees } from '../../lib/basics'
import { Pic } from '../../ui2/ItemArt'
import { splitSize } from '../../lib/aisle'
import { changedPrices, nameOk, phoneOk, price, units, type Item, type Seen } from '../../lib/cust'
import { catOf, clockIn, HOME, IF_OUT, itemsOf, OPENS, phoneMsg, T, W, type IfOut } from '../../lib/custText'
import { sizeOf, Step, type Shop } from './parts'

export type Who = { name: string; phone: string }
/** name and mobile, each with its own word on what is wrong */
export function Fields({ s, who, setWho, tried }: { s: Shop; who: Who; setWho: (w: Who) => void; tried: boolean }) {
  const L = W[s.lang], [left, setLeft] = useState(false)
  const n = tried && !nameOk(who.name), p = (tried || (left && !!who.phone)) && !phoneOk(who.phone)
  return <div className="c-fields">
    <label><span>{L.name}</span><input autoComplete="name" maxLength={60} value={who.name} aria-invalid={n} onChange={(e) => setWho({ ...who, name: e.target.value })} /></label>
    <label><span>{L.mobile}</span><input type="tel" autoComplete="tel" inputMode="numeric" maxLength={14} value={who.phone} aria-invalid={p} onBlur={() => setLeft(true)} onChange={(e) => setWho({ ...who, phone: e.target.value.replace(/[^\d+]/g, '') })} /></label>
    {n && <em role="alert">{L.nameErr}</em>}{p && <em role="alert">{phoneMsg(who.phone, s.lang)}</em>}
  </div>
}

/** where the order goes: null = the customer picks it up */
export type Home = { address: string; near: string; area: string }
export const homeOk = (h: Home, areas: string[]) => h.address.trim().length >= 5 && (!areas.length || areas.includes(h.area))
/** pick up or home, and the address. Shown only where the shop delivers. */
function Way({ s, k }: { s: Shop; k: Till }) {
  const L = HOME[s.lang], { min, areas } = s.d.home!, h = k.home, bad = k.tried && k.toHome
  const set = (p: Partial<Home>) => k.setHome({ ...h, ...p }), noAddr = bad && h.address.trim().length < 5, noArea = bad && areas.length > 0 && !areas.includes(h.area)
  return <section className="c-card" aria-labelledby="h-way"><h2 id="h-way">{L.how}</h2>
    <div className="c-op two" role="group" aria-labelledby="h-way"><button aria-pressed={!k.toHome} onClick={() => k.setToHome(false)}>{L.pick}</button><button aria-pressed={k.toHome} onClick={() => k.setToHome(true)}>{L.home}</button></div>
    {k.toHome && k.total < min && <p className="c-tell" role="status">{L.min(rupees(min), rupees(Math.ceil(min - k.total)))}</p>}
    {k.toHome && <div className="c-fields one">
      {areas.length > 0 && <label><span>{L.area}</span><select value={areas.includes(h.area) ? h.area : ''} aria-invalid={noArea} onChange={(e) => set({ area: e.target.value })}><option value="">{L.choose}</option>{areas.map((a) => <option key={a}>{a}</option>)}</select></label>}
      <label><span>{L.addr}</span><input autoComplete="street-address" maxLength={120} value={h.address} aria-invalid={noAddr} onChange={(e) => set({ address: e.target.value })} /></label>
      <label><span>{L.near}</span><input maxLength={60} value={h.near} onChange={(e) => set({ near: e.target.value })} /></label>
      {noArea && <em role="alert">{L.areaErr}</em>}{noAddr && <em role="alert">{L.addrErr}</em>}
    </div>}
  </section>
}

export type Till = {
  toHome: boolean; setToHome: (v: boolean) => void; home: Home; setHome: (h: Home) => void
  lines: [string, number][]; total: number; seen: Seen; who: Who; setWho: (w: Who) => void; tried: boolean; busy: boolean; err: string; editing: boolean
  ifOut: IfOut; setIfOut: (v: IfOut) => void; place: () => void; keep: (id: string) => void; drop: (id: string) => void
}
/** the basket and the checkout, on one page */
export function Basket({ s, k }: { s: Shop; k: Till }) {
  const { d, lang } = s, L = W[lang], F = T[lang]
  // what ran out or left the shop's list since it was added: said, never dropped quietly
  const gone = k.editing ? [] : Object.entries(s.cart).filter(([id, n]) => n > 0 && !s.byId.get(id)?.in_stock).map(([id]) => ({ id, name: s.byId.get(id) ? s.nm(s.byId.get(id) as Item) : k.seen[id]?.[1] })).filter((x) => x.name)
  const moved = changedPrices(k.lines.map(([id]) => id), k.seen, (id) => s.byId.get(id)?.price)
  if (!k.lines.length && !gone.length) return <CxNote title={F.emptyCart} text={F.emptyCartSub}>{!s.wide && <button className="c-btn main" onClick={() => s.go({ v: 'aisles' })}>{F.aisles}</button>}</CxNote>
  return <div className="c-till">
    {k.editing && <><p className="c-tell">{F.editing}</p>{!s.wide && <button className="c-btn" onClick={() => s.go({ v: 'aisles' })}>{F.aisles}</button>}</>}
    {gone.map((g) => <div key={g.id} className="c-warn" role="alert"><b>{L.gone(splitSize(g.name!)[0])}</b><p>{L.goneSub}</p><div><button onClick={() => k.drop(g.id)}>{L.remove}</button></div></div>)}
    {moved.map((m) => { const name = splitSize(s.nm(s.byId.get(m.id)!))[0]; return <div key={m.id} className="c-warn" role="alert"><b>{L.nowPrice(name, price(m.now))}</b><p>{L.was(price(m.was))}</p><div><button onClick={() => k.drop(m.id)}>{L.remove}</button><button className="ink" onClick={() => k.keep(m.id)}>{L.keep}</button></div></div> })}
    {k.lines.length > 0 && <>
      <ul className="c-card c-lines">{k.lines.map(([id, n]) => {
        const i = s.byId.get(id)!, [name, size] = splitSize(s.nm(i)), loose = i.unit === 'kg' || i.unit === 'l'
        return <li key={id}><Pic i={i} cat={catOf(i)} size={52} /><div><b>{name}</b><span>{loose ? F.per(price(i.price), i.unit === 'l' ? 'l' : 'kg') : sizeOf(s, i, size) || price(i.price) + (units[i.unit] && ` / ${units[i.unit]}`)}</span></div><strong>{rupees(n * Number(i.price))}</strong><Step s={s} i={i} /></li>
      })}</ul>
      {d.online_on && <>
        {d.home && !k.editing && <Way s={s} k={k} />}
        <section className="c-card" aria-labelledby="h-out"><h2 id="h-out">{L.finished}</h2><div className="c-op" role="group" aria-labelledby="h-out">{IF_OUT.map((v, i) => <button key={v} aria-pressed={k.ifOut === v} onClick={() => k.setIfOut(v)}>{L.ifOut[i]}</button>)}</div></section>
        <section className="c-card" aria-label={F.details}><Fields s={s} who={k.who} setWho={k.setWho} tried={k.tried} /></section>
      </>}
      <section className="c-card c-sum"><p><span>{itemsOf(k.lines.length, lang)}</span><b>{rupees(k.total)}</b></p><p><span>{F.extra}</span><b>{F.noExtra}</b></p>{k.toHome && <p><span>{HOME[lang].free}</span><b>{rupees(0)}</b></p>}{!d.online_on ? <p className="c-say">{F.closed}</p> : d.opens && <p className="c-say">{OPENS[lang](clockIn(d.opens, lang))}</p>}</section>
      {k.err && <p className="c-tell" role="alert">{k.err}</p>}
      {d.online_on && <div className="c-send"><p><Icon name={k.toHome ? 'home' : 'store'} size={22} />{k.toHome ? HOME[lang].pay : d.opens ? L.pickPayShut : L.pickPay}</p><button className="c-btn main two" disabled={k.busy} onClick={k.place}><span>{k.busy ? F.sending : k.editing ? F.saveEdit : L.place}</span><span>{rupees(k.total)}</span></button></div>}
    </>}
  </div>
}
