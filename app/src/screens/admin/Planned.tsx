import { call, useLoad, Load } from './core'
import type { Module } from './registry'

// One generic card for every module that is planned but not built: what it is, what it needs, and how many shops asked for it.
export function Planned({ m }: { m: Module }) {
  const r = useLoad<{ feature_interest: Record<string, number> }>(() => call('requests'))
  const p = m.planned!
  return <section className="ad-card">
    <h2>{m.label} <small>Phase {m.phase} · planned, not built</small></h2>
    <p className="ad-meta">{p.blurb}</p>
    <p className="ad-meta"><b>To build:</b> {p.needs}</p>
    <Load s={r} rows={1}>{(d) => <p className="ad-meta"><b className="n" style={{ fontSize: 28 }}>{d.feature_interest[p.vote] ?? 0}</b> shop(s) tapped “I want this” (key <code>{p.vote}</code>).</p>}</Load>
  </section>
}
