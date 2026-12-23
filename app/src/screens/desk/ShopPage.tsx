import { useState } from 'react'
import { adb, ago, call, dd, dt, inr, Load, num, useLoad, type Act } from '../admin/core'
import { PlanPanel } from '../admin/Money'
import { Card, HealthTag, Ic } from './bits'
import { healthOf } from './health'
import { ItemSetup } from './ItemSetup'
import type { Shop } from '../admin/Parts'

type Profile = { id: string; code: string; name: string; status: string; owner_name: string | null; phone: string | null; area: string | null; city: string | null; pincode: string | null; upi_id: string | null; language: string; open_at: string | null; close_at: string | null; online_on: boolean; public_slug: string | null; created_at: string }
type Detail = { profile: Profile | null; phones: { id: string; label: string; revoked: boolean; last_seen: string }[]; top_items: { name: string; qty: number; amount: number }[]; usage_30d: Record<string, number>; last_bills: { id: string; at: string; total: number; pay: string; status: string; customer: string | null }[] }
const TABS: [string, string, string][] = [['now', 'Summary', 'chart'], ['items', 'Items', 'shelf'], ['edit', 'Details', 'user'], ['plan', 'Plan', 'coin'], ['ctl', 'Control', 'gear']]
const USE: Record<string, string> = { open: 'App opens', bill: 'Bills', voice: 'Voice bills', voice_save: 'Voice bills saved', receipt: 'Receipts read', share: 'Bills shared', udhaar: 'Udhaar entries', stock: 'Stock changes', order: 'Bag orders', ai: 'AI calls' }

export function ShopPage({ id, row, act, back }: { id: string; row?: Shop; act: Act; back: () => void }) {
  const d = useLoad<Detail>(() => call('shop_detail', { store_id: id }), [id])
  const [tab, setTab] = useState('now'), [picked, setPicked] = useState(false) // items stay open behind the other tabs, so unsaved ticks survive
  const run: Act = async (f, m) => { await act(f, m); d.silent() }
  return <Load s={d} rows={6}>{(x) => { const p = x.profile
    if (!p) return <p className="dk-none">This shop is gone. <button className="ad-link" onClick={back}>Back to shops</button></p>
    const ph = (p.phone ?? '').replace(/\D/g, '').slice(-10)
    return <>
      <div className="dk-shop"><button className="dk-ib" onClick={back} aria-label="Back to shops"><Ic n="back" /></button>
        <div className="g"><h2>{p.name}</h2><p>{[p.code, p.owner_name, p.area].filter(Boolean).join(', ')}, joined {dd(p.created_at)}</p></div>
        {row && <HealthTag h={healthOf({ ...row, status: p.status })} />}
        {ph.length === 10 && <><a className="dk-ib" href={`tel:${ph}`} aria-label="Call"><Ic n="phone" /></a><a className="dk-ib" href={`https://wa.me/91${ph}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Ic n="wa" /></a></>}
        {p.public_slug && <a className="ad-b" href={`/s/${p.public_slug}`} target="_blank" rel="noreferrer"><Ic n="globe" />Online shop</a>}</div>
      <div className="dk-tabs" role="tablist">{TABS.map(([k, l, i]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); if (k === 'items') setPicked(true) }}><Ic n={i} />{l}</button>)}</div>
      {tab === 'now' && <Now x={x} row={row} run={run} />}
      {picked && <div hidden={tab !== 'items'}><ItemSetup id={id} act={act} /></div>}
      {tab === 'edit' && <Edit key={JSON.stringify(p)} p={p} run={run} />}
      {tab === 'plan' && <PlanPanel id={id} act={act} />}
      {tab === 'ctl' && <Control p={p} run={run} back={back} />}
    </> }}</Load>
}

function Now({ x, row, run }: { x: Detail; row?: Shop; run: Act }) {
  const live = x.phones.filter((v) => !v.revoked), max = Math.max(1, ...x.top_items.map((t) => num(t.amount)))
  return <>
    {row && <div className="dk-kpis four"><div className="dk-kpi"><span>Sales, 30 days</span><b>{inr(row.sales_30d)}</b></div><div className="dk-kpi"><span>Bills, 30 days</span><b>{row.bills_30d}</b></div><div className="dk-kpi"><span>Udhaar with customers</span><b>{inr(row.udhaar_outstanding)}</b></div><div className="dk-kpi"><span>Last used</span><b className="t">{ago(row.last_active)}</b></div></div>}
    <div className="dk-grid two">
      <Card title="Top items" note="30 days">{x.top_items.length === 0 ? <p className="dk-none">No sales yet.</p> : x.top_items.slice(0, 8).map((t) => <div key={t.name} className="dk-bar" title={`${num(t.qty)} sold`}><span>{t.name}</span><i><u style={{ width: `${(num(t.amount) / max) * 100}%` }} /></i><b>{inr(t.amount)}</b></div>)}</Card>
      <Card title="Last bills">{x.last_bills.length === 0 ? <p className="dk-none">No bills yet.</p> : x.last_bills.slice(0, 8).map((b) => <div key={b.id} className="dk-li"><span className="g">{b.customer ?? 'Walk-in'}<small>{dt(b.at)}, {b.pay}{b.status !== 'saved' ? `, ${b.status}` : ''}</small></span><b>{inr(b.total)}</b></div>)}</Card>
      <Card title="Phones logged in" note={String(live.length)}>{live.length === 0 ? <p className="dk-none">No phone is logged in.</p> : live.map((v) => <div key={v.id} className="dk-li"><span className="g">{v.label}<small>used {ago(v.last_seen)}</small></span><button className="ad-b" onClick={() => run(async () => { const { error } = await adb.rpc('device_revoke', { p_id: v.id }); if (error) throw new Error(error.message) }, 'Phone logged out.')}>Log out</button></div>)}</Card>
      <Card title="What they use" note="30 days">{Object.keys(x.usage_30d).length === 0 ? <p className="dk-none">Nothing recorded.</p> : Object.entries(x.usage_30d).sort((a, b) => b[1] - a[1]).map(([k, n]) => <div key={k} className="dk-li"><span className="g">{USE[k] ?? k}</span><b>{n}</b></div>)}</Card>
    </div>
  </>
}

function Edit({ p, run }: { p: Profile; run: Act }) {
  const first = { name: p.name, owner_name: p.owner_name ?? '', phone: p.phone ?? '', area: p.area ?? '', city: p.city ?? '', pincode: p.pincode ?? '', upi_id: p.upi_id ?? '', language: p.language, open_at: (p.open_at ?? '').slice(0, 5), close_at: (p.close_at ?? '').slice(0, 5), online_on: p.online_on }
  const [f, setF] = useState(first), [slug, setSlug] = useState(p.public_slug ?? '')
  const diff = Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== first[k as keyof typeof first]))
  const T = (k: 'name' | 'owner_name' | 'phone' | 'area' | 'city' | 'pincode' | 'upi_id' | 'open_at' | 'close_at', l: string, o: object = {}) => <label>{l}<input className="ad-in" value={f[k]} onChange={(e) => setF({ ...f, [k]: k === 'phone' || k === 'pincode' ? e.target.value.replace(/\D/g, '') : e.target.value })} {...o} /></label>
  return <div className="dk-grid two">
    <Card title="Shop details" className="w2"><div className="ad-form">
      {T('name', 'Shop name', { maxLength: 60 })}{T('owner_name', 'Owner')}{T('phone', 'Phone', { inputMode: 'tel', maxLength: 10 })}{T('area', 'Area')}{T('city', 'City')}{T('pincode', 'Pincode', { inputMode: 'numeric', maxLength: 6 })}{T('upi_id', 'UPI ID')}
      <label>App language<select className="ad-in" value={f.language} onChange={(e) => setF({ ...f, language: e.target.value })}><option value="hinglish">Hinglish</option><option value="hi">Hindi</option><option value="en">English</option></select></label>
      {T('open_at', 'Opens', { type: 'time' })}{T('close_at', 'Closes', { type: 'time' })}
      <label className="dk-check"><input type="checkbox" checked={f.online_on} onChange={(e) => setF({ ...f, online_on: e.target.checked })} />Takes online orders</label></div>
      <div className="ad-acts"><button className="ad-b pri" disabled={!Object.keys(diff).length || f.name.trim().length < 2} onClick={() => run(() => call('store_edit', { p: { store_id: p.id, ...diff } }), 'Details saved.')}>Save changes</button></div></Card>
    <Card title="Online shop link"><div className="ad-inline"><label>Name in the link, after /s/<input className="ad-in" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="sharma-kirana" /></label>
      <button className="ad-b" disabled={slug.length < 4 || slug === p.public_slug} onClick={() => run(async () => { const { error } = await adb.rpc('set_store_slug', { p_store: p.id, p_slug: slug }); if (error) throw new Error(error.message.includes('taken') ? 'That link is taken' : 'Link: 4 to 40 letters, numbers or -') }, `Link is now /s/${slug}`)}>Save link</button></div>{p.public_slug && <p className="ad-meta">The old link stops working when you change it.</p>}</Card>
    <Pin p={p} run={run} />
  </div>
}
function Pin({ p, run }: { p: Profile; run: Act }) {
  const [pin, setPin] = useState('')
  return <Card title="Login PIN"><div className="ad-inline"><label>New 6-digit PIN<input className="ad-in" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label><button className="ad-b" disabled={pin.length !== 6} onClick={() => { const v = pin; setPin(''); run(() => call('reset_pin', { store_id: p.id, pin: v }), `PIN for ${p.code} changed. All its phones are logged out.`) }}>Change PIN</button></div><p className="ad-meta">Logs out every phone of this shop.</p></Card>
}

function Control({ p, run, back }: { p: Profile; run: Act; back: () => void }) {
  const [sure, setSure] = useState(''), [code, setCode] = useState('')
  const on = p.status === 'active'
  const D: [string, string, string, string, () => Promise<unknown>][] = [
    ['sales', 'Clear sales', 'Removes bills, udhaar, orders and stock history. Items, customers and suppliers stay, stock goes back to not counted.', 'Clear sales now', () => call('store_wipe', { store_id: p.id, what: 'sales', code })],
    ['all', 'Clear everything', 'Also removes items, customers and suppliers. Login, plan, payments and shop details stay, so the shop starts fresh.', 'Clear everything now', () => call('store_wipe', { store_id: p.id, what: 'all', code })],
    ['del', 'Remove this shop', 'Deletes the shop, its login and all its data for good.', 'Remove for good', () => call('delete_store', { store_id: p.id })]]
  return <div className="dk-grid two">
    <Card title={on ? 'Pause this shop' : 'This shop is paused'} className="w2"><div className="dk-row"><p className="ad-meta">{on ? 'The owner cannot use the app until you resume. Nothing is deleted.' : 'Resume to let the owner use the app again.'}</p><button className="ad-b" onClick={() => run(() => call('set_status', { store_id: p.id, status: on ? 'paused' : 'active' }), on ? `${p.name} paused.` : `${p.name} is running again.`)}>{on ? 'Pause' : 'Resume'}</button></div></Card>
    <Card title="Cannot be undone" className="w2 dk-danger">{D.map(([k, t, why, go, f]) => <div key={k} className="dk-li wrap"><span className="g"><b>{t}</b><small>{why}</small></span>
      {sure !== k ? <button className="ad-b dng" onClick={() => { setSure(k); setCode('') }}>{t}</button> : <div className="ad-inline"><label>Type {p.code} to confirm<input className="ad-in" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /></label><button className="ad-b dngf" disabled={code !== p.code} onClick={async () => { let ok = false; await run(async () => { await f(); ok = true }, k === 'del' ? `${p.name} removed.` : `${p.name}: ${k === 'all' ? 'everything' : 'sales'} cleared.`); setSure(''); if (ok && k === 'del') back() }}>{go}</button><button className="ad-b" onClick={() => setSure('')}>Cancel</button></div>}</div>)}</Card>
  </div>
}
