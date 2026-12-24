import { useState } from 'react'
import { adb, call, inr, num, useLoad, type Act, type Shop } from '../admin/core'
import { Head, Load, None, Reach, Sec, Tabs, day, many, when } from './parts'

// ---------------- Orders customers place on a shop's page (admin_online, migration 0031) ----------------
type Row = { id: string; sid: string; shop: string; name: string; ph4: string; status: string; at: string; value: number; lines: number }
type On = { today: number; week: number; open: number; value7: number; customers30: number; repeat30: number; shops_on: number; shops_total: number; recent: Row[]; top_requests: { name: string; n: number; shops: number }[]
  shops: { id: string; name: string; slug: string | null; on: boolean; logo: boolean; week: number; open: number; last: string | null }[] }
const STATE: Record<string, string> = { new: 'Not answered', accepted: 'Accepted', packing: 'Packing', ready: 'Ready to collect', billing: 'Making the bill', done: 'Collected', rejected: 'Refused', cancelled: 'Cancelled' }
const ENDED = ['done', 'rejected', 'cancelled'], late = (r: Row) => r.status === 'new' && Date.now() - Date.parse(r.at) > 30 * 6e4

export function Customers({ open }: { open: (id: string) => void }) {
  const s = useLoad<On>(() => call('online')), [f, setF] = useState<'all' | 'open' | 'late'>('all')
  return <Load s={s} rows={8}>{(d) => { const rows = d.recent.filter((r) => f === 'all' || (f === 'late' ? late(r) : !ENDED.includes(r.status))), n = d.recent.filter(late).length
    return <>
      <Head part title="Orders from customers" say={<><b>{num(d.today)}</b> today and <b>{num(d.week)}</b> in 7 days, worth <b>{inr(d.value7)}</b>. {many(num(d.customers30), 'customer')} ordered in 30 days, {num(d.repeat30)} more than once.</>} />
      <Tabs label="Which orders" v={f} set={setF} opts={[['all', 'All, 30 days', d.recent.length], ['open', 'Open now', d.recent.filter((r) => !ENDED.includes(r.status)).length], ['late', 'Waiting over 30 min', n]]} />
      {rows.length === 0 ? <None>{f === 'all' ? 'No customer has ordered in the last 30 days.' : 'None right now.'}</None> : <table className="t tap"><thead><tr><th>Shop</th><th className="w">Customer</th><th>Stage</th><th className="w">Placed</th><th className="n">Amount</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id} onClick={() => open(r.sid)}>
        <td><button className="name" onClick={(e) => { e.stopPropagation(); open(r.sid) }}>{r.shop}</button><span className="sub">{many(r.lines, 'item')}</span></td><td className="w">{r.name}<span className="sub">Phone ends {r.ph4}</span></td>
        <td className={late(r) ? 'hot' : ENDED.includes(r.status) ? 'dim' : ''}>{STATE[r.status] ?? r.status}</td><td className="w">{when(r.at)}</td><td className="n">{inr(r.value)}</td></tr>)}</tbody></table>}
      <div className="two">
        <Sec title="Shops taking orders" note={`${num(d.shops_on)} of ${num(d.shops_total)} have their page on.`}><table className="t tap"><tbody>{d.shops.map((x) => <tr key={x.id} onClick={() => open(x.id)}><td><button className="name" onClick={(e) => { e.stopPropagation(); open(x.id) }}>{x.name}</button><span className="sub">{x.on && x.slug ? `Page on${x.logo ? ', with a logo' : ', no logo yet'}` : 'Page off'}</span></td><td className="n">{x.last ? `${num(x.week)} this week` : 'No orders yet'}{x.open > 0 && <span className="sub">{x.open} open</span>}</td></tr>)}</tbody></table></Sec>
        <Sec title="Customers asked for" note="Items a shop did not have, last 30 days.">{d.top_requests.length === 0 ? <None>Nothing asked for yet.</None> : <table className="t"><tbody>{d.top_requests.map((t) => <tr key={t.name}><td>{t.name}</td><td className="n">{many(num(t.n), 'time')}<span className="sub">{many(num(t.shops), 'shop')}</span></td></tr>)}</tbody></table>}</Sec>
      </div>
    </> }}</Load>
}

// ---------------- Branded carry bags ----------------
type Prod = { id: string; kind: string; name: string; size: string | null; pack_qty: number; price: number; cost: number; active: boolean }
type Order = { id: string; status: string; total: number; note: string | null; address: string | null; created_at: string; stores: { name: string; phone: string | null } | null; bag_order_lines: { id: number; name: string; qty: number; cost: number }[] }
type Margin = { month: string; kind: string; packs: number; revenue: number; cost: number; margin: number }
const STAGE: Record<string, string> = { new: 'New', confirmed: 'Confirmed', packed: 'Packed', dispatched: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' }

export function Bags({ act }: { act: Act }) {
  const o = useLoad<{ orders: Order[] }>(() => call('bag_orders_list')), p = useLoad<{ products: Prod[] }>(() => call('bag_products_list')), m = useLoad<Margin[]>(() => call('bag_margin_report'))
  const [f, setF] = useState<'open' | 'all'>('open'), shut = (x: Order) => x.status === 'delivered' || x.status === 'cancelled'
  return <Load s={o} rows={6}>{({ orders }) => { const open = orders.filter((x) => !shut(x)), rows = f === 'open' ? open : orders
    return <>
      <Head part title="Carry bags" say={open.length ? <><b>{many(open.length, 'order')}</b> to send, worth <b>{inr(open.reduce((a, x) => a + num(x.total), 0))}</b>.</> : 'No orders to send.'} />
      {orders.length > 0 && <Tabs label="Which orders" v={f} set={setF} opts={[['open', 'To send', open.length], ['all', 'All', orders.length]]} />}
      {rows.length > 0 && <table className="t stack"><tbody>{rows.map((r) => <tr key={r.id}><td><b>{r.stores?.name ?? 'A shop'}</b><span className="sub">{r.bag_order_lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</span>{(r.address || r.note) && <span className="sub">{[r.address, r.note].filter(Boolean).join(', ')}</span>}</td>
        <td className="w">{when(r.created_at)}</td><td className="n">{inr(r.total)}<span className="sub">You keep {inr(num(r.total) - r.bag_order_lines.reduce((a, l) => a + l.qty * num(l.cost), 0))}</span></td>
        <td className="r"><Reach phone={r.stores?.phone} name={r.stores?.name ?? ''} /><select aria-label={`Stage of the order from ${r.stores?.name}`} value={r.status} onChange={(e) => { const to = e.target.value; void act(() => call('bag_order_set_status', { id: r.id, status: to }), `Marked ${STAGE[to].toLowerCase()}.`).then(() => { o.silent(); m.silent() }) }}>{Object.entries(STAGE).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></td></tr>)}</tbody></table>}
      <Sec title="Bags on sale"><Load s={p}>{({ products }) => <div className="slide"><table className="t sheet"><thead><tr><th>Bag</th><th>Price, ₹</th><th>Your cost, ₹</th><th className="n">You keep</th><th /></tr></thead><tbody>{products.map((x) => <Bag key={x.id + x.price + x.cost + x.active} x={x} act={act} reload={p.silent} />)}</tbody></table></div>}</Load></Sec>
      <Sec title="Earned from bags">{<Load s={m} rows={3}>{(list) => list.length === 0 ? <None>Nothing sold yet.</None> : <table className="t"><thead><tr><th>Month</th><th className="n">Packs</th><th className="n">Sold for</th><th className="n w">Cost</th><th className="n">You kept</th></tr></thead><tbody>{list.map((r) => <tr key={r.month + r.kind}><td>{new Date(r.month + '-15').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}<span className="sub">{r.kind.replace(/^./, (c) => c.toUpperCase())}</span></td><td className="n">{num(r.packs)}</td><td className="n">{inr(r.revenue)}</td><td className="n w">{inr(r.cost)}</td><td className="n"><b>{inr(r.margin)}</b></td></tr>)}</tbody></table>}</Load>}</Sec>
    </> }}</Load>
}
function Bag({ x, act, reload }: { x: Prod; act: Act; reload: () => void }) {
  const [price, setPrice] = useState(String(x.price)), [cost, setCost] = useState(String(x.cost)), keep = num(price) - num(cost)
  const dirty = Number(price) !== Number(x.price) || Number(cost) !== Number(x.cost), n = (s: string) => s.replace(/[^\d.]/g, '')
  return <tr className={x.active ? '' : 'off'}><td>{x.name}<span className="sub">{[x.size, `pack of ${x.pack_qty}`, !x.active && 'hidden'].filter(Boolean).join(', ')}</span></td>
    <td><input inputMode="decimal" aria-label={`Price of ${x.name}`} value={price} onChange={(e) => setPrice(n(e.target.value))} /></td><td><input inputMode="decimal" aria-label={`Cost of ${x.name}`} value={cost} onChange={(e) => setCost(n(e.target.value))} /></td>
    <td className="n">{inr(keep)}<span className="sub">{num(price) > 0 ? `${Math.round((keep / num(price)) * 100)}%` : ''}</span></td>
    <td className="r"><button className={`b ${dirty ? 'go' : ''}`} disabled={!dirty || price === '' || cost === ''} onClick={() => act(() => call('bag_products_update', { id: x.id, price: Number(price), cost: Number(cost) }), `${x.name} saved.`).then(reload)}>Save</button><button className="b" onClick={() => act(() => call('bag_products_update', { id: x.id, active: !x.active }), x.active ? `Shops no longer see ${x.name}.` : `Shops now see ${x.name}.`).then(reload)}>{x.active ? 'Hide' : 'Show again'}</button></td></tr>
}

// ---------------- What shops and customers asked for ----------------
type Req = { bag_requests: { id: string; store_id: string; qty: number; status: string; created_at: string }[]; item_requests: { id: string; name: string; customer_name: string | null; phone: string | null; status: string; created_at: string }[] }
type Vote = { feature: string; store_id: string }
const FEAT: Record<string, string> = { plan_dukaan: 'Paid plan, ₹99 a month', plan_plus: 'Paid plan, ₹249 a month', 'ai-udhaar': 'AI that collects udhaar', 'ai-orders': 'AI that takes orders', 'ai-promo': 'AI ideas for offers', 'khata-photo': 'Paper khata by photo', offline: 'Working without internet', loan: 'Loans', profit: 'Profit on each item', dailywa: 'Daily summary on WhatsApp', scan: 'Barcode scanning', gst: 'GST invoice',
  reorder: 'Ordering stock by itself', expense: 'Expenses', staff: 'Sign-in for staff', ear: 'Better hearing', group: 'Buying together with other shops', delivery: 'Home delivery', 'cust-credit': 'Credit for customers', trends: 'What sells nearby' }
const BAG: Record<string, string> = { new: 'New', sent: 'Sent', done: 'Delivered', cancelled: 'Cancelled' }

export function Requests({ act, shops, open }: { act: Act; shops: Shop[]; open: (id: string) => void }) {
  const r = useLoad<Req>(() => call('requests')), v = useLoad<Vote[]>(async () => { const { data, error } = await adb.from('feature_interest').select('feature,store_id'); if (error) throw new Error(error.message); return data as Vote[] })
  const name = (id: string) => shops.find((s) => s.id === id)?.name ?? 'A shop'
  const set = (id: string, status: string) => act(async () => { const { error } = await adb.from('bag_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', id); if (error) throw new Error(error.message) }, `Marked ${BAG[status].toLowerCase()}.`).then(r.silent)
  return <Load s={r} rows={6}>{(d) => <>
    <Head part title="Requests" say="Bags and features that shops asked for, and items their customers could not find." />
    <Sec title="Features shops want" note="From the “I want this” buttons in the app."><Load s={v} rows={4}>{(votes) => { const by = new Map<string, string[]>(); votes.forEach((x) => by.set(x.feature, [...(by.get(x.feature) ?? []), name(x.store_id)])); const list = [...by].sort((a, b) => b[1].length - a[1].length)
      return list.length === 0 ? <None>No votes yet.</None> : <table className="t"><tbody>{list.map(([k, who]) => <tr key={k}><td>{FEAT[k] ?? k}<span className="sub">{who.join(', ')}</span></td><td className="n">{many(who.length, 'shop')}</td></tr>)}</tbody></table> }}</Load></Sec>
    <Sec title="Bags asked for">{d.bag_requests.length === 0 ? <None>None yet.</None> : <table className="t stack"><tbody>{d.bag_requests.map((x) => <tr key={x.id} className={x.status === 'done' || x.status === 'cancelled' ? 'off' : ''}><td><button className="name" onClick={() => open(x.store_id)}>{name(x.store_id)}</button><span className="sub">{x.qty} bags, {when(x.created_at)}</span></td><td>{BAG[x.status] ?? x.status}</td>
      <td className="r">{x.status === 'new' && <button className="b" onClick={() => set(x.id, 'sent')}>Mark sent</button>}{x.status !== 'done' && x.status !== 'cancelled' && <><button className="b" onClick={() => set(x.id, 'done')}>Mark delivered</button><button className="b" onClick={() => set(x.id, 'cancelled')}>Cancel</button></>}</td></tr>)}</tbody></table>}</Sec>
    <Sec title="Items customers asked for">{d.item_requests.length === 0 ? <None>None yet.</None> : <table className="t"><tbody>{d.item_requests.map((x) => <tr key={x.id}><td>{x.name}<span className="sub">{[x.customer_name, x.phone].filter(Boolean).join(', ')}</span></td><td className="n">{day(x.created_at)}<span className="sub">{x.status}</span></td></tr>)}</tbody></table>}</Sec>
  </>}</Load>
}
