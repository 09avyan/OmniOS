import { useState } from 'react'
import { days30 } from './parts'
import { show, short, top, type M } from './measures'

/** Thirty days as bars. `on` = the bars that make up the number beside it. A tap or the arrow keys choose one day; Escape lets go. */
export function Chart({ m, title, vals, on, day, pick, tell }: { m: M; title: string; vals: number[]; on: [number, number]; day: number | null; pick: (i: number | null) => void; tell: (i: number) => string }) {
  const [over, setOver] = useState<number | null>(null), ds = days30(), max = top(Math.max(...vals)), at = over ?? day
  const key = (e: React.KeyboardEvent) => { const to: Record<string, number | null> = { ArrowLeft: Math.max(0, (day ?? 30) - 1), ArrowRight: Math.min(29, (day ?? 28) + 1), Home: 0, End: 29, Escape: null }; if (e.key in to) { e.preventDefault(); pick(to[e.key]) } }
  return <figure className="chart">
    <figcaption><b>{title}, last 30 days</b><span>{at == null ? 'Tap a bar to see that day' : `${ds[at].long}: ${tell(at)}`}</span></figcaption>
    <div className="plot">
      {[max, max / 2, 0].map((v) => <i key={v} style={{ bottom: `${(v / max) * 100}%` }}><small>{v ? (m === 'sales' || m === 'paid' ? '₹' : '') + short(v) : '0'}</small></i>)}
      <div className="bars" role="slider" tabIndex={0} aria-label={`${title}, choose a day`} aria-valuemin={0} aria-valuemax={29} aria-valuenow={day ?? 29} aria-valuetext={day == null ? 'No day chosen' : `${ds[day].long}: ${tell(day)}`} onKeyDown={key} onPointerLeave={() => setOver(null)}>
        {vals.map((v, i) => <span key={i} className={`${i >= on[0] && i <= on[1] ? 'on' : ''} ${i === at ? 'at' : ''}`} title={`${ds[i].long}: ${show(m, v)}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(i) }} onClick={() => pick(i === day ? null : i)}><u style={{ height: `${(v / max) * 100}%`, minHeight: v ? 2 : 0 }} /></span>)}
      </div>
    </div>
    <div className="when" aria-hidden="true">{ds.map((d, i) => <span key={i}>{i === 29 ? 'Today' : (29 - i) % 7 === 0 && d.name}</span>)}</div>
  </figure>
}
