import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icon'
import { pub } from '../../lib/supabase'
import { rupees } from '../../lib/i18n'
import { navigate } from '../../lib/router'
import { logoUrl } from '../../lib/logo'
import { Pic } from '../../ui2/ItemArt'
import { splitSize } from '../../lib/aisle'
import { get, getJson, OPEN, qtyText, readMine, type Item } from '../../lib/cust'
import { orderCode } from '../../lib/orders'
import { CAT_GROUPS, catOf, clockIn, HOME, hourText, STRIP, stripName, T, tileName, TIMES, usualWords, W } from '../../lib/custText'
import { Card, CatPic, CatPic2, hasPhoto, Section, Shelf, waLink, type Shop, type Spon } from './parts'
import { catalogOf } from '../../lib/cust'

type Line = { item_id: string; qty: number }
/** what this phone last ordered from this shop, when, and whether it has ordered here at all */
export function useLast(s: Shop) {
  const lines = getJson<Line[]>('omni-last-order-' + s.slug, []).filter((l) => s.byId.get(l.item_id)?.in_stock)
  const mine = readMine().find((m) => m.s === s.slug)
  return { lines, at: mine?.at, first: !mine && !get('omni-last-order-' + s.slug) }
}
type On = { t: string; status: string; ready_by?: string | null; total: number }
/** an order of this phone that this shop is still working on; undefined until the server has said */
export function useOrderOn(slug: string) {
  const [on, setOn] = useState<On | null>(null)
  useEffect(() => {
    const m = readMine().find((x) => x.s === slug && Date.now() - +new Date(x.at) < 864e5)
    if (!m) return
    pub.rpc('order_status', { p_token: m.t }).then(({ data }) => {
      const o = data as { status?: string; ready_by?: string | null; lines: { qty: number; price: number; available: boolean }[] } | null
      if (o?.status && OPEN.has(o.status)) setOn({ t: m.t, status: o.status, ready_by: o.ready_by, total: o.lines.filter((l) => l.available).reduce((a, l) => a + l.qty * l.price, 0) })
    }, () => {})
  }, [slug])
  return on
}

/** "Pick up till 9 pm, Palasia"; when shut, when it opens; when online orders are off, that */
export function HoursLine({ s }: { s: Shop }) {
  const { d, lang } = s, L = W[lang], area = (d.home ? `, ${HOME[lang].also}` : '') + (d.area ? `, ${d.area}` : '')
  if (!d.online_on) return <p>{L.off}{area}</p>
  if (d.opens) {
    const day = (x: Date) => x.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
    const t = d.open_at ? hourText(d.open_at) : clockIn(d.opens, lang)
    return <p>{L.shut(day(new Date(d.opens)) === day(new Date()) ? t : L.tomorrow(t))}{area}</p>
  }
  if (!d.close_at) return <p>{L.pickHere}{area}</p>
  const t = <b>{hourText(d.close_at)}</b>
  return <p>{lang === 'en' ? <>{L.till} {t}</> : <>{t} {L.tillEnd} {L.till}</>}{area}</p>
}

/** the mint top of the shop: its sign and the person button */
export function HomeHead({ s }: { s: Shop }) {
  const [bad, setBad] = useState(false), logo = logoUrl(s.d.logo)
  return <header className="c-top-h">
    {logo && !bad && <img className="c-logo" src={logo} alt="" onError={() => setBad(true)} />}
    <div><h1>{s.d.name}</h1><HoursLine s={s} /></div>
    <button className="c-me" aria-label={W[s.lang].me} onClick={() => s.go({ v: 'me' })}><Icon name="user" size={24} /></button>
  </header>
}
/** the search box of the front page: it opens the search page. Its example changes, only with things this shop has */
export function SearchDoor({ s, eg }: { s: Shop; eg: string[] }) {
  const [n, setN] = useState(0), L = T[s.lang]
  useEffect(() => {
    if (eg.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setN((x) => x + 1), 3000)
    return () => clearInterval(t)
  }, [eg.length])
  return <div className="c-find"><div><button onClick={() => s.go({ v: 'find' })}><Icon name="search" size={22} /><span>{eg.length ? eg[n % eg.length] : L.find}</span></button></div></div>
}
/** three small pictures for someone who has never ordered here */
export function FirstWords({ s }: { s: Shop }) {
  const L = W[s.lang]
  return <div className="c-first"><ol>{(['cart', 'bag', 'cash'] as const).map((icon, i) => <li key={icon}><i><Icon name={icon} size={24} /></i>{L.first[i]}</li>)}</ol><p>{L.own}</p></div>
}
export function Strip({ s }: { s: Shop }) {
  const cats = s.groups.map(([c]) => c), l = [...STRIP.filter((c) => cats.includes(c)), ...cats.filter((c) => !STRIP.includes(c))]
  return <nav className="c-strip" aria-label={T[s.lang].aisles}><button aria-current="page"><Icon name="store" size={44} />{T[s.lang].allTab}</button>{l.map((c) => <button key={c} onClick={() => s.go({ c })}><CatPic s={s} c={c} size={44} />{stripName(c, s.lang)}</button>)}</nav>
}

/** categories as picture tiles, four cells in a row; the first ones are wider when that is what fills the last row */
export function Tiles({ s, cats }: { s: Shop; cats: string[] }) {
  const wide = (4 - (cats.length % 4)) % 4
  return <nav className="c-tiles">{cats.map((c, n) => {
    const w = n < wide
    return <button key={c} className={cats.length === 1 ? 'w all' : w ? 'w' : undefined} onClick={() => s.go({ c })}><span><CatPic s={s} c={c} size={w ? 70 : 66} />{w && <CatPic2 s={s} c={c} size={70} />}</span>{tileName(c, s.lang)}</button>
  })}</nav>
}
export const partsOf = (s: Shop) => CAT_GROUPS.map((g, n) => ({ title: T[s.lang].parts[n], cats: [...g].sort((a, b) => +(b === 'atta-rice-dal') - +(a === 'atta-rice-dal')).filter((c) => s.groups.some(([x]) => x === c)) })).filter((p) => p.cats.length)

function OrderOn({ s, on }: { s: Shop; on: On }) {
  const L = W[s.lang], ready = on.status === 'ready' || on.status === 'billing'
  const title = ready ? L.ready : on.status === 'new' ? L.waiting : !on.ready_by ? L.saidYes : +new Date(on.ready_by) > Date.now() ? TIMES[s.lang].ready(clockIn(on.ready_by, s.lang)) : TIMES[s.lang].late
  return <button className="c-now" onClick={() => navigate('/o/' + on.t)}><i><Icon name="bag" size={24} /></i><span><b>{title}</b>{L.orderLine(orderCode(on.t), rupees(on.total))}</span><Icon name="chev" size={22} /></button>
}
/** the last order, ready to add again. Kept slim (owner): one line of names, five pictures, two buttons */
function Usual({ s, lines, at }: { s: Shop; lines: Line[]; at?: string }) {
  const L = W[s.lang], items = lines.map((l) => ({ ...l, i: s.byId.get(l.item_id)! }))
  const sum = items.reduce((a, l) => a + l.qty * Number(l.i.price), 0)
  const names = usualWords(items.map(({ i }) => ({ en: catalogOf(i)?.en ?? i.name, shown: splitSize(s.nm(i))[0] })), s.lang)
  const when = at && L.from(new Date(at).toLocaleDateString(s.lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }))
  return <section className="c-usual" aria-labelledby="h-usual">
    <h2 id="h-usual">{L.usual}</h2>
    <p>{when ? `${when}: ${names}` : names}</p>
    <ul>{items.slice(0, 5).map(({ i, qty }) => <li key={i.id} aria-label={`${s.nm(i)}, ${qtyText(qty, i.unit)}`}><Pic i={i} cat={catOf(i)} size={48} /><em>{qtyText(qty, i.unit)}</em></li>)}</ul>
    <div><button className="c-all" onClick={() => s.addMany(lines)}>{L.addAll}, {rupees(sum)}</button><button onClick={() => s.go({ v: 'again' })}>{L.change}</button></div>
  </section>
}
function ShopCard({ s }: { s: Shop }) {
  const { d, lang } = s, L = W[lang]
  if (!d.phone) return null
  const hours = d.open_at && d.close_at ? L.hours(hourText(d.open_at), hourText(d.close_at)) : ''
  return <section className="c-shopc"><h2>{d.name}</h2><p>{[d.area, hours].filter(Boolean).join(', ')}</p>
    <div><a href={'tel:' + d.phone}><Icon name="phone" size={21} />{L.call}</a><a href={waLink(d.phone, L.askHello)} target="_blank" rel="noopener"><Icon name="wa" size={21} />{L.askShop}</a></div></section>
}
export const mostOf = (s: Shop) => (s.d.most ?? []).map((id) => s.byId.get(id)).filter((i): i is Item => !!i?.in_stock)
export const smallOf = (s: Shop) => s.d.items.filter((i) => i.in_stock && i.price <= 20 && i.unit !== 'kg' && i.unit !== 'l' && i.unit !== 'g' && i.unit !== 'ml')

/** everything below the strip */
export function HomeBody({ s, spon, sponBox, editing }: { s: Shop; spon: Spon[]; sponBox: (e: HTMLElement | null) => void; editing: boolean }) {
  const { d, lang } = s, L = W[lang], last = useLast(s), on = useOrderOn(s.slug)
  // the front rows show things with a real photo first
  const pics = (l: Item[]) => [...l].sort((a, b) => +hasPhoto(b) - +hasPhoto(a))
  const most = pics(mostOf(s)), small = pics(smallOf(s)), parts = partsOf(s)
  const mostSec = most.length >= 3 && <Section id="most" title={L.most} lang={lang} onMore={() => s.go({ v: 'most' })}><ul className="c-grid home">{most.slice(0, last.first ? 3 : 6).map((i) => <Card key={i.id} s={s} i={i} />)}</ul></Section>
  return <div className="c-home">
    {!editing && on && <OrderOn s={s} on={on} />}
    {!editing && !on && d.online_on && last.lines.length > 0 && <Usual s={s} lines={last.lines} at={last.at} />}
    {last.first && mostSec}
    {parts.map((p, n) => <div key={p.title} className={'c-g' + T[lang].parts.indexOf(p.title)}>
      <Section id={'p' + n} title={p.title} lang={lang} onMore={() => s.go({ v: 'aisles' })}><Tiles s={s} cats={p.cats} /></Section>
      {n === 0 && !last.first && mostSec}
    </div>)}
    {spon.length > 0 && <Section id="spon" title="Sponsored / प्रायोजित" lang={lang} box={sponBox}><Shelf wide={s.wide}>{spon.map((x) => <Card key={x.item_id} s={s} i={s.byId.get(x.item_id)!} offer={x.offer} />)}</Shelf></Section>}
    {small.length >= 3 && <Section id="small" title={L.small} lang={lang} onMore={() => s.go({ v: 'small' })}><Shelf wide={s.wide}>{small.slice(0, 12).map((i) => <Card key={i.id} s={s} i={i} />)}</Shelf></Section>}
    <ShopCard s={s} />
    <footer className="c-by"><p>{L.own}<br />{L.by}</p><small>Product photos belong to their brands. Some: Open Food Facts contributors, CC BY-SA</small></footer>
  </div>
}
