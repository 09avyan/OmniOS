import { Suspense, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Icon } from '../components/Icon'
import { UI2 } from '../lib/router'
import { Duo } from '../ui2/Duo'
import { successFx, errorFx } from '../lib/feedback'
import { adb, call, ago, useLoad } from './admin/core'
import type { Shop } from './admin/Parts'
import { lazy } from 'react'
import { GROUPS, MODULES, byId } from './admin/registry'
import { Planned } from './admin/Planned'

const KEY = 'omni-admin-theme'
type Mode = 'light' | 'dark'
const phoneMode = (): Mode => (typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
function savedMode(): Mode | null { try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null } catch { return null } }

export function Admin() {
  const [saved, setSaved] = useState<Mode | null>(savedMode)
  const [sys, setSys] = useState<Mode>(phoneMode)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const m = matchMedia('(prefers-color-scheme: dark)'), f = () => setSys(m.matches ? 'dark' : 'light')
    m.addEventListener?.('change', f); return () => m.removeEventListener?.('change', f)
  }, [])
  const mode = saved ?? sys
  const toggle = () => { const n: Mode = mode === 'dark' ? 'light' : 'dark'; setSaved(n); try { localStorage.setItem(KEY, n) } catch { /* private mode */ } }

  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  useEffect(() => {
    adb.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data: sub } = adb.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) { setIsAdmin(false); return }
    adb.from('admins').select('user_id').maybeSingle().then(({ data }) => setIsAdmin(!!data))
  }, [session])

  return (
    <div className="admin adm" data-theme={mode}>
      {!ready ? <main className="ad-center"><p className="ad-meta">Loading…</p></main>
        : !session ? <AdminLogin mode={mode} toggle={toggle} />
        : !isAdmin ? <main className="ad-center"><h1>Admin only</h1><p className="ad-meta">This account is not an admin.</p><button className="ad-b" onClick={() => adb.auth.signOut()}>Log out</button></main>
        : <Dashboard mode={mode} toggle={toggle} />}
    </div>
  )
}

function AdminLogin({ mode, toggle }: { mode: Mode; toggle: () => void }) {
  const [m, setM] = useState<'login' | 'setup'>('login')
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [code, setCode] = useState('')
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [note, setNote] = useState('')
  async function submit() {
    setErr(''); setBusy(true)
    try {
      if (m === 'setup') { await call('bootstrap', { email, password: pw, setup_code: code }); setNote('Admin created. Logging in…') }
      const { error } = await adb.auth.signInWithPassword({ email, password: pw })
      if (error) throw new Error('Email or password is wrong.')
      successFx()
    } catch (e) { errorFx(); setErr((e as Error).message) } finally { setBusy(false) }
  }
  return (
    <main className="ad-center">
      <form className="ad-card ad-login" onSubmit={(e) => { e.preventDefault(); if (email && pw && !busy) submit() }}>
        <h1>Digi Udyog Admin</h1>
        <p className="ad-meta">{m === 'login' ? 'Log in with your admin email.' : 'First-time setup: needs the setup code you saved in Supabase.'}</p>
        <label>Email<input className="ad-in" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password{m === 'setup' && ' (10+ characters)'}<input className="ad-in" type="password" autoComplete={m === 'setup' ? 'new-password' : 'current-password'} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        {m === 'setup' && <label>Setup code<input className="ad-in" value={code} onChange={(e) => setCode(e.target.value)} /></label>}
        {err && <div className="ad-fail" role="alert">{err}</div>}
        {note && <p className="ad-meta">{note}</p>}
        <button type="submit" className="ad-b pri" disabled={busy || !email || !pw}>{busy ? 'Please wait…' : m === 'login' ? 'Log in' : 'Create admin'}</button>
        <button type="button" className="ad-b" onClick={() => { setM(m === 'login' ? 'setup' : 'login'); setErr('') }}>{m === 'login' ? 'First time? Set up admin' : 'Back to log in'}</button>
        <button type="button" className="ad-link" onClick={toggle}>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</button>
      </form>
    </main>
  )
}

const ShopDrawer = lazy(() => import('./admin/Parts').then((m) => ({ default: m.ShopDrawer })))
const fromHash = () => { const id = location.hash.replace(/^#\/?/, ''); return byId(id) ? id : 'overview' }

const DUO: Record<string, string> = { overview: 'home', shops: 'shop', online: 'bag', demand: 'asked', bags: 'bags', billing: 'cash', revenue: 'bill', plans: 'plan', pilot: 'count', sponsored: 'rate', analytics: 'chart', logs: 'list', data: 'stockin', export: 'truck', agents: 'ask', khata: 'camera', profit: 'chart', loans: 'pot', network: 'truck', credit: 'book', trends: 'chart' }
function Dashboard({ mode, toggle }: { mode: Mode; toggle: () => void }) {
  const [view, setView] = useState<string>(fromHash)
  const [open, setOpen] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState<{ t: string; bad: boolean } | null>(null)
  const [rev, setRev] = useState(0)
  const [stamp, setStamp] = useState(() => new Date().toISOString())
  const [, tick] = useState(0)
  const sh = useLoad<Shop[]>(() => call('shops_list'), [rev])
  const refresh = () => { setRev((x) => x + 1); setStamp(new Date().toISOString()) }
  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 30000); return () => clearInterval(t) }, [])
  const act = async (fn: () => Promise<unknown>, done: string) => {
    setMsg(null)
    try { await fn(); successFx(); setMsg({ t: done, bad: false }); refresh() } catch (e) { errorFx(); setMsg({ t: (e as Error).message, bad: true }) }
  }
  useEffect(() => { if (msg && !msg.bad) { const t = setTimeout(() => setMsg(null), 6000); return () => clearTimeout(t) } }, [msg])
  const go = (v: string) => { setView(v); setOpen(null); try { history.replaceState(null, '', '#/' + v) } catch { /* ignore */ } }
  const mod = byId(view) ?? MODULES[0]
  const title = mod.label
  return (
    <div className="ad-shell">
      <nav className="ad-side" aria-label="Admin sections">
        {UI2 ? <div className="ad-brand"><img src="/icon-192.png" alt="" width={40} height={40} /><span>Digi Udyog<small>Admin</small></span></div> : <div className="ad-brand">Digi Udyog Admin</div>}
        {GROUPS.map((g) => <div key={g} className="ad-navw"><div className="ad-sec">{g}</div>{MODULES.filter((m) => m.group === g && !m.hidden).map((m) => <button key={m.id} className={`ad-nav ${view === m.id ? 'on' : ''}`} aria-current={view === m.id ? 'page' : undefined} onClick={() => go(m.id)}>{UI2 ? <Duo name={DUO[m.id] ?? 'plan'} size={22} /> : <Icon name={m.icon} size={20} />}{m.label}{m.phase > 1 && <i className="ad-soon">soon</i>}</button>)}</div>)}
      </nav>
      <main className="ad-main">
        <div className="ad-bar">
          <h1>{title}</h1>
          <ShopSearch sh={sh.data} pick={(id) => setOpen(id)} />
          <span className="ad-stamp" title={new Date(stamp).toLocaleString('en-IN')}>Updated {ago(stamp)}</span>
          <button className="ad-b" onClick={refresh}>Refresh</button>
          <button className="ad-b" onClick={toggle} aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>{mode === 'dark' ? 'Light' : 'Dark'}</button>
          <button className="ad-b" onClick={() => adb.auth.signOut()}>Sign out</button>
        </div>
        {msg && <div className={msg.bad ? 'ad-fail' : 'ad-ok'} role="status">{msg.t}</div>}
        <div className="ad-page">
          <Suspense fallback={<p className="ad-empty">Loading…</p>}>
            {mod.planned ? <Planned m={mod} /> : mod.render?.({ shops: sh.data ?? [], rev, act, open: setOpen, go, q, setQ, sh })}
          </Suspense>
        </div>
      </main>
      {open && <Suspense fallback={null}><ShopDrawer id={open} close={() => setOpen(null)} act={async (f, d) => { await act(f, d) }} /></Suspense>}
    </div>
  )
}

function ShopSearch({ sh, pick }: { sh: Shop[] | null; pick: (id: string) => void }) {
  const [t, setT] = useState('')
  const k = t.trim().toLowerCase()
  const hits = k && sh ? sh.filter((s) => `${s.code} ${s.name}`.toLowerCase().includes(k)).slice(0, 6) : []
  const jump = (id: string) => { pick(id); setT('') }
  return <div className="ad-gs">
    <input className="ad-in" placeholder="Find a shop by code or name" aria-label="Find a shop" value={t} onChange={(e) => setT(e.target.value)}
      onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) jump(hits[0].id); if (e.key === 'Escape') setT('') }} />
    {k && <div className="ad-gs-list" role="listbox">{hits.length === 0 ? <p className="ad-empty">{sh ? 'No shop matches.' : 'Loading shops…'}</p> : hits.map((s) => <button key={s.id} role="option" aria-selected="false" className="ad-row" onClick={() => jump(s.id)}><b>{s.code}</b><span className="g">{s.name}</span></button>)}</div>}
  </div>
}
