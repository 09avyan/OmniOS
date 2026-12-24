import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ICONS } from '../../ui2/icons'
import { waLink } from '../admin/moneyLogic'
import { short, show, type Trend } from './measures'

// The few pieces every admin screen is made of. Look: desk.css; the rules behind it: docs/design-rules.md.

export const Ic = ({ n, s = 20 }: { n: string; s?: number }) => <svg className="ic" width={s} height={s} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[n] ?? '' }} />

/** `part`: the chosen tab above already shows this title, so only screen readers get it and the sentence leads. */
export const Head = ({ title, say, part, children }: { title: string; say?: ReactNode; part?: boolean; children?: ReactNode }) =>
  <header className={part ? 'head part' : 'head'}><div><h1>{title}</h1>{say && <p>{say}</p>}</div>{children && <div className="acts">{children}</div>}</header>
export const Sec = ({ title, note, side, children, className = '' }: { title: string; note?: ReactNode; side?: ReactNode; children: ReactNode; className?: string }) =>
  <section className={className}><div className="sech"><h2>{title}</h2>{side}{note && <p>{note}</p>}</div>{children}</section>
export const None = ({ children }: { children: ReactNode }) => <p className="none">{children}</p>

/** Words with a line under the chosen one: the parts of a screen, or a filter with counts. */
export const Tabs = <T extends string>({ v, set, opts, label }: { v: T; set: (v: T) => void; opts: (readonly [T, string, number?])[]; label: string }) => {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { const b = box.current, on = b?.querySelector<HTMLElement>('[aria-pressed=true]'); if (b && on) b.scrollLeft = on.offsetLeft - 60 }, [v]) // on a phone the chosen word may sit past the edge
  return <div className="tabs" role="group" aria-label={label} ref={box}>{opts.map(([k, t, n]) => <button key={k} aria-pressed={v === k} onClick={() => set(k)}>{t}{n != null && <i>{n}</i>}</button>)}</div>
}

/** Label on the left, value on the right. */
export const Facts = ({ rows }: { rows: (readonly [string, ReactNode] | false | null | undefined)[] }) =>
  <dl className="facts">{rows.map((r) => r && <div key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></div>)}</dl>

// Grey lines while loading, the reason and a retry when it fails, the screen once data is there.
export function Load<T>({ s, rows = 5, children }: { s: { data: T | null; err: string; reload: () => void }; rows?: number; children: (d: T) => ReactNode }) {
  if (s.err) return <div className="fail" role="alert"><p>{s.err}</p><button className="b" onClick={s.reload}>Try again</button></div>
  if (!s.data) return <div className="skel" aria-busy="true" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <i key={i} />)}</div>
  return <>{children(s.data)}</>
}

/** A button for something hard to take back: the first press asks, the second does it.
    `word` must be typed first; `why` asks for a reason and hands it to `run`. */
export function Sure({ label, ask, yes, word, why, run }: { label: string; ask: string; yes: string; word?: string; why?: string; run: (reason: string) => void }) {
  const [on, setOn] = useState(false), [t, setT] = useState('')
  const shut = () => { setOn(false); setT('') }
  if (!on) return <button className="b" onClick={() => setOn(true)}>{label}</button>
  const ok = word ? t === word : why ? t.trim().length >= 3 : true
  return <form className="sure" onSubmit={(e) => { e.preventDefault(); if (ok) { shut(); run(t.trim()) } }}>
    <p>{ask}</p>
    {(word || why) && <label>{word ? `Type ${word} to go on` : why}<input autoFocus value={t} onChange={(e) => setT(word ? e.target.value.toUpperCase() : e.target.value)} /></label>}
    <button className="b red" disabled={!ok}>{yes}</button><button type="button" className="b" onClick={shut}>Cancel</button>
  </form>
}

const ten = (ph?: string | null) => { const d = String(ph ?? '').replace(/\D/g, '').slice(-10); return d.length === 10 ? d : '' }
/** The number itself is the call button; WhatsApp opens with the message already written. */
export const Reach = ({ phone, name, say = '' }: { phone?: string | null; name: string; say?: string }) => { const d = ten(phone)
  return d ? <span className="reach"><a href={`tel:${d}`} aria-label={`Call ${name}, ${d}`}>{d.slice(0, 5)} {d.slice(5)}</a><a href={waLink(d, say)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${name}`}>WhatsApp</a></span> : <span className="dim">No phone saved</span> }

const IST = 5.5 * 36e5, DAY = 864e5
const dayNo = (t: number) => Math.floor((t + IST) / DAY)
/** A date the way people say it: 24 Dec, with the year only when it is another year. */
export const day = (s?: string | null) => { if (!s) return '—'; const d = new Date(s), y = d.toLocaleDateString('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' }) !== new Date().toLocaleDateString('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' }); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata', ...(y ? { year: 'numeric' as const } : {}) }) }
export const clock = (s: string) => new Date(s).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
/** How long ago, by the calendar in Indore: 12 min ago, 3 hours ago, yesterday, 4 days ago, then the date. */
export function when(s?: string | null, now = Date.now()) {
  if (!s) return 'never'
  const t = new Date(s).getTime(), min = Math.floor((now - t) / 6e4), d = dayNo(now) - dayNo(t)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  if (d === 0) { const h = Math.floor(min / 60); return h === 1 ? '1 hour ago' : `${h} hours ago` }
  return d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : day(s)
}
export const many = (n: number, one: string, more = one + 's') => `${n.toLocaleString('en-IN')} ${n === 1 ? one : more}`

/** The register: one row a shop, one column a day, the chosen measure in the box. Darker = more. A tap on a box chooses that day; the name opens the shop. */
const tint = (n: number, [a, b, c]: number[]) => (n === 0 ? undefined : { background: `rgba(20,125,120,${n < a ? .12 : n < b ? .24 : n < c ? .38 : .54})` })
const STEP: Record<keyof Trend, number[]> = { bills: [5, 15, 40], sales: [1000, 4000, 12000], orders: [2, 4, 8], paid: [100, 300, 1000] }
export const days30 = () => { const t = dayNo(Date.now()); return Array.from({ length: 30 }, (_, i) => { const d = new Date((t - 29 + i) * DAY), s = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-IN', { ...o, timeZone: 'UTC' }), name = s({ day: 'numeric', month: 'short' }); return { no: d.getUTCDate(), wd: 'SMTWTFS'[d.getUTCDay()], sun: d.getUTCDay() === 0, name, long: `${s({ weekday: 'short' })} ${name}` } }) }
const old = (i: number) => (i < 16 ? 'o30' : i < 23 ? 'o14' : '')
export type RegRow = { id: string; name: string; since: string; trend: Trend; sum: number }
export function Register({ rows, m, sum, day, pick, open }: { rows: RegRow[]; m: keyof Trend; sum: string; day: number | null; pick: (i: number) => void; open: (id: string) => void }) {
  const ds = days30(), at = (i: number) => (i === day ? 'at' : '')
  return <table className="reg"><thead><tr><th scope="col">Shop</th>{ds.map((d, i) => <th key={i} scope="col" className={`${old(i)} ${d.sun ? 'sun' : ''} ${at(i)}`} aria-label={d.name} onClick={() => pick(i)}><small>{d.wd}</small>{d.no}</th>)}<th scope="col" className="sum">{sum}</th></tr></thead>
    <tbody>{rows.map((r) => { const from = 29 - (dayNo(Date.now()) - dayNo(Date.parse(r.since)))
      return <tr key={r.id}><th scope="row"><button onClick={() => open(r.id)}>{r.name}</button></th>
        {r.trend[m].slice(-30).map((n, i) => <td key={i} className={`${old(i)} ${i < from ? 'pre' : ''} ${at(i)}`} style={tint(n, STEP[m])} title={`${r.name}, ${ds[i].long}: ${show(m, n)}`} onClick={() => pick(i)}>{short(n) || (i < from ? '' : <span aria-hidden="true">–</span>)}</td>)}<td className="sum">{show(m, r.sum)}</td></tr> })}</tbody></table>
}
/** One shop's month as a wall calendar, week by week. */
export function Month({ days, since }: { days: number[]; since: string }) {
  const ds = days30(), lead = (new Date((dayNo(Date.now()) - 29) * DAY).getUTCDay() + 6) % 7, from = 29 - (dayNo(Date.now()) - dayNo(Date.parse(since)))
  return <div className="month" role="img" aria-label={`Bills a day: ${ds.map((d, i) => `${d.name} ${days[i]}`).join(', ')}`}>
    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => <b key={w}>{w}</b>)}{Array.from({ length: lead }, (_, i) => <i key={'x' + i} />)}
    {ds.map((d, i) => <span key={i} style={tint(days[i], STEP.bills)} className={i < from ? 'pre' : i === 29 ? 'now' : ''}><small>{i === 0 || d.no === 1 ? d.name : d.no}</small>{i < from ? '' : days[i] || '–'}</span>)}</div>
}
