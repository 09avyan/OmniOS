import { useState } from 'react'
import { call, csvCell, num, saveFile, useLoad, type Act } from '../admin/core'
import { STATUS_ORDER, discountProblem, payMissing, pilotChecks, priceAfter, reminderText, rupees, statusOf, toPaise, type Discount, type Eff, type PilotRow, type Status } from '../admin/moneyLogic'
import { Facts, Head, Load, None, Reach, Sec, Sure, Tabs, day, many, when } from './parts'

// Money: who has to pay, what came in, prices, pilot shops. Every change goes through an admin_* SQL function that writes audit_log (migration 0034).
type PlanT = { id: string; name: string; month: number; quarter: number | null; year: number | null; limits: Record<string, number | undefined>; features: string[]; active: boolean }
type Store = { id: string; code: string; name: string; area: string | null; city: string | null; pincode: string | null; phone: string | null; is_pilot: boolean; cluster: string | null; eff: Eff
  sub: { plan: string; ends_on: string; grace_days: number } | null; last_sub: { plan: string; ends_on: string } | null; request: { id: string; plan: string; cycle: string; at: string } | null; last_paid: string | null
  trial: { starts_on: string; ends_on: string } | null; good_days: number | null; bills7: number }
type Paid = { id: string; store_id: string | null; store: string | null; source: string; amount: number; method: string; reference: string | null; paid_on: string; receipt_no: string }
type Settings = { contact?: { name: string | null; phone: string | null }; pay_upi?: { vpa: string | null; name: string | null } }
type Billing = { today: string; stores: Store[]; plans: PlanT[]; discounts: Discount[]; settings: Settings; payments: Paid[] }

const CYCLE: Record<string, string> = { month: 'by the month', quarter: 'for 3 months', year: 'for a year' }
const PAID_PLANS = ['plus', 'pro', 'pilot_pro'], GOOD_DAYS = 14 // busy days that open the free week
const HOW: Record<string, string> = { upi: 'UPI', cash: 'Cash', bank: 'Bank' }
const SAY: Record<Status, string> = { paid: 'Paid', due7: 'Due this week', grace: 'Late', expired: 'Stopped paying', free: 'Free', pilot: 'Pilot', trial: 'Free week' }
const planName = (d: Billing, id: string) => d.plans.find((p) => p.id === id)?.name ?? id
const stOf = (s: Store, d: Billing) => statusOf(s.eff, s.last_sub?.ends_on ?? null, d.today)
const priceOf = (s: Store, d: Billing) => d.plans.find((p) => p.id === (s.sub?.plan ?? s.last_sub?.plan))?.month ?? 0
const useBilling = () => useLoad<Billing>(() => call('billing'))
const How = ({ v, set }: { v: string; set: (v: string) => void }) => <label>Paid by<select value={v} onChange={(e) => set(e.target.value)}><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank">Bank transfer</option></select></label>

// ---------------- To collect ----------------
export function Collect({ act, go }: { act: Act; go: (to: string) => void }) {
  const b = useBilling(), [f, setF] = useState<Status | 'all'>('all')
  return <Load s={b} rows={8}>{(d) => {
    const rows = d.stores.map((s) => ({ s, st: stOf(s, d) })), of = (...k: Status[]) => rows.filter((r) => k.includes(r.st))
    const due = of('grace', 'due7').sort((a, b) => (a.s.eff.ends_on ?? '').localeCompare(b.s.eff.ends_on ?? '')), gone = of('expired'), asked = rows.filter((r) => r.s.request)
    const near = [...of('trial'), ...of('pilot').filter((r) => !r.s.request && !r.s.trial && (r.s.good_days ?? 0) >= 7).sort((a, b) => (b.s.good_days ?? 0) - (a.s.good_days ?? 0))]
    const got = d.payments.filter((p) => p.paid_on.slice(0, 7) === d.today.slice(0, 7)), sum = due.reduce((a, r) => a + priceOf(r.s, d), 0)
    const message = (s: Store) => { const ends = s.sub?.ends_on ?? s.last_sub?.ends_on, plan = s.sub?.plan ?? s.last_sub?.plan ?? 'pilot_pro'
      return !ends ? '' : reminderText({ shop: s.name, planName: planName(d, plan), endsOn: ends, amountPaise: priceOf(s, d), vpa: d.settings.pay_upi?.vpa, graceUntil: s.eff.in_grace && s.sub ? new Date(Date.parse(ends + 'T00:00:00Z') + s.sub.grace_days * 864e5).toISOString().slice(0, 10) : null }) }
    const Line = ({ s, what, late, amount }: { s: Store; what: string; late?: boolean; amount?: number }) => <tr>
      <td><a className="name" href={`#/shop/${s.id}`}>{s.name}</a><span className={`sub ${late ? 'hot' : ''}`}>{what}, {many(s.bills7, 'bill')} this week</span></td>
      <td className="n">{amount != null && rupees(amount)}</td><td className="r"><Reach phone={s.phone} name={s.name} say={message(s)} /><button className="b" onClick={() => go(`shop/${s.id}/plan`)}>Record payment</button></td></tr>
    const list = rows.filter((r) => f === 'all' || r.st === f).sort((a, b) => STATUS_ORDER.indexOf(a.st) - STATUS_ORDER.indexOf(b.st))
    return <>
      <Head part title="To collect" say={<>{due.length > 0 ? <><b>{rupees(sum)}</b> to collect from {many(due.length, 'shop')}. </> : 'Nothing to collect now. '}<b>{rupees(got.reduce((a, p) => a + p.amount, 0))}</b> received this month in {many(got.length, 'payment')}.</>} />
      {due.length > 0 ? <table className="t stack"><tbody>{due.map(({ s, st }) => <Line key={s.id} s={s} late={st === 'grace'} what={st === 'grace' ? `Plan ended ${day(s.eff.ends_on)}` : `Plan ends ${day(s.eff.ends_on)}`} amount={priceOf(s, d)} />)}</tbody></table> : <None>Nothing falls due in the next 7 days.</None>}
      {asked.length > 0 && <Sec title="Asked for a plan" note="Call them, then record the payment."><table className="t stack"><tbody>{asked.map(({ s }) => <tr key={s.id}><td><a className="name" href={`#/shop/${s.id}`}>{s.name}</a><span className="sub">{planName(d, s.request!.plan)} {CYCLE[s.request!.cycle] ?? ''}, asked {when(s.request!.at)}</span></td>
        <td className="r"><Reach phone={s.phone} name={s.name} /><button className="b" onClick={() => go(`shop/${s.id}/plan`)}>Record payment</button><button className="b" onClick={() => act(() => call('request_close', { id: s.request!.id, status: 'dropped' }), 'Request closed.').then(b.silent)}>Not now</button></td></tr>)}</tbody></table></Sec>}
      {near.length > 0 && <Sec title="Good time to call" note={`On the free week, or close to it. ${GOOD_DAYS} busy days open the free week.`}><table className="t stack"><tbody>{near.map(({ s, st }) => <Line key={s.id} s={s} what={st === 'trial' ? `Free week ends ${day(s.eff.ends_on)}` : (s.good_days ?? 0) >= GOOD_DAYS ? 'Ready for the free week' : `${s.good_days} of ${GOOD_DAYS} busy days`} />)}</tbody></table></Sec>}
      {gone.length > 0 && <Sec title="Stopped paying" note="In the last 30 days."><table className="t stack"><tbody>{gone.map(({ s }) => <Line key={s.id} s={s} what={`Plan ended ${day(s.last_sub?.ends_on)}`} amount={priceOf(s, d)} />)}</tbody></table></Sec>}
      <Sec title="Every shop’s plan">
        <Tabs label="Which plans" v={f} set={setF} opts={[['all', 'All', rows.length], ...STATUS_ORDER.filter((k) => of(k).length > 0).map((k) => [k, SAY[k], of(k).length] as const)]} />
        <table className="t tap"><thead><tr><th>Shop</th><th>Plan</th><th className="w">Paid till</th><th className="w">Last paid</th></tr></thead><tbody>{list.map(({ s, st }) => <tr key={s.id} onClick={() => go(`shop/${s.id}/plan`)}>
          <td><button className="name" onClick={(e) => { e.stopPropagation(); go(`shop/${s.id}/plan`) }}>{s.name}</button><span className="sub">{[s.code, s.cluster, s.city].filter(Boolean).join(', ')}</span></td>
          <td>{planName(d, s.eff.plan)}{SAY[st] !== planName(d, s.eff.plan) && <span className={`sub ${st === 'grace' || st === 'expired' ? 'hot' : ''}`}>{SAY[st]}</span>}</td><td className="w">{day(s.eff.ends_on)}</td><td className="w">{day(s.last_paid)}</td></tr>)}</tbody></table>
      </Sec>
      <Sec title="Payments received" note="This month and last.">{d.payments.length === 0 ? <None>No payments yet.</None> : <table className="t"><tbody>{d.payments.slice(0, 40).map((p) => <tr key={p.id}><td>{p.store_id ? <a className="name" href={`#/shop/${p.store_id}/plan`}>{p.store}</a> : p.source}<span className="sub">{HOW[p.method] ?? p.method} {p.reference}, receipt {p.receipt_no}</span></td><td className="nw">{day(p.paid_on)}</td><td className="n">{rupees(p.amount)}</td></tr>)}</tbody></table>}</Sec>
    </> }}</Load>
}

// ---------------- One shop's plan (on the shop's page) ----------------
type Pay = { id: string; receipt_no: string; paid_on: string; amount_paise: number; method: string; reference: string | null; note: string | null; voided: boolean; void_reason: string | null; received_by: string }
type StoreBill = { usage: Record<string, number>; payments: Pay[]; audit: { at: string; who: string; action: string }[] }

export function Plan({ id, act }: { id: string; act: Act }) {
  const b = useBilling()
  return <Load s={b} rows={7}>{(d) => { const s = d.stores.find((x) => x.id === id); return s ? <PlanOf key={s.id} s={s} d={d} act={act} reload={b.silent} /> : <None>Shop not found.</None> }}</Load>
}
function PlanOf({ s, d, act, reload }: { s: Store; d: Billing; act: Act; reload: () => void }) {
  const h = useLoad<StoreBill>(() => call('store_billing', { store_id: s.id }), [s.id]), done = () => { reload(); h.silent() }
  const st = stOf(s, d), name = planName(d, s.eff.plan)
  const [days, setDays] = useState('7'), [city, setCity] = useState(s.city ?? ''), [pin, setPin] = useState(s.pincode ?? ''), [cluster, setCluster] = useState(s.cluster ?? '')
  return <div className="two">
    <div>
      {s.request && <p className="note">Asked for {planName(d, s.request.plan)} {CYCLE[s.request.cycle] ?? ''} {when(s.request.at)}.</p>}
      <Sec title="Record a payment"><PayForm key={s.eff.ends_on ?? ''} s={s} d={d} act={act} done={done} /></Sec>
      <Sec title="Payments"><Load s={h} rows={3}>{(x) => x.payments.length === 0 ? <None>None yet.</None> : <table className="t stack"><tbody>{x.payments.map((p) => <tr key={p.id} className={p.voided ? 'off' : ''}><td>{day(p.paid_on)}, {HOW[p.method] ?? p.method} {p.reference}<span className="sub">Receipt {p.receipt_no}. {p.voided ? `Cancelled: ${p.void_reason}` : p.note || `Taken by ${p.received_by}`}</span></td><td className="n">{rupees(p.amount_paise)}</td>
        <td className="r">{!p.voided && <Sure label="Cancel it" ask="Takes this payment out of the income. The paid-till date stays; move it on the right if needed." why="Why?" yes="Cancel payment" run={(reason) => act(() => call('void_payment', { id: p.id, reason }), 'Payment cancelled.').then(done)} />}</td></tr>)}</tbody></table>}</Load></Sec>
    </div>
    <div>
      <Sec title="Plan now"><Facts rows={[['Plan', name], SAY[st] !== name && ['Status', <span className={st === 'grace' || st === 'expired' ? 'hot' : ''}>{SAY[st]}</span>], !!s.eff.ends_on && [s.eff.in_grace ? 'Ended' : 'Paid till', day(s.eff.ends_on)], s.trial && ['Free week', `${day(s.trial.starts_on)} to ${day(s.trial.ends_on)}`], !s.sub && !s.trial && s.good_days != null && ['Busy days', `${Math.min(s.good_days, GOOD_DAYS)} of ${GOOD_DAYS}`]]} />
        {s.sub && <><form className="line" onSubmit={(e) => { e.preventDefault(); void act(() => call('extend', { store_id: s.id, days: Number(days) }), `Paid-till date moved by ${days} days.`).then(done) }}><label>Move the date by (days)<input inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/[^\d-]/g, ''))} /></label><button className="b" disabled={!Number(days)}>Move</button></form>
          <Sure label="Stop the paid plan" ask={`${s.name} goes back to ${s.is_pilot ? 'Pilot' : 'Free'} right away.`} yes="Stop the plan" run={() => act(() => call('set_plan', { p: { store_id: s.id, plan_id: 'free' } }), 'Paid plan stopped.').then(done)} /></>}</Sec>
      <Sec title="Used this month"><Load s={h} rows={2}>{(x) => <Facts rows={[['Supplier bills read', x.usage.receipts ?? 0], ['Better hearing', `${Math.round((x.usage.sarvam_sec ?? 0) / 60)} min`], ['Questions today', x.usage.ai_today ?? 0], ['Phones', x.usage.phones ?? 0]]} />}</Load></Sec>
      <Sec title="Pilot and place">
        {s.is_pilot ? <><Facts rows={[['Pilot group', cluster || 'None']]} /><Sure label="Take out of pilot" ask={`${s.name} loses the pilot plan and its price.`} yes="Take out" run={() => act(() => call('mark_pilot', { p: { ids: [s.id], on: false, cluster } }), 'Taken out of the pilot.').then(done)} /></>
          : <form className="line" onSubmit={(e) => { e.preventDefault(); void act(() => call('mark_pilot', { p: { ids: [s.id], on: true, cluster } }), 'Added to the pilot.').then(done) }}><label>Group, such as a market<input value={cluster} onChange={(e) => setCluster(e.target.value)} /></label><button className="b">Add to pilot</button></form>}
        <form className="line" onSubmit={(e) => { e.preventDefault(); void act(() => call('store_place', { p: { store_id: s.id, city, pincode: pin } }), 'Place saved.').then(done) }}><label>City<input value={city} onChange={(e) => setCity(e.target.value)} /></label><label>Postal code<input inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label><button className="b" disabled={pin !== '' && !/^[1-9]\d{5}$/.test(pin)}>Save place</button></form></Sec>
      <Sec title="Changes made"><Load s={h} rows={2}>{(x) => x.audit.length === 0 ? <None>None yet.</None> : <table className="t"><tbody>{x.audit.slice(0, 12).map((a, i) => <tr key={i}><td>{a.action.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())}<span className="sub">{a.who}</span></td><td className="n">{when(a.at)}</td></tr>)}</tbody></table>}</Load></Sec>
    </div>
  </div>
}
function PayForm({ s, d, act, done }: { s: Store; d: Billing; act: Act; done: () => void }) {
  const want = s.request?.plan && PAID_PLANS.includes(s.request.plan) ? s.request.plan : s.sub?.plan ?? (s.is_pilot ? 'pilot_pro' : 'plus')
  const [plan, setPlan] = useState(want), [cycle, setCycle] = useState<'month' | 'quarter' | 'year' | 'custom'>((['quarter', 'year'] as const).find((c) => c === s.request?.cycle) ?? 'month')
  const [until, setUntil] = useState(''), [code, setCode] = useState(''), [amount, setAmount] = useState<string | null>(null), [why, setWhy] = useState('')
  const [method, setMethod] = useState('upi'), [ref, setRef] = useState(''), [paidOn, setPaidOn] = useState(d.today), [note, setNote] = useState(''), [busy, setBusy] = useState(false)
  const p = d.plans.find((x) => x.id === plan), list = !p || cycle === 'custom' ? 0 : cycle === 'year' ? p.year ?? p.month * 12 : cycle === 'quarter' ? p.quarter ?? p.month * 3 : p.month
  const auto = priceAfter(list, d.discounts.find((x) => x.code === code)), paise = amount == null ? auto : toPaise(amount), less = list > 0 && paise < auto
  const miss = payMissing({ paise, cycle, until, reference: ref, paidOn, method, short: less, why })
  const save = async () => { setBusy(true); let ok = false
    await act(async () => { await call('record_payment', { p: { store_id: s.id, plan_id: plan, cycle, until: cycle === 'custom' ? until : null, amount_paise: paise, list_paise: list || null, discount_code: code || null, discount_note: less ? why.trim() : null, method, reference: ref.trim(), paid_on: paidOn, note: note.trim() } }); ok = true }, `${rupees(paise)} recorded. ${s.name} is on ${p?.name}.`)
    setBusy(false); if (ok) { setRef(''); setNote(''); setAmount(null); setWhy(''); done() } }
  return <form className="form" onSubmit={(e) => { e.preventDefault(); if (p && !miss && !busy) void save() }}>
    <label className="wide">Plan<select value={plan} onChange={(e) => { setPlan(e.target.value); setAmount(null) }}>{d.plans.filter((x) => PAID_PLANS.includes(x.id) && (x.active || x.id === plan)).map((x) => <option key={x.id} value={x.id}>{x.name}, {rupees(x.month)} a month</option>)}</select></label>
    <label>For<select value={cycle} onChange={(e) => { setCycle(e.target.value as typeof cycle); setAmount(null) }}><option value="month">1 month</option>{p?.quarter != null && <option value="quarter">3 months, {rupees(p.quarter)}</option>}{p?.year != null && <option value="year">1 year, {rupees(p.year)}</option>}<option value="custom">Till a date</option></select></label>
    {cycle === 'custom' && <label>Paid till<input type="date" min={d.today} value={until} onChange={(e) => setUntil(e.target.value)} /></label>}
    <label>Amount received, ₹<input inputMode="decimal" value={amount ?? String(auto / 100)} onChange={(e) => setAmount(e.target.value)} /></label>
    <label>Discount code<select value={code} onChange={(e) => { setCode(e.target.value); setAmount(null) }}><option value="">None</option>{d.discounts.map((x) => { const no = discountProblem(x, plan, d.today); return <option key={x.id} value={x.code} disabled={!!no}>{x.code}{no ? ` (${no})` : ''}</option> })}</select></label>
    {less && <label className="wide">Why less than {rupees(auto)}?<input value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Festival offer, old customer" /></label>}
    <How v={method} set={setMethod} />
    <label>{method === 'cash' ? 'Who gave the cash' : 'Transaction number'}<input value={ref} onChange={(e) => setRef(e.target.value)} /></label>
    <label>Paid on<input type="date" max={d.today} value={paidOn} onChange={(e) => setPaidOn(e.target.value)} /></label>
    <label>Note, if any<input value={note} onChange={(e) => setNote(e.target.value)} /></label>
    <div className="end"><button className="b go" disabled={!p || !!miss || busy}>{busy ? 'Saving…' : `Save payment${paise > 0 ? ` of ${rupees(paise)}` : ''}`}</button>
      <p>{miss ? `Still needed: ${miss}. ` : ''}{s.sub?.plan === plan && !s.eff.in_grace ? `This is added after ${day(s.sub.ends_on)}.` : 'The plan starts today.'}</p></div>
  </form>
}

// ---------------- Income ----------------
type Src = 'subscription' | 'sponsor' | 'other' | 'bags'
type Rev = { mrr: number; month: Record<Src, number>; by_plan: Record<string, number>; pilot: { stores: number; pilot_pro: number; paid_other: number }; table: ({ m: string } & Record<Src, number>)[] }
const NAMES: Record<string, string> = { plus: 'Plus', pro: 'Pro', pilot_pro: 'Pilot Plus' }
export function Income({ act }: { act: Act }) {
  const r = useLoad<Rev>(() => call('revenue')), [o, setO] = useState({ amount: '', method: 'upi', note: '' })
  const total = (x: Record<Src, number>) => num(x.subscription) + num(x.sponsor) + num(x.other) + num(x.bags)
  const amt = (p: number) => (num(p) ? rupees(num(p)) : '–')
  return <Load s={r} rows={8}>{(d) => { const paying = Object.values(d.by_plan).reduce((a, b) => a + num(b), 0)
    return <>
      <Head part title="Income" say={<><b>{rupees(total(d.month))}</b> received this month. Plans bring in <b>{rupees(d.mrr)}</b> a month from {many(paying, 'paying shop')}.</>} />
      <div className="two">
        <Sec title="Month by month" note="Bags count once they are delivered. Cancelled payments are left out."><table className="t"><thead><tr><th>Month</th><th className="n">Plans</th><th className="n">Bags</th><th className="n w">Adverts</th><th className="n w">Other</th><th className="n">Total</th></tr></thead>
          <tbody>{d.table.filter((_, i, all) => i < 3 || all.slice(i).some((y) => total(y) > 0)).map((x) => <tr key={x.m}><td>{new Date(x.m).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</td><td className="n">{amt(x.subscription)}</td><td className="n">{amt(x.bags)}</td><td className="n w">{amt(x.sponsor)}</td><td className="n w">{amt(x.other)}</td><td className="n"><b>{amt(total(x))}</b></td></tr>)}</tbody></table></Sec>
        <div>
          <Sec title="Who pays"><Facts rows={[...Object.entries(d.by_plan).map(([k, n]) => [`On ${NAMES[k] ?? k}`, n] as const), ['Pilot shops', d.pilot.stores], ['Pilot shops that pay', num(d.pilot.pilot_pro) + num(d.pilot.paid_other)]]} /></Sec>
          <Sec title="Other money received" note="Anything that is not a plan, bags or an advert."><form className="form one" onSubmit={(e) => { e.preventDefault(); void act(() => call('record_other_payment', { p: { source: 'other', amount_paise: toPaise(o.amount), method: o.method, note: o.note.trim() } }), 'Recorded.').then(() => { setO({ amount: '', method: 'upi', note: '' }); r.silent() }) }}>
            <label>Amount, ₹<input inputMode="decimal" value={o.amount} onChange={(e) => setO({ ...o, amount: e.target.value })} /></label><How v={o.method} set={(method) => setO({ ...o, method })} /><label>What for<input value={o.note} onChange={(e) => setO({ ...o, note: e.target.value })} /></label>
            <div className="end"><button className="b" disabled={!(toPaise(o.amount) > 0) || o.note.trim().length < 3}>Record</button></div></form></Sec>
        </div>
      </div>
    </> }}</Load>
}
export const moneyCsv = (act: Act, what: 'payments' | 'subscriptions') => act(async () => {
  const rows = await call('money_rows', { what }) as Record<string, unknown>[], cols = rows.length ? Object.keys(rows[0]) : ['empty']
  saveFile(`digi-udyog-${what}.csv`, [cols.join(','), ...rows.map((x) => cols.map((c) => csvCell(x[c])).join(','))].join('\n'))
}, 'Downloaded.')

// ---------------- Plans and prices ----------------
const LIMITS: [string, string][] = [['phones', 'Owner’s phones'], ['staff', 'Delivery staff accounts'], ['history_days', 'Days of old bills'], ['asks_day', 'Spoken questions a day'], ['receipts_month', 'Supplier bills read a month'], ['sarvam_min_month', 'Better hearing, minutes a month'], ['ai_day', 'AI answers a day']]
const OPEN = ['history_days', 'asks_day'] // empty = no limit, for these two
type Draft = { month: string; quarter: string; year: string } & Record<string, string>
const draft = (p: PlanT): Draft => ({ month: String(p.month / 100), quarter: p.quarter == null ? '' : String(p.quarter / 100), year: p.year == null ? '' : String(p.year / 100), ...Object.fromEntries(LIMITS.map(([k]) => [k, p.limits[k] == null ? '' : String(p.limits[k])])) })

export function Prices({ act }: { act: Act }) {
  const b = useBilling()
  return <Load s={b} rows={9}>{(d) => <><Head part title="Plans and prices" say="A new price applies to new payments. A shop that has already paid keeps its price till its date." />
    <Sheet key={JSON.stringify(d.plans)} plans={d.plans} act={act} reload={b.silent} />
    <Codes list={d.discounts} plans={d.plans} act={act} reload={b.silent} />
    <Mine s={d.settings} act={act} reload={b.silent} /></>}</Load>
}
// The price list as one sheet: a column for each plan, a row for each price or limit.
function Sheet({ plans, act, reload }: { plans: PlanT[]; act: Act; reload: () => void }) {
  const [f, setF] = useState(() => Object.fromEntries(plans.map((p) => [p.id, draft(p)])))
  const rows: [string, string][] = [['month', '₹ a month'], ['quarter', '₹ for 3 months'], ['year', '₹ for a year'], ...LIMITS], money = (k: string) => k === 'month' || k === 'quarter' || k === 'year'
  const dirty = (p: PlanT) => JSON.stringify(f[p.id]) !== JSON.stringify(draft(p)), good = (x: Draft) => toPaise(x.month || 'x') >= 0 && (x.quarter === '' || toPaise(x.quarter) >= 0) && (x.year === '' || toPaise(x.year) >= 0)
  const save = (p: PlanT) => { const x = f[p.id]; return act(() => call('plan_update', { id: p.id, p: { month: toPaise(x.month), quarter: x.quarter === '' ? null : toPaise(x.quarter), year: x.year === '' ? null : toPaise(x.year), limits: Object.fromEntries(LIMITS.map(([k]) => [k, x[k] === '' && OPEN.includes(k) ? null : Number(x[k]) || 0])) } }), `${p.name} saved.`).then(reload) }
  return <div className="slide"><table className="t sheet"><thead><tr><th />{plans.map((p) => <th key={p.id}>{p.name}{!p.active && <span className="sub">Hidden</span>}</th>)}</tr></thead>
    <tbody>{rows.map(([k, l]) => <tr key={k}><th scope="row">{l}</th>{plans.map((p) => <td key={p.id}><input inputMode={money(k) ? 'decimal' : 'numeric'} aria-label={`${p.name}: ${l}`} disabled={p.id === 'free' && money(k)} placeholder={OPEN.includes(k) ? 'No limit' : money(k) ? '–' : '0'} value={f[p.id][k]}
      onChange={(e) => setF({ ...f, [p.id]: { ...f[p.id], [k]: e.target.value.replace(money(k) ? /[^\d.]/g : /\D/g, '') } })} /></td>)}</tr>)}
      <tr><th />{plans.map((p) => <td key={p.id}><button className={`b ${dirty(p) ? 'go' : ''}`} disabled={!dirty(p) || !good(f[p.id])} onClick={() => save(p)}>Save</button>{p.id !== 'free' && <button className="link" onClick={() => act(() => call('plan_update', { id: p.id, p: { active: !p.active } }), p.active ? `Shops no longer see ${p.name}.` : `Shops now see ${p.name}.`).then(reload)}>{p.active ? 'Hide' : 'Show'}</button>}</td>)}</tr></tbody></table></div>
}
function Codes({ list, plans, act, reload }: { list: Discount[]; plans: PlanT[]; act: Act; reload: () => void }) {
  const blank = { code: '', kind: 'percent', value: '', plans: ['plus', 'pro'], to: '', note: '' }, [f, setF] = useState(blank)
  const val = f.kind === 'percent' ? Number(f.value) : toPaise(f.value), ok = /^[A-Z0-9_-]{2,30}$/.test(f.code) && Number.isFinite(val) && val > 0 && (f.kind !== 'percent' || val <= 100)
  const nm = (id: string) => plans.find((p) => p.id === id)?.name ?? id
  return <Sec title="Discount codes" note="You can also just type a lower amount when you record a payment.">
    {list.length > 0 && <table className="t"><tbody>{list.map((x) => <tr key={x.id} className={x.active ? '' : 'off'}><td>{x.code}<span className="sub">{[x.kind === 'percent' ? `${x.value}% off` : `${rupees(x.value)} off`, x.plan_ids.map(nm).join(', ') || 'any plan', x.first_cycle_only && 'first payment only', x.valid_to && `till ${day(x.valid_to)}`, x.note].filter(Boolean).join(', ')}</span></td><td className="w">Used {x.used ?? 0}{x.max_uses != null ? ` of ${x.max_uses}` : ''}</td>
      <td className="r"><button className="b" onClick={() => act(() => call('discount_upsert', { p: { id: x.id, active: !x.active } }), `${x.code} is ${x.active ? 'off' : 'on'}.`).then(reload)}>{x.active ? 'Turn off' : 'Turn on'}</button></td></tr>)}</tbody></table>}
    <form className="form" onSubmit={(e) => { e.preventDefault(); void act(() => call('discount_upsert', { p: { code: f.code, kind: f.kind, value: val, plan_ids: f.plans, valid_to: f.to || null, note: f.note } }), `${f.code} added.`).then(() => { setF(blank); reload() }) }}>
      <label>New code<input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })} /></label>
      <label>Takes off<select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="percent">A percentage</option><option value="flat">Rupees</option></select></label>
      <label>{f.kind === 'percent' ? 'Percent' : 'Rupees'}<input inputMode="decimal" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></label>
      <label>Last day, if any<input type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
      <fieldset className="wide"><legend>For</legend>{plans.filter((p) => p.month > 0).map((p) => <label key={p.id} className="tick"><input type="checkbox" checked={f.plans.includes(p.id)} onChange={() => setF({ ...f, plans: f.plans.includes(p.id) ? f.plans.filter((x) => x !== p.id) : [...f.plans, p.id] })} />{p.name}</label>)}</fieldset>
      <label className="wide">Note, if any<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
      <div className="end"><button className="b" disabled={!ok}>Add code</button>{f.plans.length === 0 && <p>With nothing ticked it works on any plan.</p>}</div></form>
  </Sec>
}
function Mine({ s, act, reload }: { s: Settings; act: Act; reload: () => void }) {
  const [c, setC] = useState({ name: s.contact?.name ?? '', phone: s.contact?.phone ?? '' }), [u, setU] = useState({ vpa: s.pay_upi?.vpa ?? '', name: s.pay_upi?.name ?? '' })
  return <Sec title="How shops reach and pay you" note="Shops see this on their Plans screen and in payment reminders.">
    <form className="form" onSubmit={(e) => { e.preventDefault(); void act(() => call('settings_set', { key: 'contact', value: { name: c.name.trim() || null, phone: c.phone } }), 'Contact saved.').then(reload) }}><label>Your name<input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></label><label>Your phone<input inputMode="tel" maxLength={10} value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value.replace(/\D/g, '') })} /></label><div className="end"><button className="b" disabled={!/^[6-9]\d{9}$/.test(c.phone)}>Save contact</button></div></form>
    <form className="form" onSubmit={(e) => { e.preventDefault(); void act(() => call('settings_set', { key: 'pay_upi', value: { vpa: u.vpa, name: u.name.trim() || null } }), 'UPI saved.').then(reload) }}><label>UPI ID<input value={u.vpa} placeholder="name@bank" onChange={(e) => setU({ ...u, vpa: e.target.value.trim() })} /></label><label>Name on UPI<input value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} /></label><div className="end"><button className="b" disabled={!/^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$/.test(u.vpa)}>Save UPI</button></div></form>
  </Sec>
}

// ---------------- Pilot shops ----------------
type PilotFull = PilotRow & { id: string; name: string; cluster: string | null; eff: Eff; receipts: number }
export function Pilot({ open }: { open: (id: string) => void }) {
  const p = useLoad<PilotFull[]>(() => call('pilot'))
  return <Load s={p} rows={6}>{(rows) => { const done = rows.map((r) => ({ r, c: pilotChecks(r) })), heads = done[0]?.c.checks.map((x) => x.label) ?? []
    return <><Head part title="Pilot shops" say={rows.length ? <><b>{done.filter((x) => x.c.regular).length} of {rows.length}</b> use the app regularly. That takes all four marks below, counted over 30 days.</> : undefined} />
      {rows.length === 0 ? <None>No pilot shops yet. Open a shop, then Plan and payments, and add it to the pilot.</None> : <div className="slide"><table className="t tap marks"><thead><tr><th>Shop</th>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{done.map(({ r, c }) => <tr key={r.id} onClick={() => open(r.id)}><td><button className="name" onClick={(e) => { e.stopPropagation(); open(r.id) }}>{r.name}</button><span className="sub">{r.cluster ?? 'No group'}</span></td>
        {c.checks.map((x) => <td key={x.label} className={x.ok ? 'yes' : ''}>{x.got}{x.ok && <span className="sub">Reached</span>}</td>)}</tr>)}</tbody></table></div>}</> }}</Load>
}
