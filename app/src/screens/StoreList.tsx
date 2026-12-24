import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { Stepper } from '../components/Cx'
import { listen, speechSupported } from '../lib/speech'
import { catalogOf, nameOf, price, stepOf, units, type Item } from '../lib/cust'
import { T } from '../lib/custText'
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
  const [fix, setFix] = useState<Record<string, { id?: string; qty?: number }>>({}) // what the customer changed, by the words it came from
  const { on, bad, start } = useSpeak(lang)
  useEffect(() => { import('../lib/shopList').then(setMod, () => {}) }, [])
  const sold = useMemo(() => items.filter((i) => i.in_stock), [items]), byId = useMemo(() => new Map(sold.map((i) => [i.id, i])), [sold])
  const nearRef = useRef(near); nearRef.current = near
  const read = useMemo(() => mod?.listReader(sold.map((i) => { const c = catalogOf(i); return { id: i.id, hinglish: i.name, hi: i.name_hi ?? c?.hi ?? '', en: c?.en ?? '', brand: c?.brand ?? null, unit: i.unit, loose: i.unit === 'kg' || i.unit === 'l', aliases: [...(c?.aliases ?? []), c?.hinglish ?? ''].filter(Boolean) } }), (id) => Number(byId.get(id)?.price ?? 0), (s) => nearRef.current(s).filter((id) => byId.has(id))), [mod, sold, byId])
  const got = useMemo<Read[]>(() => (read && text.trim() ? read(text) : []), [read, text])
  const yes = got.filter((r) => r.ids.length).map((r) => ({ ...r, id: fix[r.said]?.id ?? r.ids[0], n: fix[r.said]?.qty ?? r.qty })).filter((r) => byId.has(r.id)), no = got.filter((r) => !r.ids.length)
  const change = (said: string, x: { id?: string; qty?: number }) => setFix((f) => ({ ...f, [said]: { ...f[said], ...x } }))
  const sum = yes.reduce((s, r) => s + r.n * Number(byId.get(r.id)!.price), 0), base = useRef('')
  const join = (t: string) => setText((base.current ? base.current.replace(/[\s,]+$/, '') + '\n' : '') + t)
  return <div className="c-whole">
    <p className="c-say">{L.listHint}</p>
    <textarea rows={4} aria-label={L.listTitle} placeholder={L.listEx} value={text} onChange={(e) => setText(e.target.value)} />
    {speechSupported() && <button className={`c-btn${on ? ' amb on' : yes.length ? '' : ' amb'}`} onClick={() => { if (!on) base.current = text; start({ onLive: join, onDone: join, silence: 3500 }) }}><Icon name="mic" size={24} />{on ? L.listStop : L.listSay}</button>}
    {(on || bad) && <p className="c-say" role="status">{on ? L.hear : bad}</p>}
    {yes.length > 0 && <section className="c-sec"><header><h2>{L.listGot}</h2></header><ul className="c-lines">{yes.map((r, k) => { const i = byId.get(r.id)!, s = stepOf(i); return <li key={k + r.said}>
      <div>{r.ids.length > 1 ? <label className="c-which"><select aria-label={`${L.other}: ${r.said}`} value={r.id} onChange={(e) => change(r.said, { id: e.target.value })}>{r.ids.map((id) => <option key={id} value={id}>{nameOf(byId.get(id)!, lang)}</option>)}</select><Icon name="chev" size={18} /></label> : <b>{nameOf(i, lang)}</b>}<span className="c-pr">{price(i.price)}{units[i.unit] && <i> / {units[i.unit]}</i>}</span></div>
      <strong>{price(Math.round(r.n * i.price))}</strong>
      <Stepper n={r.n} unit={i.unit} label={nameOf(i, lang)} less={L.minus} more={L.plus} onLess={() => change(r.said, { qty: Math.max(0, r.n - s) })} onMore={() => change(r.said, { qty: r.n + s })} /></li> })}</ul></section>}
    {no.length > 0 && <p className="c-tell">{L.listNo}: {no.map((r) => r.said).join(', ')}</p>}
    {yes.some((r) => r.n > 0) && <div className="c-send"><p>{L.total}<b>{price(Math.round(sum))}</b></p><button className="c-btn main" onClick={() => onAdd(yes.filter((r) => r.n > 0).map((r) => ({ item_id: r.id, qty: r.n })))}>{L.listAdd}</button></div>}
  </div>
}
