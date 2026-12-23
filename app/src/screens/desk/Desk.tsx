import { Suspense, useEffect, useState } from 'react'
import { successFx, errorFx } from '../../lib/feedback'
import { adb, call, ago, useLoad } from '../admin/core'
import type { Shop } from '../admin/Parts'
import { GROUPS, MODULES, byId } from '../admin/registry'
import { Ic } from './bits'
import type { Health } from './health'
import { ShopList } from './ShopList'
import { ShopPage } from './ShopPage'
import { Today } from './Today'
import './desk.css'

// The new admin at /v2/admin, waiting for the owner's yes before it replaces /admin. Same login, same data, same server actions.
const ICON: Record<string, string> = { overview: 'chart', shops: 'store', online: 'globe', demand: 'asked', bags: 'bags', billing: 'coin', revenue: 'receipt', plans: 'doc', pilot: 'spark', sponsored: 'eye', analytics: 'sliders', logs: 'history', data: 'box', export: 'send' }
const MAIN = ['overview', 'shops', 'billing', 'online']
const LIVE = MODULES.filter((m) => m.phase === 1)
type At = { view: string; shop: string | null }
const fromHash = (): At => { const [v, id] = location.hash.replace(/^#\/?/, '').split('/'); return v === 'shop' && id ? { view: 'shops', shop: id } : { view: byId(v)?.phase === 1 ? v : 'overview', shop: null } }

export function Desk({ mode, toggle }: { mode: 'light' | 'dark'; toggle: () => void }) {
  const [at, setAt] = useState<At>(fromHash), [more, setMore] = useState(false), [health, setHealth] = useState<Health | ''>(''), [q, setQ] = useState('')
  const [msg, setMsg] = useState<{ t: string; bad: boolean } | null>(null), [rev, setRev] = useState(0), [stamp, setStamp] = useState(() => new Date().toISOString())
  const [, tick] = useState(0)
  const sh = useLoad<Shop[]>(() => call('shops_list'), [rev])
  const refresh = () => { setRev((x) => x + 1); setStamp(new Date().toISOString()) }
  useEffect(() => { const f = () => setAt(fromHash()); addEventListener('hashchange', f); const t = setInterval(() => tick((x) => x + 1), 30000); return () => { removeEventListener('hashchange', f); clearInterval(t) } }, [])
  useEffect(() => { if (msg && !msg.bad) { const t = setTimeout(() => setMsg(null), 5000); return () => clearTimeout(t) } }, [msg])
  useEffect(() => { scrollTo(0, 0) }, [at.view, at.shop])
  const go = (v: string) => { setMore(false); location.hash = '#/' + v }
  const open = (id: string) => { setMore(false); location.hash = '#/shop/' + id }
  const act = async (fn: () => Promise<unknown>, done: string) => { setMsg(null); try { await fn(); successFx(); setMsg({ t: done, bad: false }); refresh() } catch (e) { errorFx(); setMsg({ t: (e as Error).message, bad: true }) } }
  const mod = byId(at.view) ?? MODULES[0], name = (id: string, l: string) => (id === 'overview' ? 'Today' : l)
  const Nav = ({ id, l }: { id: string; l: string }) => <button className={`dk-nav ${at.view === id ? 'on' : ''}`} aria-current={at.view === id ? 'page' : undefined} onClick={() => go(id)}><Ic n={ICON[id] ?? 'box'} />{name(id, l)}</button>
  const groups = GROUPS.map((g) => [g, LIVE.filter((m) => m.group === g && !m.hidden)] as const).filter(([, m]) => m.length)
  return <div className="dk">
    <nav className="dk-side" aria-label="Admin"><div className="dk-brand"><img src="/icon-192.png" alt="" width="32" height="32" />Digi Udyog</div>{groups.map(([g, ms]) => <div key={g}><h3>{g}</h3>{ms.map((m) => <Nav key={m.id} id={m.id} l={m.label} />)}</div>)}</nav>
    <main className="dk-main">
      <div className="dk-top"><h1>{at.shop ? 'Shop' : name(mod.id, mod.label)}</h1><Jump list={sh.data} pick={open} go={go} />
        <button className="dk-ib" onClick={refresh} aria-label="Refresh" title={`Updated ${ago(stamp)}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7" /></svg></button>
        <button className="dk-ib" onClick={toggle} aria-label={mode === 'dark' ? 'Light mode' : 'Dark mode'}><Ic n={mode === 'dark' ? 'sun' : 'moon'} /></button>
        <button className="dk-ib" onClick={() => { if (confirm('Sign out of admin?')) adb.auth.signOut() }} aria-label="Sign out" title="Sign out"><Ic n="out" /></button></div>
      <div className="dk-page">
        <Suspense fallback={<p className="dk-none">Loading…</p>}>
          {at.shop ? <ShopPage key={at.shop} id={at.shop} row={sh.data?.find((s) => s.id === at.shop)} act={act} back={() => go('shops')} />
            : at.view === 'overview' ? <Today key={rev} sh={sh} open={open} go={go} setHealth={setHealth} />
            : at.view === 'shops' ? <ShopList sh={sh} open={open} health={health} setHealth={setHealth} create={() => go('create')} />
            : mod.render?.({ shops: sh.data ?? [], rev, act, open, go, q, setQ, sh })}
        </Suspense>
      </div>
    </main>
    <nav className="dk-foot" aria-label="Main">{MAIN.map((id) => <Nav key={id} id={id} l={byId(id)!.label} />)}<button className={`dk-nav ${more ? 'on' : ''}`} aria-expanded={more} onClick={() => setMore(!more)}><Ic n="menu" />More</button></nav>
    {more && <div className="dk-more" onClick={() => setMore(false)}><div onClick={(e) => e.stopPropagation()}>{groups.map(([g, ms]) => <div key={g}><h3>{g}</h3>{ms.filter((m) => !MAIN.includes(m.id)).map((m) => <Nav key={m.id} id={m.id} l={m.label} />)}</div>)}</div></div>}
    {msg && <div className={`dk-toast ${msg.bad ? 'bad' : ''}`} role="status"><Ic n={msg.bad ? 'alert' : 'tick'} /><span>{msg.t}</span>{msg.bad && <button className="dk-ib" onClick={() => setMsg(null)} aria-label="Close"><Ic n="x" /></button>}</div>}
  </div>
}

// One box for everything: type a shop or a screen name. "/" puts the cursor here.
function Jump({ list, pick, go }: { list: Shop[] | null; pick: (id: string) => void; go: (v: string) => void }) {
  const [t, setT] = useState('')
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select')) { e.preventDefault(); document.getElementById('dk-jump')?.focus() } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  const k = t.trim().toLowerCase()
  const hits = !k ? [] : [...(list ?? []).filter((s) => `${s.code} ${s.name} ${s.area ?? ''}`.toLowerCase().includes(k)).slice(0, 6).map((s) => ({ id: s.id, a: s.name, b: s.code, f: () => pick(s.id) })), ...LIVE.filter((m) => m.label.toLowerCase().includes(k)).slice(0, 4).map((m) => ({ id: m.id, a: m.label, b: 'Screen', f: () => go(m.id) }))]
  const run = (f: () => void) => { setT(''); f() }
  return <div className="dk-jump"><label className="dk-find"><Ic n="search" /><input id="dk-jump" placeholder="Find a shop or screen" autoComplete="off" value={t} onChange={(e) => setT(e.target.value)} aria-label="Find a shop or screen" onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) run(hits[0].f); if (e.key === 'Escape') setT('') }} /></label>
    {k && <div className="dk-hits">{hits.length === 0 ? <p className="dk-none">Nothing matches.</p> : hits.map((h) => <button key={h.id} onClick={() => run(h.f)}><b>{h.a}</b><small>{h.b}</small></button>)}</div>}</div>
}
