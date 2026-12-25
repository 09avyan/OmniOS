import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../../components/Icon'
import { Stepper } from '../../components/Cx'
import { AisleArt, kindOf, Pic } from '../../ui2/ItemArt'
import { packOf } from '../../ui2/packs'
import { splitSize } from '../../lib/aisle'
import { price, stepOf, units, type Cart, type Item } from '../../lib/cust'
import { catOf, T } from '../../lib/custText'
import type { L3 as Lang } from '../../components/BillCard'

export type Spon = { item_id: string; campaign_id: string; catalog_id: string; offer: string | null }
export type StoreData = { name: string; area: string | null; address?: string | null; notice?: string | null; /** the day of the week it is shut, 0 = Sunday */ weekly_off?: number | null; closed_today?: boolean; phone?: string | null; logo?: string | null; online_on: boolean; /** home delivery is on for this shop: smallest order in rupees, the areas it goes to (none = anywhere) */ home?: { min: number; areas: string[]; later: boolean } | null; opens?: string | null; open_at?: string | null; close_at?: string | null; most?: string[] | null; items: Item[]; sponsored?: Spon[] }
export type To = { v?: string; c?: string; i?: string; q?: string }
/** what every part of the shop page is given */
export type Shop = {
  d: StoreData; slug: string; lang: Lang; wide: boolean; cart: Cart; byId: Map<string, Item>
  /** the categories the shop has, in a fixed order, each with its items: in stock and with a photo first */
  groups: (readonly [string, Item[]])[]
  nm: (i: Item) => string
  add: (id: string, by: number) => void
  /** several at once; never takes away what is already in the basket, then opens it */
  addMany: (l: { item_id: string; qty: number }[]) => void
  go: (to: To, replace?: boolean) => void
  back: () => void
}

/** "500ml" reads "500 ml"; loose things say the unit their price is for */
export const sizeOf = (s: Shop, i: Item, size = splitSize(s.nm(i))[1]) => size.replace(/(\d)(?=[a-z])/i, '$1 ') || (units[i.unit] && `1 ${units[i.unit]}`)
export const waLink = (phone: string, msg: string) => `https://wa.me/91${phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(msg)}`

export const hasPhoto = (i: Item) => !!(i.catalog_id && packOf(i.catalog_id))
/** a photo of something this shop sells there; a drawing when it has none */
export function CatPic({ s, c, size }: { s: Shop; c: string; size: number }) {
  const i = s.groups.find(([x]) => x === c)?.[1].find(hasPhoto) ?? s.groups.find(([x]) => x === c)?.[1][0]
  return i ? <Pic i={i} cat={c} size={size} /> : <span className="pic"><AisleArt cat={c} size={size} /></span>
}
/** a second picture for a wide tile, of another kind of thing if it can; never a drawing beside a photo */
export function CatPic2({ s, c, size }: { s: Shop; c: string; size: number }) {
  const l = s.groups.find(([x]) => x === c)?.[1] ?? [], first = l.find(hasPhoto) ?? l[0]
  const other = (x: Item) => x !== first && kindOf(x) !== kindOf(first)
  const two = first && (l.find((x) => other(x) && hasPhoto(x)) ?? l.find((x) => x !== first && hasPhoto(x)) ?? (hasPhoto(first) ? undefined : l.find(other) ?? l.find((x) => x !== first)))
  return two ? <Pic i={two} cat={c} size={size} /> : null
}

export const Step = ({ s, i }: { s: Shop; i: Item }) => {
  const L = T[s.lang]
  return <Stepper n={s.cart[i.id]} unit={i.unit} label={s.nm(i)} less={L.minus} more={L.plus} onLess={() => s.add(i.id, -stepOf(i))} onMore={() => s.add(i.id, stepOf(i))} />
}
/** Add, or minus and plus once it is in the basket; nothing when the shop takes no orders */
export const AddKey = ({ s, i }: { s: Shop; i: Item }) => (!s.d.online_on ? null : s.cart[i.id] ? <Step s={s} i={i} /> : <button className="c-add" aria-label={`${T[s.lang].add}: ${s.nm(i)}`} onClick={() => s.add(i.id, 1)}>{T[s.lang].add}</button>)

/** one item: the same card on every page. Picture with Add on it, then price, name, size */
export function Card({ s, i, offer, over }: { s: Shop; i: Item; offer?: string | null; over?: boolean }) {
  const L = T[s.lang], [full, size] = splitSize(s.nm(i)), say = size ? null : /^(.*\S)\s*\(([^()]+)\)$/.exec(full), name = say?.[1] ?? full, open = () => s.go({ i: i.id }, over)
  return (
    <li className={i.in_stock ? undefined : 'out'}>
      <div className="c-pic"><button tabIndex={-1} aria-hidden="true" onClick={open}><Pic i={i} cat={catOf(i)} size={98} /></button>
        {i.in_stock ? <AddKey s={s} i={i} /> : <button className="c-add" aria-label={`${L.ask}: ${s.nm(i)}`} onClick={open}>{L.ask}</button>}</div>
      <button className="c-nm" onClick={open}>{i.in_stock ? <span className="c-pr">{price(i.price)}</span> : <span className="c-no">{L.out}</span>}<b>{name}</b><small>{say?.[2] ?? sizeOf(s, i, size)}</small>{offer && <em>{offer}</em>}</button>
    </li>
  )
}
const FIRST = 40 // cards drawn at once: a long list stays quick on an old phone
export function Grid({ s, items }: { s: Shop; items: readonly Item[] }) {
  const [n, setN] = useState(FIRST)
  return <><ul className="c-grid">{items.slice(0, n).map((i) => <Card key={i.id} s={s} i={i} />)}</ul>{items.length > n && <button className="c-btn wide" onClick={() => setN(n + FIRST)}>{T[s.lang].showMore} ({items.length - n})</button>}</>
}

/** a row of items that slides; on a laptop with an arrow at each end that has more */
export function Shelf({ wide, children }: { wide: boolean; children: ReactNode[] }) {
  const ul = useRef<HTMLUListElement>(null), [more, setMore] = useState([false, false])
  const look = () => { const u = ul.current; if (u && wide) { const m = [u.scrollLeft > 4, u.scrollLeft + u.clientWidth < u.scrollWidth - 4]; setMore((x) => (x[0] === m[0] && x[1] === m[1] ? x : m)) } }
  useEffect(() => { look(); addEventListener('resize', look); return () => removeEventListener('resize', look) }, [wide, children.length])
  // the arrows are for the mouse: Tab already walks along the row
  const arrow = (dir: -1 | 1) => <button className={dir < 0 ? 'c-arr l' : 'c-arr'} tabIndex={-1} aria-hidden="true" onClick={() => ul.current?.scrollBy({ left: dir * ul.current.clientWidth * 0.85, behavior: 'smooth' })}><Icon name="chev" size={24} /></button>
  return <div className="c-slide"><ul ref={ul} className="c-shelf" onScroll={look}>{children}</ul>{wide && more[0] && arrow(-1)}{wide && more[1] && arrow(1)}</div>
}

/** a heading with "See all" on the right */
export function Section({ id, title, lang, onMore, box, children }: { id: string; title: string; lang: Lang; onMore?: () => void; box?: (e: HTMLElement | null) => void; children: ReactNode }) {
  return <section ref={box} className="c-sec" aria-labelledby={'h-' + id}><header><h2 id={'h-' + id}>{title}</h2>{onMore && <button className="c-link" aria-label={`${T[lang].seeAll}: ${title}`} onClick={onMore}>{T[lang].seeAll}</button>}</header>{children}</section>
}

/** the white top of an inner page: back, its name, one line under it */
export function Head({ lang, title, sub, onBack }: { lang: Lang; title: string; sub?: string; onBack: () => void }) {
  return <header className="c-hd"><button className="c-back" aria-label={T[lang].back} onClick={onBack}><Icon name="back" size={22} /></button><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div></header>
}

/** something over the page: one item, or the basket on a narrow laptop. The browser's own dialog keeps the keyboard inside and closes on Esc. */
export function Over({ name, title, close, at, onClose, children }: { name: string; title: string; close: string; at?: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { box.current?.showModal() }, [])
  useEffect(() => { if (box.current) box.current.scrollTop = 0 }, [at])
  return <dialog ref={box} className={'c ' + name} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}><button className="c-x" aria-label={close} onClick={onClose}><Icon name="x" size={22} /></button>{children}</dialog>
}
