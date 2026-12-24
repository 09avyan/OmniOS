import { useState } from 'react'
import { call, inr, num, useLoad, type Shop } from '../admin/core'
import type { Eff } from '../admin/moneyLogic'
import { Head, Load, None, Reach, Register, Sec, many } from './parts'
import { todo, type Feed } from './todo'

// First screen: who needs you today, then the register (which shops made bills, day by day).
type Due = Feed['due'][number]
type Rev = { month: Record<string, number>; due7: Due[]; grace: Due[] }
type Bill = { plans: { id: string; name: string }[]; stores: { id: string; name: string; phone: string | null; eff: Eff; request: { plan: string; at: string } | null }[] }
type On = { recent: { sid: string; shop: string; status: string; at: string }[] }
type BagOrders = { orders: { created_at: string; stores: { code: string; name: string; phone: string | null } | null }[] }
type Req = { bag_requests: { id: string; store_id: string; qty: number; status: string; created_at: string }[] }
type An = { daily: { day: string; active_shops: number; bills: number; sales: number }[] }
type ShopsLoad = { data: Shop[] | null; err: string; reload: () => void }

const FIRST = 8, ROWS = 20
const short = (n: number) => (n === 0 ? '–' : n < 1000 ? String(Math.round(n)) : n < 1e4 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : n < 1e5 ? `${Math.round(n / 1000)}k` : `${(n / 1e5).toFixed(1)}L`)

export function Today({ sh, go }: { sh: ShopsLoad; go: (to: string) => void }) {
  const d = useLoad<{ rev: Rev; bill: Bill; on: On; bags: BagOrders; req: Req; an: An }>(async () => {
    const [rev, bill, on, bags, req, an] = await Promise.all([call('revenue'), call('billing'), call('online'), call('bag_orders_list', { status: 'new' }), call('requests'), call('analytics')])
    return { rev, bill, on, bags, req, an }
  })
  const [all, setAll] = useState(false), [every, setEvery] = useState(false)
  const title = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })
  const both = { data: sh.data && d.data ? { shops: sh.data, ...d.data } : null, err: sh.err || d.err, reload: () => { sh.reload(); d.reload() } }
  return <Load s={both} rows={9}>{({ shops, rev, bill, on, bags, req, an }) => {
    const live = shops.filter((s) => s.status === 'active'), t = an.daily[an.daily.length - 1], money = Object.values(rev.month).reduce((a, v) => a + num(v), 0), left = [...rev.grace, ...rev.due7].reduce((a, x) => a + num(x.price), 0)
    const half = Date.now() - 30 * 6e4
    const jobs = todo({ shops, due: rev.due7, grace: rev.grace, asked: bill.stores.filter((s) => s.request).map((s) => ({ id: s.id, name: s.name, phone: s.phone, plan: bill.plans.find((p) => p.id === s.request!.plan)?.name ?? s.request!.plan, at: s.request!.at })),
      waiting: on.recent.filter((r) => r.status === 'new' && Date.parse(r.at) < half), bags: bags.orders.map((b) => ({ code: b.stores?.code ?? '', name: b.stores?.name ?? 'A shop', phone: b.stores?.phone ?? null, at: b.created_at })),
      bagAsks: req.bag_requests.filter((r) => r.status === 'new').map((r) => ({ id: r.id, store_id: r.store_id, qty: r.qty, at: r.created_at })) })
    const rows = live.filter((s) => s.days).map((s) => ({ id: s.id, name: s.name, since: s.created_at, days: s.days! })).sort((a, b) => b.days.reduce((x, y) => x + y, 0) - a.days.reduce((x, y) => x + y, 0))
    return <>
      <Head title={title} say={live.length === 0 ? 'No shops yet. Add the first one to begin.' : <>
        <b>{num(t?.active_shops)} of {many(live.length, 'shop')}</b> made bills today: <b>{many(num(t?.bills), 'bill')}</b> worth <b>{inr(t?.sales)}</b>. This month you received <b>{inr(money / 100)}</b>{left > 0 ? <>, and <b>{inr(left / 100)}</b> is due by next week.</> : '.'}</>}>
        <button className="b go" onClick={() => go('shops/new')}>Add a shop</button></Head>
      <Sec title="To do" note={jobs.length ? undefined : 'Nobody is waiting for you.'}>
        {jobs.length > 0 && <table className="t jobs"><tbody>{jobs.slice(0, all ? undefined : FIRST).map((j) => <tr key={j.key} onClick={() => go(j.go)}>
          <td className={j.w < 2 ? 'hot' : ''}>{j.about}</td><td><button className="name" onClick={(e) => { e.stopPropagation(); go(j.go) }}>{j.who}</button><span className="sub">{j.what}</span></td>
          <td className="r" onClick={(e) => e.stopPropagation()}><Reach phone={j.phone} name={j.who} say={j.say} /></td></tr>)}</tbody></table>}
        {jobs.length > FIRST && <button className="link" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${jobs.length}`}</button>}
      </Sec>
      {live.length > 0 && <Sec title="Register" note="Bills made by each shop, day by day. A dash is a day without a bill.">
        {rows.length === 0 ? <None>The register fills in once the database update is on.</None> : <Register open={(id) => go('shop/' + id)} rows={rows.slice(0, every ? undefined : ROWS)}
          foot={[['Shops billing', an.daily.slice(-30).map((x) => String(num(x.active_shops) || '–'))], ['All bills', an.daily.slice(-30).map((x) => String(num(x.bills) || '–'))], ['Sales, ₹', an.daily.slice(-30).map((x) => short(num(x.sales)))]]} />}
        {rows.length > ROWS && <button className="link" onClick={() => setEvery(!every)}>{every ? 'Show fewer' : `Show all ${rows.length} shops`}</button>}
      </Sec>}
    </> }}</Load>
}
