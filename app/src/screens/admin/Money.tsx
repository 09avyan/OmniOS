import { useState } from 'react'
import { call, dd, csvCell, saveFile, useLoad, Load, type Act } from './core'
import { STATUS_LABEL, STATUS_ORDER, discountProblem, payMissing, pilotChecks, priceAfter, reminderText, rupees, statusOf, toPaise, waLink, type Discount, type Eff, type Status } from './moneyLogic'

// Money group: Billing (who pays, record payments), Revenue, Plans (prices, discounts, settings), Pilot.
// Every change goes through an admin_* SQL function that writes audit_log (migration 0034).

type Plan = { id: string; name: string; month: number; quarter: number | null; year: number | null; limits: Record<string, number | undefined>; features: string[]; active: boolean }
type Sub = { id: string; plan: string; cycle: string; starts_on: string; ends_on: string; grace_days: number; price: number }
type StoreRow = { id: string; code: string; name: string; area: string | null; city: string | null; pincode: string | null; phone: string | null; status: string; is_pilot: boolean; cluster: string | null
  eff: Eff; sub: Sub | null; last_sub: { plan: string; ends_on: string; status: string } | null; request: { id: string; plan: string; cycle: string; at: string } | null; last_paid: string | null
  trial: { starts_on: string; ends_on: string } | null; good_days: number | null; bills7: number; last_bill: string | null }
type PaidRow = { id: string; store_id: string | null; store: string | null; code: string | null; source: string; amount: number; method: string; reference: string | null; paid_on: string; receipt_no: string; by: string }
type Settings = { contact?: { name: string | null; phone: string | null }; pay_upi?: { vpa: string | null; name: string | null } }
type Billing = { today: string; stores: StoreRow[]; plans: Plan[]; discounts: Discount[]; settings: Settings; payments: PaidRow[] }
const CYCLE: Record<string, string> = { month: 'monthly', quarter: '3 months', year: 'yearly', custom: 'till a date', pilot: 'pilot' }
const GOOD_DAYS = 14 // busy days that open the free week

const PAID_PLANS = ['plus', 'pro', 'pilot_pro']
const planName = (plans: Plan[], id: string) => plans.find((p) => p.id === id)?.name ?? id
const rowStatus = (s: StoreRow, today: string): Status => statusOf(s.eff, s.last_sub?.ends_on ?? null, today)
const Pill = ({ s }: { s: Status }) => <span className={`ad-pill p-${s}`}>{STATUS_LABEL[s]}</span>

// ---------------- Billing ----------------
export function Billing({ act }: { act: Act }) {
  const b = useLoad<Billing>(() => call('billing'))
  const [f, setF] = useState<Status | ''>('')
  const [q, setQ] = useState('')
  const [openId, setOpen] = useState<string | null>(null)
  return <Load s={b} rows={5}>{(d) => {
    const rows = d.stores.map((s) => ({ s, st: rowStatus(s, d.today) }))
    const count = (k: Status) => rows.filter((r) => r.st === k).length
    const asked = rows.filter((r) => r.s.request)
    const ql = q.trim().toLowerCase()
    const shown = rows.filter((r) => (!f || r.st === f) && (!ql || `${r.s.code} ${r.s.name} ${r.s.area ?? ''}`.toLowerCase().includes(ql)))
      .sort((a, b) => STATUS_ORDER.indexOf(a.st) - STATUS_ORDER.indexOf(b.st))
    const cur = d.stores.find((s) => s.id === openId)
    const remind = (s: StoreRow) => {
      const e = s.sub ?? null, plan = e?.plan ?? s.last_sub?.plan ?? 'pilot_pro', ends = e?.ends_on ?? s.last_sub?.ends_on
      return ends ? waLink(s.phone, reminderText({ shop: s.name, planName: planName(d.plans, plan), endsOn: ends, amountPaise: d.plans.find((p) => p.id === plan)?.month ?? 0, vpa: d.settings.pay_upi?.vpa, graceUntil: s.eff.in_grace && e ? new Date(Date.parse(e.ends_on + 'T00:00:00Z') + e.grace_days * 864e5).toISOString().slice(0, 10) : null })) : ''
    }
    const of = (...k: Status[]) => rows.filter((r) => k.includes(r.st))
    const month = d.today.slice(0, 7), got = d.payments.filter((p) => p.paid_on.slice(0, 7) === month)
    const price = (r: typeof rows[number]) => d.plans.find((p) => p.id === (r.s.sub?.plan ?? r.s.last_sub?.plan))?.month ?? 0
    const total = (x: typeof rows) => x.reduce((a, r) => a + price(r), 0)
    const near = rows.filter((r) => r.st === 'pilot' && !r.s.trial && (r.s.good_days ?? 0) >= 7).sort((a, b) => (b.s.good_days ?? 0) - (a.s.good_days ?? 0))
    const line = (r: typeof rows[number], note: string, amount?: number) => { const link = remind(r.s); return <div key={r.s.id} className="ad-row">
      <b>{r.s.code}</b><span className="g">{r.s.name}<small>{note}, {r.s.bills7} bills this week{r.s.phone ? '' : ', no phone saved'}</small></span>
      {amount != null && <b className="n">{rupees(amount)}</b>}
      {link && <a className="ad-b" href={link} target="_blank" rel="noreferrer">WhatsApp</a>}
      <button className={`ad-b ${amount != null ? 'pri' : ''}`} onClick={() => setOpen(r.s.id)}>Record payment</button></div> }
    const due = of('grace', 'due7'), soon = of('trial')
    return <>
      <div className="ad-kpis ad-coll">
        <div className="ad-kpi"><span>Collected this month</span><b>{rupees(got.reduce((a, p) => a + p.amount, 0))}</b><em>{got.length} {got.length === 1 ? 'payment' : 'payments'}</em></div>
        <button className="ad-kpi" onClick={() => setF('grace')}><span>Overdue</span><b>{rupees(total(of('grace')))}</b><em>{count('grace')} {count('grace') === 1 ? 'shop' : 'shops'}, still working in grace</em></button>
        <button className="ad-kpi" onClick={() => setF('due7')}><span>Due in 7 days</span><b>{rupees(total(of('due7')))}</b><em>{count('due7')} {count('due7') === 1 ? 'shop' : 'shops'}</em></button>
        <button className="ad-kpi" onClick={() => setF('paid')}><span>Paying shops</span><b>{count('paid') + count('due7') + count('grace')}</b><em>of {rows.length}, {count('trial')} on the free week</em></button>
      </div>
      <section className="ad-card ad-flush"><h2 className="ad-pad">To collect <small>overdue first</small></h2>
        {due.length === 0 ? <p className="ad-empty">Nothing to collect in the next 7 days.</p> : due.sort((a, b) => (a.s.eff.ends_on ?? '').localeCompare(b.s.eff.ends_on ?? '')).map((r) => line(r, r.st === 'grace' ? `Ended ${dd(r.s.eff.ends_on)}` : `Ends ${dd(r.s.eff.ends_on)}`, price(r)))}
      </section>
      {(soon.length > 0 || near.length > 0) && <section className="ad-card ad-flush"><h2 className="ad-pad">Good time to call <small>on the free week, or close to it</small></h2>
        {soon.map((r) => line(r, `Free week ends ${dd(r.s.eff.ends_on)}`))}
        {near.map((r) => line(r, `${r.s.good_days} of ${GOOD_DAYS} busy days`))}
      </section>}
      {asked.length > 0 && <section className="ad-card ad-flush"><h2 className="ad-pad">Asked for a plan <small>call them, then record the payment</small></h2>
        {asked.map(({ s }) => <div key={s.id} className="ad-row">
          <b>{s.code}</b><span className="g">{s.name}<small>Wants {planName(d.plans, s.request!.plan)}, {CYCLE[s.request!.cycle]}, asked {dd(s.request!.at)}</small></span>
          {s.phone && <a className="ad-b" href={`tel:${s.phone}`}>Call {s.phone}</a>}
          <button className="ad-b pri" onClick={() => setOpen(s.id)}>Record payment</button>
          <button className="ad-b" onClick={() => act(() => call('request_close', { id: s.request!.id, status: 'dropped' }), 'Request closed.').then(b.silent)}>Not now</button>
        </div>)}
      </section>}

      <div className="ad-chips ad-filter keep" role="group" aria-label="Filter by plan status">
        <button className={f === '' ? 'on' : ''} onClick={() => setF('')}>All <b>{rows.length}</b></button>
        {STATUS_ORDER.map((k) => count(k) > 0 && <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{STATUS_LABEL[k]} <b>{count(k)}</b></button>)}
      </div>
      <div className="ad-tools"><input className="ad-in" placeholder="Search shop, code or area" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search shops" /></div>

      <section className="ad-card ad-flush">
        <div className="ad-th"><span>Shop</span><span className="n">Status</span><span className="n ad-hide">Paid till</span><span className="n ad-hide">Last paid</span></div>
        {shown.length === 0 ? <p className="ad-empty">No shops match.</p> : shown.map(({ s, st }) => <button key={s.id} className="ad-row" onClick={() => setOpen(s.id)}>
          <b>{s.code}</b><span className="g">{s.name}<small>{planName(d.plans, s.eff.plan)}{s.cluster ? `, ${s.cluster}` : ''}{s.city ? `, ${s.city}` : ''}</small></span>
          <span className="n"><Pill s={st} /></span><span className="n ad-hide">{s.eff.ends_on ? dd(s.eff.ends_on) : '—'}</span><span className="n ad-hide">{s.last_paid ? dd(s.last_paid) : '—'}</span>
        </button>)}
      </section>
      <section className="ad-card ad-flush"><h2 className="ad-pad">Payments received <small>this month and last</small></h2>
        {d.payments.length === 0 ? <p className="ad-empty">No payments yet.</p> : d.payments.slice(0, 40).map((p) => <button key={p.id} className="ad-row" disabled={!p.store_id} onClick={() => setOpen(p.store_id)}>
          <b>{p.code ?? '—'}</b><span className="g">{p.store ?? p.source}<small>{dd(p.paid_on)}, {p.method} {p.reference}, {p.receipt_no}</small></span><b className="n">{rupees(p.amount)}</b></button>)}
      </section>
      {cur && <StoreMoney key={cur.id} s={cur} d={d} act={act} close={() => setOpen(null)} reload={b.silent} />}
    </>
  }}</Load>
}

type Pay = { id: string; receipt_no: string; paid_on: string; amount_paise: number; method: string; reference: string | null; note: string | null; voided: boolean; void_reason: string | null; received_by: string }
type StoreBill = { usage: Record<string, number>; payments: Pay[]; audit: { at: string; who: string; action: string }[] }

/** The same billing panel, on a shop's own page (new admin). */
export function PlanPanel({ id, act }: { id: string; act: Act }) {
  const b = useLoad<Billing>(() => call('billing'))
  return <Load s={b} rows={5}>{(d) => { const s = d.stores.find((x) => x.id === id); return s ? <StoreMoney s={s} d={d} act={act} reload={b.silent} /> : <p className="ad-empty">Shop not found.</p> }}</Load>
}

function StoreMoney({ s, d, act, close, reload }: { s: StoreRow; d: Billing; act: Act; close?: () => void; reload: () => void }) {
  const h = useLoad<StoreBill>(() => call('store_billing', { store_id: s.id }), [s.id])
  const done = () => { reload(); h.silent() }
  const st = rowStatus(s, d.today)
  const [days, setDays] = useState('7'), [city, setCity] = useState(s.city ?? ''), [pin, setPin] = useState(s.pincode ?? ''), [cluster, setCluster] = useState(s.cluster ?? '')
  const body = <>
    {close && <><button className="ad-b ad-x" onClick={close}>Close</button>
    <h2 className="ad-dh">{s.name}<small> {s.code}</small></h2></>}
    <p><Pill s={st} />{STATUS_LABEL[st] === planName(d.plans, s.eff.plan) ? '' : ' ' + planName(d.plans, s.eff.plan)}{s.eff.ends_on ? `, paid till ${dd(s.eff.ends_on)}` : ''}{s.eff.in_grace ? ' (in grace)' : ''}</p>
    {s.request && <p className="ad-ok">Asked for {planName(d.plans, s.request.plan)} ({CYCLE[s.request.cycle]}) on {dd(s.request.at)}.</p>}

    <h3 className="ad-h3">Record a payment</h3>
    <PayForm s={s} d={d} act={act} done={done} />

    <h3 className="ad-h3">Change the paid-till date</h3>
    {s.sub ? <div className="ad-inline">
      <label>Days (minus shortens)<input className="ad-in" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/[^\d-]/g, ''))} /></label>
      <button className="ad-b" disabled={!Number(days)} onClick={() => act(() => call('extend', { store_id: s.id, days: Number(days) }), `Paid-till moved ${days} days.`).then(done)}>Move date</button>
      <button className="ad-b" onClick={() => { if (confirm(`Stop ${s.name}'s paid plan now? They go back to ${s.is_pilot ? 'Pilot' : 'Free'}.`)) act(() => call('set_plan', { p: { store_id: s.id, plan_id: 'free' } }), 'Paid plan stopped.').then(done) }}>Stop paid plan</button>
    </div> : <p className="ad-meta">No paid plan right now.{s.trial ? ` Free week: ${dd(s.trial.starts_on)} to ${dd(s.trial.ends_on)}.` : s.good_days != null ? ` ${s.good_days} of ${GOOD_DAYS} busy days towards the free week.` : ''}</p>}

    <h3 className="ad-h3">Pilot and place</h3>
    <div className="ad-inline">
      <label>Cluster<input className="ad-in" value={cluster} onChange={(e) => setCluster(e.target.value)} placeholder="e.g. Vijay Nagar" /></label>
      <button className="ad-b" onClick={() => act(() => call('mark_pilot', { p: { ids: [s.id], on: !s.is_pilot, cluster } }), s.is_pilot ? 'Removed from pilot.' : 'Added to pilot.').then(done)}>{s.is_pilot ? 'Remove from pilot' : 'Add to pilot'}</button>
    </div>
    <div className="ad-inline">
      <label>City<input className="ad-in" value={city} onChange={(e) => setCity(e.target.value)} /></label>
      <label>Pincode<input className="ad-in" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label>
      <button className="ad-b" disabled={pin !== '' && !/^[1-9]\d{5}$/.test(pin)} onClick={() => act(() => call('store_place', { p: { store_id: s.id, city, pincode: pin } }), 'Place saved.').then(done)}>Save place</button>
    </div>

    <Load s={h} rows={3}>{(x) => <>
      <h3 className="ad-h3">This month's use</h3>
      <p className="ad-meta">{x.usage.receipts ?? 0} receipts read, {Math.round((x.usage.sarvam_sec ?? 0) / 60)} min better hearing, {x.usage.ai_today ?? 0} AI today, {x.usage.phones ?? 0} phones</p>
      <h3 className="ad-h3">Payments</h3>
      {x.payments.length === 0 ? <p className="ad-meta">None yet.</p> : x.payments.map((p) => <div key={p.id} className="ad-line2" style={p.voided ? { opacity: .55 } : undefined}>
        <span className="g">{p.receipt_no}, {dd(p.paid_on)}, {p.method}{p.reference ? ` ${p.reference}` : ''}<small>{p.voided ? `Voided: ${p.void_reason}` : p.note ?? `by ${p.received_by}`}</small></span>
        <b className="n">{rupees(p.amount_paise)}</b>
        {!p.voided && <button className="ad-b" onClick={() => { const r = prompt('Why void this payment? (It does not change the paid-till date; use Move date for that.)'); if (r && r.trim().length >= 3) act(() => call('void_payment', { id: p.id, reason: r.trim() }), 'Payment voided.').then(done) }}>Void</button>}
      </div>)}
      <h3 className="ad-h3">History</h3>
      {x.audit.length === 0 ? <p className="ad-meta">No changes yet.</p> : x.audit.slice(0, 12).map((a, i) => <div key={i} className="ad-line2"><span className="g">{a.action.replace(/_/g, ' ')}<small>{a.who}</small></span><span className="n">{dd(a.at)}</span></div>)}
    </>}</Load>
  </>
  return close ? <div className="ad-scrim" onClick={close}><aside className="ad-drawer" role="dialog" aria-label={`Billing for ${s.name}`} onClick={(e) => e.stopPropagation()}>{body}</aside></div> : <section className="dk-card dk-plan">{body}</section>
}

function PayForm({ s, d, act, done }: { s: StoreRow; d: Billing; act: Act; done: () => void }) {
  const wantPlan = s.request?.plan && PAID_PLANS.includes(s.request.plan) ? s.request.plan : s.sub?.plan ?? (s.is_pilot ? 'pilot_pro' : 'plus')
  const [plan, setPlan] = useState(wantPlan)
  const [cycle, setCycle] = useState<'month' | 'quarter' | 'year' | 'custom'>((['quarter', 'year'] as const).find((c) => c === s.request?.cycle) ?? 'month')
  const [until, setUntil] = useState('')
  const [code, setCode] = useState('')
  const [amount, setAmount] = useState<string | null>(null)
  const [why, setWhy] = useState('')
  const [method, setMethod] = useState('upi'), [ref, setRef] = useState(''), [paidOn, setPaidOn] = useState(d.today), [note, setNote] = useState('')
  const p = d.plans.find((x) => x.id === plan)
  const list = !p ? 0 : cycle === 'custom' ? 0 : cycle === 'year' ? p.year ?? p.month * 12 : cycle === 'quarter' ? p.quarter ?? p.month * 3 : p.month
  const disc = d.discounts.find((x) => x.code === code) ?? null
  const auto = priceAfter(list, disc)
  const paise = amount == null ? auto : toPaise(amount)
  const extra = list > 0 && paise < auto
  const miss = payMissing({ paise, cycle, until, reference: ref, paidOn, method, short: extra, why })
  const ok = !!p && !miss
  const submit = () => act(() => call('record_payment', { p: { store_id: s.id, plan_id: plan, cycle, until: cycle === 'custom' ? until : null, amount_paise: paise, list_paise: list || null,
    discount_code: code || null, discount_note: extra ? why.trim() : null, method, reference: ref.trim(), paid_on: paidOn, note: note.trim() } }), `${rupees(paise)} recorded. ${s.name} is on ${p?.name}.`).then(done)
  return <>
    <div className="ad-form">
      <label>Plan<select className="ad-in" value={plan} onChange={(e) => { setPlan(e.target.value); setAmount(null) }}>{d.plans.filter((x) => PAID_PLANS.includes(x.id) && (x.active || x.id === plan)).map((x) => <option key={x.id} value={x.id}>{x.name}, {rupees(x.month)}/mo</option>)}</select></label>
      <label>For<select className="ad-in" value={cycle} onChange={(e) => { setCycle(e.target.value as typeof cycle); setAmount(null) }}>
        <option value="month">1 month</option>{p?.quarter != null && <option value="quarter">3 months, {rupees(p.quarter)}</option>}{p?.year != null && <option value="year">1 year, {rupees(p.year)}</option>}<option value="custom">Till a date</option></select></label>
      {cycle === 'custom' && <label>Paid till<input className="ad-in" type="date" min={d.today} value={until} onChange={(e) => setUntil(e.target.value)} /></label>}
      <label>Discount code<select className="ad-in" value={code} onChange={(e) => { setCode(e.target.value); setAmount(null) }}><option value="">None</option>
        {d.discounts.map((x) => { const why = discountProblem(x, plan, d.today); return <option key={x.id} value={x.code} disabled={!!why}>{x.code}{why ? ` (${why})` : ''}</option> })}</select></label>
      <label>Amount received (₹)<input className="ad-in" inputMode="decimal" value={amount ?? String(auto / 100)} onChange={(e) => setAmount(e.target.value)} /></label>
      {extra && <label>Why less than {rupees(auto)}?<input className="ad-in" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. festival offer, old customer" /></label>}
      <label>Paid by<select className="ad-in" value={method} onChange={(e) => setMethod(e.target.value)}><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank">Bank transfer</option></select></label>
      <label>{method === 'cash' ? 'Cash given by' : 'Transaction number'}<input className="ad-in" value={ref} onChange={(e) => setRef(e.target.value)} /></label>
      <label>Paid on<input className="ad-in" type="date" max={d.today} value={paidOn} onChange={(e) => setPaidOn(e.target.value)} /></label>
      <label>Note (optional)<input className="ad-in" value={note} onChange={(e) => setNote(e.target.value)} /></label>
    </div>
    <p className="ad-meta">{list > 0 && `List price ${rupees(list)}. `}{s.sub?.plan === plan && !s.eff.in_grace ? `Adds to the current plan, after ${dd(s.sub.ends_on)}.` : 'Starts today.'} The shop gets the plan as soon as you save.</p>
    {miss && <p className="ad-meta">Still needed: {miss}.</p>}
    <div className="ad-acts"><button className="ad-b pri" disabled={!ok} onClick={submit}>Save payment {Number.isFinite(paise) && paise > 0 ? rupees(paise) : ''}</button></div>
  </>
}

// ---------------- Revenue ----------------
type Due = { store_id: string; code: string; name: string; phone: string | null; plan: string; cycle: string; ends_on: string; price: number; grace_until?: string }
type Rev = { mrr: number; month: Record<'subscription' | 'sponsor' | 'other' | 'bags', number>; by_plan: Record<string, number>; pilot: { stores: number; pilot_pro: number; paid_other: number }
  table: ({ m: string } & Record<'subscription' | 'sponsor' | 'other' | 'bags', number>)[]; due7: Due[]; grace: Due[]; expired: Due[]; pay_upi: { vpa: string | null } | null }

export function Revenue({ act }: { act: Act }) {
  const r = useLoad<Rev>(() => call('revenue'))
  const [other, setOther] = useState({ amount: '', method: 'upi', note: '' })
  const csv = (what: 'payments' | 'subscriptions') => act(async () => {
    const rows = await call('money_rows', { what }) as Record<string, unknown>[]
    const cols = rows.length ? Object.keys(rows[0]) : ['empty']
    saveFile(`digi-udyog-${what}.csv`, [cols.join(','), ...rows.map((x) => cols.map((c) => csvCell(x[c])).join(','))].join('\n'))
  }, `${what} downloaded.`)
  return <Load s={r} rows={4}>{(d) => {
    const total = d.month.subscription + d.month.sponsor + d.month.other + d.month.bags
    const list = (title: string, rows: Due[], hint: string, verb: string) => <section className="ad-card ad-flush"><h2 className="ad-pad">{title} <small>{hint}</small></h2>
      {rows.length === 0 ? <p className="ad-empty">None.</p> : rows.map((x) => {
        const link = waLink(x.phone, reminderText({ shop: x.name, planName: x.plan, endsOn: x.ends_on, amountPaise: x.price, vpa: d.pay_upi?.vpa, graceUntil: x.grace_until }))
        return <div key={x.store_id + x.ends_on} className="ad-row"><b>{x.code}</b><span className="g">{x.name}<small>{x.plan}, {verb} {dd(x.ends_on)}{x.grace_until ? `, grace till ${dd(x.grace_until)}` : ''}</small></span>
          <span className="n">{rupees(x.price)}</span>{link ? <a className="ad-b" href={link} target="_blank" rel="noreferrer">WhatsApp reminder</a> : <span className="ad-meta">no phone</span>}</div>
      })}</section>
    return <>
      <div className="ad-kpis k3">
        <div className="ad-kpi"><span>Monthly recurring</span><b>{rupees(d.mrr)}</b><em>yearly plans counted as 1/12</em></div>
        <div className="ad-kpi"><span>Collected this month</span><b>{rupees(total)}</b><em>plans {rupees(d.month.subscription)}, bags {rupees(d.month.bags)}</em></div>
        <div className="ad-kpi"><span>Paying shops</span><b>{Object.values(d.by_plan).reduce((a, b) => a + b, 0)}</b><em>{Object.entries(d.by_plan).map(([k, n]) => `${k} ${n}`).join(', ') || 'none yet'}</em></div>
        <div className="ad-kpi"><span>Pilot shops</span><b>{d.pilot.stores}</b><em>{d.pilot.pilot_pro} on Pilot Plus, {d.pilot.paid_other} on Plus/Pro</em></div>
      </div>
      {list('Due in 7 days', d.due7, 'send a reminder', 'ends')}
      {list('In grace', d.grace, 'plan ended, still working', 'ended')}
      {list('Expired', d.expired, 'last 30 days', 'ended')}
      <section className="ad-card ad-flush"><h2 className="ad-pad">Last 12 months <small>voided payments left out, bags = delivered orders</small></h2>
        <div className="ad-th"><span>Month</span><span className="n">Plans</span><span className="n ad-hide">Sponsors</span><span className="n ad-hide">Other</span><span className="n">Bags</span></div>
        {d.table.map((x) => <div key={x.m} className="ad-row"><span className="g">{new Date(x.m).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
          <span className="n">{rupees(x.subscription)}</span><span className="n ad-hide">{rupees(x.sponsor)}</span><span className="n ad-hide">{rupees(x.other)}</span><span className="n">{rupees(x.bags)}</span></div>)}
      </section>
      <section className="ad-card"><h2>Other money in <small>not a plan or bags</small></h2>
        <div className="ad-inline">
          <label>Amount (₹)<input className="ad-in" inputMode="decimal" value={other.amount} onChange={(e) => setOther({ ...other, amount: e.target.value })} /></label>
          <label>Paid by<select className="ad-in" value={other.method} onChange={(e) => setOther({ ...other, method: e.target.value })}><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank">Bank</option></select></label>
          <label>What for<input className="ad-in" value={other.note} onChange={(e) => setOther({ ...other, note: e.target.value })} /></label>
          <button className="ad-b pri" disabled={!(toPaise(other.amount) > 0) || other.note.trim().length < 3} onClick={() => act(() => call('record_other_payment', { p: { source: 'other', amount_paise: toPaise(other.amount), method: other.method, note: other.note.trim() } }), 'Recorded.').then(() => { setOther({ amount: '', method: 'upi', note: '' }); r.silent() })}>Record</button>
        </div>
      </section>
      <div className="ad-acts"><button className="ad-b" onClick={() => csv('payments')}>Download payments (CSV)</button><button className="ad-b" onClick={() => csv('subscriptions')}>Download plans (CSV)</button></div>
    </>
  }}</Load>
}

// ---------------- Plans, discounts, settings ----------------
const LIMITS: [string, string][] = [['phones', 'Phones'], ['history_days', 'Days of history'], ['asks_day', 'Voice questions / day'], ['receipts_month', 'Receipts / month'], ['sarvam_min_month', 'Better hearing min / month'], ['ai_day', 'AI / day']]
// blank = no limit, for these two
const OPEN_LIMIT = ['history_days', 'asks_day']

export function Plans({ act }: { act: Act }) {
  const b = useLoad<Billing>(() => call('billing'))
  return <Load s={b} rows={4}>{(d) => <>
    <p className="ad-meta">Price changes apply to new payments only. Shops already paid keep their price till their date.</p>
    {d.plans.map((p) => <PlanCard key={p.id + p.month + p.year + JSON.stringify(p.limits) + p.active} p={p} act={act} reload={b.silent} />)}
    <Discounts list={d.discounts} plans={d.plans} act={act} reload={b.silent} />
    <SettingsCard s={d.settings} act={act} reload={b.silent} />
  </>}</Load>
}

function PlanCard({ p, act, reload }: { p: Plan; act: Act; reload: () => void }) {
  const [m, setM] = useState(String(p.month / 100)), [y, setY] = useState(p.year == null ? '' : String(p.year / 100)), [q, setQ] = useState(p.quarter == null ? '' : String(p.quarter / 100))
  const [lim, setLim] = useState<Record<string, string>>(Object.fromEntries(LIMITS.map(([k]) => [k, p.limits[k] == null ? (OPEN_LIMIT.includes(k) ? '' : '0') : String(p.limits[k])])))
  const save = () => act(() => call('plan_update', { id: p.id, p: { month: toPaise(m), quarter: q === '' ? null : toPaise(q), year: y === '' ? null : toPaise(y), limits: Object.fromEntries(LIMITS.map(([k]) => [k, lim[k] === '' && OPEN_LIMIT.includes(k) ? null : Number(lim[k]) || 0])) } }), `${p.name} saved.`).then(reload)
  return <section className="ad-card"><h2>{p.name} <small>{p.id}{p.active ? '' : ', hidden'}</small></h2>
    <div className="ad-form">
      <label>₹ / month<input className="ad-in" inputMode="decimal" value={m} disabled={p.id === 'free'} onChange={(e) => setM(e.target.value)} /></label>
      <label>₹ / 3 months (blank = none)<input className="ad-in" inputMode="decimal" value={q} disabled={p.id === 'free'} onChange={(e) => setQ(e.target.value)} /></label>
      <label>₹ / year (blank = none)<input className="ad-in" inputMode="decimal" value={y} disabled={p.id === 'free'} onChange={(e) => setY(e.target.value)} /></label>
      {LIMITS.map(([k, label]) => <label key={k}>{label}{OPEN_LIMIT.includes(k) ? ' (blank = all)' : ''}<input className="ad-in" inputMode="numeric" value={lim[k]} onChange={(e) => setLim({ ...lim, [k]: e.target.value.replace(/\D/g, '') })} /></label>)}
    </div>
    <p className="ad-meta">{p.features.length ? p.features.map((f) => f.replace(/_/g, ' ')).join(', ') : 'Basic features only'}</p>
    <div className="ad-acts"><button className="ad-b pri" disabled={!(toPaise(m) >= 0) || (y !== '' && !(toPaise(y) >= 0)) || (q !== '' && !(toPaise(q) >= 0))} onClick={save}>Save</button>
      {p.id !== 'free' && <button className="ad-b" onClick={() => act(() => call('plan_update', { id: p.id, p: { active: !p.active } }), p.active ? `${p.name} hidden from shops.` : `${p.name} shown to shops.`).then(reload)}>{p.active ? 'Hide from shops' : 'Show to shops'}</button>}</div>
  </section>
}

function Discounts({ list, plans, act, reload }: { list: Discount[]; plans: Plan[]; act: Act; reload: () => void }) {
  const [f, setF] = useState({ code: '', kind: 'percent', value: '', plans: 'plus,pro', to: '', note: '' })
  const val = f.kind === 'percent' ? Number(f.value) : toPaise(f.value)
  const ok = /^[A-Z0-9_-]{2,30}$/.test(f.code) && Number.isFinite(val) && val > 0 && (f.kind !== 'percent' || val <= 100)
  return <section className="ad-card ad-flush"><h2 className="ad-pad">Discount codes <small>you can also type any lower amount when recording a payment</small></h2>
    {list.map((x) => <div key={x.id} className="ad-row"><b>{x.code}</b><span className="g">{x.kind === 'percent' ? `${x.value}% off` : `${rupees(x.value)} off`}, {x.plan_ids.join(', ') || 'any plan'}{x.first_cycle_only ? ', first payment only' : ''}
      <small>{x.valid_from || x.valid_to ? `${x.valid_from ?? '…'} to ${x.valid_to ?? '…'}` : 'no dates'}, used {x.used ?? 0}{x.max_uses != null ? ` of ${x.max_uses}` : ''}{x.note ? `, ${x.note}` : ''}</small></span>
      <button className="ad-b" onClick={() => act(() => call('discount_upsert', { p: { id: x.id, active: !x.active } }), `${x.code} ${x.active ? 'off' : 'on'}.`).then(reload)}>{x.active ? 'Turn off' : 'Turn on'}</button></div>)}
    <div className="ad-pad"><div className="ad-form">
      <label>New code<input className="ad-in" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })} /></label>
      <label>Type<select className="ad-in" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="percent">% off</option><option value="flat">₹ off</option></select></label>
      <label>{f.kind === 'percent' ? 'Percent' : 'Rupees'}<input className="ad-in" inputMode="decimal" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></label>
      <label>Plans (comma, blank = any)<input className="ad-in" value={f.plans} onChange={(e) => setF({ ...f, plans: e.target.value })} placeholder={plans.filter((p) => p.month > 0).map((p) => p.id).join(',')} /></label>
      <label>Valid till (optional)<input className="ad-in" type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
      <label>Note<input className="ad-in" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
    </div>
    <div className="ad-acts"><button className="ad-b pri" disabled={!ok} onClick={() => act(() => call('discount_upsert', { p: { code: f.code, kind: f.kind, value: val, plan_ids: f.plans.split(',').map((s) => s.trim()).filter(Boolean), valid_to: f.to || null, note: f.note } }), `${f.code} added.`).then(() => { setF({ code: '', kind: 'percent', value: '', plans: 'plus,pro', to: '', note: '' }); reload() })}>Add code</button></div></div>
  </section>
}

function SettingsCard({ s, act, reload }: { s: Settings; act: Act; reload: () => void }) {
  const [cn, setCn] = useState(s.contact?.name ?? ''), [cp, setCp] = useState(s.contact?.phone ?? '')
  const [vpa, setVpa] = useState(s.pay_upi?.vpa ?? ''), [vn, setVn] = useState(s.pay_upi?.name ?? '')
  return <section className="ad-card"><h2>Contact and payment <small>shown to shops on their Plans screen</small></h2>
    <div className="ad-form">
      <label>Your name<input className="ad-in" value={cn} onChange={(e) => setCn(e.target.value)} /></label>
      <label>Your phone (10 digits)<input className="ad-in" inputMode="tel" maxLength={10} value={cp} onChange={(e) => setCp(e.target.value.replace(/\D/g, ''))} /></label>
    </div>
    <div className="ad-acts"><button className="ad-b pri" disabled={!/^[6-9]\d{9}$/.test(cp)} onClick={() => act(() => call('settings_set', { key: 'contact', value: { name: cn.trim() || null, phone: cp } }), 'Contact saved.').then(reload)}>Save contact</button></div>
    <div className="ad-form" style={{ marginTop: 16 }}>
      <label>UPI ID for reminders<input className="ad-in" value={vpa} onChange={(e) => setVpa(e.target.value.trim())} placeholder="name@bank" /></label>
      <label>Name on UPI<input className="ad-in" value={vn} onChange={(e) => setVn(e.target.value)} /></label>
    </div>
    <div className="ad-acts"><button className="ad-b pri" disabled={!/^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$/.test(vpa)} onClick={() => act(() => call('settings_set', { key: 'pay_upi', value: { vpa, name: vn.trim() || null } }), 'UPI saved.').then(reload)}>Save UPI</button></div>
  </section>
}

// ---------------- Pilot ----------------
type PilotRowFull = { id: string; code: string; name: string; cluster: string | null; eff: Eff; bill_days: number; bills: number; stock_weeks: number; stock_counts: number; receipts: number; first_bill: string | null }

export function Pilot() {
  const p = useLoad<PilotRowFull[]>(() => call('pilot'))
  return <Load s={p} rows={4}>{(rows) => rows.length === 0
    ? <p className="ad-empty">No pilot shops yet. Open a shop in Billing and press "Add to pilot".</p>
    : <>
      <p className="ad-meta">Regular use = all four ticks. Last 30 days. {rows.filter((r) => pilotChecks(r).regular).length} of {rows.length} shops there.</p>
      <section className="ad-card ad-flush">{rows.map((r) => { const c = pilotChecks(r); return <div key={r.id} className="ad-order">
        <div className="ad-oh"><b>{r.code}</b><span className="g">{r.name}<small>{r.cluster ?? 'no cluster'}, {r.eff.plan.replace('_', ' ')}, {r.receipts} receipts read</small></span>
          {c.regular ? <span className="ad-pill p-paid">Regular use</span> : <span className="ad-pill p-free">{c.checks.filter((x) => x.ok).length} of 4</span>}</div>
        <div className="ad-ol">{c.checks.map((x) => <span key={x.label}>{x.ok ? '✓' : '·'} {x.label}: <b>{x.got}</b></span>)}</div>
      </div> })}</section>
    </>}</Load>
}
