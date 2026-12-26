import { useCallback, useEffect, useState } from 'react'
import { successFx, errorFx } from '../../lib/feedback'
import { adb, call, signOut, useAdmin, useLoad, type Act, type Shop } from '../admin/core'
import { Ic, Load, None, Tabs } from './parts'
import { Today } from './Today'
import { NewShop, Shops } from './Shops'
import { ShopPage } from './Shop'
import { Adverts } from './Adverts'
import { Collect, Income, Pilot, Prices } from './Money'
import { Bags, Customers, Requests } from './Orders'
import { Activity, Download, Tables, Use } from './Reports'
import { Help } from './Help'
import { Improve, VisitForm, Visits } from './Visits'
import { HEALTH } from './health'
import { TASKS, findTasks, linkOf } from './tasks'
import './desk.css'

// The admin at /v2/admin, waiting for the owner's yes before it takes over /admin. Six places; what used to be separate screens are parts of them.
const NAV = [
  ['today', 'Today', 'list', []],
  ['shops', 'Shops', 'store', []],
  ['visits', 'Visits', 'hear', [['log', 'All visits'], ['improve', 'What to improve']]],
  ['money', 'Money', 'coin', [['collect', 'To collect'], ['income', 'Income'], ['prices', 'Plans and prices'], ['pilot', 'Pilot shops'], ['adverts', 'Brand adverts']]],
  ['orders', 'Orders', 'bag', [['customers', 'From customers'], ['bags', 'Carry bags'], ['requests', 'Requests']]],
  ['reports', 'Reports', 'doc', [['use', 'How shops use it'], ['activity', 'Voice and activity'], ['tables', 'All data'], ['download', 'Download']]],
] as const satisfies readonly (readonly [string, string, string, readonly (readonly [string, string])[]])[]
type At = { place: string; part: string; tab: string }
function fromHash(): At {
  const [a = '', b = '', c = ''] = location.hash.replace(/^#\/?/, '').split('/')
  if (a === 'shop' && b) return { place: 'shop', part: b, tab: c }
  if (a === 'help' || (a === 'pick' && TASKS.some((t) => t.id === b && t.tab))) return { place: a, part: b, tab: '' }
  if (a === 'visits' && (b === 'new' || (b === 'edit' && c))) return { place: a, part: b, tab: c }
  const n = NAV.find((x) => x[0] === a) ?? NAV[0]
  return { place: n[0], part: n[3].some((p) => p[0] === b) || (a === 'shops' && (b === 'new' || HEALTH.some((h) => h[0] === b))) ? b : n[3][0]?.[0] ?? '', tab: '' }
}

const KEY = 'omni-admin-theme'
function useTheme() {
  const [t, setT] = useState(() => { try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light' } catch { return 'light' } })
  useEffect(() => { document.documentElement.dataset.theme = t; document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#07252D') }, [t])
  return [t, () => setT((o) => { const n = o === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, n) } catch { /* private mode */ } return n })] as const
}

export function Desk() {
  const who = useAdmin(), [theme, flip] = useTheme()
  return <div className="desk">{who === 'wait' ? null : who === 'out' ? <SignIn /> : who === 'no' ? <main className="gate"><h1>Not an admin</h1><p>This account cannot open the admin.</p><button className="b" onClick={() => signOut()}>Log out</button></main> : <Shell theme={theme} flip={flip} />}</div>
}

function Shell({ theme, flip }: { theme: string; flip: () => void }) {
  const [at, setAt] = useState<At>(fromHash), [msg, setMsg] = useState<{ t: string; bad: boolean } | null>(null), [rev, setRev] = useState(0), [menu, setMenu] = useState(false)
  const got = useLoad<Shop[]>(() => call('shops_list'), [rev]), sh = { ...got, err: got.data ? '' : got.err } // a failed refresh keeps the list that is there
  useEffect(() => { const f = () => { setAt(fromHash()); setMenu(false); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => { if (msg && !msg.bad) { const t = setTimeout(() => setMsg(null), 5000); return () => clearTimeout(t) } }, [msg])
  useEffect(() => { if (!menu) return; const f = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as HTMLElement).closest('.menu')) setMenu(false) }; addEventListener('pointerdown', f); addEventListener('keydown', f); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f) } }, [menu])
  const refresh = useCallback(() => setRev((x) => x + 1), [])
  const go = (to: string) => { location.hash = '#/' + to }, open = (id: string) => go('shop/' + id)
  const act: Act = async (fn, done) => { setMsg(null); try { await fn(); successFx(); setMsg({ t: done, bad: false }); setRev((x) => x + 1) } catch (e) { errorFx(); setMsg({ t: (e as Error).message, bad: true }) } }
  const on = at.place === 'shop' || at.place === 'pick' ? 'shops' : at.place, here = NAV.find((n) => n[0] === on) ?? (['help', 'How to use this', '', []] as const), shops = sh.data ?? []
  useEffect(() => { document.title = `${here[1]}, Digi Udyog admin` }, [here])
  const screen = () => { switch (`${at.place}/${at.part}`) {
    case 'today/': return <Today sh={sh} rev={rev} late={!!got.err} refresh={refresh} go={go} />
    case 'help/': return <Help go={go} />
    case 'shops/new': return <NewShop act={act} go={go} />
    case 'visits/log': return <Visits act={act} go={go} shops={shops} />
    case 'visits/improve': return <Improve act={act} shops={shops} />
    case 'visits/new': return <VisitForm key={'new' + at.tab} store={at.tab} shops={shops} act={act} go={go} />
    case 'visits/edit': return <VisitForm key={at.tab} id={at.tab} shops={shops} act={act} go={go} />
    case 'money/collect': return <Collect act={act} go={go} />
    case 'money/income': return <Income act={act} />
    case 'money/prices': return <Prices act={act} />
    case 'money/pilot': return <Pilot open={open} />
    case 'money/adverts': return <Adverts act={act} />
    case 'orders/customers': return <Customers open={open} />
    case 'orders/bags': return <Bags act={act} />
    case 'orders/requests': return <Requests act={act} shops={shops} open={open} />
    case 'reports/use': return <Use />
    case 'reports/activity': return <Activity shops={shops} />
    case 'reports/tables': return <Tables shops={shops} />
    case 'reports/download': return <Download act={act} />
    default: return at.place === 'shops' || at.place === 'pick' ? <Shops sh={sh} go={go} show={at.part} task={at.place === 'pick' ? TASKS.find((t) => t.id === at.part) : undefined} /> : at.place === 'shop' ? <Load s={sh}>{(l) => <ShopPage key={at.part} id={at.part} tab={at.tab} shops={l} row={l.find((s) => s.id === at.part)} act={act} go={go} />}</Load> : <None>Nothing here.</None>
  } }
  const Places = () => <>{NAV.map(([id, l, i]) => <a key={id} href={`#/${id}`} aria-current={on === id ? 'page' : undefined}><Ic n={i} s={22} /><span>{l}</span></a>)}</>
  return <>
    <header className="bar">
      <a className="mark" href="#/today" aria-label="Digi Udyog admin, Today"><img src="/icon-192.png" alt="" width="32" height="32" /><b>Digi Udyog</b></a>
      <nav className="places" aria-label="Main"><Places /></nav>
      <Find list={shops} open={open} go={go} />
      <a className="help" href="#/help" aria-current={on === 'help' ? 'page' : undefined}>Help</a>
      <div className="menu"><button className="you" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}><Ic n="gear" s={22} /></button>
        {menu && <div>
          <button onClick={() => go('help')}>How to use this</button>
          <button onClick={flip}>{theme === 'dark' ? 'Light screen' : 'Dark screen'}</button>
          <button onClick={() => signOut()}>Log out</button></div>}</div>
    </header>
    <main>
      {here[3].length > 0 && <Tabs label={here[1]} v={at.part} set={(p) => go(`${on}/${p}`)} opts={here[3] as readonly (readonly [string, string])[] as (readonly [string, string])[]} />}
      {screen()}
    </main>
    <nav className="foot" aria-label="Main"><Places /></nav>
    {msg && <div className={`toast ${msg.bad ? 'bad' : ''}`} role={msg.bad ? 'alert' : 'status'}><span>{msg.t}</span>{msg.bad && <button onClick={() => setMsg(null)}>Close</button>}</div>}
  </>
}

// Type a shop's name, code, area or phone, a task from the guide ("pin", "payment") or a screen. "/" puts the cursor here.
function Find({ list, open, go }: { list: Shop[]; open: (id: string) => void; go: (to: string) => void }) {
  const [t, setT] = useState(''), [i, setI] = useState(0)
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select')) { e.preventDefault(); document.getElementById('find')?.focus() } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  const k = t.trim().toLowerCase(), screens = NAV.flatMap(([id, l, , parts]) => parts.length ? parts.map(([p, pl]) => ({ to: `${id}/${p}`, a: pl, b: l })) : [{ to: id as string, a: l as string, b: 'Screen' }])
  const hits = !k ? [] : [...list.filter((s) => `${s.name} ${s.code} ${s.area ?? ''} ${s.phone ?? ''} ${s.owner_name ?? ''}`.toLowerCase().includes(k)).slice(0, 7).map((s) => ({ key: s.id, a: s.name, b: [s.code, s.area].filter(Boolean).join(', '), f: () => open(s.id) })),
    ...findTasks(k).slice(0, 4).map((x) => ({ key: x.id, a: x.a, b: x.tab ? 'Pick a shop, then do it' : x.group, f: () => go(linkOf(x)) })),
    ...screens.filter((x) => x.a.toLowerCase().includes(k)).slice(0, 4).map((x) => ({ key: x.to, a: x.a, b: x.b, f: () => go(x.to) }))]
  const run = (f?: () => void) => { if (f) { setT(''); setI(0); (document.activeElement as HTMLElement | null)?.blur(); f() } }
  return <div className="find"><Ic n="search" /><input id="find" type="search" placeholder="Find a shop or a task" autoComplete="off" value={t} aria-label="Find a shop or a task" role="combobox" aria-expanded={!!k} aria-controls="found"
    onChange={(e) => { setT(e.target.value); setI(0) }} onKeyDown={(e) => { if (e.key === 'Enter') run(hits[i]?.f); else if (e.key === 'Escape') setT(''); else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.min(hits.length - 1, Math.max(0, x + (e.key === 'ArrowDown' ? 1 : -1)))) } }} />
    {k && <div id="found" role="listbox">{hits.length === 0 ? <p>Nothing called “{t.trim()}”.</p> : hits.map((h, x) => <button key={h.key} role="option" aria-selected={x === i} onPointerEnter={() => setI(x)} onClick={() => run(h.f)}>{h.a}<small>{h.b}</small></button>)}</div>}</div>
}

function SignIn() {
  const [first, setFirst] = useState(false), [f, setF] = useState({ email: '', pw: '', code: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const submit = async () => {
    setErr(''); setBusy(true)
    try {
      if (first) await call('bootstrap', { email: f.email, password: f.pw, setup_code: f.code })
      const { error } = await adb.auth.signInWithPassword({ email: f.email, password: f.pw })
      if (error) throw new Error(/fetch|network/i.test(error.message) ? 'No internet. Try again.' : 'Email or password is wrong.')
    } catch (e) { errorFx(); setErr((e as Error).message) } finally { setBusy(false) }
  }
  return <main className="gate"><img src="/icon-192.png" alt="" width="56" height="56" />
    <h1>Digi Udyog admin</h1>
    <form onSubmit={(e) => { e.preventDefault(); if (!busy && f.email && f.pw) void submit() }}>
      <label>Email<input type="email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password{first && ', 10 letters or more'}<input type="password" autoComplete={first ? 'new-password' : 'current-password'} value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} /></label>
      {first && <label>Setup code saved in Supabase<input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></label>}
      {err && <p className="bad" role="alert">{err}</p>}
      <button className="b go" disabled={busy || !f.email || !f.pw}>{busy ? 'Signing in…' : first ? 'Make the admin account' : 'Sign in'}</button>
    </form>
    <button className="link" onClick={() => { setFirst(!first); setErr('') }}>{first ? 'Back to sign in' : 'First time here? Set up the admin account'}</button>
  </main>
}
