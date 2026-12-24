import { useEffect, useMemo, useState } from 'react'
import { call, useLoad, type Act } from '../admin/core'
import { CATALOG } from '../../voice/catalog'
import type { Matchable } from '../../voice/match'
import { loadUniverse, norm, universeMatchables } from '../../lib/universe'
import { nameHit } from '../../lib/find'
import { Pic } from '../../ui2/ItemArt'
import { Ic, Load, None } from './parts'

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
  const own = (m: Matchable) => mine.get(m.id) ?? mine.get(norm(m.hinglish)) ?? mine.get(norm(m.en))
  const ql = q.trim()
  const list = useMemo<Matchable[]>(() => {
    if (ql.length < 2) return CATALOG.filter((m) => (m as { category?: string }).category === view)
    const seen = new Set<string>(), out: Matchable[] = []
    for (const m of [...CATALOG, ...big]) { if (out.length >= 300) break; if (!nameHit(m.hinglish, ql) && !nameHit(m.en, ql) && !nameHit(m.hi, ql)) continue; const k = own(m)?.id ?? norm(m.en); if (seen.has(k)) continue; seen.add(k); out.push(m) }
    return out
  }, [ql, view, big, mine])
  const mineRows = have.filter((i) => ql.length < 2 || nameHit(i.name, ql))
  const tick = (m: Matchable) => setAdd((a) => { const c = { ...a }; if (c[m.id]) delete c[m.id]; else c[m.id] = { catalog_id: m.id, name: m.hinglish, name_hi: m.hi, unit: m.unit ?? 'pc', loose: !!m.loose, price: '' }; return c })
  const adds = Object.values(add), prices = Object.entries(price).filter(([k, v]) => v !== String(have.find((i) => i.id === k)?.price ?? '')), total = adds.length + prices.length + gone.size
  const showMine = view === 'mine' && ql.length < 2, open = list.filter((m) => !own(m) && !add[m.id])
  const go = async () => { setBusy(true); await save({ add: adds, price: prices.map(([i, v]) => ({ id: i, price: v })), remove: [...gone] }, `Saved: ${[adds.length && `${adds.length} added`, prices.length && `${prices.length} prices`, gone.size && `${gone.size} removed`].filter(Boolean).join(', ')}.`); setBusy(false); setAdd({}); setPrice({}); setGone(new Set()) }
  const Mine = (i: Have) => { const off = gone.has(i.id)
    return <li key={i.id} className={off ? 'off' : ''}><label>{i.used ? <span className="kept" role="img" aria-label="In this shop"><Ic n="tick" s={20} /></span> : <input type="checkbox" checked={!off} onChange={() => setGone((g) => { const c = new Set(g); if (off) c.delete(i.id); else c.add(i.id); return c })} />}<Pic i={i} size={44} /><span>{i.name}{off && <small>Will be removed</small>}</span></label>
      <Price v={price[i.id] ?? String(i.price ?? '')} set={(v) => setPrice((p) => ({ ...p, [i.id]: v }))} unit={i.unit} name={i.name} /></li> }
  return <div className="pick">
    <nav aria-label="Aisles">
      <button aria-pressed={view === 'mine' && !ql} onClick={() => { setView('mine'); setQ('') }}>In this shop<i>{have.length}</i></button>
      {AISLES.map(([k, l]) => <button key={k} aria-pressed={view === k && !ql} onClick={() => { setView(k); setQ(''); setN(PAGE) }}>{l}</button>)}
    </nav>
    <div>
      <div className="line"><input type="search" className="only" placeholder={big.length ? `Search ${(CATALOG.length + big.length).toLocaleString('en-IN')} items, any spelling` : 'Search items'} value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE) }} aria-label="Search items" />
        {!showMine && ql.length < 2 && open.length > 0 && <button className="b" onClick={() => open.forEach(tick)}>Tick all {open.length}</button>}</div>
      {showMine && have.some((i) => i.used) && <p className="dim">Untick an item to remove it. A tick without a box means the item is on past bills, so it stays.</p>}
      <ul className="items">{showMine ? mineRows.slice(0, n).map(Mine)
        : list.slice(0, n).map((m) => { const o = own(m), a = add[m.id]
          return o ? Mine(o) : <li key={m.id}><label><input type="checkbox" checked={!!a} onChange={() => tick(m)} /><Pic i={{ name: m.hinglish, catalog_id: m.id }} size={44} /><span>{m.hinglish}<small lang="hi">{m.hi}</small></span></label>
            {a && <Price v={a.price} set={(v) => setAdd((x) => ({ ...x, [m.id]: { ...x[m.id], price: v } }))} unit={a.unit} name={a.name} />}</li> })}</ul>
      {showMine && have.length === 0 && <None>No items yet. Pick an aisle and tick what this shop sells.</None>}
      {(showMine ? mineRows.length : list.length) > n && <button className="link" onClick={() => setN(n + PAGE)}>Show more</button>}
      {ql.length >= 2 && !list.some((m) => norm(m.hinglish) === norm(ql)) && !add['new:' + norm(ql)] && !mine.get(norm(ql)) && <button className="b" onClick={() => { setAdd((x) => ({ ...x, ['new:' + norm(ql)]: { catalog_id: '', name: ql, name_hi: '', unit: 'pc', loose: false, price: '' } })); setQ('') }}>Add “{ql}” as a new item</button>}
    </div>
    {total > 0 && <div className="save"><p>{[adds.length && `${adds.length} to add`, prices.length && `${prices.length} price${prices.length === 1 ? '' : 's'} changed`, gone.size && `${gone.size} to remove`].filter(Boolean).join(', ')}{adds.some((x) => !x.price) ? '. Without a price, the app asks the owner at the first bill.' : ''}</p><button className="b" disabled={busy} onClick={() => { setAdd({}); setPrice({}); setGone(new Set()) }}>Undo</button><button className="b go" disabled={busy} onClick={go}>{busy ? 'Saving…' : 'Save items'}</button></div>}
  </div>
}
const Price = ({ v, set, unit, name }: { v: string; set: (v: string) => void; unit: string; name: string }) => <span className="price">₹<input inputMode="decimal" value={v} placeholder="0" onChange={(e) => set(money(e.target.value))} aria-label={`Price of ${name}`} />/ {unit}</span>
