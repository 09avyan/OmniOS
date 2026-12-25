import type { ReactNode } from 'react'
import { UI2 } from '../lib/router'
import { Icon } from './Icon'

/** After something is saved: what was saved, written out, never a lone tick on an empty page. */
export function Done({ icon = 'tick', title, big, sub, rows, children }: { icon?: string; title: string; big?: string; sub?: string; rows: [ReactNode, ReactNode, boolean?][]; children?: ReactNode }) {
  if (!UI2) return <div className="vempty"><Icon name={icon} size={56} stroke={2.6} /><h2>{big ?? title}</h2>{sub && <p>{sub}</p>}{children}</div>
  return <>
    <section className="dn" role="status"><i><Icon name={icon} size={30} stroke={2.6} /></i><span className="t"><b>{title}</b>{sub && <span>{sub}</span>}</span>{big && <strong>{big}</strong>}</section>
    {rows.length > 0 && <dl className="vc dn-r">{rows.map(([k, v, sum], i) => <div key={i} className={sum ? 'sum' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    {children}
  </>
}
