import '@fontsource/palanquin/latin-400.css'
import '@fontsource/palanquin/latin-600.css'
import '@fontsource/palanquin/latin-700.css'
import '@fontsource/palanquin/devanagari-400.css'
import '@fontsource/palanquin/devanagari-600.css'
import '@fontsource/palanquin/devanagari-700.css'
import '../styles/post.css'
import { itemName, type L3 } from '../components/BillCard'
import { visibleInterval } from '../lib/poll'
import { LANGS, initials, readLang, saveLang } from '../components/Cx'
import { Icon } from '../components/Icon'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_KEY, SUPABASE_URL } from '../lib/config'
import { rupees } from '../lib/i18n'
import { CATALOG } from '../voice/catalog'
import { navigate } from '../lib/router'
import { tapFx, successFx, errorFx } from '../lib/feedback'

// Customer side of the online store: its own look (an inland letter to the dukaan; each order status is a postmark).
// No login: name + phone are remembered on the customer's own phone.
const pub = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } })
const CAT = new Map(CATALOG.map((c) => [c.id, c]))
type Item = { id: string; name: string; name_hi: string | null; catalog_id: string | null; unit: string; price: number; in_stock: boolean }
type StoreData = { name: string; area: string | null; phone?: string | null; online_on: boolean; items: Item[] }
type Lang = L3
const units: Record<string, string> = { kg: 'kg', g: 'g', l: 'L', ml: 'ml', pc: '', pack: 'pkt' }
const CATS: Record<string, [string, string, string]> = {
  'atta-rice-dal': ['Atta-Chawal-Dal', 'आटा-चावल-दाल', 'Atta, rice, dal'], 'oil-ghee': ['Tel-Ghee', 'तेल-घी', 'Oil & ghee'], spices: ['Masale', 'मसाले', 'Spices'],
  'sugar-salt': ['Cheeni-Namak', 'चीनी-नमक', 'Sugar & salt'], 'tea-coffee': ['Chai-Coffee', 'चाय-कॉफ़ी', 'Tea & coffee'], 'snacks-biscuits': ['Namkeen-Biscuit', 'नमकीन-बिस्किट', 'Snacks'],
  'noodles-pasta': ['Maggi-Noodles', 'मैगी-नूडल्स', 'Noodles'], 'dairy-bread': ['Doodh-Bread', 'दूध-ब्रेड', 'Dairy & bread'], beverages: ['Thanda', 'ठंडा', 'Drinks'],
  'personal-care': ['Saabun-Shampoo', 'साबुन-शैम्पू', 'Personal care'], cleaning: ['Safai', 'सफ़ाई', 'Cleaning'], household: ['Ghar ka saaman', 'घर का सामान', 'Household'],
  baby: ['Bacche', 'बच्चे', 'Baby'], 'frozen-misc': ['Aur', 'और', 'Other'],
}
const CAT_ORDER = Object.keys(CATS)
const T = {
  hi: { search: 'सामान ढूँढें', clear: 'साफ़ करें', add: 'जोड़ें', out: 'खत्म है', ask: 'मँगवाएँ', asked: 'माँगा', cart: 'आपकी टोकरी', view: 'टोकरी देखें', order: 'ऑर्डर भेजें', sending: 'भेज रहे हैं…', name: 'आपका नाम', phone: 'मोबाइल नंबर', nameErr: 'नाम लिखें', phoneErr: '10 अंक का नंबर लिखें', closed: 'अभी ऑनलाइन ऑर्डर बंद है — सामान देख सकते हैं', pickup: 'दुकान से उठाना है · पैसे दुकान पर', pick: 'दुकान से उठाएँ', pay: 'पैसे दुकान पर दें', again: 'पिछला ऑर्डर दोबारा', tooMany: 'आपके 3 ऑर्डर पहले से चल रहे हैं', failed: 'ऑर्डर नहीं गया — दोबारा कोशिश करें', none: 'दुकान नहीं मिली', empty: 'दुकान ने अभी सामान नहीं डाला', total: 'कुल', items: 'सामान', call: 'दुकान को कॉल करें', minus: 'कम', plus: 'ज़्यादा', none2: 'कुछ नहीं मिला', askWhy: 'दुकान को पता चल जाएगा कि आपको यह चाहिए।', editing: 'ऑर्डर बदल रहे हैं', saveEdit: 'बदला हुआ ऑर्डर भेजें', close: 'बंद करें' },
  hinglish: { search: 'Saaman dhoondhein', clear: 'Saaf karein', add: 'Jodein', out: 'Khatam hai', ask: 'Mangwayein', asked: 'Maanga', cart: 'Aapki tokri', view: 'Tokri dekhein', order: 'Order bhejein', sending: 'Bhej rahe hain…', name: 'Aapka naam', phone: 'Mobile number', nameErr: 'Naam likhein', phoneErr: '10 ank ka number likhein', closed: 'Abhi online order band hai — saaman dekh sakte hain', pickup: 'Dukaan se uthana hai · Paise dukaan par', pick: 'Dukaan se uthayein', pay: 'Paise dukaan par dein', again: 'Pichhla order dobara', tooMany: 'Aapke 3 order pehle se chal rahe hain', failed: 'Order nahi gaya — dobara koshish karein', none: 'Dukaan nahi mili', empty: 'Dukaan ne abhi saaman nahi daala', total: 'Kul', items: 'saaman', call: 'Dukaan ko call karein', minus: 'Kam', plus: 'Zyada', none2: 'Kuch nahi mila', askWhy: 'Dukaan ko pata chal jayega ki aapko yeh chahiye.', editing: 'Order badal rahe hain', saveEdit: 'Badla hua order bhejein', close: 'Band karein' },
  en: { search: 'Search items', clear: 'Clear', add: 'Add', out: 'Out of stock', ask: 'Request', asked: 'Requested', cart: 'Your basket', view: 'View basket', order: 'Place order', sending: 'Sending…', name: 'Your name', phone: 'Mobile number', nameErr: 'Enter your name', phoneErr: 'Enter a 10-digit number', closed: 'Online orders are paused — you can still browse', pickup: 'Pick up at the shop · Pay at the shop', pick: 'Pick up at the shop', pay: 'Pay at the shop', again: 'Repeat last order', tooMany: 'You already have 3 open orders', failed: 'Order did not go through — try again', none: 'Shop not found', empty: 'This shop has not added items yet', total: 'Total', items: 'items', call: 'Call the shop', minus: 'Less', plus: 'More', none2: 'Nothing found', askWhy: 'The shop will see that you want this.', editing: 'Changing your order', saveEdit: 'Send the changed order', close: 'Close' },
}
const ERR: Record<Lang, [string, string]> = { hi: ['नेट नहीं चल रहा', 'दोबारा'], hinglish: ['Net nahi chal raha', 'Dobara'], en: ['No connection', 'Retry'] }
const get = (k: string, d = '') => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
const price = (n: number) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** the page owns the whole screen: pale letter-blue ground behind the page and in the phone's top bar */
function usePoDoc() {
  useEffect(() => {
    const h = document.documentElement, metas = [...document.querySelectorAll('meta[name="theme-color"]')]
    const prev = metas.map((m) => m.getAttribute('content'))
    h.classList.add('po-doc'); metas.forEach((m) => m.setAttribute('content', '#E4EDF6'))
    return () => { h.classList.remove('po-doc'); metas.forEach((m, i) => m.setAttribute('content', prev[i] ?? '')) }
  }, [])
}

/** language picker: one small button in the top bar, three choices in a menu */
function LangMenu({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', out); addEventListener('keydown', k)
    return () => { document.removeEventListener('pointerdown', out); removeEventListener('keydown', k) }
  }, [open])
  const cur = LANGS.find((x) => x.id === lang) ?? LANGS[0]
  return (
    <div className="po-lang" ref={ref}>
      <button className="po-tool" aria-haspopup="true" aria-expanded={open} aria-label={'भाषा / Language: ' + cur.label} onClick={() => setOpen(!open)}><Icon name="globe" size={20} /><span>{cur.label}</span></button>
      {open && <div className="po-menu">{LANGS.map((x) => <button key={x.id} aria-pressed={lang === x.id} onClick={() => { onLang(x.id); setOpen(false) }}>{x.label}{lang === x.id && <Icon name="tick" size={18} stroke={3} />}</button>)}</div>}
    </div>
  )
}

function Head({ lang, onLang, name, area, phone, call }: { lang: Lang; onLang: (l: Lang) => void; name?: string; area?: string | null; phone?: string | null; call?: string }) {
  return (
    <header className="po-head">
      <div className="po-top">
        {name ? <span className="po-seal" aria-hidden="true">{initials(name)}</span> : <span />}
        <div className="po-tools"><LangMenu lang={lang} onLang={onLang} />{phone && <a className="po-tool po-call" href={'tel:' + phone} aria-label={call}><Icon name="phone" size={20} /></a>}</div>
      </div>
      {name && <><h1>{name}</h1>{area && <p className="po-area"><Icon name="pin" size={18} />{area}</p>}</>}
    </header>
  )
}
const Wait = () => <div className="po-skel" aria-busy="true"><i style={{ height: 64 }} /><i style={{ height: 50 }} /><i style={{ height: 40, width: '70%' }} /><i style={{ height: 320 }} /></div>
function Fail({ lang, onRetry }: { lang: Lang; onRetry: () => void }) {
  const [msg, retry] = ERR[lang]
  return <div className="po-fail" role="alert"><Icon name="cloudOff" size={40} /><h2>{msg}</h2><button className="po-btn line" onClick={onRetry}><Icon name="undo" size={20} />{retry}</button></div>
}
const Brand = () => <p className="po-brand"><Icon name="store" size={18} />Digi Udyog</p>
function Stepper({ n, label, less, more, onLess, onMore }: { n: number; label: string; less: string; more: string; onLess: () => void; onMore: () => void }) {
  return <div className="po-step" role="group" aria-label={label}><button aria-label={less} onClick={onLess}><Icon name="minus" size={22} stroke={2.6} /></button><b className="n" aria-live="polite">{n}</b><button aria-label={more} onClick={onMore}><Icon name="plus" size={22} stroke={2.6} /></button></div>
}

export function StorePage({ slug }: { slug: string }) {
  usePoDoc()
  const [d, setD] = useState<StoreData | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(readLang())
  const [q, setQ] = useState('')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [asked, setAsked] = useState<Record<string, boolean>>({})
  const [sheet, setSheet] = useState<'cart' | Item | null>(null)
  const [who, setWho] = useState({ name: get('omni-cust-name'), phone: get('omni-cust-phone') })
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [spy, setSpy] = useState('')
  const chipsRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLButtonElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const L = T[lang]
  const editTok = new URLSearchParams(location.search).get('edit')
  const load = useCallback(() => {
    setFailed(false); setD(undefined)
    pub.rpc('store_public', { p_slug: slug }).then(({ data, error }) => { if (error) setFailed(true); else setD((data as StoreData) ?? null) }, () => setFailed(true))
    if (editTok) pub.rpc('order_status', { p_token: editTok }).then(({ data }) => { const o = data as { lines: { item_id: string; qty: number }[] } | null; if (o) setCart(Object.fromEntries(o.lines.map((l) => [l.item_id, Number(l.qty)]))) }, () => {})
  }, [slug, editTok])
  useEffect(load, [load])

  const byId = useMemo(() => new Map((d?.items ?? []).map((i) => [i.id, i])), [d])
  const nm = useCallback((i: Item) => { const c = i.catalog_id ? CAT.get(i.catalog_id) : undefined; return lang === 'hi' ? c?.hi ?? i.name_hi ?? i.name : lang === 'en' ? c?.en ?? i.name : c?.hinglish ?? i.name }, [lang])
  const catLabel = (c: string) => CATS[c]?.[lang === 'hi' ? 1 : lang === 'en' ? 2 : 0] ?? c
  const qq = q.trim().toLowerCase()
  // items grouped by category in a fixed aisle order; in-stock first inside each group
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>()
    for (const i of d?.items ?? []) {
      if (qq && !`${nm(i)} ${i.name} ${i.name_hi ?? ''}`.toLowerCase().includes(qq)) continue
      const c0 = i.catalog_id ? (CAT.get(i.catalog_id) as { category?: string } | undefined)?.category : undefined
      const c = c0 && CATS[c0] ? c0 : 'frozen-misc'
      const a = m.get(c); if (a) a.push(i); else m.set(c, [i])
    }
    return [...m].sort((a, b) => CAT_ORDER.indexOf(a[0]) - CAT_ORDER.indexOf(b[0])).map(([c, l]) => [c, [...l.filter((i) => i.in_stock), ...l.filter((i) => !i.in_stock)]] as const)
  }, [d, qq, nm])
  const lines = Object.entries(cart).filter(([id, n]) => n > 0 && byId.has(id))
  const count = lines.reduce((a, [, n]) => a + n, 0)
  const total = lines.reduce((s, [id, n]) => s + n * Number(byId.get(id)?.price ?? 0), 0)
  const lastLines = useMemo(() => { try { return ((JSON.parse(get('omni-last-order-' + slug) || 'null') ?? []) as { item_id: string; qty: number }[]).filter((l) => byId.get(l.item_id)?.in_stock) } catch { return [] } }, [byId, slug])
  const nameOk = who.name.trim().length >= 2, phoneOk = who.phone.replace(/\D/g, '').length >= 10
  const add = (id: string, dlt: number) => { tapFx(); setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + dlt) })) }
  const pickLang = (l: Lang) => { setLang(l); saveLang(l) }
  const close = () => { setSheet(null); setErr(''); setTried(false); requestAnimationFrame(() => barRef.current?.focus()) }
  const open = (s: 'cart' | Item) => { setErr(''); setTried(false); setSheet(s) }

  // scroll-spy: the chip of the aisle you are looking at lights up and slides into view
  useEffect(() => {
    const secs = [...document.querySelectorAll<HTMLElement>('.po-sec')]
    if (!secs.length) return
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setSpy(e.target.id.slice(4)) }, { rootMargin: '-140px 0px -60% 0px' })
    secs.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [groups])
  useEffect(() => { const row = chipsRef.current, b = row?.querySelector<HTMLElement>(`[data-c="${spy}"]`); if (row && b) row.scrollTo({ left: b.offsetLeft - 16, behavior: calm() ? 'auto' : 'smooth' }) }, [spy])
  // sheet: lock the page behind, Esc closes, focus goes to the sheet title
  useEffect(() => {
    if (!sheet) return
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', k); headRef.current?.focus()
    return () => { document.body.style.overflow = prev; removeEventListener('keydown', k) }
  }, [sheet])
  useEffect(() => { if (sheet === 'cart' && lines.length === 0) setSheet(null) }, [sheet, lines.length])

  async function place() {
    setTried(true)
    if (!nameOk || !phoneOk) return
    setBusy(true); setErr('')
    put('omni-cust-name', who.name.trim()); put('omni-cust-phone', who.phone)
    const p_lines = lines.map(([item_id, qty]) => ({ item_id, qty }))
    try {
      if (editTok) {
        const { error } = await pub.rpc('customer_edit_order', { p_token: editTok, p_lines, p_cancel: false })
        if (error) throw error
        successFx(); navigate('/o/' + editTok); return
      }
      const { data, error } = await pub.rpc('place_order', { p_slug: slug, p_name: who.name.trim(), p_phone: who.phone, p_lines })
      if (error) throw error
      successFx(); put('omni-last-order-' + slug, JSON.stringify(p_lines))
      try { sessionStorage.setItem('po-sent-' + data, '1') } catch { /* private mode */ }
      navigate('/o/' + data)
    } catch (e) {
      const m = String((e as { message?: string })?.message ?? '')
      errorFx(); setErr(m.includes('too_many') ? L.tooMany : m.includes('closed') ? L.closed : L.failed)
    } finally { setBusy(false) }
  }
  async function request(i: Item) {
    if (!nameOk || !phoneOk) { if (sheet === i) setTried(true); else open(i); return }
    put('omni-cust-name', who.name.trim()); put('omni-cust-phone', who.phone)
    const { error } = await pub.rpc('request_item', { p_slug: slug, p_item: i.id, p_name: who.name.trim(), p_phone: who.phone }).then((r) => r, () => ({ error: true }))
    if (error) { errorFx(); if (sheet === i) setErr(L.failed); else open(i); return }
    successFx(); setAsked((a) => ({ ...a, [i.id]: true })); if (sheet) close()
  }

  const head = <Head lang={lang} onLang={pickLang} name={d?.name} area={d?.area} phone={d?.phone} call={L.call} />
  if (failed) return <main className="po">{head}<Fail lang={lang} onRetry={load} /></main>
  if (d === undefined) return <main className="po">{head}<Wait /></main>
  if (!d) return <main className="po">{head}<div className="po-empty"><Icon name="store" size={40} /><h2>{L.none}</h2></div><Brand /></main>
  const showBar = lines.length > 0 && d.online_on
  const fields = (
    <div className="po-fields">
      <label className="po-f"><span>{L.name}</span><input autoComplete="name" value={who.name} aria-invalid={tried && !nameOk} onChange={(e) => setWho({ ...who, name: e.target.value })} />{tried && !nameOk && <em>{L.nameErr}</em>}</label>
      <label className="po-f"><span>{L.phone}</span><input type="tel" autoComplete="tel" inputMode="numeric" maxLength={14} value={who.phone} aria-invalid={tried && !phoneOk} onChange={(e) => setWho({ ...who, phone: e.target.value.replace(/[^\d+]/g, '') })} />{tried && !phoneOk && <em>{L.phoneErr}</em>}</label>
    </div>
  )
  const row = (i: Item): ReactNode => {
    const n = cart[i.id] ?? 0
    return (
      <li key={i.id} className={`po-it${n && i.in_stock ? ' in' : ''}${i.in_stock ? '' : ' out'}`}>
        <div className="t"><b>{nm(i)}</b><span>{i.in_stock ? <><span className="n">{price(i.price)}</span>{units[i.unit] ? ' / ' + units[i.unit] : ''}</> : L.out}</span></div>
        {!i.in_stock ? (asked[i.id] ? <span className="po-asked"><Icon name="tick" size={18} stroke={3} />{L.asked}</span> : <button className="po-ask" onClick={() => request(i)}>{L.ask}</button>)
          : !d.online_on ? null
          : n ? <Stepper n={n} label={nm(i)} less={L.minus} more={L.plus} onLess={() => add(i.id, -1)} onMore={() => add(i.id, 1)} />
          : <button className="po-add" aria-label={`${L.add}: ${nm(i)}`} onClick={() => add(i.id, 1)}><Icon name="plus" size={20} stroke={2.6} />{L.add}</button>}
      </li>
    )
  }
  return (
    <main className={`po${showBar ? ' has-bar' : ''}`}>
      {head}
      {d.online_on ? <ul className="po-facts"><li><Icon name="store" size={18} />{L.pick}</li><li><Icon name="cash" size={18} />{L.pay}</li></ul> : <p className="po-note warn"><Icon name="alert" size={20} />{L.closed}</p>}
      {editTok && <p className="po-note"><Icon name="doc" size={20} />{L.editing}</p>}
      {!editTok && lastLines.length > 0 && d.online_on && <button className="po-btn line po-again" onClick={() => { setCart(Object.fromEntries(lastLines.map((l) => [l.item_id, l.qty]))); open('cart') }}><Icon name="undo" size={20} />{L.again} · {lastLines.length} {L.items}</button>}
      {d.items.length === 0 ? <div className="po-empty"><Icon name="box" size={40} /><h2>{L.empty}</h2>{d.phone && <a className="po-btn line" href={'tel:' + d.phone}><Icon name="phone" size={20} />{L.call}</a>}</div> : <>
        <div className="po-stick">
          <label className="po-find"><Icon name="search" size={22} /><input type="search" enterKeyHint="search" placeholder={L.search} aria-label={L.search} value={q} onChange={(e) => setQ(e.target.value)} />{q && <button aria-label={L.clear} onClick={() => setQ('')}><Icon name="x" size={20} /></button>}</label>
          {groups.length > 1 && <div className="po-chips" ref={chipsRef}>{groups.map(([c]) => <button key={c} data-c={c} aria-current={spy === c} onClick={() => { setSpy(c); document.getElementById('sec-' + c)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }) }}>{catLabel(c)}</button>)}</div>}
        </div>
        {groups.length === 0 && <div className="po-empty"><Icon name="search" size={36} /><h2>{L.none2}</h2><button className="po-btn line" onClick={() => setQ('')}>{L.clear}</button></div>}
        {groups.map(([c, list]) => <section key={c} id={'sec-' + c} className="po-sec" aria-labelledby={'h-' + c}><h2 id={'h-' + c}>{catLabel(c)}</h2><ul className="po-list">{list.map(row)}</ul></section>)}
      </>}
      <Brand />
      {showBar && <div className="po-bar"><button ref={barRef} onClick={() => open('cart')}><span className="c"><Icon name="bag" size={24} /><b className="n">{count}</b></span><span className="m"><span className="n">{rupees(total)}</span><small>{count} {L.items}</small></span><span className="go">{L.view}<Icon name="chev" size={20} /></span></button></div>}
      {sheet && <>
        <div className="po-scrim" onClick={close} />
        <section className="po-sheet" role="dialog" aria-modal="true" aria-labelledby="po-sh-t">
          <header><h2 id="po-sh-t" tabIndex={-1} ref={headRef}>{sheet === 'cart' ? (editTok ? L.editing : L.cart) : nm(sheet)}</h2><button className="po-x" aria-label={L.close} onClick={close}><Icon name="x" size={22} /></button></header>
          {sheet === 'cart' ? <>
            <ul className="po-cl">{lines.map(([id, n]) => { const i = byId.get(id)!; return <li key={id}><div className="t"><b>{nm(i)}</b><small><span className="n">{price(i.price)}</span>{units[i.unit] ? ' / ' + units[i.unit] : ''}</small></div><Stepper n={n} label={nm(i)} less={L.minus} more={L.plus} onLess={() => add(id, -1)} onMore={() => add(id, 1)} /><span className="a n">{rupees(n * Number(i.price))}</span></li> })}</ul>
            <div className="po-tot"><span>{L.total} · {count} {L.items}</span><b className="n">{rupees(total)}</b></div>
            <p className="po-note"><Icon name="store" size={20} />{L.pickup}</p>
            {fields}
            {err && <p className="po-note warn" role="alert"><Icon name="alert" size={20} />{err}</p>}
            <button className="po-btn primary po-send" disabled={busy} onClick={place}><Icon name="send" size={22} />{busy ? L.sending : editTok ? L.saveEdit : L.order}</button>
          </> : <>
            <p className="po-why">{L.askWhy}</p>
            {fields}
            {err && <p className="po-note warn" role="alert"><Icon name="alert" size={20} />{err}</p>}
            <button className="po-btn primary po-send" onClick={() => request(sheet)}><Icon name="send" size={22} />{L.ask}</button>
          </>}
        </section>
      </>}
    </main>
  )
}

// Order status page (/o/<token>): each step is a postmark; the current one is stamped in red. A declined order says nothing is owed.
const S = {
  hi: { steps: ['भेजा', 'मान लिया', 'पैक हो रहा', 'तैयार है'], heads: ['ऑर्डर दुकान को भेज दिया', 'दुकान ने ऑर्डर मान लिया', 'आपका सामान पैक हो रहा है'], ready: 'आपका सामान तैयार है! दुकान से ले लें।', done: 'हो गया · धन्यवाद', cancelled: 'आपने यह ऑर्डर रद्द किया', rejected: 'दुकान यह ऑर्डर नहीं ले पाई', oos: 'सामान स्टॉक में नहीं है', nothing: 'आपको कुछ नहीं देना है', which: 'दुकान ने नहीं बताया कौन सा सामान नहीं था — कॉल करके पूछ लें।', cancel: 'रद्द करें', sure: 'पक्का यह ऑर्डर रद्द करना है?', yes: 'हाँ, रद्द करें', no: 'नहीं', failed: 'नहीं हो पाया — दोबारा कोशिश करें', na: 'नहीं मिला', total: 'कुल', bill: 'बिल देखें', back: 'दुकान पर वापस', again: 'दोबारा ऑर्डर करें', call: 'दुकान को कॉल करें', edit: 'ऑर्डर बदलें', order: 'ऑर्डर', why: 'कारण', live: 'यह पेज अपने आप बदलता रहता है' },
  hinglish: { steps: ['Bheja', 'Maan liya', 'Pack ho raha', 'Taiyaar hai'], heads: ['Order dukaan ko bhej diya', 'Dukaan ne order maan liya', 'Aapka saaman pack ho raha hai'], ready: 'Aapka saaman taiyaar hai! Dukaan se le lein.', done: 'Ho gaya · Dhanyavaad', cancelled: 'Aapne yeh order radd kiya', rejected: 'Dukaan yeh order nahi le payi', oos: 'Saaman stock mein nahi hai', nothing: 'Aapko kuch nahi dena hai', which: 'Dukaan ne nahi bataya kaunsa saaman nahi tha — call karke poochh lein.', cancel: 'Radd karein', sure: 'Pakka yeh order radd karna hai?', yes: 'Haan, radd karein', no: 'Nahi', failed: 'Nahi ho paya — dobara koshish karein', na: 'Nahi mila', total: 'Kul', bill: 'Bill dekhein', back: 'Dukaan par wapas', again: 'Dobara order karein', call: 'Dukaan ko call karein', edit: 'Order badlein', order: 'Order', why: 'Kaaran', live: 'Yeh page apne aap badalta rehta hai' },
  en: { steps: ['Sent', 'Accepted', 'Packing', 'Ready'], heads: ['Order sent to the shop', 'The shop accepted your order', 'Your items are being packed'], ready: 'Your order is ready! Pick it up at the shop.', done: 'Done · Thank you', cancelled: 'You cancelled this order', rejected: 'The shop could not take this order', oos: 'Items are out of stock', nothing: 'You owe nothing', which: 'The shop did not say which item was missing — please call to ask.', cancel: 'Cancel', sure: 'Cancel this order?', yes: 'Yes, cancel', no: 'No', failed: 'That did not work — try again', na: 'Not available', total: 'Total', bill: 'See bill', back: 'Back to shop', again: 'Order again', call: 'Call the shop', edit: 'Change order', order: 'Order', why: 'Reason', live: 'This page updates by itself' },
}
const MARK_ICONS = ['send', 'tick', 'box', 'bag']
type OS = { store: string; slug: string; phone: string | null; status: string; reason: string | null; name: string; at: string; bill: string | null; area?: string | null; lines: { item_id: string; name: string; catalog_id: string | null; name_hi: string | null; unit: string; qty: number; price: number; available: boolean }[] }
export function OrderPage({ token }: { token: string }) {
  usePoDoc()
  const [o, setO] = useState<OS | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(readLang())
  const [sure, setSure] = useState(false)
  const [actErr, setActErr] = useState('')
  // just placed from this phone: the first postmark lands once (read here, cleared in the effect below)
  const [fresh] = useState(() => { try { return !!sessionStorage.getItem('po-sent-' + token) } catch { return false } })
  useEffect(() => { try { sessionStorage.removeItem('po-sent-' + token) } catch { /* private mode */ } }, [token])
  const L = S[lang] ?? S.hi
  const load = useCallback(() => pub.rpc('order_status', { p_token: token }).then(({ data, error }) => { if (error) { setO((p) => { if (p === undefined) setFailed(true); return p }); return }; setFailed(false); setO((data as OS) ?? null) }, () => setO((p) => { if (p === undefined) setFailed(true); return p })), [token])
  useEffect(() => visibleInterval(load, 15000), [load])
  const pickLang = (l: Lang) => { setLang(l); saveLang(l) }
  async function cancel() {
    setActErr('')
    const { error } = await pub.rpc('customer_edit_order', { p_token: token, p_lines: [], p_cancel: true }).then((r) => r, () => ({ error: true }))
    if (error) { errorFx(); setActErr(L.failed); return }
    setSure(false); load()
  }
  if (failed && o === undefined) return <main className="po"><Head lang={lang} onLang={pickLang} /><Fail lang={lang} onRetry={() => { setFailed(false); load() }} /></main>
  if (o === undefined) return <main className="po"><Head lang={lang} onLang={pickLang} /><Wait /></main>
  if (!o) return <main className="po"><Head lang={lang} onLang={pickLang} /><div className="po-empty"><Icon name="doc" size={40} /><h2>—</h2></div><Brand /></main>
  const idx = { new: 0, accepted: 1, packing: 2, ready: 3, billing: 3, done: 4 }[o.status as 'new'] ?? -1
  const closed = o.status === 'rejected' || o.status === 'cancelled'
  const total = o.lines.filter((l) => l.available).reduce((s, l) => s + l.qty * l.price, 0)
  const reason = o.reason && /out of stock|stock/i.test(o.reason) ? L.oos : o.reason
  const loc = lang === 'hi' ? 'hi-IN' : 'en-IN', at = new Date(o.at)
  const when = at.toLocaleString(loc, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const time = at.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' })
  const state = o.status === 'ready' || o.status === 'billing' ? L.ready : o.status === 'done' ? L.done : o.status === 'cancelled' ? L.cancelled : o.status === 'rejected' ? L.rejected : L.heads[idx] ?? L.steps[0]
  return (
    <main className="po">
      <Head lang={lang} onLang={pickLang} name={o.store} area={o.area} phone={o.phone} call={L.call} />
      <section className="po-card" aria-live="polite">
        <p className="po-meta">{L.order} · {when}{!closed && <> · <span className="n">{rupees(total)}</span></>}</p>
        <h2 className="po-state">{state}</h2>
        {!closed && idx >= 0 && <ol className="po-marks">{L.steps.map((st, i) => {
          const k = i < idx ? 'past' : i === idx ? 'now' : 'next'
          return <li key={st} className={k} aria-current={k === 'now' ? 'step' : undefined}><span className={`po-pm${k === 'now' && fresh ? ' land' : ''}`} aria-hidden="true"><Icon name={k === 'past' ? 'tick' : MARK_ICONS[i]} size={22} stroke={k === 'past' ? 3 : 2.2} /></span><div><b>{st}</b>{i === 0 && <small className="n">{time}</small>}</div></li>
        })}</ol>}
        {o.status === 'rejected' && reason && <p className="po-why">{L.why}: {reason}</p>}
        {o.status === 'rejected' && o.lines.every((l) => l.available) && <p className="po-why">{L.which}</p>}
        {closed && <p className="po-owe"><Icon name="tick" size={22} stroke={3} />{L.nothing}</p>}
        {!closed && idx < 4 && <p className="po-live">{L.live}</p>}
      </section>
      <ul className={`po-list po-ol${closed ? ' gone' : ''}`}>
        {o.lines.map((l) => <li key={l.item_id} className={`po-it${l.available ? '' : ' out'}`}>
          <div className="t"><b>{itemName({ ...l, amount: 0 }, lang)}</b><span>{+l.qty}{units[l.unit] ? ' ' + units[l.unit] : ''} × <span className="n">{price(l.price)}</span>{!l.available && ' · ' + L.na}</span></div>
          <span className={`a n${l.available && !closed ? '' : ' x'}`}>{rupees(l.qty * l.price)}</span>
        </li>)}
      </ul>
      {!closed && <div className="po-tot po-ot"><span>{L.total}</span><b className="n">{rupees(total)}</b></div>}
      <div className="po-acts">
        {o.bill && <button className="po-btn primary" onClick={() => navigate('/b/' + o.bill)}><Icon name="receipt" size={22} />{L.bill}</button>}
        {closed && <button className="po-btn primary" onClick={() => navigate('/s/' + o.slug)}><Icon name="cart" size={22} />{L.again}</button>}
        {o.status === 'new' && (sure
          ? <div className="po-confirm" role="group" aria-label={L.sure}><p>{L.sure}</p><div className="po-two"><button className="po-btn primary" onClick={cancel}>{L.yes}</button><button className="po-btn line" onClick={() => setSure(false)}>{L.no}</button></div></div>
          : <div className="po-two"><button className="po-btn line" onClick={() => navigate('/s/' + o.slug + '?edit=' + token)}><Icon name="doc" size={20} />{L.edit}</button><button className="po-btn line" onClick={() => setSure(true)}><Icon name="x" size={20} />{L.cancel}</button></div>)}
        {actErr && <p className="po-note warn" role="alert"><Icon name="alert" size={20} />{actErr}</p>}
        {o.phone && <a className="po-btn line" href={'tel:' + o.phone}><Icon name="phone" size={22} />{L.call}</a>}
        <button className="po-btn line" onClick={() => navigate('/s/' + o.slug)}><Icon name="home" size={22} />{L.back}</button>
      </div>
      <Brand />
    </main>
  )
}
