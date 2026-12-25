import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import { tapFx } from '../lib/feedback'
import { goBack, navigate, UI2 } from '../lib/router'
import { useT } from '../lib/i18n'

// Every tappable thing goes through Tap: instant press state + vibration + soft click.
export function Tap({ className = '', onClick, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={`tap ${className}`} onClick={(e) => { tapFx(); onClick?.(e) }}>{children}</button>
  )
}

/** An empty screen's message: the first sentence is the headline, the rest tells what to do. */
export function EmptyText({ s }: { s: string }) {
  const i = s.search(/[.।]\s/)
  return i < 0 ? <h2>{s}</h2> : <><h2>{s.slice(0, i)}</h2><p>{s.slice(i + 1).trim()}</p></>
}

/** v2 top bar: back icon (optional), title, right-side icon buttons. */
export function TopBar({ title, back, onBack, right, left, icon = 'back' }: { title?: ReactNode; back?: string | false; onBack?: () => void; right?: ReactNode; left?: ReactNode; icon?: string }) {
  const { t } = useT()
  return (
    <div className={`vtop ${back !== undefined && back !== false || onBack ? 'bk' : ''}`}>
      {(onBack || (back !== undefined && back !== false)) && <Tap className="ib" aria-label={t('back')} onClick={onBack ?? (() => goBack(back as string))}><Icon name={icon} size={24} /></Tap>}
      {left}
      <h1>{title}</h1>
      {right}
    </div>
  )
}

/** "Ghar" button (icon + word): the way home at the end of every flow. */
export function HomeBtn({ className = 'outline s', onDone }: { className?: string; onDone?: () => void }) {
  const { t } = useT()
  return <Tap className={`btn ${className}`} onClick={() => { onDone?.(); navigate('/', true) }}><Icon name="home" size={22} />{t('goHome')}</Tap>
}

/** A load that failed: plain words + retry, instead of an endless skeleton. Use wherever data is fetched. */
/** The page of one bill, order or customer that is not there (old link, removed): say so and offer the full list. */
export function NotFound({ back, title, text, all }: { back: string; title: string; text: string; all: string }) {
  return <main className="screen v2 has-bar"><TopBar back={back} title={title} /><div className="vempty"><h2>{text}</h2><Tap className="btn primary pl-one" onClick={() => navigate(back, true)}>{all}</Tap></div></main>
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const { t } = useT()
  return (
    <div className="vload" role="alert">
      <Icon name="cloudOff" size={40} />
      <h2>{t('netDown')}</h2>
      <Tap className="btn primary" onClick={onRetry}><Icon name="undo" size={22} />{t('retry')}</Tap>
    </div>
  )
}

type TabId = 'home' | 'bill' | 'maal' | 'udhaar' | 'more'
const TABS: { id: TabId; icon: string; key: 'tabHome' | 'tabBill' | 'tabMaal' | 'tabUdhaar'; path: string; color?: string }[] = [
  { id: 'home', icon: 'home', key: 'tabHome', path: '/' },
  { id: 'bill', icon: 'receipt', key: 'tabBill', path: '/bill' },
  { id: 'udhaar', icon: 'book', key: 'tabUdhaar', path: '/udhaar' },
  { id: 'maal', icon: 'box', key: 'tabMaal', path: '/maal' },
]

// Version 2: four places, and Bolo in the middle where the thumb is.
const TABS2: { id: TabId; icon: string; key?: 'tabHome' | 'tabUdhaar' | 'tabMaal'; path: string }[] = [
  { id: 'home', icon: 'home', key: 'tabHome', path: '/' }, { id: 'udhaar', icon: 'book', key: 'tabUdhaar', path: '/udhaar' },
  { id: 'maal', icon: 'box', key: 'tabMaal', path: '/maal' }, { id: 'more', icon: 'menu', path: '/aur' },
]

// Bottom of every main screen (v3 "one dock"): Ghar · Bills · [raised Bolo mic] · Udhaar · Maal. Nothing else is stacked above it.
export function BottomBar({ active, flow = false, micLabel, listening = false, onMic }: {
  active?: TabId; flow?: boolean; micLabel?: string; listening?: boolean; onMic: () => void
}) {
  const { t, lang } = useT()
  if (flow) return <FlowBar mic={{ listening, micLabel, onMic }} />
  if (UI2) {
    const tab2 = (x: (typeof TABS2)[number]) => <Tap key={x.id} className={active === x.id ? 'on' : ''} onClick={() => navigate(x.path, true)} aria-current={active === x.id ? 'page' : undefined}><Icon name={x.icon + (active === x.id ? '!' : '-')} size={26} />{x.key ? t(x.key) : lang === 'en' ? 'More' : lang === 'hi' ? 'और' : 'Aur'}</Tap>
    return (
      <nav className="bar2" aria-label="tabs">
        {TABS2.slice(0, 2).map(tab2)}
        <Tap className="go" onClick={onMic} aria-label={t('mic')}><Icon name="mic" size={28} />{t('mic')}</Tap>
        {TABS2.slice(2).map(tab2)}
      </nav>
    )
  }
  const tab = (x: (typeof TABS)[number]) => (
    <Tap key={x.id} className={`dk-tab ${active === x.id ? 'on' : ''}`} onClick={() => navigate(x.path, true)} aria-current={active === x.id ? 'page' : undefined}>
      <Icon name={x.icon} size={24} />{t(x.key)}
    </Tap>
  )
  return (
    <nav className="dock" aria-label="tabs">
      {tab(TABS[0])}{tab(TABS[1])}
      <Tap className={`dk-mic ${listening ? 'listening' : ''}`} onClick={onMic} aria-label={micLabel ?? t('mic')}>
        <i><Icon name="mic" size={30} /></i><span>{micLabel ?? t('mic')}</span>
      </Tap>
      {tab(TABS[2])}{tab(TABS[3])}
    </nav>
  )
}

export type MicProps = { listening?: boolean; micLabel?: string; onMic: () => void }
// Bottom bar inside a flow: [mic] then whatever the step needs (total, main action).
export function FlowBar({ mic, children, className = '' }: { mic?: MicProps; children?: ReactNode; className?: string }) {
  const { t } = useT()
  return (
    <div className={`fbar ${className}`}>
      {mic && <Tap className={`fmic ${mic.listening ? 'listening' : ''}`} onClick={mic.onMic} aria-label={mic.micLabel ?? t('mic')}>
        {mic.listening ? <span className="eq"><i /><i /><i /><i /><i /></span> : <Icon name="mic" size={28} />}
      </Tap>}
      {children}
    </div>
  )
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null
  // Portal to <body> so the sheet always sits above the bottom bar and mic.
  return createPortal(<><div className="scrim" onClick={onClose} /><div className="sheet" role="dialog" aria-modal="true">{UI2 && <Grab onClose={onClose} />}{children}</div></>, document.body)
}

/** The handle of a sheet: it follows the finger, and a pull or a flick down closes it. */
function Grab({ onClose }: { onClose: () => void }) {
  const from = useRef<{ y: number; last: number; at: number; v: number } | null>(null)
  const put = (el: HTMLElement, y: number, move: string) => { const s = el.parentElement!.style; s.animation = 'none'; s.transition = move; s.transform = y ? `translateY(${y}px)` : '' }
  const end = (el: HTMLElement) => {
    const f = from.current; if (!f) return
    from.current = null
    const h = el.parentElement!.offsetHeight
    if (f.last - f.y + f.v * 200 > h * 0.4) { put(el, h, 'transform .2s ease-out'); setTimeout(onClose, 200) } else put(el, 0, 'transform .3s cubic-bezier(.22,1,.36,1)')
  }
  return <div className="grab" aria-hidden="true"
    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { y: e.clientY, last: e.clientY, at: e.timeStamp, v: 0 } }}
    onPointerMove={(e) => { const f = from.current; if (!f) return; const dt = e.timeStamp - f.at; if (dt > 0) f.v = (e.clientY - f.last) / dt; f.last = e.clientY; f.at = e.timeStamp; const d = e.clientY - f.y; put(e.currentTarget, d > 0 ? d : d / 6, 'none') }}
    onPointerUp={(e) => end(e.currentTarget)} onPointerCancel={(e) => end(e.currentTarget)} />
}

// One toast at a time, with an optional undo action.
type ToastMsg = { text: string; action?: { label: string; run: () => void } }
let push: (m: ToastMsg) => void = () => {}
export const toast = (m: ToastMsg) => push(m)
export function ToastHost() {
  const [msg, setMsg] = useState<ToastMsg | null>(null)
  useEffect(() => { push = (m) => setMsg(m) }, [])
  useEffect(() => { if (!msg) return; const id = setTimeout(() => setMsg(null), 6000); return () => clearTimeout(id) }, [msg])
  if (!msg) return null
  return createPortal(
    <div className="toast" role="status">
      <span>{msg.text}</span>
      {msg.action && <button onClick={() => { tapFx(); msg.action!.run(); setMsg(null) }}>{msg.action.label}</button>}
    </div>, document.body)
}

// App-styled text question (replaces the browser's plain prompt box). Usage: const v = await askText({ title })
type Ask = { title: string; text?: string; pick?: [string, string]; initial?: string; placeholder?: string; mode?: 'text' | 'tel' | 'email'; resolve: (v: string | null) => void }
let pushAsk: (a: Ask) => void = () => {}
const focusOnMount = (el: HTMLInputElement | null) => el?.focus() // works the same in React and Preact (autoFocus does not in Preact)
export const askText = (o: Omit<Ask, 'resolve' | 'pick'>) => new Promise<string | null>((resolve) => pushAsk({ ...o, resolve }))
/** A question with two answers: 0 = the first, 1 = the second, null = closed without an answer. */
export const askPick = (o: { title: string; text?: string; pick: [string, string] }) => new Promise<0 | 1 | null>((resolve) => pushAsk({ ...o, resolve: (v) => resolve(v === null ? null : v === '0' ? 0 : 1) }))
export function AskHost() {
  const { t } = useT()
  const [a, setA] = useState<Ask | null>(null)
  const [v, setV] = useState('')
  useEffect(() => { pushAsk = (x) => { setV(x.initial ?? ''); setA(x) } }, [])
  const done = (val: string | null) => { a?.resolve(val); setA(null) }
  return (
    <Sheet open={!!a} onClose={() => done(null)}>
      {a && <>
        <h2 className="h2">{a.title}</h2>{a.text && <p className="vlab" style={{ marginTop: 6 }}>{a.text}</p>}<div className="gap16" />
        {a.pick ? <><Tap className="btn primary" onClick={() => done('0')}>{a.pick[0]}</Tap><div className="gap8" /><Tap className="btn outline" onClick={() => done('1')}>{a.pick[1]}</Tap></> : <><input className="input" ref={focusOnMount} inputMode={a.mode === 'tel' ? 'tel' : undefined} type={a.mode === 'email' ? 'email' : 'text'} placeholder={a.placeholder} value={v}
          onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && v.trim() && done(v.trim())} />
        <div className="gap16" />
        <Tap className="btn primary" disabled={!v.trim()} onClick={() => done(v.trim())}><Icon name="tick" size={22} stroke={3} />{t('ok')}</Tap></>}
        <div className="gap8" />
        <Tap className="btn quiet" onClick={() => done(null)}>{t('back')}</Tap>
      </>}
    </Sheet>
  )
}
