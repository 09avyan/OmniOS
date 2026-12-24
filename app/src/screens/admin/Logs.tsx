import { useEffect, useMemo, useState } from 'react'
import { call, ago, fullTime, inr, csvCell, saveFile, useLoad, Load } from './core'
import type { ShopRef } from './Data'

type Ev = { id?: number | string; store_id: string | null; kind: string; meta: Record<string, unknown> | null; at: string }
type Page = { rows: Ev[]; count: number | null }
const KINDS = ['all', 'voice_save', 'voice', 'bill', 'return', 'galla', 'stock_in', 'stock_check', 'receipt', 'order', 'ai', 'open', 'error'] as const
const NAME: Record<string, string> = { voice_save: 'Voice bill', voice: 'Voice heard', bill: 'Bill', return: 'Return', galla: 'Cash drawer', stock_in: 'Stock in', stock_check: 'Stock count', receipt: 'Receipt', order: 'Online order', ai: 'AI call', open: 'App opened', error: 'App error' }
const s = (v: unknown) => (v == null ? '' : String(v))

// one plain sentence per event, so a log line reads without opening it
function say(e: Ev): string {
  const m = (e.meta ?? {}) as Record<string, unknown>
  switch (e.kind) {
    case 'voice_save': {
      const l = (m.lines as { id: string; said: string; fixed: boolean }[] | undefined) ?? []
      return `“${s(m.heard)}” → ${l.map((x) => x.id + (x.fixed ? ' (fixed)' : '')).join(', ') || 'no lines'}`
    }
    case 'voice': return `${m.sure ? 'sure' : 'unsure'}, ${s(m.intent)}`
    case 'bill': return m.voice ? 'by voice' : 'by hand'
    case 'return': return `refund ${inr(s(m.refund))}`
    case 'galla': return `said ${inr(s(m.said))}, expected ${inr(s(m.expected))}, via ${s(m.via)}`
    case 'stock_check': return `${s(m.items)} items, ${s(m.mismatch)} mismatch`
    case 'receipt': return `${s(m.lines)} lines, total ${inr(s(m.total))}${m.photo ? ', photo' : ''}`
    case 'ai': return `${s(m.what)}, ${s(m.model)}, ${s(m.intent)}`
    default: return m && Object.keys(m).length ? JSON.stringify(m).slice(0, 120) : ''
  }
}

export function Logs({ shops, bump }: { shops: ShopRef[]; bump: number }) {
  const [kind, setKind] = useState<string>('all'), [shop, setShop] = useState(''), [page, setPage] = useState(0), [q, setQ] = useState('')
  const [live, setLive] = useState(false), [tick, setTick] = useState(0), [open, setOpen] = useState<string | null>(null)
  const map = useMemo(() => new Map(shops.map((x) => [x.id, x])), [shops])
  useEffect(() => { if (!live) return; const t = setInterval(() => setTick((x) => x + 1), 15000); return () => clearInterval(t) }, [live])
  const size = 50
  const r = useLoad<Page>(() => call('browse', { table: 'usage_events', page, size, ...(shop ? { store_id: shop } : {}), ...(kind !== 'all' ? { filters: { kind } } : {}) }), [kind, shop, page, bump, tick])
  const vs = useLoad<Page>(() => call('browse', { table: 'usage_events', page: 0, size: 100, ...(shop ? { store_id: shop } : {}), filters: { kind: 'voice_save' } }), [shop, bump, tick])
  const quality = useMemo(() => {
    const rows = vs.data?.rows ?? []; let lines = 0, fixed = 0
    for (const e of rows) for (const l of ((e.meta?.lines as { fixed: boolean }[] | undefined) ?? [])) { lines++; if (l.fixed) fixed++ }
    return { bills: rows.length, lines, fixed, right: lines ? Math.round(((lines - fixed) / lines) * 100) : null }
  }, [vs.data])
  const rows = useMemo(() => { const t = q.trim().toLowerCase(); return (r.data?.rows ?? []).filter((e) => !t || (say(e) + ' ' + e.kind + ' ' + (map.get(e.store_id ?? '')?.code ?? '')).toLowerCase().includes(t)) }, [r.data, q, map])
  const total = r.data?.count ?? null, pages = total == null ? 1 : Math.max(1, Math.ceil(total / size))
  const csv = () => saveFile(`omnios-logs-${new Date().toISOString().slice(0, 10)}.csv`, ['time,shop,kind,what,meta', ...rows.map((e) => [e.at, map.get(e.store_id ?? '')?.code ?? '', e.kind, say(e), JSON.stringify(e.meta ?? {})].map(csvCell).join(','))].join('\n'))
  return <>
    <section className="ad-card">
      <h2>Voice accuracy <small>last {quality.bills} voice bills{shop ? ' of this shop' : ''}</small></h2>
      {quality.right == null ? <p className="ad-empty">No voice bills logged yet.</p>
        : <p className="ad-meta"><b className="n" style={{ fontSize: 28 }}>{quality.right}%</b> of lines were right first time, {quality.fixed} of {quality.lines} lines had to be fixed by the shop. Open the “Voice bill” lines below to see what was heard and what it became.</p>}
    </section>
    <section className="ad-card ad-flush">
      <div className="ad-pad">
        <h2>Activity log <small>{total ?? '…'} events{live ? ', live' : ''}</small></h2>
        <div className="ad-acts" style={{ flexWrap: 'wrap' }}>
          {KINDS.map((k) => <button key={k} className={'ad-b' + (kind === k ? ' on' : '')} onClick={() => { setKind(k); setPage(0) }}>{k === 'all' ? 'All' : NAME[k]}</button>)}
        </div>
        <div className="ad-inline" style={{ marginTop: 8 }}>
          <select className="ad-in" value={shop} onChange={(e) => { setShop(e.target.value); setPage(0) }}><option value="">All shops</option>{shops.map((x) => <option key={x.id} value={x.id}>{x.code}, {x.name}</option>)}</select>
          <input className="ad-in" placeholder="Search this page…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className={'ad-b' + (live ? ' on' : '')} onClick={() => setLive(!live)}>{live ? 'Live: on' : 'Live: off'}</button>
          <button className="ad-b" onClick={csv}>Download page</button>
        </div>
      </div>
      <Load s={r} rows={8}>{() => rows.length === 0 ? <p className="ad-empty">Nothing here.</p> : <>
        {rows.map((e, i) => { const k = `${e.at}${i}`; return <div key={k} className="ad-row" style={{ cursor: 'pointer', flexWrap: 'wrap' }} onClick={() => setOpen(open === k ? null : k)}>
          <b>{map.get(e.store_id ?? '')?.code ?? '—'}</b>
          <span className="g"><span className="ad-st">{NAME[e.kind] ?? e.kind}</span> {say(e)}<small title={fullTime(e.at)}>{ago(e.at)}</small></span>
          {open === k && <pre className="ad-mono" style={{ width: '100%', whiteSpace: 'pre-wrap', margin: '8px 0 0' }}>{JSON.stringify(e.meta ?? {}, null, 2)}</pre>}
        </div> })}
        <div className="ad-acts ad-pad"><button className="ad-b" disabled={page === 0} onClick={() => setPage(page - 1)}>Newer</button><span className="ad-meta">Page {page + 1} of {pages}</span><button className="ad-b" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Older</button></div>
      </>}</Load>
    </section>
  </>
}
