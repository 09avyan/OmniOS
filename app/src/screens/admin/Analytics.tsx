import { useState } from 'react'
import { call, inr, inrShort, dd, useLoad, Load } from './core'

type N = number | string
type An = {
  daily: { day: string; active_shops: N; bills: N; sales: N }[]; wau: N; mau: N; shops: N; avg_bill: N
  funnel: Record<string, N>; pay_mix: Record<string, { bills: N; sales: N }>
  hours: { hour: N; bills: N }[]; features: { kind: string; n: N; shops: N }[]
  top_items: { name: string; qty: N; amount: N; shops: N }[]
}
const n = (v: unknown) => Number(v) || 0
const KIND: Record<string, string> = { open: 'App opens', receipt: 'Receipts scanned', bill: 'Bills made', voice: 'Voice bills', voice_save: 'Voice bills saved', share: 'Bills shared', udhaar: 'Udhaar entries', stock: 'Stock changes', order: 'Bag orders', ai: 'AI calls' }
const STEPS: [string, string][] = [['shops', 'Shops'], ['with_bill', 'Made a bill'], ['with_10_bills', '10+ bills'], ['with_udhaar', 'Used udhaar'], ['with_stock', 'Added stock'], ['with_receipt', 'Scanned a receipt']]
const PAY: [string, string, string][] = [['cash', 'Cash', 'var(--ink)'], ['upi', 'UPI', 'var(--ink3)'], ['udhaar', 'Udhaar', 'var(--ud,#8A5000)']]

function Daily({ days }: { days: An['daily'] }) {
  const [hi, setHi] = useState<number | null>(null)
  const mb = Math.max(1, ...days.map((d) => n(d.bills))), ms = Math.max(1, ...days.map((d) => n(d.active_shops)))
  const w = 100 / Math.max(1, days.length)
  const line = days.map((d, i) => `${i ? 'L' : 'M'}${((i + .5) * w).toFixed(2)} ${(58 - (n(d.active_shops) / ms) * 54).toFixed(2)}`).join(' ')
  const s = hi == null ? null : days[hi]
  const at = (e: { clientX: number; currentTarget: Element }) => { const r = e.currentTarget.getBoundingClientRect(); setHi(Math.min(days.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * days.length)))) }
  return <div className="ad-chart">
    <div className="ad-chart-tip">{s ? <><b>{n(s.bills)} bills</b> · {n(s.active_shops)} shops · {inr(s.sales)} · {dd(s.day)}</> : <span>Bars: bills. Line: shops active. Touch a day.</span>}</div>
    <svg className="ad-an-svg" viewBox="0 0 100 60" preserveAspectRatio="none" role="img" aria-label="Bills and active shops per day, last 30 days" onPointerMove={at} onPointerDown={at} onPointerLeave={() => setHi(null)}>
      {days.map((d, i) => <rect key={d.day} x={i * w + w * .15} width={w * .7} y={60 - (n(d.bills) / mb) * 56} height={(n(d.bills) / mb) * 56} className={`ad-an-bar ${hi === i ? 'on' : ''}`} />)}
      <path d={line} className="ad-an-ln" vectorEffect="non-scaling-stroke" />
    </svg>
    <div className="ad-chart-x"><span>{dd(days[0]?.day)}</span><span>{dd(days[days.length - 1]?.day)}</span></div>
  </div>
}

export function Analytics() {
  const a = useLoad<An>(() => call('analytics'))
  return <Load s={a} rows={5}>{(d) => {
    const days = d.daily ?? [], shops = n(d.shops), sales30 = days.reduce((t, x) => t + n(x.sales), 0)
    const f = d.funnel ?? {}, fs = Math.max(1, n(f.shops) || shops)
    const mix = PAY.map(([k, l, c]) => ({ k, l, c, bills: n(d.pay_mix?.[k]?.bills), sales: n(d.pay_mix?.[k]?.sales) })), mixTot = mix.reduce((t, x) => t + x.sales, 0)
    const feats = [...(d.features ?? [])].sort((x, y) => n(y.n) - n(x.n))
    return <>
      <div className="ad-kpis">
        {([['Shops', String(shops)], ['Active, 7 days', String(n(d.wau))], ['Active, 30 days', String(n(d.mau))], ['Average bill', inr(d.avg_bill)], ['Sales, 30 days', inrShort(sales30)]] as const).map(([l, v]) => <div key={l} className="ad-kpi"><span>{l}</span><b>{v}</b></div>)}
      </div>
      <section className="ad-card"><h2>Bills per day <small>last 30 days</small></h2>{days.length && days.some((x) => n(x.bills)) ? <Daily days={days} /> : <p className="ad-empty">No data yet</p>}</section>
      <section className="ad-card"><h2>Adoption <small>% of {shops} shops</small></h2>
        {shops === 0 ? <p className="ad-empty">No data yet</p> : STEPS.map(([k, l]) => { const v = n(f[k]), p = Math.round((v / fs) * 100); return <div key={k} className="ad-an-fr"><span>{l}</span><i><u style={{ width: `${p}%` }} /></i><b className="n">{v} · {p}%</b></div> })}</section>
      <section className="ad-card"><h2>How customers pay <small>share of sales, 30 days</small></h2>
        {mixTot === 0 ? <p className="ad-empty">No data yet</p> : <>
          <div className="ad-an-mix" role="img" aria-label="Payment mix">{mix.filter((x) => x.sales > 0).map((x) => <i key={x.k} style={{ flex: x.sales, background: x.c }} />)}</div>
          <div className="ad-an-leg">{mix.map((x) => <span key={x.k}><s style={{ background: x.c }} />{x.l} <b>{Math.round((x.sales / mixTot) * 100)}%</b> · {x.bills} bills · {inrShort(x.sales)}</span>)}</div></>}</section>
      <Deep />
      <section className="ad-card ad-flush"><h2 className="ad-pad">Feature use <small>last 30 days</small></h2>
        <div className="ad-th"><span>Feature</span><span className="n">Times</span><span className="n">Shops</span></div>
        {feats.length === 0 ? <p className="ad-empty">No data yet</p> : feats.map((x) => <div key={x.kind} className="ad-row"><span className="g">{KIND[x.kind] ?? x.kind}</span><b className="n">{n(x.n)}</b><span className="n">{n(x.shops)}</span></div>)}</section>
      <section className="ad-card ad-flush"><h2 className="ad-pad">Top items <small>30 days, all shops</small></h2>
        <div className="ad-th"><span>Item</span><span className="n">Qty</span><span className="n">Amount</span><span className="n ad-hide">Shops</span></div>
        {(d.top_items ?? []).length === 0 ? <p className="ad-empty">No data yet</p> : d.top_items.map((t) => <div key={t.name} className="ad-row"><span className="g">{t.name}</span><span className="n">{n(t.qty)}</span><b className="n">{inrShort(n(t.amount))}</b><span className="n ad-hide">{n(t.shops)}</span></div>)}</section>
    </>
  }}</Load>
}

type A2 = {
  weekday_hour: { dow: N; hour: N; bills: N }[]; leaderboard: { code: string; name: string; sales: N; bills: N; udhaar_outstanding: N }[]
  udhaar_aging: { bucket: string; customers: N; amount: N }[]; returns: { returns_30d: N; refund_30d: N }; voice: { saved: N; lines: N; fixed_lines: N }
  growth: { week: string; shops: N }[]; bags: { orders: N; revenue: N; open: N }; totals: { bills: N; customers: N; items: N; udhaar_outstanding: N }
}
const DAYS = [['Mon', 1], ['Tue', 2], ['Wed', 3], ['Thu', 4], ['Fri', 5], ['Sat', 6], ['Sun', 0]] as const
const hr = (h: number) => (h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`)

function Heat({ cells }: { cells: A2['weekday_hour'] }) {
  const g = new Map(cells.map((c) => [`${n(c.dow) % 7}-${n(c.hour)}`, n(c.bills)])), max = Math.max(1, ...g.values())
  if (!cells.length) return <p className="ad-empty">No data yet</p>
  return <div className="ad-heat" role="img" aria-label="Bills by weekday and hour">
    <div className="ad-heat-h"><span />{Array.from({ length: 24 }, (_, h) => <span key={h}>{h % 6 === 0 ? hr(h) : ''}</span>)}</div>
    {DAYS.map(([l, d]) => <div key={l} className="ad-heat-r"><span>{l}</span>{Array.from({ length: 24 }, (_, h) => { const v = g.get(`${d}-${h}`) ?? 0; return <i key={h} title={`${l} ${hr(h)} · ${v} bills`} style={{ opacity: v ? 0.12 + (v / max) * 0.88 : 0.05 }} /> })}</div>)}
  </div>
}

function Deep() {
  const a = useLoad<A2>(() => call('analytics2'))
  return <Load s={a} rows={4}>{(d) => {
    const lb = d.leaderboard ?? [], top = Math.max(1, ...lb.map((x) => n(x.sales)))
    const ag = d.udhaar_aging ?? [], agTot = ag.reduce((t, x) => t + n(x.amount), 0)
    const gr = d.growth ?? [], gmax = Math.max(1, ...gr.map((x) => n(x.shops)))
    const v = d.voice ?? { saved: 0, lines: 0, fixed_lines: 0 }, fixPct = n(v.lines) ? Math.round((n(v.fixed_lines) / n(v.lines)) * 100) : null
    const rt = d.returns ?? { returns_30d: 0, refund_30d: 0 }, bg = d.bags ?? { orders: 0, revenue: 0, open: 0 }, t = d.totals ?? { bills: 0, customers: 0, items: 0, udhaar_outstanding: 0 }
    return <>
      <div className="ad-kpis">
        {([['Bills, all time', n(t.bills).toLocaleString('en-IN')], ['Customers', n(t.customers).toLocaleString('en-IN')], ['Items', n(t.items).toLocaleString('en-IN')], ['Udhaar outstanding', inrShort(n(t.udhaar_outstanding))]] as const).map(([l, x]) => <div key={l} className="ad-kpi"><span>{l}</span><b>{x}</b></div>)}
      </div>
      <section className="ad-card"><h2>When shops bill <small>weekday by hour, darker is busier</small></h2><Heat cells={d.weekday_hour ?? []} /></section>
      <div className="ad-two">
        <section className="ad-card"><h2>Returns <small>30 days</small></h2>
          <div className="ad-big"><b>{n(rt.returns_30d)}</b><span>returns</span></div><p className="ad-meta">{inr(rt.refund_30d)} refunded</p></section>
        <section className="ad-card"><h2>Voice quality</h2>
          {fixPct == null ? <p className="ad-empty">No voice bills yet</p> : <><div className="ad-big"><b>{fixPct}%</b><span>of voice lines fixed by the owner</span></div><p className="ad-meta">{n(v.fixed_lines)} of {n(v.lines)} lines across {n(v.saved)} saved voice bills. Lower is better.</p></>}</section>
        <section className="ad-card"><h2>Branded bags</h2>
          <div className="ad-big"><b>{inrShort(n(bg.revenue))}</b><span>revenue</span></div><p className="ad-meta">{n(bg.orders)} orders · {n(bg.open)} still open</p></section>
      </div>
      <section className="ad-card"><h2>New shops per week</h2>
        {gr.length === 0 ? <p className="ad-empty">No data yet</p> : <><div className="ad-bars">{gr.map((x) => <i key={x.week} title={`Week of ${dd(x.week)}: ${n(x.shops)} new shops`} style={{ height: `${Math.max(3, (n(x.shops) / gmax) * 100)}%` }} />)}</div>
          <div className="ad-chart-x"><span>{dd(gr[0].week)}</span><span>{dd(gr[gr.length - 1].week)}</span></div></>}</section>
      <section className="ad-card"><h2>Udhaar aging <small>how long dues have been open</small></h2>
        {agTot === 0 ? <p className="ad-empty">No udhaar outstanding.</p> : <>
          <div className="ad-age" role="img" aria-label="Udhaar by age">{ag.filter((x) => n(x.amount) > 0).map((x, i) => <i key={x.bucket} style={{ flex: n(x.amount), opacity: 0.35 + Math.min(i, 3) * 0.2 }} title={`${x.bucket}: ${inr(x.amount)}`} />)}</div>
          <div className="ad-an-leg">{ag.map((x, i) => <span key={x.bucket}><s style={{ background: 'var(--ud)', opacity: 0.35 + Math.min(i, 3) * 0.2 }} />{x.bucket} <b>{inrShort(n(x.amount))}</b> · {n(x.customers)} customers</span>)}</div></>}</section>
      <section className="ad-card ad-flush"><h2 className="ad-pad">Shop leaderboard <small>30 days</small></h2>
        <div className="ad-th"><span>Shop</span><span className="n">Bills</span><span className="n">Sales</span><span className="n ad-hide">Udhaar</span></div>
        {lb.length === 0 ? <p className="ad-empty">No data yet</p> : lb.map((x) => <div key={x.code} className="ad-row"><span className="g"><b>{x.code}</b> {x.name}<i className="ad-meter"><u style={{ width: `${(n(x.sales) / top) * 100}%` }} /></i></span><span className="n">{n(x.bills)}</span><b className="n">{inrShort(n(x.sales))}</b><span className="n ad-hide">{inr(x.udhaar_outstanding)}</span></div>)}</section>
    </>
  }}</Load>
}
