import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import { Pic } from '../../ui2/ItemArt'
import { brandsIn, splitSize } from '../../lib/aisle'
import { find, type buildFind } from '../../lib/shopFind'
import { hit, price, readSearches, saveSearches, units, type Item } from '../../lib/cust'
import { CATS, catOf, GOES, tileName, T, W } from '../../lib/custText'
import { AddKey, Card, CatPic, Grid, Section, sizeOf, waLink, type Shop } from './parts'
import { mostOf } from './Home'

/** the search box: on a phone at the top of its own page with a back arrow, on a laptop in the head */
export function Finder({ s, value, hint, focus, onText, onEnter, onBack }: { s: Shop; value: string; hint: string; focus?: boolean; onText: (t: string) => void; onEnter: (t: string) => void; onBack?: () => void }) {
  const L = T[s.lang], box = useRef<HTMLInputElement>(null)
  useEffect(() => { if (focus) box.current?.focus({ preventScroll: true }) }, [focus])
  return <form className="c-find" role="search" action="." onSubmit={(e) => { e.preventDefault(); box.current?.blur(); if (value.trim()) onEnter(value) }}><div>
    {onBack ? <button type="button" className="c-fb" aria-label={L.back} onClick={onBack}><Icon name="back" size={22} /></button> : <span className="c-fb" aria-hidden="true"><Icon name="search" size={22} /></span>}
    <input ref={box} type="search" enterKeyHint="search" autoComplete="off" aria-label={L.find} placeholder={hint} value={value} onChange={(e) => onText(e.target.value)} />
    {value && <button type="button" className="c-fb" aria-label={L.clear} onClick={() => { onText(''); box.current?.focus() }}><Icon name="x" size={18} /></button>}
  </div></form>
}

/** before anything is typed: the last searches, the list, what sells most */
export function Before({ s, onPick }: { s: Shop; onPick: (q: string) => void }) {
  const L = W[s.lang], [last, setLast] = useState(readSearches), most = mostOf(s).slice(0, 8)
  return <>
    {last.length > 0 && <Section id="last" title={L.last} lang={s.lang}><button className="c-link c-clear" onClick={() => { saveSearches([]); setLast([]) }}>{L.clear}</button>
      <div className="c-chips wrap">{last.map((q) => <button key={q} className="c-ch" onClick={() => onPick(q)}><Icon name="history" size={18} />{q}</button>)}</div></Section>}
    {s.d.online_on && s.d.items.length > 0 && <button className="c-list" onClick={() => s.go({ v: 'list' })}><Icon name="list" size={24} /><span>{L.list}</span><Icon name="chev" size={22} /></button>}
    {most.length >= 3 && <Section id="ms" title={L.mostShop} lang={s.lang}><nav className="c-tiles small">{most.map((i) => <button key={i.id} onClick={() => s.go({ i: i.id })}><span><Pic i={i} cat={catOf(i)} size={64} /></span>{splitSize(s.nm(i))[0]}</button>)}</nav></Section>}
  </>
}

type Docs = ReturnType<typeof buildFind<Item>>
export type Search = { docs: Docs; cats: ReturnType<typeof buildFind<string>>; rank: (i: Item) => number }

/** nothing in the shop's list fits: say so, offer to ask, show the closest */
function NotFound({ s, q, close }: { s: Shop; q: string; close: Item[] }) {
  const L = W[s.lang], guess = catOf({ name: q, catalog_id: null })
  const near = close.length ? close.slice(0, 9) : guess !== 'frozen-misc' ? (s.groups.find(([c]) => c === guess)?.[1] ?? []).filter((i) => i.in_stock).slice(0, 6) : []
  return <>
    <div className="c-none" role="status"><h2>{L.notListed(q)}</h2><p>{s.d.phone ? L.mayHave : near.length ? L.lookClose : ''}</p></div>
    {s.d.phone ? <div className="c-two"><a className="c-btn main" href={waLink(s.d.phone, `${T[s.lang].askMsg}: ${q}?`)} target="_blank" rel="noopener"><Icon name="wa" size={22} />{L.askShop}</a><a className="c-btn" href={'tel:' + s.d.phone}><Icon name="phone" size={22} />{L.call}</a></div>
      : !near.length && <button className="c-btn wide" onClick={() => s.go({ v: 'aisles' })}>{T[s.lang].aisles}</button>}
    {near.length > 0 && <Section id="near" title={L.closest} lang={s.lang}><ul className="c-grid">{near.map((i) => <Card key={i.id} s={s} i={i} />)}</ul></Section>}
  </>
}

/** while typing: up to five items with the typed letters bold, then categories, then everything */
export function Typing({ s, se, q, onSee }: { s: Shop; se: Search; q: string; onSee: (q: string) => void }) {
  const L = W[s.lang], t = q.trim(), r = find(se.docs, t, se.rank)
  if (!r.items.length) return <NotFound s={s} q={t} close={[]} />
  const top = r.items.slice(0, 5), a = find(se.cats, t)
  const cats = [...new Set([...(a.close ? [] : a.items), ...top.map(catOf)])].filter((c) => s.groups.some(([x]) => x === c)).slice(0, 2)
  return <div className="c-sug">
    {r.close && <p className="c-got">{L.closest}</p>}
    <ul>{top.map((i) => {
      const [name, size] = splitSize(s.nm(i)), [a0, b, c] = hit(name, t), loose = i.unit === 'kg' || i.unit === 'l'
      return <li key={i.id}><button onClick={() => s.go({ i: i.id })}><Pic i={i} cat={catOf(i)} size={42} /><span><span>{a0}<b>{b}</b>{c}</span><small>{!i.in_stock ? T[s.lang].out : loose && !size ? L.loose(T[s.lang].per(price(i.price), units[i.unit] === 'L' ? 'l' : 'kg')) : `${sizeOf(s, i, size)}${sizeOf(s, i, size) ? ', ' : ''}${price(i.price)}`}</small></span></button>
        {i.in_stock && <AddKey s={s} i={i} />}</li>
    })}</ul>
    <ul className="c-went">
      {cats.map((c) => { const n = s.groups.find(([x]) => x === c)![1].length; return <li key={c}><button onClick={() => s.go({ c })}><CatPic s={s} c={c} size={42} /><span>{CATS[c]?.[s.lang === 'hi' ? 1 : s.lang === 'en' ? 2 : 0] ?? tileName(c, s.lang)}<small>{n} {s.lang === 'en' && n === 1 ? 'item' : T[s.lang].items}</small></span><Icon name="chev" size={18} /></button></li> })}
      <li><button onClick={() => onSee(t)}><span className="pic"><Icon name="search" size={24} /></span><span>{L.seeFor(r.items.length, t)}</span><Icon name="chev" size={18} /></button></li>
    </ul>
  </div>
}

/** the results of one search: sort, a few filters that make sense for them, then what goes with it */
export function Results({ s, se, q }: { s: Shop; se: Search; q: string }) {
  const L = W[s.lang], F = T[s.lang], r = find(se.docs, q, se.rank)
  const [sort, setSort] = useState<'best' | 'low' | 'high'>('best'), [on, setOn] = useState('')
  if (!r.items.length || r.close) return <NotFound s={s} q={q} close={r.items} />
  const loose = (i: Item) => i.unit === 'kg' || i.unit === 'l'
  const sizes = [...new Set(r.items.map((i) => splitSize(s.nm(i))[1]).filter(Boolean))]
  const chips: { id: string; label: string; fits: (i: Item) => boolean }[] = [
    { id: 'loose', label: L.looseChip, fits: loose },
    ...sizes.slice(0, 3).map((z) => ({ id: 's' + z, label: z.replace(/(\d)(?=[a-z])/i, '$1 '), fits: (i: Item) => splitSize(s.nm(i))[1] === z })),
    ...brandsIn(r.items.map((i) => ({ name: i.name, unit: i.unit })), 4).map((b) => ({ id: 'b' + b, label: b, fits: (i: Item) => i.name.startsWith(b) })),
    { id: 'u50', label: L.under, fits: (i: Item) => i.price < 50 },
  ].filter((c) => { const n = r.items.filter(c.fits).length; return n > 0 && n < r.items.length })
  const has = r.items.filter(chips.find((c) => c.id === on)?.fits ?? (() => true))
  const list = sort === 'best' ? has : [...has].sort((x, y) => +y.in_stock - +x.in_stock || (x.price - y.price) * (sort === 'low' ? 1 : -1))
  // one of each category that usually goes with the best match, the shop's best sellers first
  const most = mostOf(s), goes = (GOES[catOf(r.items[0])] ?? []).flatMap((c) => { const l = (s.groups.find(([x]) => x === c)?.[1] ?? []).filter((i) => i.in_stock && !r.items.includes(i)); const i = most.find((x) => l.includes(x)) ?? l[0]; return i ? [i] : [] }).slice(0, 3)
  return <>
    {r.items.length > 1 && <div className="c-chips">
      <label className="c-ch c-sort"><Icon name="sort" size={18} />{sort === 'best' ? F.sort : sort === 'low' ? F.sLow : F.sHigh}<select aria-label={F.sort} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="best">{F.sBest}</option><option value="low">{F.sLow}</option><option value="high">{F.sHigh}</option></select></label>
      {chips.length > 0 && [{ id: '', label: L.all }, ...chips].map((c) => <button key={c.id} className="c-ch" aria-pressed={on === c.id} onClick={() => setOn(c.id)}>{c.label}</button>)}
    </div>}
    <h2 className="c-hide">{q}</h2>
    <Grid key={q + on + sort} s={s} items={list} />
    {goes.length > 0 && <Section id="goes" title={L.goes} lang={s.lang}><ul className="c-grid">{goes.map((i) => <Card key={i.id} s={s} i={i} />)}</ul></Section>}
  </>
}
