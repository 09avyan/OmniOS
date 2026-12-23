import { useState, type ReactNode } from 'react'
import { call, dd, inr, inrShort, num, useLoad, Load, ago } from '../admin/core'
import type { Ov, Shop, ShopsLoad } from '../admin/Parts'
import { waLink, type Eff } from '../admin/moneyLogic'
import { Card, HealthTag, Ic, Seg } from './bits'
import { HEALTH, change, healthOf, type Health } from './health'

// First screen of the new admin: is the business growing, which shops need a call, then money.
type Day = { day: string; active_shops: number; bills: number; sales: number }
type An = { daily: Day[]; avg_bill: number; hours: { hour: number; bills: number }[]; pay_mix: Record<string, { bills: number; sales: number }> }
type Due = { code: string; name: string; phone: string | null; price: number; ends_on: string; store_id: string }
type Rev = { mrr: number; month: Record<string, number>; due7: Due[]; grace: Due[]; by_plan: Record<string, number> }
type Bill = { stores: { id: string; phone: string | null; eff: Eff; request: { plan: string } | null }[] }
type Metric = 'sales' | 'bills' | 'active_shops'
const METRIC: Record<Metric, [string, (n: number) => string]> = { sales: ['Sales through the app', inrShort], bills: ['Bills made', (n) => n.toLocaleString('en-IN')], active_shops: ['Shops billing each day', (n) => String(n)] }

export function Today({ sh, open, go, setHealth }: { sh: ShopsLoad; open: (id: string) => void; go: (v: string) => void; setHealth: (h: Health) => void }) {
  const o = useLoad<Ov>(() => call('overview')), a = useLoad<An>(() => call('analytics')), r = useLoad<Rev>(() => call('revenue')), b = useLoad<Bill>(() => call('billing')), on = useLoad<{ stuck: number }>(() => call('online'))
  const [days, setDays] = useState(7), [m, setM] = useState<Metric>('sales')
  const daily = (a.data?.daily ?? []).map((d) => ({ ...d, sales: num(d.sales), bills: num(d.bills), active_shops: num(d.active_shops) }))
  const list = sh.data ?? [], counts = Object.fromEntries(HEALTH.map(([k]) => [k, list.filter((s) => healthOf(s) === k).length])) as Record<Health, number>
  const using = counts.busy + counts.slow, live = list.length - counts.paused
  const sales = change(daily.map((d) => d.sales), days), bills = change(daily.map((d) => d.bills), days)
  const Kpi = ({ l, v, sub, on: sel, tap, wait }: { l: string; v: ReactNode; sub: ReactNode; on?: boolean; tap: () => void; wait: boolean }) =>
    <button className={`dk-kpi ${sel ? 'on' : ''}`} onClick={tap}><span>{l}</span>{wait ? <i className="dk-wait" /> : <><b>{v}</b><em>{sub}</em></>}</button>
  const err = sh.err || a.err
  if (err) return <div className="ad-fail" role="alert"><span>{err}</span><button className="ad-b" onClick={() => { sh.reload(); a.reload(); o.reload() }}>Try again</button></div>
  return <>
    <div className="dk-row"><p className="dk-lead">{!sh.data ? 'Loading your shops…' : live === 0 ? 'No shops yet. Add the first one.' : `${using} of ${live} shops used the app this week.`}</p>
      <Seg label="Days shown" v={days} set={setDays} opts={[[7, '7 days'], [14, '14 days'], [30, '30 days']]} /></div>
    <div className="dk-kpis">
      <Kpi l="Shops using it" wait={!sh.data} v={<>{using}<small> of {live}</small></>} sub="in the last 7 days" on={m === 'active_shops'} tap={() => setM('active_shops')} />
      <Kpi l="New shops" wait={!o.data} v={o.data?.new_shops_30d} sub="in the last 30 days" tap={() => go('shops')} />
      <Kpi l="Sales through the app" wait={!a.data} v={inrShort(sales.now)} sub={<Pct p={sales.pct} days={days} />} on={m === 'sales'} tap={() => setM('sales')} />
      <Kpi l="Bills made" wait={!a.data} v={bills.now.toLocaleString('en-IN')} sub={<Pct p={bills.pct} days={days} />} on={m === 'bills'} tap={() => setM('bills')} />
      <Kpi l="Monthly income" wait={!r.data && !r.err} v={r.err ? '—' : inr(num(r.data?.mrr) / 100)} sub={r.err ? 'could not load' : `${Object.values(r.data?.by_plan ?? {}).reduce((t, x) => t + num(x), 0)} paid plans`} tap={() => go('revenue')} />
    </div>
    <div className="dk-grid">
      <Card title={METRIC[m][0]} note={`last ${days} days`} className="w2" side={<Seg label="What the chart shows" v={m} set={setM} opts={[['sales', 'Sales'], ['bills', 'Bills'], ['active_shops', 'Shops']]} />}>
        {a.data ? <Trend days={daily.slice(-days)} k={m} fmt={METRIC[m][1]} /> : <i className="dk-wait tall" />}
      </Card>
      <Card title="Shop health" note={`${list.length} shops`}>
        <div className="dk-hbar" aria-hidden="true">{HEALTH.map(([k]) => counts[k] > 0 && <i key={k} className={`h-${k}`} style={{ flexGrow: counts[k] }} />)}</div>
        {HEALTH.map(([k, , why]) => <button key={k} className="dk-li" disabled={!counts[k]} onClick={() => { setHealth(k); go('shops') }}><HealthTag h={k} /><span className="g">{why}</span><b>{counts[k]}</b></button>)}
      </Card>
      <Card title="Who needs you" note="most urgent first" className="w2">
        {on.data && num(on.data.stuck) > 0 && <button className="dk-li" onClick={() => go('online')}><Ic n="bell" /><span className="g"><b>{num(on.data.stuck)} customer {num(on.data.stuck) === 1 ? 'order is' : 'orders are'} waiting</b><small>New for 30+ minutes, the shop has not answered</small></span><Ic n="chev" /></button>}
        <Needs list={list} rev={r.data} bill={b.data} open={open} />
      </Card>
      <Card title="Income" side={<button className="ad-link" onClick={() => go('billing')}>Collections</button>}>
        <Load s={r} rows={3}>{(x) => <>
          <p className="dk-big">{inr(Object.values(x.month).reduce((t, v) => t + num(v), 0) / 100)}<small>received this month</small></p>
          <div className="dk-li"><span className="g">Overdue</span><b>{inr(x.grace.reduce((t, d) => t + num(d.price), 0) / 100)}</b></div>
          <div className="dk-li"><span className="g">Due in 7 days</span><b>{inr(x.due7.reduce((t, d) => t + num(d.price), 0) / 100)}</b></div>
        </>}</Load>
      </Card>
      <Card title="Top shops" note="30 days" className="w2"><Load s={o} rows={3}>{(d) => { const t = d.top_shops_30d.slice(0, 6), max = Math.max(1, ...t.map((s) => num(s.sales)))
        return t.length === 0 ? <p className="dk-none">No bills in the last 30 days.</p> : <>{t.map((s) => <button key={s.id} className="dk-bar" onClick={() => open(s.id)} title={`${s.name}: ${inr(s.sales)}, ${s.bills} bills`}><span>{s.name}</span><i><u style={{ width: `${(num(s.sales) / max) * 100}%` }} /></i><b>{inrShort(num(s.sales))}</b></button>)}</> }}</Load></Card>
      <Card title="Busy hours" note="bills, 30 days"><Load s={a} rows={2}>{(d) => <Hours h={d.hours} />}</Load></Card>
    </div>
  </>
}

const Pct = ({ p, days }: { p: number | null; days: number }) => p == null ? <>last {days} days</> : <><i className={p >= 0 ? 'up' : 'dn'}>{p >= 0 ? '▲' : '▼'} {Math.abs(p)}%</i> vs {days} days before</>

function Trend({ days, k, fmt }: { days: Day[]; k: Metric; fmt: (n: number) => string }) {
  const [hi, setHi] = useState<number | null>(null)
  const max = Math.max(1, ...days.map((d) => d[k])), step = 10 ** Math.floor(Math.log10(max)), top = max <= 4 ? 4 : Math.ceil(max / step / .5) * .5 * step
  const x = (i: number) => (i / Math.max(1, days.length - 1)) * 100, y = (v: number) => 100 - (v / top) * 100
  const line = days.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(d[k]).toFixed(2)}`).join('')
  const at = (e: { clientX: number; currentTarget: Element }) => { const r = e.currentTarget.getBoundingClientRect(); setHi(Math.min(days.length - 1, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * (days.length - 1))))) }
  const s = hi == null ? null : days[hi]
  return <div className="dk-trend">
    <div className="ys" aria-hidden="true">{[top, top / 2, 0].map((v) => <span key={v}>{fmt(v)}</span>)}</div>
    <div className="plot" tabIndex={0} role="img" aria-label={`Per day: ${days.map((d) => `${dd(d.day)} ${fmt(d[k])}`).join(', ')}`} onPointerMove={at} onPointerDown={at} onPointerLeave={() => setHi(null)} onBlur={() => setHi(null)}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setHi((h) => Math.min(days.length - 1, Math.max(0, (h ?? days.length) + (e.key === 'ArrowLeft' ? -1 : 1)))) } }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100M0 50H100M0 100H100" className="gr" vectorEffect="non-scaling-stroke" /><path d={`${line}L100 100L0 100Z`} className="fill" /><path d={line} className="ln" vectorEffect="non-scaling-stroke" /></svg>
      {s && <><i className="cur" style={{ left: `${x(hi!)}%` }} /><i className="dot" style={{ left: `${x(hi!)}%`, top: `${y(s[k])}%` }} />
        <div className="tip" style={hi! > days.length / 2 ? { right: `${100 - x(hi!) + 2}%` } : { left: `${x(hi!) + 2}%` }}><b>{fmt(s[k])}</b><span>{dd(s.day)}</span><span>{s.bills} bills, {s.active_shops} {s.active_shops === 1 ? 'shop' : 'shops'}</span></div></>}
    </div>
    <div className="xs" aria-hidden="true"><span>{dd(days[0]?.day)}</span><span>{dd(days[days.length - 1]?.day)}</span></div>
  </div>
}

function Hours({ h }: { h: { hour: number; bills: number }[] }) {
  const by = new Map(h.map((x) => [num(x.hour), num(x.bills)])), all = Array.from({ length: 18 }, (_, i) => [i + 6, by.get(i + 6) ?? 0] as const), max = Math.max(1, ...all.map((x) => x[1]))
  const best = all.reduce((p, c) => (c[1] > p[1] ? c : p)), t = (n: number) => `${n % 12 || 12} ${n < 12 || n === 24 ? 'am' : 'pm'}`
  const [hi, setHi] = useState<number | null>(null), s = all.find((x) => x[0] === hi) ?? best
  return best[1] === 0 ? <p className="dk-none">No bills yet.</p> : <><p className="dk-say"><b>{t(s[0])}</b> {hi == null ? 'is the busiest hour' : ''}, {s[1]} bills</p>
    <div className="dk-hours" onPointerLeave={() => setHi(null)}>{all.map(([k, v]) => <i key={k} className={k === s[0] ? 'on' : ''} onPointerEnter={() => setHi(k)} onPointerDown={() => setHi(k)}><u style={{ height: `${Math.max(2, (v / max) * 100)}%` }} /></i>)}</div>
    <div className="dk-xs" aria-hidden="true"><span>6 am</span><span>2 pm</span><span>11 pm</span></div></>
}

function Needs({ list, rev, bill, open }: { list: Shop[]; rev: Rev | null; bill: Bill | null; open: (id: string) => void }) {
  const [all, setAll] = useState(false)
  const st = new Map(bill?.stores.map((s) => [s.id, s])), rows: { s: Shop; why: string; say: string; w: number }[] = []
  for (const s of list) {
    const h = healthOf(s), due = rev?.grace.find((d) => d.store_id === s.id), soon = rev?.due7.find((d) => d.store_id === s.id), ask = st.get(s.id)?.request
    const hello = `Namaste ${s.name} ji, Digi Udyog se.`
    if (due) rows.push({ s, w: 0, why: `Plan ended ${dd(due.ends_on)}, ${inr(due.price / 100)} due`, say: `${hello} Aapka plan khatam ho gaya hai. Aage chalu rakhne ke liye batayein.` })
    else if (ask) rows.push({ s, w: 1, why: 'Asked for a plan, waiting for you', say: `${hello} Aapne plan maanga tha, usi ke baare mein baat karni thi.` })
    else if (h === 'quiet') rows.push({ s, w: 2, why: `Not used since ${dd(s.last_active)}`, say: `${hello} Kuch din se app par bill nahi bana. Koi dikkat ho to batayein.` })
    else if (h === 'never') rows.push({ s, w: 3, why: `Made ${dd(s.created_at)}, never used`, say: `${hello} App shuru karne mein madad chahiye to batayein.` })
    else if (soon) rows.push({ s, w: 4, why: `Plan ends ${dd(soon.ends_on)}, ${inr(soon.price / 100)}`, say: `${hello} Aapka plan ${dd(soon.ends_on)} ko khatam ho raha hai.` })
    else if (h === 'slow') rows.push({ s, w: 5, why: `Last used ${ago(s.last_active)}`, say: `${hello} Sab theek chal raha hai? Koi madad chahiye to batayein.` })
  }
  rows.sort((a, b) => a.w - b.w || num(b.s.sales_30d) - num(a.s.sales_30d))
  if (!rows.length) return <p className="dk-none"><Ic n="tick" /> Nobody is waiting for you. All shops are busy.</p>
  return <>{rows.slice(0, all ? 99 : 5).map(({ s, why, say }) => { const ph = st.get(s.id)?.phone, wa = waLink(ph, say)
    return <div key={s.id} className="dk-li"><button className="g" onClick={() => open(s.id)}><b>{s.name}</b><small>{why}</small></button>
      {ph ? <><a className="dk-ib" href={`tel:${ph}`} aria-label={`Call ${s.name}`}><Ic n="phone" /></a>{wa && <a className="dk-ib" href={wa} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${s.name}`}><Ic n="wa" /></a>}</> : <small className="dk-dim">no phone saved</small>}</div> })}
    {rows.length > 5 && <button className="ad-link" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</button>}</>
}
