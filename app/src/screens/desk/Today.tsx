import { useEffect, useRef, useState } from 'react'
import { call, num, useLoad, type Shop } from '../admin/core'
import { rupees, type Eff } from '../admin/moneyLogic'
import { Chart } from './Chart'
import { HEALTH, healthOf } from './health'
import { MEASURES, active, before, daily, range, show, tell, total, versus, type M, type Span } from './measures'
import { Head, Load, None, Reach, Register, Sec, clock, days30, many } from './parts'
import { todo, type Feed } from './todo'
import { dueVisits } from './Visits'

// First screen: how it is going (five numbers, one chart), who needs a call, and the register underneath. One choice of measure and of days drives all three.
type Due = Feed['due'][number]
type Rev = { month: Record<string, number>; due7: Due[]; grace: Due[] }
type Bill = { plans: { id: string; name: string }[]; stores: { id: string; name: string; phone: string | null; eff: Eff; request: { plan: string; at: string } | null }[] }
type On = { recent: { sid: string; shop: string; status: string; at: string }[] }
type BagOrders = { orders: { created_at: string; stores: { code: string; name: string; phone: string | null } | null }[] }
type Req = { bag_requests: { id: string; store_id: string; qty: number; status: string; created_at: string }[] }
type ShopsLoad = { data: Shop[] | null; err: string; reload: () => void; silent: () => void }

const FIRST = 4, ROWS = 20, SPANS: [Span, string][] = [[1, 'Today'], [7, '7 days'], [30, '30 days']]
const SEEN = 'omni-admin-help'

export function Today({ sh, rev, late, refresh, go }: { sh: ShopsLoad; rev: number; late: boolean; refresh: () => void; go: (to: string) => void }) {
  const d = useLoad<{ rev: Rev; bill: Bill; on: On; bags: BagOrders; req: Req; visits: Feed['visits']; at: string }>(async () => {
    const [r, bill, on, bags, req, visits] = await Promise.all([call('revenue'), call('billing'), call('online'), call('bag_orders_list', { status: 'new' }), call('requests'), dueVisits()])
    return { rev: r, bill, on, bags, req, visits, at: new Date().toISOString() }
  }, [rev])
  const [m, setM] = useState<M>('bills'), [span, setSpan] = useState<Span>(1), [day, setDay] = useState<number | null>(null) // day = place in the last 30, today = 29
  const [all, setAll] = useState(false), [every, setEvery] = useState(false), [hint, setHint] = useState(() => { try { return !localStorage.getItem(SEEN) } catch { return false } })
  const last = useRef(Date.now())
  useEffect(() => { // several people keep this open all day: fresh numbers when it is looked at again, and every 2 minutes while it is
    if (sh.data) sh.silent()
    const f = () => { if (!document.hidden && Date.now() - last.current > 115e3) { last.current = Date.now(); refresh() } }
    const t = setInterval(f, 3e4); document.addEventListener('visibilitychange', f)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh])
  const seen = () => { setHint(false); try { localStorage.setItem(SEEN, '1') } catch { /* private mode */ } }
  const s = { data: sh.data && d.data ? { shops: sh.data, ...d.data } : null, err: sh.err || (d.data ? '' : d.err), reload: () => { sh.reload(); d.reload() } }
  return <Load s={s} rows={9}>{({ shops, rev: money, bill, on, bags, req, visits, at }) => {
    const mine = shops.filter((x) => x.trend && (x.status === 'active' || active(x.trend))), ts = mine.map((x) => x.trend!), days = days30()
    const cur = range(span, day == null ? null : day + 30), was = before(cur), name = MEASURES.find((x) => x[0] === m)![1], key = m === 'shops' ? 'bills' : m
    const got = Object.values(money.month).reduce((a, v) => a + num(v), 0), left = [...money.grace, ...money.due7].reduce((a, x) => a + num(x.price), 0), half = Date.now() - 30 * 6e4
    const jobs = todo({ shops, visits, due: money.due7, grace: money.grace, asked: bill.stores.filter((x) => x.request).map((x) => ({ id: x.id, name: x.name, phone: x.phone, plan: bill.plans.find((p) => p.id === x.request!.plan)?.name ?? x.request!.plan, at: x.request!.at })),
      waiting: on.recent.filter((r) => r.status === 'new' && Date.parse(r.at) < half), bags: bags.orders.map((b) => ({ code: b.stores?.code ?? '', name: b.stores?.name ?? 'A shop', phone: b.stores?.phone ?? null, at: b.created_at })),
      bagAsks: req.bag_requests.filter((r) => r.status === 'new').map((r) => ({ id: r.id, store_id: r.store_id, qty: r.qty, at: r.created_at })) })
    const rows = mine.map((x) => ({ id: x.id, name: x.name, since: x.created_at, trend: x.trend!, sum: total([x.trend!], key, cur) })).sort((a, b) => b.sum - a.sum || total([b.trend], key, [30, 59]) - total([a.trend], key, [30, 59]))
    const groups = HEALTH.map(([k, l]) => [k, l.toLowerCase(), shops.filter((x) => healthOf(x) === k).length] as const).filter((g) => g[2] > 0), when = day != null ? days[day].long : span === 1 ? 'Today' : `${span} days`
    return <>
      <Head title={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })} say={shops.length === 0 ? 'No shops yet. Add the first one to begin.' : <>
        <a href="#/shops">{many(shops.length, 'shop')}</a>: {groups.map(([k, l, n], i) => <span key={k}>{i > 0 && ', '}<a href={`#/shops/${k}`}>{n} {l}</a></span>)}. <a href="#/money/income">{rupees(got)} received</a> this month{left > 0 ? <>, <a href="#/money/collect">{rupees(left)} to collect</a>.</> : ', nothing to collect.'}</>}>
        <span className="fresh" role="status">{late || d.err ? 'Could not update' : `Updated ${clock(at)}`}<button className="link" onClick={() => { last.current = Date.now(); refresh() }}>Refresh</button></span><button className="b go" onClick={() => go('shops/new')}>Add a shop</button></Head>
      {hint && <p className="note first">New here? <a href="#/help" onClick={seen}>How to use this</a> takes 2 minutes to read.<button className="link" onClick={seen}>Close</button></p>}
      {shops.length > 0 && <div className="glance">
        <section>
          <div className="tabs" role="group" aria-label="Which days">{SPANS.map(([k, l]) => <button key={k} aria-pressed={day == null && span === k} onClick={() => { setDay(null); setSpan(k) }}>{l}</button>)}{day != null && <button aria-pressed="true" onClick={() => setDay(null)}>{days[day].long}</button>}</div>
          <div className="board">
            <div className="nums" role="group" aria-label="What to show">{MEASURES.map(([k, l]) => { const now = total(ts, k, cur)
              return <button key={k} aria-pressed={m === k} onClick={() => setM(k)}><span>{l}</span><b>{show(k, now)}{k === 'shops' && <small> of {mine.length}</small>}</b><small>{versus(k, now, total(ts, k, was), span, day)}</small></button> })}</div>
            <Chart m={m} title={name} vals={daily(ts, m).slice(30)} on={[cur[0] - 30, cur[1] - 30]} day={day} pick={setDay} tell={(i) => tell(ts, m, i + 30)} />
          </div>
        </section>
        <Sec title="To do" side={jobs.length > 0 && <span className="dim">{jobs.length}</span>}>
          {jobs.length === 0 ? <None>Nobody is waiting for you.</None> : <ul className="jobs">{jobs.slice(0, all ? undefined : FIRST).map((j) => <li key={j.key}>
            <button className="name" onClick={() => go(j.go)}>{j.who}</button><span className="sub"><span className={j.w < 2 ? 'hot' : ''}>{j.about}.</span> {j.what}</span><Reach phone={j.phone} name={j.who} say={j.say} /></li>)}</ul>}
          {jobs.length > FIRST && <button className="link" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${jobs.length}`}</button>}
        </Sec>
      </div>}
      {rows.length > 0 && <Sec title={`${m === 'shops' ? 'Bills' : name}, shop by shop`} note="Tap a box to see that day above. Tap a name to open the shop.">
        <Register m={key} sum={when} rows={rows.slice(0, every ? undefined : ROWS)} day={day} pick={(i) => setDay(i === day ? null : i)} open={(id) => go('shop/' + id)} />
        {rows.length > ROWS && <button className="link" onClick={() => setEvery(!every)}>{every ? 'Show fewer' : `Show all ${rows.length} shops`}</button>}
      </Sec>}
    </> }}</Load>
}
