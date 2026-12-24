import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { Stepper } from '../components/Cx'
import { listen, speechSupported } from '../lib/speech'
import { catalogOf, nameOf, price, stepOf, units, type Item } from '../lib/cust'
import { catOf, T } from '../lib/custText'
import { splitSize } from '../lib/aisle'
import { Pic } from '../ui2/ItemArt'
import type { Read } from '../lib/shopList'
import type { L3 as Lang } from '../components/BillCard'

type Said = { onLive: (t: string) => void; onDone: (t: string) => void; silence?: number }
/** the phone's own speech recognition (free); says what went wrong in the customer's language */
function useSpeak(lang: Lang) {
  const [on, setOn] = useState(false), [bad, setBad] = useState('')
  const run = useRef<{ stop: () => void } | null>(null)
  useEffect(() => () => run.current?.stop(), [])
  const start = ({ onLive, onDone, silence }: Said) => {
    if (on) { run.current?.stop(); return }
    setBad(''); setOn(true)
    run.current = listen({ lang: 'hi-IN', silenceMs: silence ?? 1500, onWords: onLive, onDone: (t) => { setOn(false); onDone(t) }, onError: (e) => { setOn(false); setBad(e === 'denied' ? T[lang].micNo : T[lang].heardNo) } })
  }
  return { on, bad, start }
}

/** speak instead of typing in the search box; not there on phones that cannot listen */
export function SpeakKey({ lang, label, onText }: { lang: Lang; label: string; onText: (t: string) => void }) {
  const { on, bad, start } = useSpeak(lang)
  if (!speechSupported()) return null
  return <><button className={`c-mic${on ? ' on' : ''}`} aria-label={label} aria-pressed={on} onClick={() => start({ onLive: onText, onDone: onText })}><Icon name="mic" size={24} /></button>{(on || bad) && <p className="c-hear" role="status">{on ? T[lang].hear : bad}</p>}</>
}

/** The whole shopping list at once: write it, paste it or say it; check what was understood; add it all. */
export function WholeList({ lang, items, near, onAdd }: { lang: Lang; items: Item[]; near: (said: string) => string[]; onAdd: (l: { item_id: string; qty: number }[]) => void }) {
  const L = T[lang]
  const [text, setText] = useState(''), [mod, setMod] = useState<typeof import('../lib/shopList') | null>(null)
  const [fix, setFix] = useState<Record<string, { id?: string; qty?: number; open?: boolean }>>({}) // what the customer changed, by the words it came from
  const { on, bad, start } = useSpeak(lang)
  useEffect(() => { import('../lib/shopList').then(setMod, () => {}) }, [])
  const sold = useMemo(() => items.filter((i) => i.in_stock), [items]), byId = useMemo(() => new Map(sold.map((i) => [i.id, i])), [sold])
  const nearRef = useRef(near); nearRef.current = near
  const read = useMemo(() => mod?.listReader(sold.map((i) => { const c = catalogOf(i); return { id: i.id, hinglish: i.name, hi: i.name_hi ?? c?.hi ?? '', en: c?.en ?? '', brand: c?.brand ?? null, unit: i.unit, loose: i.unit === 'kg' || i.unit === 'l', aliases: [...(c?.aliases ?? []), c?.hinglish ?? ''].filter(Boolean) } }), (id) => Number(byId.get(id)?.price ?? 0), (s) => nearRef.current(s).filter((id) => byId.has(id))), [mod, sold, byId])
  const got = useMemo<Read[]>(() => (read && text.trim() ? read(text) : []), [read, text])
  const picked = (r: Read) => !!fix[r.said]?.id || r.sure
  const ask = got.filter((r) => r.ids.length && !picked(r) && r.ids.some((id) => byId.has(id)))
  const yes = got.filter((r) => r.ids.length && picked(r)).map((r) => ({ ...r, id: fix[r.said]?.id ?? r.ids[0], n: fix[r.said]?.qty ?? r.qty })).filter((r) => byId.has(r.id)), no = got.filter((r) => !r.ids.length)
  const change = (said: string, x: { id?: string; qty?: number }) => setFix((f) => ({ ...f, [said]: { ...f[said], ...x } }))
  /** which of these did you mean: pictures and prices */
  const choose = (r: Read, cls = 'c-which') => <div className={cls} role="group" aria-label={`${r.said}: ${L.which}`}><b>“{r.said}”</b>: {L.which}<div>{r.ids.filter((id) => byId.has(id)).slice(0, 3).map((id) => { const i = byId.get(id)!; return <button key={id} onClick={() => setFix((f) => ({ ...f, [r.said]: { ...f[r.said], id, open: false } }))}><Pic i={i} cat={catOf(i)} size={64} /><span>{nameOf(i, lang)}</span><b>{price(i.price)}</b></button> })}</div></div>
  const sum = yes.reduce((s, r) => s + r.n * Number(byId.get(r.id)!.price), 0), base = useRef('')
  const join = (t: string) => setText((base.current ? base.current.replace(/[\s,]+$/, '') + '\n' : '') + t)
  return <div className="c-whole">
    <p className="c-say">{L.listHint}</p>
    <textarea rows={3} aria-label={L.listTitle} placeholder={L.listEx} value={text} onChange={(e) => setText(e.target.value)} />
    {speechSupported() && <button className={`c-btn amb${on ? ' on' : ''}`} onClick={() => { if (!on) base.current = text; start({ onLive: join, onDone: join, silence: 3500 }) }}><Icon name="mic" size={24} />{on ? L.listStop : text ? L.sayMore : L.listSay}</button>}
    {(on || bad) && <p className="c-say" role="status">{on ? L.hear : bad}</p>}
    {got.length > 0 && <section className="c-sec"><header><h2>{L.foundOf(yes.length, got.length)}</h2></header><ul className="c-lines">{yes.map((r, k) => { const i = byId.get(r.id)!, s = stepOf(i), [name, size] = splitSize(nameOf(i, lang)); return <li key={k + r.said}><Pic i={i} cat={catOf(i)} size={54} />
      <div><b>{name}</b><span>{size || `${price(i.price)}${units[i.unit] && ` / ${units[i.unit]}`}`}</span>{r.ids.length > 1 && <button className="c-link" aria-label={`${L.other}: ${name}`} onClick={() => setFix((f) => ({ ...f, [r.said]: { ...f[r.said], open: true } }))}>{L.change}</button>}</div>
      <strong>{price(Math.round(r.n * i.price))}</strong>
      <Stepper n={r.n} unit={i.unit} label={nameOf(i, lang)} less={L.minus} more={L.plus} onLess={() => change(r.said, { qty: Math.max(0, r.n - s) })} onMore={() => change(r.said, { qty: r.n + s })} />
      {fix[r.said]?.open && choose(r, 'c-which wide')}</li> })}</ul></section>}
    {ask.map((r, k) => <div key={k + r.said}>{choose(r)}</div>)}
    {no.length > 0 && <p className="c-tell">{L.listNo}: {no.map((r) => r.said).join(', ')}</p>}
    {yes.some((r) => r.n > 0) && <div className="c-send"><button className="c-btn main two" onClick={() => onAdd(yes.filter((r) => r.n > 0).map((r) => ({ item_id: r.id, qty: r.n })))}><span>{L.listAdd}</span><span>{price(Math.round(sum))}</span></button></div>}
  </div>
}
