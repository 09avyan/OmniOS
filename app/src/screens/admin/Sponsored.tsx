import { useMemo, useState } from 'react'
import { call, dd, csvCell, saveFile, useLoad, Load, type Act } from './core'
import { rupees, toPaise } from './moneyLogic'
import { CATALOG } from '../../voice/catalog'
import { loadUniverse, universeMatchables } from '../../lib/universe'

// Sponsored items (migrations 0036/0037). A brand pays; its product shows at the top of shop pages that already stock it,
// at the shop's own price, max 2 per page. Reports count views/adds (hashed device) and orders. No customer phones here.

type Item = { catalog_id: string; offer: string | null }
type Campaign = { id: string; brand_id: string; brand: string; name: string; status: 'draft' | 'live' | 'paused' | 'ended'; starts_on: string; ends_on: string
  target: { all?: boolean; cities?: string[]; pincodes?: string[] }; priority: number; price_paise: number; note: string | null; items: Item[]
  views: number; adds: number; orders: number; paid_paise: number }
type Brand = { id: string; name: string; contact: string | null }
type List = { brands: Brand[]; campaigns: Campaign[]; optouts: { store_id: string; code: string; name: string; by: string; at: string }[] }
type Reach = { store_id: string; code: string; name: string; stocked: number; opted_out: boolean; online_on: boolean }[]
type Report = { by_store: { code: string; name: string; city: string | null; pincode: string | null; views: number; adds: number; orders: number; qty: number }[]
  by_day: { day: string; views: number; adds: number; orders: number }[] }

const STATUS_TXT: Record<Campaign['status'], string> = { draft: 'Draft', live: 'Live', paused: 'Paused', ended: 'Ended' }
const STATUS_PILL: Record<Campaign['status'], string> = { draft: '', live: 'p-paid', paused: 'p-grace', ended: 'p-expired' }
const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10)
const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)

// Every product the app knows: the core list plus the Universe file (loaded on demand).
type Pick = { id: string; name: string; brand: string | null }
function useCatalogue() {
  const [all, setAll] = useState<Pick[] | null>(null)
  const load = () => {
    if (all) return
    loadUniverse().catch(() => null).then(() => {
      const m = new Map<string, Pick>()
      for (const c of [...CATALOG, ...universeMatchables()]) if (!m.has(c.id)) m.set(c.id, { id: c.id, name: c.variant && !c.en.includes(c.variant) ? `${c.en} ${c.variant}` : c.en, brand: c.brand })
      setAll([...m.values()])
    })
  }
  return { all, load }
}
const nameOf = (all: Pick[] | null, id: string) => all?.find((x) => x.id === id)?.name ?? id

export function Sponsored({ act }: { act: Act }) {
  const l = useLoad<List>(() => call('sponsor_list'))
  const cat = useCatalogue()
  const [edit, setEdit] = useState<Campaign | 'new' | null>(null)
  const [report, setReport] = useState<string | null>(null)
  return <Load s={l} rows={4}>{(d) => <>
    <p className="ad-meta">A brand's product shows at the top of a shop's page only if that shop already stocks it, at the shop's own price. Max 2 per page. Shops can switch it off in their Settings.</p>
    {edit ? <CampaignForm c={edit === 'new' ? null : edit} brands={d.brands} cat={cat} act={act} done={() => { setEdit(null); l.silent() }} />
      : <div className="ad-acts"><button className="ad-b pri" onClick={() => { cat.load(); setEdit('new') }}>New campaign</button></div>}
    <section className="ad-card ad-flush"><h2 className="ad-pad">Campaigns <small>{d.campaigns.length}</small></h2>
      {d.campaigns.length === 0 && <p className="ad-pad ad-meta">No campaigns yet. A brand pays you, you make a campaign here, then press Go live.</p>}
      {d.campaigns.map((c) => <div key={c.id}>
        <div className="ad-row">
          <span className={`ad-pill ${STATUS_PILL[c.status]}`}>{STATUS_TXT[c.status]}</span>
          <span className="g"><b>{c.brand}</b> · {c.name}
            <small>{dd(c.starts_on)} to {dd(c.ends_on)} · {c.items.length} item{c.items.length === 1 ? '' : 's'} · {targetText(c.target)} · price {rupees(c.price_paise)}, paid {rupees(c.paid_paise)}</small>
            <small>{c.views} views · {c.adds} adds · {c.orders} orders</small></span>
          {c.status === 'draft' || c.status === 'paused' ? <button className="ad-b pri" onClick={() => act(() => call('sponsor_status', { id: c.id, status: 'live' }), 'Live.').then(l.silent)}>{c.status === 'draft' ? 'Go live' : 'Resume'}</button> : null}
          {c.status === 'live' && <button className="ad-b" onClick={() => act(() => call('sponsor_status', { id: c.id, status: 'paused' }), 'Paused.').then(l.silent)}>Pause</button>}
          {c.status !== 'ended' && <button className="ad-b" onClick={() => { cat.load(); setEdit(c) }}>Edit</button>}
          {c.status !== 'draft' && <button className="ad-b" onClick={() => { cat.load(); setReport(report === c.id ? null : c.id) }}>{report === c.id ? 'Hide report' : 'Report'}</button>}
          {c.status !== 'ended' && <button className="ad-b" onClick={() => { if (confirm(`End "${c.name}"? It stops showing and can't be restarted.`)) act(() => call('sponsor_status', { id: c.id, status: 'ended' }), 'Ended.').then(l.silent) }}>End</button>}
        </div>
        {report === c.id && <CampaignReport c={c} cat={cat.all} act={act} reload={l.silent} />}
      </div>)}
    </section>
    <section className="ad-card ad-flush"><h2 className="ad-pad">Shops that switched it off <small>{d.optouts.length}</small></h2>
      {d.optouts.length === 0 && <p className="ad-pad ad-meta">None.</p>}
      {d.optouts.map((o) => <div key={o.store_id} className="ad-row"><b>{o.code}</b><span className="g">{o.name}<small>by {o.by === 'shop' ? 'the shop' : 'you'} · {dd(o.at)}</small></span>
        {o.by === 'admin' && <button className="ad-b" onClick={() => act(() => call('sponsor_optout', { store_id: o.store_id, on: true }), 'Switched back on.').then(l.silent)}>Switch back on</button>}</div>)}
    </section>
  </>}</Load>
}

function targetText(t: Campaign['target']) {
  if (t.all) return 'all shops'
  const p = [t.cities?.length ? t.cities.join(', ') : '', t.pincodes?.length ? 'PIN ' + t.pincodes.join(', ') : ''].filter(Boolean)
  return p.join(' · ') || 'no shops'
}

function CampaignForm({ c, brands, cat, act, done }: { c: Campaign | null; brands: Brand[]; cat: ReturnType<typeof useCatalogue>; act: Act; done: () => void }) {
  const [bl, setBl] = useState(brands)
  const [brand, setBrand] = useState(c?.brand_id ?? brands[0]?.id ?? '')
  const [newBrand, setNewBrand] = useState('')
  const [name, setName] = useState(c?.name ?? '')
  const [from, setFrom] = useState(c?.starts_on ?? today())
  const [to, setTo] = useState(c?.ends_on ?? '')
  const [price, setPrice] = useState(c ? String(c.price_paise / 100) : '')
  const [prio, setPrio] = useState(String(c?.priority ?? 0))
  const [where, setWhere] = useState<'all' | 'area'>(c && !c.target.all ? 'area' : 'all')
  const [cities, setCities] = useState((c?.target.cities ?? []).join(', '))
  const [pins, setPins] = useState((c?.target.pincodes ?? []).join(', '))
  const [items, setItems] = useState<Item[]>(c?.items ?? [])
  const [q, setQ] = useState('')
  const [reach, setReach] = useState<Reach | null>(null)
  const target = where === 'all' ? { all: true } : { cities: list(cities), pincodes: list(pins) }
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2 || !cat.all) return []
    return cat.all.filter((x) => `${x.name} ${x.brand ?? ''} ${x.id}`.toLowerCase().includes(s) && !items.some((i) => i.catalog_id === x.id)).slice(0, 12)
  }, [q, cat.all, items])
  const problem = !brand ? 'Pick or add a brand' : name.trim().length < 2 ? 'Give it a name' : !to || to < from ? 'Pick an end date after the start'
    : !items.length ? 'Add at least one item' : where === 'area' && !list(cities).length && !list(pins).length ? 'Add a city or a PIN code' : ''
  const save = () => act(() => call('sponsor_campaign', { p: { id: c?.id, brand_id: brand, name: name.trim(), starts_on: from, ends_on: to, target,
    priority: Number(prio) || 0, price_paise: toPaise(price), items } }), c ? 'Saved.' : 'Saved as draft. Press Go live when ready.').then(done)
  return <section className="ad-card"><h2>{c ? 'Edit campaign' : 'New campaign'}</h2>
    <div className="ad-form">
      <label>Brand<select className="ad-in" value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">Pick…</option>{bl.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <label>Or add a brand<span className="ad-inline" style={{ marginTop: 0 }}><input className="ad-in" value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="Brand name" />
        <button className="ad-b" disabled={newBrand.trim().length < 2} onClick={() => act(async () => { const b = await call('sponsor_brand', { p: { name: newBrand.trim() } }) as Brand; setBl([...bl, b]); setBrand(b.id); setNewBrand('') }, 'Brand added.')}>Add</button></span></label>
      <label>Campaign name<input className="ad-in" value={name} onChange={(e) => setName(e.target.value)} placeholder="Vim bar, December" /></label>
      <label>Starts<input className="ad-in" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
      <label>Ends<input className="ad-in" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      <label>Brand pays (₹)<input className="ad-in" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      <label>Priority<input className="ad-in" inputMode="numeric" value={prio} onChange={(e) => setPrio(e.target.value)} /><small className="ad-meta">Higher shows first when more than 2 compete.</small></label>
    </div>
    <h3 className="ad-h3">Where it shows</h3>
    <div className="ad-chips ad-filter keep" role="group" aria-label="Where it shows"><button className={where === 'all' ? 'on' : ''} aria-pressed={where === 'all'} onClick={() => setWhere('all')}>All shops</button><button className={where === 'area' ? 'on' : ''} aria-pressed={where === 'area'} onClick={() => setWhere('area')}>Some areas</button></div>
    {where === 'area' && <div className="ad-form"><label>Cities (comma between)<input className="ad-in" value={cities} onChange={(e) => setCities(e.target.value)} placeholder="Indore" /></label>
      <label>PIN codes (comma between)<input className="ad-in" value={pins} onChange={(e) => setPins(e.target.value)} placeholder="452001, 452010" /></label></div>}
    <h3 className="ad-h3">Items <small className="ad-meta">{items.length}/20 · the shop must stock it to show</small></h3>
    {items.map((it, k) => <div key={it.catalog_id} className="ad-row"><span className="g">{nameOf(cat.all, it.catalog_id)}<small>{it.catalog_id}</small></span>
      <input className="ad-in" style={{ maxWidth: 220 }} maxLength={40} value={it.offer ?? ''} placeholder="Offer line (optional)" onChange={(e) => setItems(items.map((x, j) => j === k ? { ...x, offer: e.target.value || null } : x))} />
      <button className="ad-b" onClick={() => setItems(items.filter((_, j) => j !== k))}>Remove</button></div>)}
    {items.length < 20 && <><input className="ad-in" value={q} onChange={(e) => setQ(e.target.value)} placeholder={cat.all ? 'Search products: Vim, Maggi, Surf…' : 'Loading the product list…'} disabled={!cat.all} />
      {hits.map((h) => <div key={h.id} className="ad-row"><span className="g">{h.name}<small>{h.brand ?? ''} {h.id}</small></span>
        <button className="ad-b" onClick={() => { setItems([...items, { catalog_id: h.id, offer: null }]); setQ('') }}>Add</button></div>)}</>}
    <div className="ad-acts">
      <button className="ad-b" disabled={!items.length} onClick={() => act(async () => setReach(await call('sponsor_preview', { p: { target, items } }) as Reach), 'Checked.')}>Check reach</button>
      {reach && <span className="ad-meta">{reach.filter((s) => s.stocked > 0 && !s.opted_out && s.online_on).length} of {reach.length} shops in this area would show it
        {reach.some((s) => s.stocked > 0 && !s.online_on) ? ' (some stock it but their page is off)' : ''}</span>}
    </div>
    {problem && <p className="ad-meta">{problem}</p>}
    <div className="ad-acts"><button className="ad-b pri" disabled={!!problem} onClick={save}>{c ? 'Save' : 'Save as draft'}</button><button className="ad-b" onClick={done}>Cancel</button></div>
  </section>
}

function CampaignReport({ c, cat, act, reload }: { c: Campaign; cat: Pick[] | null; act: Act; reload: () => void }) {
  const r = useLoad<Report>(() => call('sponsor_report', { id: c.id }), [c.id])
  const [pay, setPay] = useState({ amount: '', method: 'upi', ref: '' })
  const csv = (d: Report) => saveFile(`sponsored-${c.brand}-${c.name}.csv`.replace(/\s+/g, '-'),
    ['shop,city,pincode,views,adds,orders,qty', ...d.by_store.map((s) => [s.name, s.city, s.pincode, s.views, s.adds, s.orders, s.qty].map(csvCell).join(','))].join('\n'))
  return <div className="ad-pad">
    <p className="ad-meta">Items: {c.items.map((i) => nameOf(cat, i.catalog_id) + (i.offer ? ` (${i.offer})` : '')).join(', ')}</p>
    <Load s={r} rows={2}>{(d) => <>
      {d.by_store.length === 0 ? <p className="ad-meta">No views yet. Views count once a day per phone when the item is on screen.</p> : <>
        <div className="ad-tbl"><table><thead><tr><th>Shop</th><th>Area</th><th className="n">Views</th><th className="n">Adds</th><th className="n">Orders</th></tr></thead>
          <tbody>{d.by_store.map((s) => <tr key={s.code}><td>{s.name}</td><td>{[s.city, s.pincode].filter(Boolean).join(' ') || '—'}</td><td className="n">{s.views}</td><td className="n">{s.adds}</td><td className="n">{s.orders}</td></tr>)}</tbody></table></div>
        <div className="ad-tbl"><table><thead><tr><th>Day</th><th className="n">Views</th><th className="n">Adds</th><th className="n">Orders</th></tr></thead>
          <tbody>{d.by_day.map((x) => <tr key={x.day}><td>{dd(x.day)}</td><td className="n">{x.views}</td><td className="n">{x.adds}</td><td className="n">{x.orders}</td></tr>)}</tbody></table></div>
        <div className="ad-acts"><button className="ad-b" onClick={() => csv(d)}>Download brand report (CSV)</button></div></>}
    </>}</Load>
    <h3 className="ad-h3">Record the brand's payment</h3>
    <div className="ad-inline">
      <label>Amount (₹)<input className="ad-in" inputMode="decimal" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></label>
      <label>Paid by<select className="ad-in" value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank">Bank</option></select></label>
      <label>Reference<input className="ad-in" value={pay.ref} onChange={(e) => setPay({ ...pay, ref: e.target.value })} /></label>
      <button className="ad-b pri" disabled={!(toPaise(pay.amount) > 0)} onClick={() => act(() => call('record_other_payment', { p: { source: 'sponsor', campaign_id: c.id, amount_paise: toPaise(pay.amount), method: pay.method, reference: pay.ref.trim(), note: `${c.brand} · ${c.name}` } }), 'Payment recorded.').then(() => { setPay({ amount: '', method: 'upi', ref: '' }); reload() })}>Record</button>
    </div>
  </div>
}
