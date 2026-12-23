import type { ReactNode } from 'react'
import { ICONS } from '../../ui2/icons'
import { HEALTH, type Health } from './health'

export const Ic = ({ n, s = 20 }: { n: string; s?: number }) => <svg className="dk-ic" width={s} height={s} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[n] ?? ICONS.box }} />
const HI: Record<Health, string> = { busy: 'tick', slow: 'clock', quiet: 'alert', never: 'user', paused: 'lock' }
export const HealthTag = ({ h }: { h: Health }) => <span className={`dk-tag h-${h}`}><Ic n={HI[h]} s={16} />{HEALTH.find((x) => x[0] === h)![1]}</span>
export const Card = ({ title, note, side, children, className = '' }: { title: string; note?: string; side?: ReactNode; children: ReactNode; className?: string }) =>
  <section className={`dk-card ${className}`}><header><h2>{title}{note && <small>{note}</small>}</h2>{side}</header>{children}</section>
export const Seg = <T extends string | number>({ v, set, opts, label }: { v: T; set: (v: T) => void; opts: [T, string][]; label: string }) =>
  <div className="dk-seg" role="group" aria-label={label}>{opts.map(([k, t]) => <button key={k} className={v === k ? 'on' : ''} aria-pressed={v === k} onClick={() => set(k)}>{t}</button>)}</div>
