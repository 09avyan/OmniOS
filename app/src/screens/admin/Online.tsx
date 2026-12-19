import { call, inr, inrShort, ago, dt, num, useLoad, Load } from './core'

// Customer-side ordering (the shop's /s/<slug> page) across all shops. Data: admin_online() (migration 0031).
type Row = { id: string; sid: string; shop: string; name: string; ph4: string; status: string; at: string; upd: string; value: number; lines: number }
type ShopRow = { id: string; name: string; code: string; slug: string | null; on: boolean; logo: boolean; week: number; open: number; last: string | null }
type On = {
  today: number; week: number; open: number; stuck: number; value7: number; status7: Record<string, number>
  customers30: number; repeat30: number; shops_on: number; shops_total: number; shops_logo: number; requests7: number
  recent: Row[]; top_requests: { name: string; n: number; shops: number }[]; shops: ShopRow[]
}

const LABEL: Record<string, string> = { new: 'New', accepted: 'Accepted', packing: 'Packing', ready: 'Ready', billing: 'Billing', done: 'Done', rejected: 'Rejected', cancelled: 'Cancelled' }
const ORDER = ['new', 'accepted', 'packing', 'ready', 'billing', 'done', 'rejected', 'cancelled']
const OPEN = new Set(['new', 'accepted', 'packing', 'ready', 'billing'])
const STUCK_MS = 30 * 60e3

export function Online({ open }: { open: (id: string) => void }) {
  const s = useLoad<On>(() => call('online'))
  return <Load s={s} rows={3}>{(d) => {
    const mix = ORDER.map((k) => [k, num(d.status7[k])] as const).filter(([, n]) => n > 0), mixTotal = mix.reduce((t, [, n]) => t + n, 0)
    const stuck = d.recent.filter((r) => r.status === 'new' && Date.now() - new Date(r.at).getTime() > STUCK_MS)
    return <>
      <div className="ad-kpis k3">
        <div className="ad-kpi"><span>Orders today</span><b>{num(d.today)}</b><em>{num(d.week)} in 7 days</em></div>
        <div className="ad-kpi"><span>Open now</span><b>{num(d.open)}</b><em>{num(d.stuck) ? <i className="ad-dl dn">{num(d.stuck)} new for 30+ min</i> : 'none waiting long'}</em></div>
        <div className="ad-kpi"><span>Order value, 7 days</span><b>{inrShort(num(d.value7))}</b><em>rejected and cancelled left out</em></div>
        <div className="ad-kpi"><span>Customers, 30 days</span><b>{num(d.customers30)}</b><em>{num(d.repeat30)} ordered more than once</em></div>
        <div className="ad-kpi"><span>Shops taking orders</span><b>{num(d.shops_on)}<small> / {num(d.shops_total)}</small></b><em>{num(d.shops_logo)} with a logo</em></div>
        <div className="ad-kpi"><span>Item requests, 7 days</span><b>{num(d.requests7)}</b><em>things customers asked for</em></div>
      </div>

      {stuck.length > 0 && <section className="ad-card ad-flush"><h2 className="ad-pad">Waiting for the shop <small>new for 30+ minutes</small></h2>
        {stuck.map((r) => <button key={r.id} className="ad-row" onClick={() => open(r.sid)}><span className="g">{r.shop}<small>{r.name} · ···{r.ph4} · {r.lines} item{r.lines === 1 ? '' : 's'}</small></span><span className="n">{ago(r.at)}</span><b className="n">{inr(r.value)}</b></button>)}
      </section>}

      <section className="ad-card"><h2>Status, last 7 days <small>{mixTotal} order{mixTotal === 1 ? '' : 's'}</small></h2>
        {mixTotal === 0 ? <p className="ad-meta">No customer orders in the last 7 days.</p> : <>
          <div className="ad-mix" role="img" aria-label={mix.map(([k, n]) => `${LABEL[k] ?? k} ${n}`).join(', ')}>{mix.map(([k, n]) => <u key={k} className={`m-${k}`} style={{ flexGrow: n }} />)}</div>
          <div className="ad-chips">{mix.map(([k, n]) => <span key={k}><i className={`ad-dot m-${k}`} />{LABEL[k] ?? k} <b>{n}</b></span>)}</div>
        </>}
      </section>

      <section className="ad-card ad-flush"><h2 className="ad-pad">Latest orders <small>last 30 days</small></h2>
        {d.recent.length === 0 ? <p className="ad-empty">No customer orders in the last 30 days.</p> : <>
          <div className="ad-th"><span>Shop and customer</span><span className="n">Status</span><span className="n ad-hide">Placed</span><span className="n">Value</span></div>
          {d.recent.map((r) => <button key={r.id} className="ad-row" onClick={() => open(r.sid)}>
            <span className="g">{r.shop}<small>{r.name} · ···{r.ph4} · {r.lines} item{r.lines === 1 ? '' : 's'}</small></span>
            <span className={`n ad-os${OPEN.has(r.status) ? ' open' : ''}`}><i className={`ad-dot m-${r.status}`} />{LABEL[r.status] ?? r.status}</span>
            <span className="n ad-hide" title={dt(r.at)}>{ago(r.at)}</span>
            <b className="n">{inr(r.value)}</b>
          </button>)}
        </>}
      </section>

      <div className="ad-two c2">
        <section className="ad-card ad-flush"><h2 className="ad-pad">Most asked-for items <small>30 days</small></h2>
          {d.top_requests.length === 0 ? <p className="ad-empty">No item requests yet.</p> : d.top_requests.map((t) => <div key={t.name} className="ad-line2"><span className="g">{t.name}<small>{t.shops} shop{t.shops === 1 ? '' : 's'}</small></span><b className="n">{t.n}</b></div>)}
        </section>
        <section className="ad-card ad-flush"><h2 className="ad-pad">Shops <small>orders page</small></h2>
          {d.shops.length === 0 ? <p className="ad-empty">No shops yet.</p> : d.shops.map((x) => <button key={x.id} className="ad-row" onClick={() => open(x.id)}>
            <b>{x.code}</b><span className="g">{x.name}<small>{x.on && x.slug ? `Taking orders${x.logo ? ' · logo' : ''}` : 'Orders page off'} · last {x.last ? ago(x.last) : 'never'}</small></span>
            <span className="n">{x.week} this week</span>{x.open > 0 && <b className="n">{x.open} open</b>}
          </button>)}
        </section>
      </div>
    </>
  }}</Load>
}
