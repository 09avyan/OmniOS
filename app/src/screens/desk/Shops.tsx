import { useState } from 'react'
import { call, inr, num, type Act, type Shop } from '../admin/core'
import { Head, Load, None, Tabs, when } from './parts'
import { HEALTH, healthOf, type Health } from './health'
import type { Task } from './tasks'

type K = 'name' | 'bills_30d' | 'sales_30d' | 'udhaar_outstanding' | 'last_active' | 'created_at'
const COLS: [K, string, string][] = [['last_active', 'Last used', ''], ['bills_30d', 'Bills, 30 days', 'n'], ['sales_30d', 'Sales, 30 days', 'n w'], ['udhaar_outstanding', 'Udhaar', 'n w'], ['created_at', 'Joined', 'n x']]

/** `show` = which shops, from the address. `task` = the guide asked "which shop?": a tap then opens the part of the shop where that task is done. */
export function Shops({ sh, go, show, task }: { sh: { data: Shop[] | null; err: string; reload: () => void }; go: (to: string) => void; show?: string; task?: Task }) {
  const [q, setQ] = useState(''), h = HEALTH.find((x) => x[0] === show)?.[0] ?? 'all', open = (id: string) => go(`shop/${id}${task ? '/' + task.tab : ''}`), [sort, setSort] = useState<[K, boolean]>(['sales_30d', false])
  const val = (s: Shop, k: K) => (k === 'name' ? s.name.toLowerCase() : k === 'last_active' || k === 'created_at' ? (s[k] ? Date.parse(s[k]!) : 0) : num(s[k]))
  const Th = ({ k, l, c }: { k: K; l: string; c: string }) => <th className={c} aria-sort={sort[0] !== k ? 'none' : sort[1] ? 'ascending' : 'descending'}><button onClick={() => setSort(([o, up]) => [k, o === k ? !up : k === 'name'])}>{l}</button></th>
  return <Load s={sh} rows={8}>{(all) => {
    const k = q.trim().toLowerCase(), n = (x: Health) => all.filter((s) => healthOf(s) === x).length
    const rows = all.filter((s) => (h === 'all' || healthOf(s) === h) && `${s.name} ${s.code} ${s.area ?? ''} ${s.phone ?? ''} ${s.owner_name ?? ''}`.toLowerCase().includes(k))
      .sort((a, b) => { const x = val(a, sort[0]), y = val(b, sort[0]); return (x < y ? -1 : x > y ? 1 : 0) * (sort[1] ? 1 : -1) })
    return <>
      {task ? <Head title={task.a} say={`Which shop? ${task.how}`} /> : <Head title="Shops"><button className="b go" onClick={() => go('shops/new')}>Add a shop</button></Head>}
      {!task && <Tabs<Health | 'all'> label="Which shops" v={h} set={(k) => go(k === 'all' ? 'shops' : `shops/${k}`)} opts={[['all', 'All', all.length], ...HEALTH.filter(([x]) => n(x) > 0).map(([x, l]) => [x, l, n(x)] as const)]} />}
      {all.length > 8 && <input className="only" type="search" placeholder="Name, code, area or phone" aria-label="Search shops" value={q} onChange={(e) => setQ(e.target.value)} />}
      {rows.length === 0 ? <None>{all.length ? 'No shop matches.' : 'No shops yet.'}</None> : <table className="t tap"><thead><tr><Th k="name" l="Shop" c="" />{COLS.map(([x, l, c]) => <Th key={x} k={x} l={l} c={c} />)}</tr></thead>
        <tbody>{rows.map((s) => { const x = healthOf(s); return <tr key={s.id} onClick={() => open(s.id)}>
          <td><button className="name" onClick={(e) => { e.stopPropagation(); open(s.id) }}>{s.name}</button><span className="sub">{[s.code, s.area].filter(Boolean).join(', ')}</span></td>
          <td className={`nw ${x === 'quiet' || x === 'never' ? 'hot' : x === 'paused' ? 'dim' : ''}`}>{x === 'paused' ? 'Paused by you' : x === 'never' ? 'Never' : when(s.last_active).replace(/^./, (c) => c.toUpperCase())}</td>
          <td className="n">{num(s.bills_30d).toLocaleString('en-IN')}</td><td className="n w">{inr(s.sales_30d)}</td><td className="n w">{inr(s.udhaar_outstanding)}</td><td className="n x">{when(s.created_at)}</td></tr> })}</tbody></table>}
    </> }}</Load>
}

export function NewShop({ act, go }: { act: Act; go: (to: string) => void }) {
  const [f, setF] = useState({ code: '', pin: '', name: '', owner_name: '', phone: '', area: '', language: 'hinglish' }), [busy, setBusy] = useState(false)
  const miss = [f.name.trim().length < 2 && 'shop name', !/^[A-Z0-9]{4,8}$/.test(f.code) && 'a code of 4 to 8 letters or numbers', !/^\d{6}$/.test(f.pin) && 'a 6-digit PIN'].filter(Boolean).join(', ')
  const save = async () => { setBusy(true); let id = ''; await act(async () => { id = (await call('create_store', { ...f, area: f.area.trim() || null })).store.id }, `${f.name.trim()} is ready. Give the owner the code ${f.code} and the PIN.`); setBusy(false); if (id) go(`shop/${id}/items`) }
  return <><Head title="Add a shop" say="The owner signs in with the code and the PIN. Next you tick the items the shop sells." />
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (!miss && !busy) void save() }}>
      <label className="wide">Shop name<input value={f.name} maxLength={60} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>Code<input value={f.code} maxLength={8} autoCapitalize="characters" onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} /></label>
      <label>PIN<input inputMode="numeric" maxLength={6} value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value.replace(/\D/g, '') })} /></label>
      <label>Owner’s name<input value={f.owner_name} onChange={(e) => setF({ ...f, owner_name: e.target.value })} /></label>
      <label>Phone<input inputMode="tel" maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} /></label>
      <label>Area<input value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} /></label>
      <label>App language<select value={f.language} onChange={(e) => setF({ ...f, language: e.target.value })}><option value="hinglish">Hinglish</option><option value="hi">Hindi</option><option value="en">English</option></select></label>
      <div className="end"><button className="b go" disabled={!!miss || busy}>{busy ? 'Adding…' : 'Add shop'}</button><button type="button" className="b" onClick={() => go('shops')}>Cancel</button>{miss && <p>Still needed: {miss}.</p>}</div>
    </form></>
}
