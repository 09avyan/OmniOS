import { useState } from 'react'
import { call, dd, inr, inrShort, Load, useLoad } from '../screens/admin/core'
import { Attention, Delta, sum, type Ov, type ShopsLoad } from '../screens/admin/Parts'
import { Duo } from './Duo'

const Card = ({ icon, name, value, children }: { icon: string; name: string; value: string | number; children: React.ReactNode }) =>
  <div className="ah-k"><i><Duo name={icon} size={28} /></i><span>{name}</span><b>{value}</b>{children}</div>

/** Version 2 admin, first page: today's money over a month of bars, the week's numbers, then what needs a hand beside the best shops. */
export function AdminHome({ open, go, sh }: { open: (id: string) => void; go: (v: string) => void; sh: ShopsLoad }) {
  const o = useLoad<Ov>(() => call('overview'))
  const [hi, setHi] = useState<number | null>(null)
  return <Load s={o} rows={3}>{(d) => {
    const days = d.daily_sales_30d ?? [], last7 = days.slice(-7), prev7 = days.slice(-14, -7), yest = days[days.length - 2]
    const max = Math.max(1, ...days.map((x) => Number(x.sales))), best = Math.max(1, ...d.top_shops_30d.map((x) => Number(x.sales)))
    const sel = hi == null ? null : days[hi]
    const week = prev7.length === 7
    return <>
      <section className="ah-top">
        <div className="ah-now"><span>Sales today, all shops</span><b>{inr(Number(d.sales_today))}</b>
          <p>{d.bills_today} bills. {yest && <Delta now={Number(d.sales_today)} before={Number(yest.sales)} what="vs yesterday" />}</p></div>
        <div className="ah-ch">
          <p aria-live="polite">{sel ? <><b>{inr(sel.sales)}</b> from {sel.bills} bills on {dd(sel.day)}</> : <>Last 30 days: <b>{inr(Number(d.sales_30d))}</b> from {d.bills_30d} bills</>}</p>
          <div role="img" aria-label={`Daily sales for 30 days, highest ${inr(max)}`} onPointerLeave={() => setHi(null)}>
            {days.map((x, i) => <span key={x.day} className={hi === i ? 'on' : ''} onPointerEnter={() => setHi(i)} onPointerDown={() => setHi(i)}><i style={{ height: `${Math.max(2, (Number(x.sales) / max) * 100)}%` }} /></span>)}
          </div>
          <footer><span>{days[0] ? dd(days[0].day) : ''}</span><span>Today</span></footer>
        </div>
      </section>
      <div className="ah-ks">
        <Card icon="shop" name="Shops" value={d.shops_total}><em>{d.shops_active} active, {d.shops_paused} paused, {d.new_shops_30d} new in 30 days</em></Card>
        <Card icon="cash" name="Sales, 7 days" value={inrShort(Number(d.sales_7d))}>{week ? <Delta now={sum(last7, 'sales')} before={sum(prev7, 'sales')} what="vs the 7 days before" /> : <em>30 days {inrShort(Number(d.sales_30d))}</em>}</Card>
        <Card icon="bills" name="Bills, 7 days" value={d.bills_7d}>{week ? <Delta now={sum(last7, 'bills')} before={sum(prev7, 'bills')} what="vs the 7 days before" /> : <em>today {d.bills_today}</em>}</Card>
        <Card icon="book" name="Udhaar outstanding" value={inrShort(Number(d.udhaar_outstanding))}><em>owed by customers to shops</em></Card>
        <Card icon="ask" name="AI calls, 7 days" value={d.ai_calls_7d}><em>voice and receipt scans</em></Card>
      </div>
      <div className="ah-two">
        <Attention open={open} go={go} sh={sh} />
        <section className="ad-card ad-flush"><h2 className="ad-pad">Top shops, 30 days</h2>
          {d.top_shops_30d.length === 0 ? <p className="ad-empty">No bills in the last 30 days.</p> : d.top_shops_30d.map((x) => (
            <button key={x.id} className="ad-row ah-sh" onClick={() => open(x.id)}><i style={{ width: `${(Number(x.sales) / best) * 100}%` }} /><b className="cd">{x.code}</b><span className="g">{x.name}<small>{x.bills} {x.bills === 1 ? 'bill' : 'bills'}</small></span><b className="n">{inrShort(Number(x.sales))}</b></button>))}
        </section>
      </div>
    </>
  }}</Load>
}
