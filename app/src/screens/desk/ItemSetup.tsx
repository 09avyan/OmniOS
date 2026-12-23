import { useEffect, useMemo, useState } from 'react'
import { call, Load, useLoad, type Act } from '../admin/core'
import { CATALOG } from '../../voice/catalog'
import type { Matchable } from '../../voice/match'
import { loadUniverse, norm, universeMatchables } from '../../lib/universe'
import { nameHit } from '../../lib/find'
import { AisleArt, Pic } from '../../ui2/ItemArt'
import { Ic } from './bits'

// Set up a shop's items for the owner: tick what the shop sells, type a price if known, save once.
type Have = { id: string; catalog_id: string | null; name: string; unit: string; loose: boolean; price: number | null; stock: number; stock_known: boolean; used: boolean }
type New = { catalog_id: string; name: string; name_hi: string; unit: string; loose: boolean; price: string }
const AISLES: [string, string][] = [['atta-rice-dal', 'Atta, rice, dal'], ['oil-ghee', 'Oil, ghee'], ['spices', 'Spices'], ['sugar-salt', 'Sugar, salt'], ['tea-coffee', 'Tea, coffee'], ['snacks-biscuits', 'Snacks, biscuits'], ['noodles-pasta', 'Noodles'], ['dairy-bread', 'Dairy, bread'], ['beverages', 'Drinks'], ['personal-care', 'Personal care'], ['cleaning', 'Cleaning'], ['household', 'Household'], ['baby', 'Baby'], ['frozen-misc', 'Frozen, other']]
const money = (s: string) => s.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 8)
const PAGE = 60

export function ItemSetup({ id, act }: { id: string; act: Act }) {
  const h = useLoad<Have[]>(() => call('shop_items', { store_id: id }), [id])
  return <Load s={h} rows={6}>{(have) => <Picker key={have.length + ':' + id} have={have} save={(p, msg) => act(() => call('shop_items_set', { p: { store_id: id, ...p } }), msg).then(h.silent)} />}</Load>
}

function Picker({ have, save }: { have: Have[]; save: (p: object, msg: string) => Promise<unknown> }) {
  const [view, setView] = useState<string>(have.length ? 'mine' : AISLES[0][0]), [q, setQ] = useState(''), [n, setN] = useState(PAGE), [busy, setBusy] = useState(false)
  const [add, setAdd] = useState<Record<string, New>>({}), [price, setPrice] = useState<Record<string, string>>({}), [gone, setGone] = useState<Set<string>>(new Set())
  const [big, setBig] = useState<Matchable[]>([])
  useEffect(() => { let on = true; loadUniverse().then(() => { if (on) setBig(universeMatchables()) }).catch(() => { /* the common list still works */ }); return () => { on = false } }, [])
  const mine = useMemo(() => { const m = new Map<string, Have>(); have.forEach((i) => { if (i.catalog_id) m.set(i.catalog_id, i); m.set(norm(i.name), i) }); return m }, [have])
  const ql = q.trim()
  const list = useMemo<Matchable[]>(() => {
    if (ql.length < 2) return CATALOG.filter((m) => (m as { category?: string }).category === view)
    const seen = new Set<string>(), out: Matchable[] = []
    for (const m of [...CATALOG, ...big]) { if (out.length >= 300) break; if (!nameHit(m.hinglish, ql) && !nameHit(m.en, ql) && !nameHit(m.hi, ql)) continue; const k = norm(m.en); if (seen.has(k)) continue; seen.add(k); out.push(m) }
    return out
  }, [ql, view, big])
  const mineRows = have.filter((i) => ql.length < 2 || nameHit(i.name, ql))
  const own = (m: Matchable) => mine.get(m.id) ?? mine.get(norm(m.hinglish)) ?? mine.get(norm(m.en))
  const tick = (m: Matchable) => setAdd((a) => { const c = { ...a }; if (c[m.id]) delete c[m.id]; else c[m.id] = { catalog_id: m.id, name: m.hinglish, name_hi: m.hi, unit: m.unit ?? 'pc', loose: !!m.loose, price: '' }; return c })
  const adds = Object.values(add), prices = Object.entries(price).filter(([k, v]) => v !== String(have.find((i) => i.id === k)?.price ?? '')), total = adds.length + prices.length + gone.size
  const showMine = view === 'mine' && ql.length < 2, open = list.filter((m) => !own(m) && !add[m.id])
  const go = async () => { setBusy(true); await save({ add: adds, price: prices.map(([i, v]) => ({ id: i, price: v })), remove: [...gone] }, `Saved: ${[adds.length && `${adds.length} added`, prices.length && `${prices.length} prices`, gone.size && `${gone.size} removed`].filter(Boolean).join(', ')}.`); setBusy(false); setAdd({}); setPrice({}); setGone(new Set()) }
  const Mine = (i: Have) => { const off = gone.has(i.id)
    return <div key={i.id} className={`dk-item ${off ? 'off' : 'on'}`}><label><input type="checkbox" checked={!off} disabled={i.used} onChange={() => setGone((g) => { const c = new Set(g); if (off) c.delete(i.id); else c.add(i.id); return c })} /><Pic i={i} size={40} /><span><b>{i.name}</b><small>{i.used ? 'in use, cannot be removed' : 'in this shop'}</small></span></label>
      <Price v={price[i.id] ?? String(i.price ?? '')} set={(v) => setPrice((p) => ({ ...p, [i.id]: v }))} unit={i.unit} name={i.name} /></div> }
  return <div className="dk-setup">
    <aside className="dk-aisles">
      <button className={view === 'mine' && !ql ? 'on' : ''} onClick={() => { setView('mine'); setQ('') }}><Ic n="store" s={24} /><span>In this shop</span><b>{have.length}</b></button>
      {AISLES.map(([k, l]) => <button key={k} className={view === k && !ql ? 'on' : ''} onClick={() => { setView(k); setQ(''); setN(PAGE) }}><AisleArt cat={k} size={28} /><span>{l}</span></button>)}
    </aside>
    <div className="dk-pick">
      <div className="dk-row"><label className="dk-find"><Ic n="search" /><input placeholder={big.length ? `Search ${(CATALOG.length + big.length).toLocaleString('en-IN')} items, any spelling` : 'Search items'} value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE) }} aria-label="Search items" /></label>
        {!showMine && ql.length < 2 && open.length > 0 && <button className="ad-b" onClick={() => open.forEach(tick)}>Tick all {open.length}</button>}</div>
      {showMine ? (have.length === 0 ? <p className="dk-none">No items yet. Open an aisle on the side and tick what this shop sells.</p> : mineRows.slice(0, n).map(Mine))
        : list.slice(0, n).map((m) => { const o = own(m), a = add[m.id]
          return o ? Mine(o) : <div key={m.id} className={`dk-item ${a ? 'on' : ''}`}><label><input type="checkbox" checked={!!a} onChange={() => tick(m)} /><Pic i={{ name: m.hinglish, catalog_id: m.id }} size={40} /><span><b>{m.hinglish}</b><small>{m.hi}</small></span></label>
            {a && <Price v={a.price} set={(v) => setAdd((x) => ({ ...x, [m.id]: { ...x[m.id], price: v } }))} unit={a.unit} name={a.name} />}</div> })}
      {(showMine ? mineRows.length : list.length) > n && <button className="ad-b" onClick={() => setN(n + PAGE)}>Show more</button>}
      {ql.length >= 2 && !list.some((m) => norm(m.hinglish) === norm(ql)) && !add['new:' + norm(ql)] && !mine.get(norm(ql)) && <button className="ad-b" onClick={() => { setAdd((x) => ({ ...x, ['new:' + norm(ql)]: { catalog_id: '', name: ql, name_hi: '', unit: 'pc', loose: false, price: '' } })); setQ('') }}><Ic n="plus" />Add “{ql}” as a new item</button>}
    </div>
    {total > 0 && <div className="dk-save"><span>{[adds.length && `${adds.length} to add`, prices.length && `${prices.length} price${prices.length === 1 ? '' : 's'}`, gone.size && `${gone.size} to remove`].filter(Boolean).join(', ')}{adds.some((x) => !x.price) ? '. Items without a price ask the owner at the first bill.' : ''}</span><button className="ad-b" disabled={busy} onClick={() => { setAdd({}); setPrice({}); setGone(new Set()) }}>Clear</button><button className="ad-b pri" disabled={busy} onClick={go}>{busy ? 'Saving…' : 'Save'}</button></div>}
  </div>
}
const Price = ({ v, set, unit, name }: { v: string; set: (v: string) => void; unit: string; name: string }) => <span className="dk-price">₹<input inputMode="decimal" value={v} placeholder="price" onChange={(e) => set(money(e.target.value))} aria-label={`Price of ${name}`} /><small>/ {unit}</small></span>
