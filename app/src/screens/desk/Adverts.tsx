import { useMemo, useState } from 'react'
import { call, csvCell, saveFile, useLoad, type Act } from '../admin/core'
import { rupees, toPaise } from '../admin/moneyLogic'
import { CATALOG } from '../../voice/catalog'
import { loadUniverse, universeMatchables } from '../../lib/universe'
import { Head, Load, None, Sec, Sure, day, many } from './parts'

// Brand adverts ("sponsored items", migrations 0036/0037). A brand pays; its item shows on top of shop pages that already stock it, at the shop's own price, two at most.
type Item = { catalog_id: string; offer: string | null }
type Campaign = { id: string; brand_id: string; brand: string; name: string; status: 'draft' | 'live' | 'paused' | 'ended'; starts_on: string; ends_on: string; target: { all?: boolean; cities?: string[]; pincodes?: string[] }; priority: number; price_paise: number; items: Item[]; views: number; adds: number; orders: number; paid_paise: number }
type Brand = { id: string; name: string }
type List = { brands: Brand[]; campaigns: Campaign[]; optouts: { store_id: string; name: string; by: string; at: string }[] }
type Reach = { stocked: number; opted_out: boolean; online_on: boolean }[]
type Report = { by_store: { code: string; name: string; city: string | null; pincode: string | null; views: number; adds: number; orders: number; qty: number }[]; by_day: { day: string; views: number; adds: number; orders: number }[] }
type Known = { id: string; name: string; brand: string | null }

const SAY: Record<Campaign['status'], string> = { draft: 'Not started', live: 'Showing', paused: 'Paused', ended: 'Ended' }
const today = () => new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)
const nameOf = (all: Known[] | null, id: string) => all?.find((x) => x.id === id)?.name ?? id
const where = (t: Campaign['target']) => t.all ? 'all shops' : [t.cities?.join(', '), t.pincodes?.length ? 'postal code ' + t.pincodes.join(', ') : ''].filter(Boolean).join(', ') || 'no shops'
function useKnown() { // every item the app knows, fetched only when a form or a report needs it
  const [all, setAll] = useState<Known[] | null>(null)
  const load = () => { if (!all) loadUniverse().catch(() => null).then(() => { const m = new Map<string, Known>(); for (const c of [...CATALOG, ...universeMatchables()]) if (!m.has(c.id)) m.set(c.id, { id: c.id, name: c.variant && !c.en.includes(c.variant) ? `${c.en} ${c.variant}` : c.en, brand: c.brand }); setAll([...m.values()]) }) }
  return { all, load }
}

export function Adverts({ act }: { act: Act }) {
  const l = useLoad<List>(() => call('sponsor_list')), known = useKnown(), [edit, setEdit] = useState<Campaign | 'new' | null>(null), [report, setReport] = useState<string | null>(null)
  const to = (c: Campaign, status: string, done: string) => act(() => call('sponsor_status', { id: c.id, status }), done).then(l.silent)
  return <Load s={l} rows={6}>{(d) => edit ? <Form c={edit === 'new' ? null : edit} brands={d.brands} known={known.all} act={act} done={(saved) => { setEdit(null); if (saved) l.silent() }} /> : <>
    <Head part title="Brand adverts" say="A brand pays you, and its item shows first on the page of every shop that already sells it. The shop’s own price stays, and a shop can switch adverts off."><button className="b go" onClick={() => { known.load(); setEdit('new') }}>New advert</button></Head>
    {d.campaigns.length === 0 ? <None>No adverts yet.</None> : d.campaigns.map((c) => <section key={c.id} className="advert">
      <div className="sech"><h2>{c.brand}, {c.name}</h2><span className={c.status === 'live' ? 'yes' : 'dim'}>{SAY[c.status]}</span>
        <p>{day(c.starts_on)} to {day(c.ends_on)}, {many(c.items.length, 'item')}, {where(c.target)}. Price {rupees(c.price_paise)}, received {rupees(c.paid_paise)}.</p>
        <p>Seen {many(c.views, 'time')}, added to a basket {many(c.adds, 'time')}, {many(c.orders, 'order')}.</p></div>
      {c.status !== 'ended' && <div className="acts">
        {(c.status === 'draft' || c.status === 'paused') && <button className="b go" onClick={() => to(c, 'live', 'The advert is showing.')}>{c.status === 'draft' ? 'Start showing' : 'Show again'}</button>}
        {c.status === 'live' && <button className="b" onClick={() => to(c, 'paused', 'Paused.')}>Pause</button>}
        <button className="b" onClick={() => { known.load(); setEdit(c) }}>Edit</button>
        {c.status !== 'draft' && <button className="b" onClick={() => { known.load(); setReport(report === c.id ? null : c.id) }}>{report === c.id ? 'Hide results' : 'Results and payment'}</button>}
        <Sure label="End" ask="It stops showing and cannot be started again." yes="End the advert" run={() => to(c, 'ended', 'Ended.')} /></div>}
      {c.status === 'ended' && <div className="acts"><button className="b" onClick={() => { known.load(); setReport(report === c.id ? null : c.id) }}>{report === c.id ? 'Hide results' : 'Results and payment'}</button></div>}
      {report === c.id && <Results c={c} known={known.all} act={act} reload={l.silent} />}
    </section>)}
    {d.optouts.length > 0 && <Sec title="Shops that switched adverts off"><table className="t"><tbody>{d.optouts.map((o) => <tr key={o.store_id}><td>{o.name}<span className="sub">By {o.by === 'shop' ? 'the shop' : 'you'}, {day(o.at)}</span></td><td className="r">{o.by === 'admin' && <button className="b" onClick={() => act(() => call('sponsor_optout', { store_id: o.store_id, on: true }), 'Switched on again.').then(l.silent)}>Switch on</button>}</td></tr>)}</tbody></table></Sec>}
  </>}</Load>
}

function Form({ c, brands, known, act, done }: { c: Campaign | null; brands: Brand[]; known: Known[] | null; act: Act; done: (saved: boolean) => void }) {
  const [bl, setBl] = useState(brands), [fresh, setFresh] = useState(''), [q, setQ] = useState(''), [reach, setReach] = useState<Reach | null>(null), [items, setItems] = useState<Item[]>(c?.items ?? [])
  const [f, setF] = useState({ brand: c?.brand_id ?? brands[0]?.id ?? '', name: c?.name ?? '', from: c?.starts_on ?? today(), to: c?.ends_on ?? '', price: c ? String(c.price_paise / 100) : '', prio: String(c?.priority ?? 0), all: !c || !!c.target.all, cities: (c?.target.cities ?? []).join(', '), pins: (c?.target.pincodes ?? []).join(', ') })
  const target = f.all ? { all: true } : { cities: split(f.cities), pincodes: split(f.pins) }
  const hits = useMemo(() => { const s = q.trim().toLowerCase(); return s.length < 2 || !known ? [] : known.filter((x) => `${x.name} ${x.brand ?? ''}`.toLowerCase().includes(s) && !items.some((i) => i.catalog_id === x.id)).slice(0, 12) }, [q, known, items])
  const miss = [!f.brand && 'a brand', f.name.trim().length < 2 && 'a name', (!f.to || f.to < f.from) && 'a last day after the first', !items.length && 'an item', !f.all && !split(f.cities).length && !split(f.pins).length && 'a city or postal code'].filter(Boolean).join(', ')
  const save = async () => { let ok = false; await act(async () => { await call('sponsor_campaign', { p: { id: c?.id, brand_id: f.brand, name: f.name.trim(), starts_on: f.from, ends_on: f.to, target, priority: Number(f.prio) || 0, price_paise: toPaise(f.price), items } }); ok = true }, c ? 'Saved.' : 'Saved. Press Start showing when you are ready.'); if (ok) done(true) }
  const would = reach?.filter((s) => s.stocked > 0 && !s.opted_out && s.online_on).length
  return <><Head title={c ? `Edit ${c.name}` : 'New advert'} />
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (!miss) void save() }}>
      <label>Brand<select value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })}><option value="">Pick one</option>{bl.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <div className="line wide"><label>Or a new brand<input value={fresh} onChange={(e) => setFresh(e.target.value)} /></label><button type="button" className="b" disabled={fresh.trim().length < 2} onClick={() => act(async () => { const b = await call('sponsor_brand', { p: { name: fresh.trim() } }) as Brand; setBl([...bl, b]); setF({ ...f, brand: b.id }); setFresh('') }, 'Brand added.')}>Add</button></div>
      <label>Name of the advert<input value={f.name} placeholder="Vim bar, December" onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label>The brand pays, ₹<input inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></label>
      <label>First day<input type="date" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></label><label>Last day<input type="date" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
      <fieldset className="wide"><legend>Where it shows</legend><label className="tick"><input type="radio" name="where" checked={f.all} onChange={() => setF({ ...f, all: true })} />All shops</label><label className="tick"><input type="radio" name="where" checked={!f.all} onChange={() => setF({ ...f, all: false })} />Some places</label></fieldset>
      {!f.all && <><label>Cities, with commas<input value={f.cities} placeholder="Indore, Dewas" onChange={(e) => setF({ ...f, cities: e.target.value })} /></label><label>Postal codes, with commas<input value={f.pins} placeholder="452001, 452010" onChange={(e) => setF({ ...f, pins: e.target.value })} /></label></>}
      <label>Turn when more than two compete<input inputMode="numeric" value={f.prio} onChange={(e) => setF({ ...f, prio: e.target.value.replace(/\D/g, '') })} /><small>The higher number goes first.</small></label>
      <div className="wide"><h2>Items</h2><p className="dim">Up to 20. An item shows only in shops that sell it.</p>
        {items.length > 0 && <table className="t"><tbody>{items.map((it, k) => <tr key={it.catalog_id}><td>{nameOf(known, it.catalog_id)}</td><td><input maxLength={40} value={it.offer ?? ''} placeholder="A line about it, if any" aria-label={`Line for ${nameOf(known, it.catalog_id)}`} onChange={(e) => setItems(items.map((x, j) => j === k ? { ...x, offer: e.target.value || null } : x))} /></td><td className="r"><button type="button" className="b" onClick={() => setItems(items.filter((_, j) => j !== k))}>Take off</button></td></tr>)}</tbody></table>}
        {items.length < 20 && <><input type="search" value={q} aria-label="Search items to add" placeholder={known ? 'Search: Vim, Maggi, Surf' : 'Getting the item list…'} disabled={!known} onChange={(e) => setQ(e.target.value)} />
          {hits.length > 0 && <table className="t"><tbody>{hits.map((h) => <tr key={h.id}><td>{h.name}<span className="sub">{h.brand}</span></td><td className="r"><button type="button" className="b" onClick={() => { setItems([...items, { catalog_id: h.id, offer: null }]); setQ('') }}>Add</button></td></tr>)}</tbody></table>}</>}</div>
      <div className="end"><button className="b go" disabled={!!miss}>{c ? 'Save' : 'Save for later'}</button><button type="button" className="b" disabled={!items.length} onClick={() => act(async () => setReach(await call('sponsor_preview', { p: { target, items } }) as Reach), 'Counted.')}>Count the shops</button><button type="button" className="b" onClick={() => done(false)}>Back</button>
        <p>{miss ? `Still needed: ${miss}. ` : ''}{reach && `${would} of ${many(reach.length, 'shop')} there would show it.`}</p></div>
    </form></>
}

function Results({ c, known, act, reload }: { c: Campaign; known: Known[] | null; act: Act; reload: () => void }) {
  const r = useLoad<Report>(() => call('sponsor_report', { id: c.id }), [c.id]), [pay, setPay] = useState({ amount: '', method: 'upi', ref: '' })
  const csv = (d: Report) => saveFile(`advert-${c.brand}-${c.name}.csv`.replace(/\s+/g, '-'), ['shop,city,pincode,views,adds,orders,qty', ...d.by_store.map((s) => [s.name, s.city, s.pincode, s.views, s.adds, s.orders, s.qty].map(csvCell).join(','))].join('\n'))
  return <div className="results"><p>{c.items.map((i) => nameOf(known, i.catalog_id) + (i.offer ? ` (${i.offer})` : '')).join(', ')}</p>
    <Load s={r} rows={3}>{(d) => d.by_store.length === 0 ? <None>Nobody has seen it yet. A phone counts once a day.</None> : <div className="two">
      <table className="t"><thead><tr><th>Shop</th><th className="n">Seen</th><th className="n">Added</th><th className="n">Orders</th></tr></thead><tbody>{d.by_store.map((s) => <tr key={s.code}><td>{s.name}<span className="sub">{[s.city, s.pincode].filter(Boolean).join(' ')}</span></td><td className="n">{s.views}</td><td className="n">{s.adds}</td><td className="n">{s.orders}</td></tr>)}</tbody></table>
      <div><table className="t"><thead><tr><th>Day</th><th className="n">Seen</th><th className="n">Added</th><th className="n">Orders</th></tr></thead><tbody>{d.by_day.map((x) => <tr key={x.day}><td>{day(x.day)}</td><td className="n">{x.views}</td><td className="n">{x.adds}</td><td className="n">{x.orders}</td></tr>)}</tbody></table><button className="link" onClick={() => csv(d)}>Download for the brand</button></div></div>}</Load>
    <form className="form" onSubmit={(e) => { e.preventDefault(); void act(() => call('record_other_payment', { p: { source: 'sponsor', campaign_id: c.id, amount_paise: toPaise(pay.amount), method: pay.method, reference: pay.ref.trim(), note: `${c.brand}, ${c.name}` } }), 'Payment recorded.').then(() => { setPay({ amount: '', method: 'upi', ref: '' }); reload() }) }}>
      <label>The brand paid, ₹<input inputMode="decimal" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></label><label>Paid by<select value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank">Bank transfer</option></select></label><label>Transaction number<input value={pay.ref} onChange={(e) => setPay({ ...pay, ref: e.target.value })} /></label>
      <div className="end"><button className="b" disabled={!(toPaise(pay.amount) > 0)}>Record payment</button></div></form></div>
}
