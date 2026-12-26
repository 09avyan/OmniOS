import { easyPin } from '../../lib/pin'
import { DELIVERY } from '../../lib/delivery'
import { useState } from 'react'
import { adb, call, inr, num, useLoad, type Act, type Shop } from '../admin/core'
import { Facts, Load, Month, None, Reach, Sec, Sure, Tabs, clock, day, many, when } from './parts'
import { ItemSetup } from './ItemSetup'
import { Plan } from './Money'
import { Visits } from './Visits'

type Profile = { id: string; code: string; name: string; status: string; owner_name: string | null; phone: string | null; area: string | null; city: string | null; pincode: string | null; upi_id: string | null; language: string; open_at: string | null; close_at: string | null; online_on: boolean; public_slug: string | null; created_at: string }
type Detail = { profile: Profile | null; phones: { id: string; label: string; revoked: boolean; last_seen: string }[]; top_items: { name: string; qty: number; amount: number }[]; usage_30d: Record<string, number>; last_bills: { id: string; at: string; total: number; pay: string; status: string; customer: string | null }[] }
const ALL = [['now', 'Now'], ['items', 'Items'], ['plan', 'Plan and payments'], ['visits', 'Visits'], ['delivery', 'Home delivery'], ['details', 'Details'], ['close', 'Pause or remove']] as const, TABS = ALL.filter(([k]) => DELIVERY || k !== 'delivery')
export const USE: Record<string, string> = { open: 'Opened the app', bill: 'Made a bill', voice: 'Spoke to the app', voice_save: 'Saved a spoken bill', receipt: 'Photographed a supplier bill', share: 'Shared a bill', udhaar: 'Wrote udhaar', stock: 'Changed stock', stock_in: 'Added stock', stock_check: 'Counted stock', return: 'Took a return', galla: 'Counted the cash box', order: 'Handled an online order', ai: 'Asked the app a question' }
const PAY: Record<string, string> = { cash: 'Cash', upi: 'UPI', udhaar: 'Udhaar' }

export function ShopPage({ id, tab, row, shops, act, go }: { id: string; tab: string; row?: Shop; shops: Shop[]; act: Act; go: (to: string) => void }) {
  const d = useLoad<Detail>(() => call('shop_detail', { store_id: id }), [id])
  const at = TABS.find((t) => t[0] === tab)?.[0] ?? 'now', [items, setItems] = useState(at === 'items') // stays open behind the other parts, so ticks not yet saved survive
  if (at === 'items' && !items) setItems(true)
  const run: Act = async (f, m) => { await act(f, m); d.silent() }
  return <Load s={d} rows={8}>{(x) => { const p = x.profile
    if (!p) return <None>This shop is gone. <a href="#/shops">All shops</a></None>
    return <>
      <header className="head shop"><div><a className="up" href="#/shops">All shops</a><h1>{p.name}</h1><p>{[p.owner_name, p.area, `Shop ID ${p.code}`, `joined ${day(p.created_at)}`].filter(Boolean).join(', ')}{p.status !== 'active' && <b className="hot">. Paused by you</b>}</p></div>
        <div className="acts"><Reach phone={p.phone} name={p.name} />{p.public_slug && <a className="b" href={`/s/${p.public_slug}`} target="_blank" rel="noreferrer">See its online shop</a>}</div></header>
      <Tabs label="About this shop" v={at} set={(t) => go(`shop/${id}/${t}`)} opts={TABS as unknown as (readonly [typeof at, string])[]} />
      {at === 'now' && <Now x={x} row={row} run={run} />}
      {items && <div hidden={at !== 'items'}><ItemSetup id={id} act={act} /></div>}
      {at === 'plan' && <Plan id={id} act={act} />}
      {at === 'visits' && <Visits store={id} shops={shops} act={act} go={go} />}
      {at === 'delivery' && <Deliver id={id} go={go} run={run} />}
      {at === 'details' && <Details key={JSON.stringify(p)} p={p} run={run} />}
      {at === 'close' && <Close p={p} run={run} go={go} />}
    </> }}</Load>
}

function Now({ x, row, run }: { x: Detail; row?: Shop; run: Act }) {
  const phones = x.phones.filter((v) => !v.revoked), use = Object.entries(x.usage_30d).sort((a, b) => b[1] - a[1])
  return <div className="two">
    <div>
      {row?.trend && <Sec title="Bills a day" note={`${many(num(row.bills_30d), 'bill')} in 30 days, worth ${inr(row.sales_30d)}.`}><Month days={row.trend.bills.slice(-30)} since={row.created_at} /></Sec>}
      <Sec title="Last bills">{x.last_bills.length === 0 ? <None>No bills yet.</None> : <table className="t"><tbody>{x.last_bills.slice(0, 10).map((b) => <tr key={b.id}><td>{b.customer ?? 'Walk-in customer'}<span className="sub">{when(b.at)}, {clock(b.at)}</span></td><td className={b.status === 'saved' ? '' : 'dim'}>{b.status === 'saved' ? PAY[b.pay] ?? b.pay : b.status}</td><td className="n">{inr(b.total)}</td></tr>)}</tbody></table>}</Sec>
    </div>
    <div>
      {row && <Sec title="Right now"><Facts rows={[['Last used', when(row.last_active)], ['Udhaar with its customers', inr(row.udhaar_outstanding)], ['Phones signed in', phones.length]]} /></Sec>}
      <Sec title="Sells most" note="By amount, last 30 days.">{x.top_items.length === 0 ? <None>No sales yet.</None> : <table className="t"><tbody>{x.top_items.slice(0, 8).map((t) => <tr key={t.name}><td>{t.name}</td><td className="n dim">{num(t.qty).toLocaleString('en-IN')}</td><td className="n">{inr(t.amount)}</td></tr>)}</tbody></table>}</Sec>
      <Sec title="Phones">{phones.length === 0 ? <None>No phone is logged in.</None> : <table className="t"><tbody>{phones.map((v) => <tr key={v.id}><td>{v.label}<span className="sub">Used {when(v.last_seen)}</span></td><td className="r"><Sure label="Log out" ask={`Log out ${v.label}? The owner will need the PIN again.`} yes="Sign it out" run={() => run(async () => { const { error } = await adb.rpc('device_revoke', { p_id: v.id }); if (error) throw new Error(error.message) }, 'Phone logged out.')} /></td></tr>)}</tbody></table>}</Sec>
      <Sec title="What they use" note="Times in the last 30 days.">{use.length === 0 ? <None>Nothing yet.</None> : <Facts rows={use.map(([k, n]) => [USE[k] ?? k, n.toLocaleString('en-IN')] as const)} />}</Sec>
    </div>
  </div>
}

type DState = import('../../lib/delivery').DState
/** Home delivery for this one shop: what must be in place, and the switch only we have. */
function Deliver({ id, go, run }: { id: string; go: (to: string) => void; run: Act }) {
  const s = useLoad<DState>(async () => { const { data, error } = await adb.rpc('delivery_state', { p_store: id }); if (error) throw new Error(error.message); return data as DState }, [id])
  const flip = (on: boolean) => run(async () => { const { error } = await adb.rpc('delivery_allow', { p_store: id, p_on: on }); if (error) throw new Error(error.message.includes('not_ready') ? 'This shop is not ready yet. See the list.' : error.message); s.silent() }, on ? 'Home delivery is on for this shop.' : 'Home delivery is off for this shop.')
  return <Load s={s} rows={6}>{(d) => { const need: [boolean, string, string, string?][] = [
      [d.active, 'The shop is running', 'It is paused.', 'close'], [d.plan, 'It has a plan with home delivery', 'Record a payment for Pilot Plus.', 'plan'], [d.online, 'It takes online orders', 'Turn it on under Details.', 'details'],
      [d.link, 'It has a link for customers', 'Add one under Details.', 'details'], [d.phone, 'Its phone number is saved', 'Customers and staff call it.', 'details']]
    return <>
      <Sec title="Home delivery" note={!d.ok ? 'Off. The shop delivers its own online orders.' : d.live ? 'On. Customers can order to their home.' : !d.on ? 'On, but the shop has paused it.' : 'On, but something below is missing, so customers do not see it.'}>
        {d.ok ? <Sure label="Turn off" ask="New orders can only be picked up. Deliveries already on the way are finished." yes="Turn it off" run={() => flip(false)} /> : <button className="b go" disabled={!d.ready} onClick={() => flip(true)}>Turn on for this shop</button>}</Sec>
      <Sec title="What it needs"><table className="t"><tbody>{need.map(([ok, w, how, tab]) => <tr key={w}><td>{w}{!ok && <span className="sub">{how}</span>}</td><td className="r">{ok ? 'Yes' : <button className="b" onClick={() => go(`shop/${id}/${tab}`)}>Fix this</button>}</td></tr>)}</tbody></table></Sec>
      {d.ok && <Sec title="Set by the shop"><Facts rows={[['Staff accounts', d.staff_max ? `${d.staff} of ${d.staff_max}` : 'Coming soon'], ['Smallest order', Number(d.min) ? inr(d.min) : 'None'], ['Areas', d.areas.join(', ') || 'Any address'], ['Paying later', d.later ? 'Allowed' : 'Not allowed']]} /></Sec>}
    </> }}</Load>
}

function Details({ p, run }: { p: Profile; run: Act }) {
  const first = { name: p.name, owner_name: p.owner_name ?? '', phone: p.phone ?? '', area: p.area ?? '', city: p.city ?? '', pincode: p.pincode ?? '', upi_id: p.upi_id ?? '', language: p.language, open_at: (p.open_at ?? '').slice(0, 5), close_at: (p.close_at ?? '').slice(0, 5), online_on: p.online_on }
  const [f, setF] = useState(first), [slug, setSlug] = useState(p.public_slug ?? ''), [pin, setPin] = useState('')
  const diff = Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== first[k as keyof typeof first]))
  const T = (k: 'name' | 'owner_name' | 'phone' | 'area' | 'city' | 'pincode' | 'upi_id' | 'open_at' | 'close_at', l: string, o: object = {}) => <label>{l}<input value={f[k]} onChange={(e) => setF({ ...f, [k]: k === 'phone' || k === 'pincode' ? e.target.value.replace(/\D/g, '') : e.target.value })} {...o} /></label>
  return <>
    <Sec title="Login" note={`Shop ID ${p.code} never changes. A new PIN logs out every phone of this shop.`}><form className="form" onSubmit={(e) => { e.preventDefault(); const v = pin; setPin(''); void run(() => call('reset_pin', { store_id: p.id, pin: v }), `PIN changed for ${p.name}. Its phones are logged out.`) }}>
      <label>New PIN, 6 numbers<input inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label><div className="end"><button className="b" disabled={pin.length !== 6 || easyPin(pin)}>Change PIN</button></div>{pin.length === 6 && easyPin(pin) && <p role="alert">Too easy to guess. Use other numbers.</p>}</form></Sec>
    <Sec title="Shop"><form className="form" onSubmit={(e) => { e.preventDefault(); void run(() => call('store_edit', { p: { store_id: p.id, ...diff } }), 'Details saved.') }}>
      {T('name', 'Shop name', { maxLength: 60 })}{T('owner_name', 'Owner’s name')}{T('phone', 'Phone', { inputMode: 'tel', maxLength: 10 })}{T('upi_id', 'UPI ID')}{T('area', 'Area')}{T('city', 'City')}{T('pincode', 'Postal code', { inputMode: 'numeric', maxLength: 6 })}
      <label>App language<select value={f.language} onChange={(e) => setF({ ...f, language: e.target.value })}><option value="hinglish">Hinglish</option><option value="hi">Hindi</option><option value="en">English</option></select></label>
      {T('open_at', 'Opens at', { type: 'time' })}{T('close_at', 'Closes at', { type: 'time' })}
      <label className="tick"><input type="checkbox" checked={f.online_on} onChange={(e) => setF({ ...f, online_on: e.target.checked })} />Takes online orders</label>
      <div className="end"><button className="b go" disabled={!Object.keys(diff).length || f.name.trim().length < 2}>Save details</button></div></form></Sec>
    <Sec title="Link for customers" note={p.public_slug ? 'If you change it, the old link stops working.' : 'The shop has no link yet. Customers cannot open it.'}><form className="form" onSubmit={(e) => { e.preventDefault(); void run(async () => { const { error } = await adb.rpc('set_store_slug', { p_store: p.id, p_slug: slug }); if (error) throw new Error(error.message.includes('taken') ? 'Another shop has that link.' : 'Use 4 to 40 letters, numbers or dashes.') }, `The link is now /s/${slug}.`) }}>
      <label>After {location.host}/s/<input value={slug} placeholder="sharma-kirana" onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} /></label><div className="end"><button className="b" disabled={slug.length < 4 || slug === p.public_slug}>Save link</button></div></form></Sec>
  </>
}

function Close({ p, run, go }: { p: Profile; run: Act; go: (to: string) => void }) {
  const on = p.status === 'active'
  const wipe = (what: 'sales' | 'all') => run(() => call('store_wipe', { store_id: p.id, what, code: p.code }), `${p.name}: ${what === 'all' ? 'everything' : 'sales'} cleared.`)
  const gone = async () => { let ok = false; await run(async () => { await call('delete_store', { store_id: p.id }); ok = true }, `${p.name} removed.`); if (ok) go('shops') }
  return <table className="t roomy"><tbody>
    <tr><td><b>{on ? 'Pause' : 'Start again'}</b><span className="sub">{on ? 'The owner cannot use the app until you start it again. Nothing is deleted.' : 'The owner can use the app again, with everything as it was.'}</span></td><td className="r"><button className="b" onClick={() => run(() => call('set_status', { store_id: p.id, status: on ? 'paused' : 'active' }), on ? `${p.name} is paused.` : `${p.name} is running again.`)}>{on ? 'Pause shop' : 'Start shop'}</button></td></tr>
    <tr><td><b>Clear sales</b><span className="sub">Deletes bills, udhaar, online orders and stock history. Items, customers and suppliers stay; stock goes back to “not counted”.</span></td><td className="r"><Sure label="Clear sales" ask="This cannot be undone." word={p.code} yes="Clear sales" run={() => wipe('sales')} /></td></tr>
    <tr><td><b>Clear everything</b><span className="sub">Also deletes items, customers and suppliers. Login, plan, payments and shop details stay.</span></td><td className="r"><Sure label="Clear everything" ask="This cannot be undone." word={p.code} yes="Clear everything" run={() => wipe('all')} /></td></tr>
    <tr><td><b>Remove the shop</b><span className="sub">Deletes the shop, its login and all its data. Open phones are cleared and logged out within a minute; a phone without internet, when it is back online. Payments you recorded and notes from your visits stay with you.</span></td><td className="r"><Sure label="Remove shop" ask="This cannot be undone." word={p.code} yes="Remove for good" run={() => void gone()} /></td></tr>
  </tbody></table>
}
