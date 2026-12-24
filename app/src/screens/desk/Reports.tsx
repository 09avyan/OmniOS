import { useEffect, useMemo, useState } from 'react'
import { call, csvCell, fullTime, inr, num, saveFile, useLoad, type Act, type Shop } from '../admin/core'
import { moneyCsv } from './Money'
import { Facts, Head, Load, None, Sec, clock, day, many, when } from './parts'
import { USE } from './Shop'

const stamp = () => new Date().toISOString().slice(0, 10)
const Pick = ({ shops, v, set }: { shops: Shop[]; v: string; set: (id: string) => void }) => <label>Shop<select value={v} onChange={(e) => set(e.target.value)}><option value="">All shops</option>{shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
const Pager = ({ page, pages, set }: { page: number; pages: number; set: (n: number) => void }) => pages < 2 ? null : <div className="acts pager"><button className="b" disabled={page === 0} onClick={() => set(page - 1)}>Newer</button><span>Page {page + 1} of {pages}</span><button className="b" disabled={page + 1 >= pages} onClick={() => set(page + 1)}>Older</button></div>

// ---------------- How shops use it ----------------
type An = { wau: number; mau: number; shops: number; avg_bill: number; funnel: Record<string, number>; pay_mix: Record<string, { bills: number; sales: number }>; features: { kind: string; n: number; shops: number }[]; top_items: { name: string; qty: number; amount: number; shops: number }[] }
type A2 = { weekday_hour: { dow: number; hour: number; bills: number }[]; udhaar_aging: { bucket: string; customers: number; amount: number }[]; returns: { returns_30d: number; refund_30d: number }; voice: { saved: number; lines: number; fixed_lines: number }; growth: { week: string; shops: number }[]; totals: { bills: number; customers: number; items: number; udhaar_outstanding: number } }
const STEPS: [string, string][] = [['with_bill', 'Made a bill'], ['with_10_bills', 'Made 10 bills or more'], ['with_udhaar', 'Wrote udhaar'], ['with_stock', 'Added stock'], ['with_receipt', 'Photographed a supplier bill']]
const PAY: [string, string][] = [['cash', 'Cash'], ['upi', 'UPI'], ['udhaar', 'Udhaar']]
const WD: [string, number][] = [['Mon', 1], ['Tue', 2], ['Wed', 3], ['Thu', 4], ['Fri', 5], ['Sat', 6], ['Sun', 0]], HRS = Array.from({ length: 17 }, (_, i) => i + 6)
const hr = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`

export function Use() {
  const s = useLoad<{ a: An; b: A2 }>(async () => { const [a, b] = await Promise.all([call('analytics'), call('analytics2')]); return { a, b } })
  return <Load s={s} rows={9}>{({ a, b }) => {
    const n = num(a.shops), mix = PAY.map(([k, l]) => ({ l, bills: num(a.pay_mix?.[k]?.bills), sales: num(a.pay_mix?.[k]?.sales) })), all = mix.reduce((t, x) => t + x.sales, 0)
    const cell = new Map(b.weekday_hour.map((c) => [`${num(c.dow) % 7}-${num(c.hour)}`, num(c.bills)])), max = Math.max(1, ...cell.values()), v = b.voice, right = num(v.lines) ? Math.round((1 - num(v.fixed_lines) / num(v.lines)) * 100) : null
    const hot = [...cell].reduce((p, c) => (c[1] > p[1] ? c : p), ['', 0] as [string, number]), [hd, hh] = hot[0].split('-').map(Number)
    return <>
      <Head part title="How shops use it" say={<><b>{num(a.wau)} of {many(n, 'shop')}</b> used the app in the last 7 days, <b>{num(a.mau)}</b> in 30. The average bill is <b>{inr(a.avg_bill)}</b>.</>} />
      <Sec title="When shops are busy" note={hot[1] ? `Bills by day and hour. Busiest: ${WD.find((x) => x[1] === hd)?.[0]} at ${hr(hh)}.` : undefined}>{!hot[1] ? <None>No bills yet.</None> : <table className="heat"><thead><tr><td />{HRS.map((h) => <th key={h} scope="col">{h % 3 === 0 ? hr(h) : ''}</th>)}</tr></thead>
        <tbody>{WD.map(([l, d]) => <tr key={l}><th scope="row">{l}</th>{HRS.map((h) => { const x = cell.get(`${d}-${h}`) ?? 0; return <td key={h} title={`${l} ${hr(h)}: ${many(x, 'bill')}`} style={x ? { background: `rgba(20,125,120,${(.1 + (x / max) * .75).toFixed(2)})` } : undefined}><span>{x || ''}</span></td> })}</tr>)}</tbody></table>}</Sec>
      <div className="two">
        <div>
          <Sec title="How far shops got" note={`Out of ${many(n, 'shop')}.`}><Facts rows={STEPS.map(([k, l]) => [l, `${num(a.funnel?.[k])}`] as const)} /></Sec>
          <Sec title="What shops do" note="Last 30 days.">{a.features.length === 0 ? <None>Nothing recorded yet.</None> : <table className="t"><thead><tr><th>Action</th><th className="n">Times</th><th className="n">Shops</th></tr></thead><tbody>{[...a.features].sort((x, y) => num(y.n) - num(x.n)).map((x) => <tr key={x.kind}><td>{USE[x.kind] ?? x.kind}</td><td className="n">{num(x.n).toLocaleString('en-IN')}</td><td className="n">{num(x.shops)}</td></tr>)}</tbody></table>}</Sec>
          <Sec title="New shops" note="By week."><Facts rows={[...b.growth].reverse().slice(0, 8).map((x) => [`Week of ${day(x.week)}`, num(x.shops)] as const)} /></Sec>
        </div>
        <div>
          <Sec title="How customers pay" note="Last 30 days.">{all === 0 ? <None>No sales yet.</None> : <table className="t"><tbody>{mix.map((x) => <tr key={x.l}><td>{x.l}</td><td className="n">{Math.round((x.sales / all) * 100)}%</td><td className="n">{inr(x.sales)}<span className="sub">{many(x.bills, 'bill')}</span></td></tr>)}</tbody></table>}</Sec>
          <Sec title="How old the udhaar is">{b.udhaar_aging.every((x) => !num(x.amount)) ? <None>No udhaar is open.</None> : <table className="t"><tbody>{b.udhaar_aging.map((x) => <tr key={x.bucket}><td>{x.bucket}</td><td className="n">{inr(x.amount)}<span className="sub">{many(num(x.customers), 'customer')}</span></td></tr>)}</tbody></table>}</Sec>
          <Sec title="Sells most, all shops" note="Last 30 days.">{a.top_items.length === 0 ? <None>No sales yet.</None> : <table className="t"><tbody>{a.top_items.map((t) => <tr key={t.name}><td>{t.name}<span className="sub">In {many(num(t.shops), 'shop')}</span></td><td className="n">{inr(t.amount)}</td></tr>)}</tbody></table>}</Sec>
          <Sec title="Since the start"><Facts rows={[['Bills', num(b.totals.bills).toLocaleString('en-IN')], ['Customers', num(b.totals.customers).toLocaleString('en-IN')], ['Items', num(b.totals.items).toLocaleString('en-IN')], ['Udhaar open now', inr(b.totals.udhaar_outstanding)], ['Returns, 30 days', `${num(b.returns.returns_30d)}, ${inr(b.returns.refund_30d)}`], right != null && ['Spoken lines heard right', `${right}%`]]} /></Sec>
        </div>
      </div>
    </> }}</Load>
}

// ---------------- Voice and activity ----------------
type Ev = { store_id: string | null; kind: string; meta: Record<string, unknown> | null; at: string }
type Page = { rows: Ev[]; count: number | null }
const KIND: Record<string, string> = { voice_save: 'Spoken bill saved', voice: 'Spoke to the app', bill: 'Bill', return: 'Return', galla: 'Cash box counted', stock_in: 'Stock added', stock_check: 'Stock counted', receipt: 'Supplier bill', order: 'Online order', ai: 'Question to the app', open: 'App opened', error: 'App error' }
const s = (v: unknown) => (v == null ? '' : String(v))
type Said = { id: string; fixed: boolean }
/** One event in plain words, so a line reads without opening it. */
function say(e: Ev): string {
  const m = e.meta ?? {}
  switch (e.kind) {
    case 'voice_save': { const l = (m.lines as Said[] | undefined) ?? []; return `Heard “${s(m.heard)}”. Became ${l.map((x) => x.id + (x.fixed ? ' (corrected)' : '')).join(', ') || 'nothing'}` }
    case 'voice': return `${m.sure ? 'Understood' : 'Not sure'}: ${s(m.intent).replace(/_/g, ' ')}`
    case 'bill': return m.voice ? 'By voice' : 'By hand'
    case 'return': return `${inr(s(m.refund))} given back`
    case 'galla': return `Counted ${inr(s(m.said))}, expected ${inr(s(m.expected))}`
    case 'stock_check': return `${s(m.items)} items, ${s(m.mismatch)} did not match`
    case 'receipt': return `${s(m.lines)} lines, ${inr(s(m.total))}${m.photo ? ', by photo' : ''}`
    case 'ai': return [m.what, m.intent].map(s).filter(Boolean).join(', ')
    case 'error': return `${s(m.msg)} (${[m.path, m.phone].map(s).filter(Boolean).join(', ')})`
    default: return Object.keys(m).length ? Object.entries(m).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${typeof v === 'object' ? JSON.stringify(v) : s(v)}`).join(', ').slice(0, 140) : ''
  }
}
export function Activity({ shops }: { shops: Shop[] }) {
  const [kind, setKind] = useState(''), [shop, setShop] = useState(''), [page, setPage] = useState(0), [live, setLive] = useState(false), [tick, setTick] = useState(0), [open, setOpen] = useState('')
  const map = useMemo(() => new Map(shops.map((x) => [x.id, x.name])), [shops]), size = 50, only = shop ? { store_id: shop } : {}
  useEffect(() => { if (!live) return; const t = setInterval(() => setTick((x) => x + 1), 15000); return () => clearInterval(t) }, [live])
  const r = useLoad<Page>(() => call('browse', { table: 'usage_events', page, size, ...only, ...(kind ? { filters: { kind } } : {}) }), [kind, shop, page, tick])
  const vs = useLoad<Page>(() => call('browse', { table: 'usage_events', page: 0, size: 100, ...only, filters: { kind: 'voice_save' } }), [shop, tick])
  const said = (vs.data?.rows ?? []).flatMap((e) => (e.meta?.lines as Said[] | undefined) ?? []), wrong = said.filter((x) => x.fixed).length
  return <>
    <Head part title="Voice and activity" say={said.length ? <>In the last {many(vs.data!.rows.length, 'spoken bill')}, <b>{said.length - wrong} of {said.length}</b> items were heard right the first time.</> : 'No spoken bills yet.'} />
    <div className="line"><label>What<select value={kind} onChange={(e) => { setKind(e.target.value); setPage(0) }}><option value="">Everything</option>{Object.entries(KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label><Pick shops={shops} v={shop} set={(id) => { setShop(id); setPage(0) }} />
      <label className="tick"><input type="checkbox" checked={live} onChange={() => setLive(!live)} />Keep updating</label>
      <button className="b" disabled={!r.data?.rows.length} onClick={() => saveFile(`digi-udyog-activity-${stamp()}.csv`, ['time,shop,what,detail,raw', ...r.data!.rows.map((e) => [e.at, map.get(e.store_id ?? '') ?? '', e.kind, say(e), e.meta].map(csvCell).join(','))].join('\n'))}>Download this page</button></div>
    <Load s={r} rows={8}>{({ rows, count }) => rows.length === 0 ? <None>Nothing recorded.</None> : <>
      <table className="t tap"><thead><tr><th>When</th><th>What happened</th><th className="w">Shop</th></tr></thead><tbody>{rows.map((e, i) => { const k = e.at + i; return <tr key={k} onClick={() => setOpen(open === k ? '' : k)}><td className="nw" title={fullTime(e.at)}>{clock(e.at)}<span className="sub">{when(e.at)}</span></td><td><button className="name" aria-expanded={open === k} onClick={(x) => { x.stopPropagation(); setOpen(open === k ? '' : k) }}>{KIND[e.kind] ?? e.kind}</button><span className="sub">{say(e)}</span>{open === k && <pre>{JSON.stringify(e.meta ?? {}, null, 2)}</pre>}</td><td className="w">{map.get(e.store_id ?? '') ?? ''}</td></tr> })}</tbody></table>
      <Pager page={page} pages={count == null ? 1 : Math.ceil(count / size)} set={setPage} /></>}</Load>
  </>
}

// ---------------- All data: every table, read only ----------------
const TABLES: [string, string][] = [['stores', 'Shops'], ['bills', 'Bills'], ['bill_lines', 'Items on bills'], ['customers', 'Customers'], ['items', 'Items in shops'], ['udhaar_entries', 'Udhaar entries'], ['orders', 'Online orders'], ['suppliers', 'Suppliers'], ['supplier_entries', 'Supplier payments'], ['stock_moves', 'Stock changes'], ['usage_events', 'Activity'], ['bag_orders', 'Bag orders'], ['bag_requests', 'Bag requests'], ['item_requests', 'Item requests'], ['feature_interest', 'Feature votes'], ['store_devices', 'Phones'], ['login_alerts', 'Sign-in warnings']]
const MONEY = /^(total|subtotal|price|cost|amount|balance|paid|due|discount|mrp|rate|revenue|sales|credit|debit|outstanding|margin)$/, TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/
export function Tables({ shops }: { shops: Shop[] }) {
  const [table, setTable] = useState('bills'), [shop, setShop] = useState(''), [page, setPage] = useState(0), [asc, setAsc] = useState(false), [row, setRow] = useState(-1)
  const map = useMemo(() => new Map(shops.map((x) => [x.id, x.name])), [shops]), size = 50
  const b = useLoad<{ rows: Record<string, unknown>[]; count: number | null }>(() => call('browse', { table, page, size, asc, ...(shop ? { store_id: shop } : {}) }), [table, shop, page, asc])
  const reset = () => { setPage(0); setRow(-1) }
  const cell = (k: string, v: unknown) => v == null || v === '' ? '' : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : typeof v === 'object' ? JSON.stringify(v).slice(0, 60) : k === 'store_id' ? map.get(String(v)) ?? String(v).slice(0, 8) : TIME.test(String(v)) ? when(String(v)) : MONEY.test(k) && !isNaN(Number(v)) ? inr(String(v)) : String(v).slice(0, 48)
  return <>
    <Head part title="All data" say="Everything the app has stored. You can look, not change." />
    <div className="line"><label>Table<select value={table} onChange={(e) => { setTable(e.target.value); reset() }}>{TABLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label><Pick shops={shops} v={shop} set={(id) => { setShop(id); reset() }} />
      <label>Order<select value={asc ? 'a' : 'd'} onChange={(e) => { setAsc(e.target.value === 'a'); reset() }}><option value="d">Newest first</option><option value="a">Oldest first</option></select></label>
      <button className="b" disabled={!b.data?.rows.length} onClick={() => { const c = Object.keys(b.data!.rows[0]); saveFile(`digi-udyog-${table}-${stamp()}-page${page + 1}.csv`, [c.join(','), ...b.data!.rows.map((r) => c.map((k) => csvCell(r[k])).join(','))].join('\n')) }}>Download this page</button></div>
    <Load s={b} rows={8}>{({ rows, count }) => { const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((c) => c !== 'id').sort((x, y) => Number(y === 'store_id') - Number(x === 'store_id'))
      return rows.length === 0 ? <None>Nothing stored here{shop ? ' for this shop' : ''}.</None> : <>
        <p className="dim">{many(count ?? rows.length, 'row')}. Tap a row to see all of it.</p>
        <div className="slide"><table className="t tap raw"><thead><tr>{cols.map((c) => <th key={c}>{c === 'store_id' ? 'Shop' : c.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase())}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} tabIndex={0} aria-selected={row === i} onClick={() => setRow(row === i ? -1 : i)} onKeyDown={(e) => { if (e.key === 'Enter') setRow(row === i ? -1 : i) }}>{cols.map((c) => <td key={c}>{cell(c, r[c])}</td>)}</tr>)}</tbody></table></div>
        {row >= 0 && rows[row] && <pre>{JSON.stringify(rows[row], null, 2)}</pre>}
        <Pager page={page} pages={count == null ? 1 : Math.ceil(count / size)} set={(n) => { setPage(n); setRow(-1) }} /></> }}</Load>
  </>
}

// ---------------- Download ----------------
export function Download({ act }: { act: Act }) {
  const [d, setD] = useState({ from: '', to: '' }), [busy, setBusy] = useState('')
  const get = (kind: string) => { setBusy(kind); void act(async () => { const { csv } = await call('export_csv', { kind, ...(d.from ? { from: d.from } : {}), ...(d.to ? { to: d.to } : {}) }); saveFile(`digi-udyog-${kind}-${stamp()}.csv`, csv) }, 'Downloaded.').finally(() => setBusy('')) }
  const Row = ({ k, t, why, f }: { k: string; t: string; why: string; f: () => void }) => <tr><td><b>{t}</b><span className="sub">{why}</span></td><td className="r"><button className="b" disabled={!!busy} onClick={f}>{busy === k ? 'Getting it…' : 'Download'}</button></td></tr>
  return <><Head part title="Download" say="Files for Excel or Google Sheets." />
    <div className="line"><label>From<input type="date" value={d.from} onChange={(e) => setD({ ...d, from: e.target.value })} /></label><label>To<input type="date" value={d.to} onChange={(e) => setD({ ...d, to: e.target.value })} /></label><p>Dates are only for bills and bag orders. Leave them empty for everything.</p></div>
    <table className="t roomy"><tbody>
      <Row k="shops" t="Shops" why="Name, code, area, bills, sales and udhaar of every shop" f={() => get('shops')} />
      <Row k="bills" t="Bills" why="Every bill of every shop, up to 50,000" f={() => get('bills')} />
      <Row k="bag_orders" t="Bag orders" why="With cost and address" f={() => get('bag_orders')} />
      <Row k="payments" t="Payments to you" why="Plans, adverts and other money" f={() => void moneyCsv(act, 'payments')} />
      <Row k="subscriptions" t="Plans sold" why="Each plan with its dates" f={() => void moneyCsv(act, 'subscriptions')} />
    </tbody></table></>
}
