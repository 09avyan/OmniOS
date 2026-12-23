import { useState } from 'react'
import { ago, inrShort, Load, num } from '../admin/core'
import type { Shop, ShopsLoad } from '../admin/Parts'
import { HealthTag, Ic } from './bits'
import { HEALTH, healthOf, type Health } from './health'

type K = 'name' | 'sales_30d' | 'bills_30d' | 'udhaar_outstanding' | 'last_active'
const COLS: [K, string][] = [['sales_30d', 'Sales, 30 days'], ['bills_30d', 'Bills'], ['udhaar_outstanding', 'Udhaar'], ['last_active', 'Last used']]
export function ShopList({ sh, open, health, setHealth, create }: { sh: ShopsLoad; open: (id: string) => void; health: Health | ''; setHealth: (h: Health | '') => void; create: () => void }) {
  const [q, setQ] = useState(''), [sort, setSort] = useState<[K, boolean]>(['sales_30d', false])
  const val = (s: Shop, k: K) => k === 'name' ? s.name.toLowerCase() : k === 'last_active' ? (s.last_active ? Date.parse(s.last_active) : 0) : num(s[k])
  const pick = (k: K) => setSort(([c, asc]) => [k, c === k ? !asc : k === 'name'])
  const arrow = (k: K) => sort[0] === k ? (sort[1] ? ' ↑' : ' ↓') : ''
  return <>
    <div className="dk-row"><label className="dk-find"><Ic n="search" /><input placeholder="Shop, code or area" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search shops" /></label><button className="ad-b pri" onClick={create}><Ic n="plus" />New shop</button></div>
    <Load s={sh} rows={6}>{(all) => {
      const rows = all.filter((s) => (!health || healthOf(s) === health) && `${s.code} ${s.name} ${s.area ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => { const x = val(a, sort[0]), y = val(b, sort[0]); return (x < y ? -1 : x > y ? 1 : 0) * (sort[1] ? 1 : -1) })
      return <>
        <div className="dk-chips"><button className={health ? '' : 'on'} onClick={() => setHealth('')}>All {all.length}</button>{HEALTH.map(([k, l]) => { const n = all.filter((s) => healthOf(s) === k).length; return n > 0 && <button key={k} className={health === k ? 'on' : ''} onClick={() => setHealth(health === k ? '' : k)}>{l} {n}</button> })}</div>
        <div className="dk-tablew"><table className="dk-table"><thead><tr><th><button onClick={() => pick('name')}>Shop{arrow('name')}</button></th><th>Health</th>{COLS.map(([k, l]) => <th key={k} className="n"><button onClick={() => pick(k)}>{l}{arrow(k)}</button></th>)}</tr></thead>
          <tbody>{rows.map((s) => <tr key={s.id} onClick={() => open(s.id)}><td><button className="nm" onClick={(e) => { e.stopPropagation(); open(s.id) }}><b>{s.name}</b><small>{s.code}{s.area ? `, ${s.area}` : ''}</small></button></td><td><HealthTag h={healthOf(s)} /></td>
            <td className="n" data-l="Sales">{inrShort(num(s.sales_30d))}</td><td className="n" data-l="Bills">{s.bills_30d}</td><td className="n" data-l="Udhaar">{inrShort(num(s.udhaar_outstanding))}</td><td className="n" data-l="Used">{ago(s.last_active)}</td></tr>)}</tbody></table>
          {rows.length === 0 && <p className="dk-none">No shop matches.</p>}</div>
      </>
    }}</Load>
  </>
}
