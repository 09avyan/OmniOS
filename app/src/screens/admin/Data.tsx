import { useEffect, useMemo, useState } from 'react'
import { call, inr, ago, fullTime, csvCell, saveFile, useLoad, Load } from './core'

export type ShopRef = { id: string; code: string; name: string }
type Browse = { rows: Record<string, unknown>[]; count: number | null; page: number; size: number }
const TABLES = ['stores', 'bills', 'bill_lines', 'customers', 'items', 'udhaar_entries', 'orders', 'suppliers', 'supplier_entries', 'stock_moves', 'usage_events', 'bag_orders', 'bag_requests', 'item_requests', 'feature_interest', 'store_devices', 'login_alerts']
const TIME = /(^at$|_at$|^last_seen$|^day$|^date$)/
const MONEY = /^(total|subtotal|price|cost|amount|balance|paid|due|discount|mrp|rate|revenue|sales|credit|debit|outstanding|margin)$/
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/
const label = (t: string) => t.replace(/_/g, ' ')

function Cell({ k, v, shops }: { k: string; v: unknown; shops: Map<string, ShopRef> }) {
  if (v == null || v === '') return <span className="ad-dim">—</span>
  if (typeof v === 'boolean') return <>{v ? 'yes' : 'no'}</>
  if (typeof v === 'object') return <span className="ad-mono">{JSON.stringify(v).slice(0, 60)}</span>
  const s = String(v)
  if (k === 'store_id' && shops.has(s)) { const sh = shops.get(s)!; return <span title={`${sh.name} (${s})`}><b>{sh.code}</b></span> }
  if (typeof v === 'string' && (ISO.test(s) || (TIME.test(k) && !isNaN(Date.parse(s))))) return <span title={fullTime(s)}>{ago(s)}</span>
  if (MONEY.test(k) && s !== '' && !isNaN(Number(s))) return <span className="n">{inr(s)}</span>
  if (typeof v === 'number') return <span className="n">{s}</span>
  return <span title={s.length > 40 ? s : undefined}>{s.length > 40 ? s.slice(0, 40) + '…' : s}</span>
}

export function Data({ shops, bump }: { shops: ShopRef[]; bump: number }) {
  const counts = useLoad<{ counts: Record<string, number | null> }>(() => call('table_counts'), [bump])
  const [table, setTable] = useState('bills'), [shop, setShop] = useState(''), [page, setPage] = useState(0), [size, setSize] = useState(25), [asc, setAsc] = useState(false)
  const [hidden, setHidden] = useState<Set<string>>(new Set()), [seen, setSeen] = useState(''), [q, setQ] = useState('')
  const [row, setRow] = useState<Record<string, unknown> | null>(null)
  const map = useMemo(() => new Map(shops.map((s) => [s.id, s])), [shops])
  const b = useLoad<Browse>(() => call('browse', { table, page, size, asc, ...(shop ? { store_id: shop } : {}) }), [table, shop, page, size, asc, bump])
  const rows = b.data?.rows
  const cols = useMemo(() => { const set = new Set<string>(); (rows ?? []).forEach((r) => Object.keys(r).forEach((k) => set.add(k))); return [...set] }, [rows])
  // first time a table shows up, keep the first 8 columns on screen and tuck the rest behind the chips
  useEffect(() => { if (cols.length && seen !== table) { setSeen(table); setHidden(new Set(cols.slice(8))) } }, [cols, table, seen])
  const shown = cols.filter((c) => !hidden.has(c))
  const view = useMemo(() => { const t = q.trim().toLowerCase(); return (rows ?? []).filter((r) => !t || JSON.stringify(r).toLowerCase().includes(t)) }, [rows, q])
  const total = b.data?.count ?? null, pages = total == null ? 1 : Math.max(1, Math.ceil(total / size))
  const pick = (t: string) => { setTable(t); setPage(0); setQ(''); setSeen('') }
  const csv = () => saveFile(`omnios-${table}-p${page + 1}-${new Date().toISOString().slice(0, 10)}.csv`, [shown.join(','), ...view.map((r) => shown.map((c) => csvCell(r[c])).join(','))].join('\n'))
  return <>
    <section className="ad-card ad-flush">
      <h2 className="ad-pad">Tables <small>read only</small></h2>
      <Load s={counts} rows={2}>{({ counts: c }) => <div className="ad-tabs" role="group" aria-label="Table">{TABLES.map((t) => (
        <button key={t} className={table === t ? 'on' : ''} aria-pressed={table === t} onClick={() => pick(t)}>{label(t)}<b className="n">{c[t] == null ? '—' : c[t]!.toLocaleString('en-IN')}</b></button>))}</div>}</Load>
    </section>
    <div className="ad-tools">
      <select className="ad-sel" aria-label="Shop" value={shop} onChange={(e) => { setShop(e.target.value); setPage(0) }}><option value="">All shops</option>{shops.map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}</select>
      <input className="ad-in" placeholder="Search the rows on this page" aria-label="Search loaded rows" value={q} onChange={(e) => setQ(e.target.value)} />
      <button className="ad-b" onClick={() => { setAsc(!asc); setPage(0) }}>{asc ? 'Oldest first' : 'Newest first'}</button>
      <select className="ad-sel" aria-label="Rows per page" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0) }}>{[25, 50, 100].map((n) => <option key={n} value={n}>{n} per page</option>)}</select>
      <button className="ad-b" disabled={!view.length} onClick={csv}>Download CSV</button>
    </div>
    {cols.length > 0 && <div className="ad-chips ad-cols" aria-label="Columns">{cols.map((c) => <button key={c} className={hidden.has(c) ? '' : 'on'} aria-pressed={!hidden.has(c)} onClick={() => setHidden((h) => { const n = new Set(h); if (n.has(c)) n.delete(c); else n.add(c); return n })}>{c}</button>)}</div>}
    <Load s={b} rows={6}>{() => (
      <section className="ad-card ad-flush">
        {view.length === 0 ? <p className="ad-empty">{q ? 'No rows on this page match.' : 'No rows.'}</p> : <div className="ad-tbl"><table>
          <thead><tr>{shown.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{view.map((r, i) => <tr key={i} tabIndex={0} onClick={() => setRow(r)} onKeyDown={(e) => { if (e.key === 'Enter') setRow(r) }}>{shown.map((c) => <td key={c}><Cell k={c} v={r[c]} shops={map} /></td>)}</tr>)}</tbody></table></div>}
        <div className="ad-pager">
          <span className="ad-meta">{total == null ? '' : total === 0 ? '0 rows' : `${page * size + 1}–${Math.min(total, page * size + (rows?.length ?? 0))} of ${total.toLocaleString('en-IN')}`}{q ? ` · ${view.length} match` : ''}</span>
          <button className="ad-b" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="ad-meta">Page {page + 1} of {pages}</span>
          <button className="ad-b" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </section>)}</Load>
    {row && <RowDrawer row={row} table={table} close={() => setRow(null)} />}
  </>
}

function RowDrawer({ row, table, close }: { row: Record<string, unknown>; table: string; close: () => void }) {
  const [done, setDone] = useState(false)
  const text = JSON.stringify(row, null, 2)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800) } catch { /* clipboard blocked */ } }
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [close])
  return <div className="ad-scrim" onClick={close}><aside className="ad-drawer" role="dialog" aria-label="Row detail" onClick={(e) => e.stopPropagation()}>
    <div className="ad-acts"><button className="ad-b" onClick={copy}>{done ? 'Copied' : 'Copy JSON'}</button><button className="ad-b" onClick={close}>Close</button></div>
    <h2 className="ad-dh">{label(table)} <small>one row</small></h2>
    <pre className="ad-json">{text}</pre>
  </aside></div>
}
