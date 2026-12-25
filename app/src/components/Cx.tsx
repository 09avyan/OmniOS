import { navigate } from '../lib/router'
import { useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { logoUrl } from '../lib/logo'
import { qtyText } from '../lib/cust'
import { W } from '../lib/custText'
import type { L3 } from './BillCard'

// What every customer page is made of (shop, order, bill, khata). No login, so no useT: each page keeps its own words. Styles: ui2/customer.css.
export const LANGS: { id: L3; label: string }[] = [{ id: 'hi', label: 'हिंदी' }, { id: 'hinglish', label: 'Hinglish' }, { id: 'en', label: 'English' }]
export const readLang = (fallback: string | null | undefined = 'hi'): L3 => {
  let s: string | null = null
  try { s = localStorage.getItem('omni-bill-lang') } catch { /* private mode */ }
  const l = (s ?? fallback ?? 'hi') as L3
  return LANGS.some((x) => x.id === l) ? l : 'hi'
}
export const saveLang = (l: L3) => { try { localStorage.setItem('omni-bill-lang', l) } catch { /* private mode */ } }

export const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '•'

export const LangPick = ({ lang, onPick, wide }: { lang: L3; onPick: (l: L3) => void; wide?: boolean }) => (
  <label className="c-lang"><span aria-hidden="true" className={lang === 'hi' ? undefined : 'c-sys'}>{wide ? LANGS.find((x) => x.id === lang)!.label : 'अA'}</span>{wide && <Icon name="chev" size={18} />}<select aria-label="Language / भाषा" value={lang} onChange={(e) => onPick(e.target.value as L3)}>{LANGS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
)

const BACK: Record<L3, string> = { hi: 'वापस', hinglish: 'Wapas', en: 'Back' }
/** the solid bar on top: the shop's sign (its logo when it has one, name, area), or "back" and the name of the page */
export function Bar({ lang, onLang, title, sub, logo, onBack, children }: { lang: L3; onLang: (l: L3) => void; title?: string; sub?: string | null; logo?: string | null; onBack?: () => void; children?: ReactNode }) {
  const src = logoUrl(logo), [bad, setBad] = useState(false)
  return (
    <header className={onBack ? 'c-bar in' : 'c-bar'}>
      {onBack && <button className="c-back" aria-label={BACK[lang]} onClick={onBack}><Icon name="back" size={26} /></button>}
      {src && !bad && <img className="c-logo" src={src} alt="" onError={() => setBad(true)} />}
      <div className="c-sign">{title ? <h1>{title}</h1> : <i className="c-sk" />}{sub && <p>{sub}</p>}</div>
      {children}
      <LangPick lang={lang} onPick={onLang} />
    </header>
  )
}

export function Stepper({ n, unit, label, less, more, onLess, onMore }: { n: number; unit: string; label: string; less: string; more: string; onLess: () => void; onMore: () => void }) {
  return <div className="c-step" role="group" aria-label={label}><button aria-label={less} onClick={onLess}><Icon name="minus" size={20} stroke={2.6} /></button><b aria-live="polite">{qtyText(n, unit)}</b><button aria-label={more} onClick={onMore}><Icon name="plus" size={20} stroke={2.6} /></button></div>
}

export type Tab = '' | 'again' | 'aisles' | 'orders'
/** the four places at the bottom of every shop page on a phone */
export const Tabs = ({ lang, on, onGo }: { lang: L3; on: Tab | null; onGo: (v: string) => void }) => {
  const L = W[lang], tab = (v: Tab, label: string, icon: string) => <button aria-current={on === v ? 'page' : undefined} onClick={() => onGo(v)}><Icon name={icon} size={25} />{label}</button>
  return <nav className="c-tabs" aria-label={L.home}>{tab('', L.home, on === '' ? 'home!' : 'home')}{tab('again', L.usualTab, 'history')}{tab('aisles', L.catsTab, 'grid')}{tab('orders', L.ordersTab, 'receipt')}</nav>
}

export const CxWait = () => <div className="c-wait" aria-busy="true"><i className="c-sk" /><i className="c-sk" /><i className="c-sk" /><i className="c-sk" /></div>

/** nothing to show: what happened, and what to do now */
export const CxNote = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => <div className="c-note" role="status"><h2>{title}</h2>{text && <p>{text}</p>}{children}</div>

const ERR: Record<L3, [string, string, string]> = { hi: ['नेट नहीं चल रहा', 'मोबाइल डेटा या WiFi देखें, फिर दोबारा खोलें।', 'दोबारा खोलें'], hinglish: ['Net nahi chal raha', 'Mobile data ya WiFi dekhein, phir dobara kholein.', 'Dobara kholein'], en: ['No connection', 'Check your mobile data or WiFi, then try again.', 'Try again'] }
export const CxError = ({ lang, onRetry }: { lang: L3; onRetry: () => void }) => <CxNote title={ERR[lang][0]} text={ERR[lang][1]}><button className="c-btn main" onClick={onRetry}>{ERR[lang][2]}</button></CxNote>

/** a link that leads nowhere: say so, and show the way to the shop */
export const CxLost = ({ lang, title, text }: { lang: L3; title: string; text: string }) => <CxNote title={title} text={text}><button className="c-btn main" onClick={() => navigate('/s')}>{{ hi: 'अपनी दुकान खोजें', hinglish: 'Apni dukaan khojein', en: 'Find your shop' }[lang]}</button></CxNote>

export const CxBrand = ({ photos }: { photos?: boolean }) => <footer className="c-by">Powered by Digi Udyog{photos && <small>Product photos belong to their brands. Some: Open Food Facts contributors, CC BY-SA</small>}</footer>
