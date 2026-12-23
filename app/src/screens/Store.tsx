import { itemName, type L3 } from '../components/BillCard'
import { visibleInterval } from '../lib/poll'
import { orderCode, reasonOf } from '../lib/orders'
import { initials, LANGS, readLang, saveLang } from '../components/Cx'
import { Icon } from '../components/Icon'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { pub } from '../lib/supabase'
import { rupees } from '../lib/i18n'
import { CATALOG } from '../voice/catalog'
import { AisleArt, guessCat, kindOf, Pic } from '../ui2/ItemArt'
import { aisleOf } from '../lib/aisleOf'
import { packOf } from '../ui2/packs'
import { alike, byName, packsOf, splitSize } from '../lib/aisle'
import { nameHit } from '../lib/find'
import { useWide } from '../lib/wide'
import { navigate } from '../lib/router'
import { tapFx, successFx, errorFx } from '../lib/feedback'
import { logoUrl } from '../lib/logo'

// Customer side of the online store, laid out like the quick-commerce apps people know: pictures of the aisles, a shelf from each,
// and a page per aisle (?c=) with all aisles down the side. Styles: ui2/customer.css.
// No login: name + phone are remembered on the customer's own phone.
const CAT = new Map(CATALOG.map((c) => [c.id, c]))
type Item = { id: string; name: string; name_hi: string | null; catalog_id: string | null; unit: string; price: number; in_stock: boolean }
type StoreData = { name: string; area: string | null; phone?: string | null; logo?: string | null; online_on: boolean; opens?: string | null; items: Item[]; sponsored?: Spon[] }
type Spon = { item_id: string; campaign_id: string; catalog_id: string; offer: string | null }
/** anonymous id for sponsored-item counts (the server keeps only a hash); no name or phone */
const devId = () => { let v = get('omni-cust-dev'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); put('omni-cust-dev', v) } return v }
type Lang = L3
const units: Record<string, string> = { kg: 'kg', g: 'g', l: 'L', ml: 'ml', pc: '', pack: 'pkt' }
// Hinglish, Hindi, English; in the order the aisles are shown
const CATS: Record<string, [string, string, string]> = {
  'fruit-veg': ['Sabzi-Phal', 'सब्ज़ी-फल', 'Fruit & veg'], 'dairy-bread': ['Doodh-Bread', 'दूध-ब्रेड', 'Dairy & bread'], 'atta-rice-dal': ['Atta-Chawal-Dal', 'आटा-चावल-दाल', 'Atta, rice, dal'], 'oil-ghee': ['Tel-Ghee', 'तेल-घी', 'Oil & ghee'],
  spices: ['Masale', 'मसाले', 'Spices'], 'sugar-salt': ['Cheeni-Namak', 'चीनी-नमक', 'Sugar & salt'], 'tea-coffee': ['Chai-Coffee', 'चाय-कॉफ़ी', 'Tea & coffee'], 'snacks-biscuits': ['Namkeen-Biscuit', 'नमकीन-बिस्किट', 'Snacks & biscuits'],
  chocolates: ['Chocolate-Toffee', 'चॉकलेट-टॉफ़ी', 'Chocolate & sweets'], 'noodles-pasta': ['Maggi-Nashta', 'मैगी-नाश्ता', 'Noodles & instant'], beverages: ['Thanda', 'ठंडा', 'Drinks'], 'dry-fruit': ['Mewa', 'मेवा', 'Dry fruit'], sauces: ['Sauce-Achaar', 'सॉस-अचार', 'Sauces & pickles'],
  frozen: ['Ice cream-Frozen', 'आइसक्रीम-फ्रोज़न', 'Ice cream & frozen'], 'personal-care': ['Saabun-Shampoo', 'साबुन-शैम्पू', 'Personal care'], cleaning: ['Safai', 'सफ़ाई', 'Cleaning'], household: ['Ghar ka saaman', 'घर का सामान', 'Household'], baby: ['Bacche', 'बच्चे', 'Baby'],
  health: ['Sehat', 'सेहत', 'Health'], pooja: ['Pooja', 'पूजा', 'Pooja'], stationery: ['Copy-Pen', 'कॉपी-पेन', 'Stationery'], pet: ['Paltu jaanwar', 'पालतू जानवर', 'Pet care'], 'frozen-misc': ['Aur', 'और', 'Other'],
}
const CAT_ORDER = Object.keys(CATS)
// the small catalogue knows only the older, wider aisles; a newer one wins there
const NEWER = new Set(['fruit-veg', 'chocolates', 'dry-fruit', 'sauces', 'frozen', 'health', 'pooja', 'stationery', 'pet'])
const catOf = (i: { catalog_id: string | null; name: string }) => { const c = i.catalog_id ? CAT.get(i.catalog_id) as { category?: string; en?: string } | undefined : undefined, n = c?.en ?? i.name, g = aisleOf(n) ?? guessCat(n); return c?.category && CATS[c.category] && !NEWER.has(g) ? c.category : g }
const T = {
  hi: { as: 'ऑर्डर इनके नाम', change: 'बदलें', next: 'दुकान 30 मिनट में जवाब देगी। अभी कुछ नहीं देना है।', now: 'आपका ऑर्डर', search: 'सामान ढूँढें', clear: 'साफ़ करें', add: 'जोड़ें', out: 'खत्म है', ask: 'मँगवाएँ', asked: 'माँगा', cart: 'आपकी टोकरी', view: 'टोकरी देखें', order: 'ऑर्डर भेजें', sending: 'भेज रहे हैं…', name: 'आपका नाम', phone: 'मोबाइल नंबर', nameErr: 'नाम लिखें', phoneErr: '10 अंक का नंबर लिखें', closed: 'अभी ऑनलाइन ऑर्डर बंद है, सामान देख सकते हैं', pickup: 'दुकान से उठाना है, पैसे दुकान पर', pick: 'दुकान से उठाएँ', pay: 'पैसे दुकान पर दें', again: 'पिछला ऑर्डर दोबारा', tooMany: 'आपके 3 ऑर्डर पहले से चल रहे हैं', failed: 'ऑर्डर नहीं गया, दोबारा कोशिश करें', none: 'दुकान नहीं मिली', noneSub: 'यह लिंक ग़लत है। दुकान से सही लिंक माँग लें।', empty: 'दुकान ने अभी सामान नहीं डाला', total: 'कुल', items: 'सामान', call: 'दुकान को कॉल करें', minus: 'कम', plus: 'ज़्यादा', none2: 'कुछ नहीं मिला', askWhy: 'दुकान को पता चल जाएगा कि आपको यह चाहिए।', editing: 'ऑर्डर बदल रहे हैं', saveEdit: 'बदला हुआ ऑर्डर भेजें', close: 'बंद करें', all: 'सब देखें', aisles: 'क्या चाहिए?', more: 'और सामान', back: 'वापस', home: "सब कुछ", inStock: "अभी मौजूद", sBest: "पसंद से", sLow: "सस्ता पहले", sHigh: "महँगा पहले", pack: "पैक चुनें", like: "इसके जैसे और सामान", before: "पहले लिया था", emptyCart: "टोकरी खाली है", emptyCartSub: "सामान जोड़ें, यहाँ दिखेगा।", instead: "इसकी जगह यह ले सकते हैं", found: "खोज में मिला" },
  hinglish: { as: 'Order inke naam', change: 'Badlein', next: 'Dukaan 30 minute mein jawab degi. Abhi kuch nahi dena hai.', now: 'Aapka order', search: 'Saaman dhoondhein', clear: 'Saaf karein', add: 'Jodein', out: 'Khatam hai', ask: 'Mangwayein', asked: 'Maanga', cart: 'Aapki tokri', view: 'Tokri dekhein', order: 'Order bhejein', sending: 'Bhej rahe hain…', name: 'Aapka naam', phone: 'Mobile number', nameErr: 'Naam likhein', phoneErr: '10 ank ka number likhein', closed: 'Abhi online order band hai, saaman dekh sakte hain', pickup: 'Dukaan se uthana hai, paise dukaan par', pick: 'Dukaan se uthayein', pay: 'Paise dukaan par dein', again: 'Pichhla order dobara', tooMany: 'Aapke 3 order pehle se chal rahe hain', failed: 'Order nahi gaya, dobara koshish karein', none: 'Dukaan nahi mili', noneSub: 'Yeh link galat hai. Dukaan se sahi link maang lein.', empty: 'Dukaan ne abhi saaman nahi daala', total: 'Kul', items: 'saaman', call: 'Dukaan ko call karein', minus: 'Kam', plus: 'Zyada', none2: 'Kuch nahi mila', askWhy: 'Dukaan ko pata chal jayega ki aapko yeh chahiye.', editing: 'Order badal rahe hain', saveEdit: 'Badla hua order bhejein', close: 'Band karein', all: 'Sab dekhein', aisles: 'Kya chahiye?', more: 'Aur saaman', back: 'Wapas', home: "Sab kuch", inStock: "Abhi hai", sBest: "Sabse pehle", sLow: "Sasta pehle", sHigh: "Mehenga pehle", pack: "Pack chunein", like: "Aise aur saaman", before: "Pehle liya tha", emptyCart: "Tokri khaali hai", emptyCartSub: "Saaman jodein, yahan dikhega.", instead: "Iski jagah yeh le sakte hain", found: "Mila" },
  en: { as: 'Ordering as', change: 'Change', next: 'The shop replies within 30 minutes. Nothing to pay now.', now: 'Your order', search: 'Search items', clear: 'Clear', add: 'Add', out: 'Out of stock', ask: 'Request', asked: 'Requested', cart: 'Your basket', view: 'View basket', order: 'Place order', sending: 'Sending…', name: 'Your name', phone: 'Mobile number', nameErr: 'Enter your name', phoneErr: 'Enter a 10-digit number', closed: 'Online orders are paused, you can still browse', pickup: 'Pick up and pay at the shop', pick: 'Pick up at shop', pay: 'Pay at shop', again: 'Repeat last order', tooMany: 'You already have 3 open orders', failed: 'Order did not go through, try again', none: 'Shop not found', noneSub: 'This link is wrong. Ask the shop for the right one.', empty: 'This shop has not added items yet', total: 'Total', items: 'items', call: 'Call the shop', minus: 'Less', plus: 'More', none2: 'Nothing found', askWhy: 'The shop will see that you want this.', editing: 'Changing your order', saveEdit: 'Send the changed order', close: 'Close', all: 'See all', aisles: 'Shop by category', more: 'More items', back: 'Back', home: "Everything", inStock: "In stock", sBest: "Best match", sLow: "Price: low first", sHigh: "Price: high first", pack: "Choose a pack", like: "Similar items", before: "Bought before", emptyCart: "Your basket is empty", emptyCartSub: "Add items and they show up here.", instead: "You could take one of these instead", found: "Found" },
}
const ERR: Record<Lang, [string, string]> = { hi: ['नेट नहीं चल रहा', 'दोबारा'], hinglish: ['Net nahi chal raha', 'Dobara'], en: ['No connection', 'Retry'] }
const get = (k: string, d = '') => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
/** loose things are sold by half a kilo or half a litre too */
const stepOf = (i: { unit: string }) => (i.unit === 'kg' || i.unit === 'l' ? 0.5 : 1)
const qtyText = (n: number, unit: string) => (stepOf({ unit }) === 1 ? String(n) : `${n % 1 === 0.5 ? (Math.floor(n) || '') + '½' : n} ${units[unit]}`)
/** translated names leave the pack size out: put back the one in the shop's own name */
const sized = (shown: string, own: string) => { const z = splitSize(own)[1]; return z && !splitSize(shown)[1] ? `${shown} ${z}` : shown }
const price = (n: number) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })

/** the page owns the whole screen: the shop's navy band runs up into the phone's top bar */
const itemsWord = (n: number, lang: Lang, many: string) => (lang === 'en' && n === 1 ? 'item' : many)

function usePoDoc() {
  useEffect(() => {
    const h = document.documentElement, metas = [...document.querySelectorAll('meta[name="theme-color"]')]
    const prev = metas.map((m) => m.getAttribute('content'))
    h.classList.add('po-doc'); metas.forEach((m) => m.setAttribute('content', '#11254A'))
    return () => { h.classList.remove('po-doc'); metas.forEach((m, i) => m.setAttribute('content', prev[i] ?? '')) }
  }, [])
}

/** the shop's band: logo + name + area, call and profile on top; children (facts / closed notice) under the name */
function Head({ gone, name, area, logo, phone, call, me, onMe, children }: { gone?: boolean; name?: string; area?: string | null; logo?: string | null; phone?: string | null; call?: string; me?: string; onMe?: () => void; children?: ReactNode }) {
  const src = logoUrl(logo)
  const [shown, setShown] = useState<'wait' | 'ok' | 'bad'>('wait')
  return (
    <header className="po-hero">
      <div className="po-top">
        <div className="po-tools">{phone && <a className="po-tool" href={'tel:' + phone} aria-label={call}><Icon name="phone" size={20} /></a>}{onMe && <button className="po-tool" aria-label={me} onClick={onMe}><Icon name="user" size={20} /></button>}</div>
      </div>
      {name ? <div className="po-id">
        <span className="po-logo">{shown !== 'ok' && initials(name)}{src && shown !== 'bad' && <img src={src} alt="" className={shown} onLoad={() => setShown('ok')} onError={() => setShown('bad')} />}</span>
        <div><h1>{name}</h1>{area && <p className="po-area"><Icon name="pin" size={16} />{area}</p>}</div>
      </div> : !gone && <div className="po-id"><span className="po-logo sk" /><div><i className="po-skl" /><i className="po-skl s" /></div></div>}
      {children}
    </header>
  )
}
const pack = (i: Item) => i.catalog_id && packOf(i.catalog_id)
const Wait = () => <div className="po-skel" aria-busy="true"><i style={{ height: 64 }} /><i style={{ height: 50 }} /><i style={{ height: 40, width: '70%' }} /><i style={{ height: 320 }} /></div>
function Fail({ lang, onRetry }: { lang: Lang; onRetry: () => void }) {
  const [msg, retry] = ERR[lang]
  return <div className="po-fail" role="alert"><Icon name="cloudOff" size={40} /><h2>{msg}</h2><button className="po-btn line" onClick={onRetry}><Icon name="undo" size={20} />{retry}</button></div>
}
const Brand = () => <p className="po-brand"><Icon name="store" size={18} /><span>Powered by <b>Digi Udyog</b><small>Product photos belong to their brands. Some: Open Food Facts contributors, CC BY-SA</small></span></p>
function Stepper({ n, unit, label, less, more, onLess, onMore }: { n: number; unit: string; label: string; less: string; more: string; onLess: () => void; onMore: () => void }) {
  return <div className="po-step" role="group" aria-label={label}><button aria-label={less} onClick={onLess}><Icon name="minus" size={22} stroke={2.6} /></button><b className="n" aria-live="polite">{qtyText(n, unit)}</b><button aria-label={more} onClick={onMore}><Icon name="plus" size={22} stroke={2.6} /></button></div>
}

// Customer profile & settings. No login: everything lives on this phone; the shop only sees name + number with an order.
type Mine = { t: string; s: string; n: string; at: string; amt: number; c: number }
const MINE = 'omni-my-orders'
const readMine = (): Mine[] => { try { const v = JSON.parse(get(MINE) || '[]'); return Array.isArray(v) ? v.filter((m) => m && typeof m.t === 'string') : [] } catch { return [] } }
const addMine = (m: Mine) => put(MINE, JSON.stringify([m, ...readMine().filter((x) => x.t !== m.t)].slice(0, 20)))
const M = {
  hi: { title: 'प्रोफ़ाइल और सेटिंग्स', profile: 'आपकी जानकारी', note: 'यह सिर्फ़ इस फ़ोन पर रहती है। ऑर्डर भेजने पर दुकान को आपका नाम और नंबर मिलता है।', save: 'सेव करें', saved: 'सेव हो गया', orders: 'मेरे ऑर्डर', noOrders: 'इस फ़ोन से अभी कोई ऑर्डर नहीं भेजा गया।', lang: 'भाषा', privacy: 'प्राइवेसी', wipe: 'इस फ़ोन से मेरी जानकारी हटाएँ', sure: 'नाम, नंबर और ऑर्डर की सूची इस फ़ोन से हट जाएगी। पक्का?', yes: 'हाँ, हटाएँ', no: 'नहीं', removed: 'हटा दिया', close: 'बंद करें', items: 'सामान', st: { new: 'भेजा', accepted: 'मान लिया', packing: 'पैक हो रहा', ready: 'तैयार', billing: 'तैयार', done: 'हो गया', rejected: 'नहीं लिया', cancelled: 'रद्द' } as Record<string, string> },
  hinglish: { title: 'Profile aur settings', profile: 'Aapki jaankari', note: 'Yeh sirf is phone par rehti hai. Order bhejne par dukaan ko aapka naam aur number milta hai.', save: 'Save karein', saved: 'Save ho gaya', orders: 'Mere order', noOrders: 'Is phone se abhi koi order nahi bheja gaya.', lang: 'Bhasha', privacy: 'Privacy', wipe: 'Is phone se meri jaankari hatayein', sure: 'Naam, number aur order ki list is phone se hat jayegi. Pakka?', yes: 'Haan, hatayein', no: 'Nahi', removed: 'Hata diya', close: 'Band karein', items: 'saaman', st: { new: 'Bheja', accepted: 'Maan liya', packing: 'Pack ho raha', ready: 'Taiyaar', billing: 'Taiyaar', done: 'Ho gaya', rejected: 'Nahi liya', cancelled: 'Radd' } as Record<string, string> },
  en: { title: 'Profile & settings', profile: 'Your details', note: 'Saved only on this phone. The shop gets your name and number when you send an order.', save: 'Save', saved: 'Saved', orders: 'My orders', noOrders: 'No orders sent from this phone yet.', lang: 'Language', privacy: 'Privacy', wipe: 'Remove my details from this phone', sure: 'Your name, number and order list will be removed from this phone. Sure?', yes: 'Yes, remove', no: 'No', removed: 'Removed', close: 'Close', items: 'items', st: { new: 'Sent', accepted: 'Accepted', packing: 'Packing', ready: 'Ready', billing: 'Ready', done: 'Done', rejected: 'Declined', cancelled: 'Cancelled' } as Record<string, string> },
}
const OPEN = new Set(['new', 'accepted', 'packing', 'ready', 'billing'])
function MeSheet({ lang, onLang, onClose, onSaved }: { lang: Lang; onLang: (l: Lang) => void; onClose: () => void; onSaved: () => void }) {
  const L = M[lang], F = T[lang]
  const [name, setName] = useState(get('omni-cust-name')), [phone, setPhone] = useState(get('omni-cust-phone'))
  const [saved, setSaved] = useState(false), [tried, setTried] = useState(false), [sure, setSure] = useState(false), [wiped, setWiped] = useState(false)
  const [mine, setMine] = useState(readMine)
  const [st, setSt] = useState<Record<string, string>>({})
  const head = useRef<HTMLHeadingElement>(null)
  const close = useRef(onClose); close.current = onClose
  useEffect(() => {
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    addEventListener('keydown', k); head.current?.focus()
    return () => { document.body.style.overflow = prev; removeEventListener('keydown', k) }
  }, [])
  // live status for the latest few orders only
  useEffect(() => { readMine().slice(0, 6).forEach((m) => pub.rpc('order_status', { p_token: m.t }).then(({ data }) => { const s = (data as { status?: string } | null)?.status; if (s) setSt((x) => ({ ...x, [m.t]: s })) }, () => {})) }, [])
  const nameOk = name.trim().length >= 2, phoneOk = phone.replace(/\D/g, '').length >= 10
  const save = () => { setTried(true); if (!nameOk || !phoneOk) return; put('omni-cust-name', name.trim()); put('omni-cust-phone', phone); successFx(); setSaved(true); setWiped(false); onSaved() }
  const wipe = () => {
    try { Object.keys(localStorage).filter((k) => k === 'omni-cust-name' || k === 'omni-cust-phone' || k === MINE || k.startsWith('omni-cart-') || k.startsWith('omni-last-order-') || k.startsWith('omni-bought-')).forEach((k) => localStorage.removeItem(k)) } catch { /* private mode */ }
    setName(''); setPhone(''); setMine([]); setSure(false); setSaved(false); setTried(false); setWiped(true); onSaved()
  }
  const loc = lang === 'hi' ? 'hi-IN' : 'en-IN'
  return <>
    <div className="po-scrim" onClick={onClose} />
    <section className="po-sheet po-me" role="dialog" aria-modal="true" aria-labelledby="po-me-t">
      <header><h2 id="po-me-t" tabIndex={-1} ref={head}>{L.title}</h2><button className="po-x" aria-label={L.close} onClick={onClose}><Icon name="x" size={22} /></button></header>
      <h3 className="po-h3"><Icon name="user" size={20} />{L.profile}</h3>
      <div className="po-group">
        <label className="po-f"><span>{F.name}</span><input autoComplete="name" value={name} aria-invalid={tried && !nameOk} onChange={(e) => { setName(e.target.value); setSaved(false) }} />{tried && !nameOk && <em>{F.nameErr}</em>}</label>
        <label className="po-f"><span>{F.phone}</span><input type="tel" autoComplete="tel" inputMode="numeric" maxLength={14} value={phone} aria-invalid={tried && !phoneOk} onChange={(e) => { setPhone(e.target.value.replace(/[^\d+]/g, '')); setSaved(false) }} />{tried && !phoneOk && <em>{F.phoneErr}</em>}</label>
        <p className="po-why">{L.note}</p>
        <button className={`po-btn ${saved ? 'line' : 'primary'}`} onClick={save}>{saved ? <><Icon name="tick" size={20} stroke={3} />{L.saved}</> : L.save}</button>
      </div>
      <h3 className="po-h3"><Icon name="receipt" size={20} />{L.orders}</h3>
      {mine.length === 0 ? <p className="po-why">{L.noOrders}</p> : <ul className="po-list po-mine">{mine.map((m) => {
        const s = st[m.t]
        return <li key={m.t}><button onClick={() => navigate('/o/' + m.t)}><div className="t"><b>{m.n}</b><span>{new Date(m.at).toLocaleString(loc, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, {m.c} {itemsWord(m.c, lang, L.items)}, <span className="n">{rupees(m.amt)}</span></span></div>{s && <span className={`po-tag${OPEN.has(s) ? ' on' : ''}`}>{L.st[s] ?? s}</span>}<Icon name="chev" size={20} /></button></li>
      })}</ul>}
      <h3 className="po-h3"><Icon name="globe" size={20} />{L.lang}</h3>
      <div className="po-seg" role="group" aria-label={L.lang}>{LANGS.map((x) => <button key={x.id} aria-pressed={lang === x.id} onClick={() => onLang(x.id)}>{x.label}</button>)}</div>
      <h3 className="po-h3"><Icon name="lock" size={20} />{L.privacy}</h3>
      {sure
        ? <div className="po-confirm" role="group" aria-label={L.sure}><p>{L.sure}</p><div className="po-two"><button className="po-btn primary" onClick={wipe}>{L.yes}</button><button className="po-btn line" onClick={() => setSure(false)}>{L.no}</button></div></div>
        : <button className="po-btn line" onClick={() => setSure(true)}><Icon name="x" size={20} />{L.wipe}</button>}
      {wiped && <p className="po-note" role="status"><Icon name="tick" size={20} stroke={3} />{L.removed}</p>}
      <Brand />
    </section>
  </>
}

export function StorePage({ slug }: { slug: string }) {
  usePoDoc()
  const [d, setD] = useState<StoreData | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(() => readLang('en'))
  const [q, setQ] = useState('')
  const [only, setOnly] = useState(false), [sort, setSort] = useState<'best' | 'low' | 'high'>('best')
  const wide = useWide()
  const [cart, setCart] = useState<Record<string, number>>(() => { try { const v = JSON.parse(get('omni-cart-' + slug) || 'null'); return !new URLSearchParams(location.search).get('edit') && v && Date.now() - v.at < 3 * 864e5 ? v.c : {} } catch { return {} } }) // kept on this phone for 3 days
  const [asked, setAsked] = useState<Record<string, boolean>>({})
  const [sheet, setSheet] = useState<'cart' | Item | null>(null)
  const [who, setWho] = useState({ name: get('omni-cust-name'), phone: get('omni-cust-phone') })
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [me, setMe] = useState(false)
  const [fill, setFill] = useState(() => get('omni-cust-name').trim().length < 2 || get('omni-cust-phone').replace(/\D/g, '').length < 10) // name and number still to be typed
  const [allCats, setAllCats] = useState(false)
  // an order of this phone that this shop is working on
  const [now, setNow] = useState<{ t: string; s: string } | null>(null)
  useEffect(() => {
    const m = readMine().find((x) => x.s === slug && Date.now() - +new Date(x.at) < 864e5)
    if (m) pub.rpc('order_status', { p_token: m.t }).then(({ data }) => { const s = (data as { status?: string } | null)?.status; if (s && OPEN.has(s)) setNow({ t: m.t, s }) }, () => {})
  }, [slug])
  const barRef = useRef<HTMLButtonElement>(null)
  const railOn = useCallback((b: HTMLButtonElement | null) => { const r = b?.parentElement; if (b && r) r.scrollTop = b.offsetTop - r.clientHeight / 3 }, []) // keep the open aisle in sight on the side rail
  const headRef = useRef<HTMLHeadingElement>(null)
  const L = T[lang]
  const query = new URLSearchParams(location.search), editTok = query.get('edit')
  /** the page of one aisle; the front page without c. Switching aisles replaces the address, so Back always returns to the front. */
  const goCat = (c: string | null, replace = false) => { const p = new URLSearchParams(location.search); if (c) p.set('c', c); else p.delete('c'); navigate('/s/' + slug + (String(p) ? '?' + p : ''), replace) }
  const load = useCallback(() => {
    setFailed(false); setD(undefined)
    pub.rpc('store_public', { p_slug: slug }).then(({ data, error }) => { if (error) setFailed(true); else setD((data as StoreData) ?? null) }, () => setFailed(true))
    if (editTok) pub.rpc('order_status', { p_token: editTok }).then(({ data }) => { const o = data as { lines: { item_id: string; qty: number }[] } | null; if (o) setCart(Object.fromEntries(o.lines.map((l) => [l.item_id, Number(l.qty)]))) }, () => {})
  }, [slug, editTok])
  useEffect(load, [load])
  useEffect(() => { if (!editTok) put('omni-cart-' + slug, JSON.stringify({ at: Date.now(), c: cart })) }, [cart, slug, editTok])

  const byId = useMemo(() => new Map((d?.items ?? []).map((i) => [i.id, i])), [d])
  const nm = useCallback((i: Item) => { const c = i.catalog_id ? CAT.get(i.catalog_id) : undefined; return sized(lang === 'hi' ? c?.hi ?? i.name_hi ?? i.name : lang === 'en' ? c?.en ?? i.name : c?.hinglish ?? i.name, i.name) }, [lang])
  const catLabel = (c: string) => CATS[c]?.[lang === 'hi' ? 1 : lang === 'en' ? 2 : 0] ?? c
  const qq = q.trim().toLowerCase()
  // items grouped by category in a fixed aisle order; in-stock first inside each group
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>()
    for (const i of d?.items ?? []) {
      if (qq && !nameHit(nm(i), qq) && !nameHit(i.name, qq) && !(i.name_hi && nameHit(i.name_hi, qq)) && !(i.catalog_id && nameHit(CAT.get(i.catalog_id)?.hinglish ?? '', qq))) continue
      const c = catOf(i)
      const a = m.get(c); if (a) a.push(i); else m.set(c, [i])
    }
    return [...m].sort((a, b) => CAT_ORDER.indexOf(a[0]) - CAT_ORDER.indexOf(b[0])).map(([c, l]) => [c, l.sort((a, b) => +b.in_stock - +a.in_stock || +!!pack(b) - +!!pack(a) || byName(nm(a), nm(b), lang === 'hi' ? 'hi' : 'en'))] as const)
  }, [d, qq, nm, lang])
  const lines = Object.entries(cart).filter(([id, n]) => n > 0 && (editTok ? byId.has(id) : byId.get(id)?.in_stock))
  const count = lines.length
  const total = lines.reduce((s, [id, n]) => s + n * Number(byId.get(id)?.price ?? 0), 0)
  const lastLines = useMemo(() => { try { return ((JSON.parse(get('omni-last-order-' + slug) || 'null') ?? []) as { item_id: string; qty: number }[]).filter((l) => byId.get(l.item_id)?.in_stock) } catch { return [] } }, [byId, slug])
  const before = useMemo(() => { try { return (JSON.parse(get('omni-bought-' + slug) || '[]') as string[]).map((id) => byId.get(id)).filter((i): i is Item => !!i?.in_stock) } catch { return [] } }, [byId, slug])
  const shown = (l: readonly Item[]) => { const a = only ? l.filter((i) => i.in_stock) : [...l]; return sort === 'best' ? a : a.sort((x, y) => (+y.in_stock - +x.in_stock) || (Number(x.price) - Number(y.price)) * (sort === 'low' ? 1 : -1)) }
  const nameOk = who.name.trim().length >= 2, phoneOk = who.phone.replace(/\D/g, '').length >= 10
  const spon = useMemo(() => (d?.sponsored ?? []).filter((s) => byId.get(s.item_id)?.in_stock), [d, byId])
  const sponEvent = useCallback((s: Spon, kind: 'view' | 'add') => { pub.rpc('sponsor_event', { p_slug: slug, p_campaign: s.campaign_id, p_catalog: s.catalog_id, p_kind: kind, p_device: devId() }).then(() => {}, () => {}) }, [slug])
  const add = (id: string, dlt: number) => {
    tapFx()
    if (dlt > 0 && !cart[id]) { const s = spon.find((x) => x.item_id === id); if (s) sponEvent(s, 'add') }
    setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + dlt) }))
  }
  // sponsored strip: count a view once it is actually on screen (the server keeps one per phone per day)
  const sponRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sponRef.current
    if (!el || !spon.length) return
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { spon.forEach((s) => sponEvent(s, 'view')); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [spon, sponEvent, qq, query.get('c')]) // eslint-disable-line react-hooks/exhaustive-deps
  const pickLang = (l: Lang) => { setLang(l); saveLang(l) }
  const close = () => { setSheet(null); setErr(''); setTried(false); requestAnimationFrame(() => barRef.current?.focus()) }
  const open = (s: 'cart' | Item) => { setErr(''); setTried(false); setSheet(s) }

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
    if (!nameOk || !phoneOk) { setFill(true); return }
    setBusy(true); setErr('')
    put('omni-cust-name', who.name.trim()); put('omni-cust-phone', who.phone)
    const p_lines = lines.map(([item_id, qty]) => ({ item_id, qty }))
    const keep = () => put('omni-bought-' + slug, JSON.stringify([...new Set([...p_lines.map((l) => l.item_id), ...before.map((i) => i.id)])].slice(0, 24)))
    try {
      if (editTok) {
        const { error } = await pub.rpc('customer_edit_order', { p_token: editTok, p_lines, p_cancel: false })
        if (error) throw error
        successFx(); keep(); put('omni-last-order-' + slug, JSON.stringify(p_lines)); addMine({ t: editTok, s: slug, n: d?.name ?? '', at: new Date().toISOString(), amt: total, c: count }); navigate('/o/' + editTok); return
      }
      const { data, error } = await pub.rpc('place_order', { p_slug: slug, p_name: who.name.trim(), p_phone: who.phone, p_lines })
      if (error) throw error
      successFx(); keep(); put('omni-last-order-' + slug, JSON.stringify(p_lines)); addMine({ t: String(data), s: slug, n: d?.name ?? '', at: new Date().toISOString(), amt: total, c: count })
      put('omni-cart-' + slug, ''); setCart({})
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

  const facts = d && (d.online_on ? <><p className="po-facts"><Icon name="store" size={18} />{L.pick}, {L.pay.charAt(0).toLowerCase() + L.pay.slice(1)}</p>{d.opens && <p className="po-facts"><Icon name="clock" size={18} />{OPENS[lang](clockIn(d.opens, lang))}</p>}</> : <p className="po-shut"><Icon name="alert" size={18} />{L.closed}</p>)
  const head = <Head gone={d === null} name={d?.name} area={d?.area} logo={d?.logo} phone={d?.phone} call={L.call} me={M[lang].title} onMe={() => setMe(true)}>{facts}</Head>
  const meSheet = me && <MeSheet lang={lang} onLang={pickLang} onClose={() => setMe(false)} onSaved={() => { setWho({ name: get('omni-cust-name'), phone: get('omni-cust-phone') }); setFill(!get('omni-cust-name') || !get('omni-cust-phone')) }} />
  if (failed) return <main className="po">{head}<div className="po-body"><Fail lang={lang} onRetry={load} /></div>{meSheet}</main>
  if (d === undefined) return <main className="po">{head}<div className="po-body"><Wait /></div></main>
  if (!d) return <main className="po">{head}<div className="po-body"><div className="po-empty"><Icon name="store" size={40} /><h2>{L.none}</h2><p>{L.noneSub}</p></div><Brand /></div>{meSheet}</main>
  const showBar = lines.length > 0 && d.online_on
  const fields = (
    <div className="po-fields">
      <label className="po-f"><span>{L.name}</span><input autoComplete="name" value={who.name} aria-invalid={tried && !nameOk} onChange={(e) => setWho({ ...who, name: e.target.value })} />{tried && !nameOk && <em>{L.nameErr}</em>}</label>
      <label className="po-f"><span>{L.phone}</span><input type="tel" autoComplete="tel" inputMode="numeric" maxLength={14} value={who.phone} aria-invalid={tried && !phoneOk} onChange={(e) => setWho({ ...who, phone: e.target.value.replace(/[^\d+]/g, '') })} />{tried && !phoneOk && <em>{L.phoneErr}</em>}</label>
    </div>
  )
  const row = (i: Item, offer?: string | null): ReactNode => {
    const n = cart[i.id] ?? 0, buy = i.in_stock && d.online_on, [name, size] = splitSize(nm(i))
    return (
      <li key={i.id} className={`po-it${n && i.in_stock ? ' in' : ''}${i.in_stock ? '' : ' out'}${buy ? '' : ' nb'}`}>
        <button className="po-open" onClick={() => open(i)}><Pic i={i} cat={catOf(i)} size={104} />
          <span className={`po-price${i.in_stock ? '' : ' no'}`}>{i.in_stock ? <><b className="n">{price(i.price)}</b>{units[i.unit] && '/' + units[i.unit]}</> : L.out}</span>
          <b className="t">{name}</b>{size && <span className="z">{size}</span>}{offer && <em className="po-offer">{offer}</em>}</button>
        {!i.in_stock ? (asked[i.id] ? <span className="po-asked"><Icon name="tick" size={18} stroke={3} />{L.asked}</span> : <button className="po-ask" onClick={() => open(i)}>{L.ask}</button>)
          : !d.online_on ? null
          : n ? <Stepper n={n} unit={i.unit} label={nm(i)} less={L.minus} more={L.plus} onLess={() => add(i.id, -stepOf(i))} onMore={() => add(i.id, stepOf(i))} />
          : <button className="po-add" aria-label={`${L.add}: ${nm(i)}`} onClick={() => add(i.id, 1)}><Icon name="plus" size={20} stroke={2.6} />{L.add}</button>}
      </li>
    )
  }
  const cat = qq ? null : groups.find(([c]) => c === query.get('c')) ?? null
  // front page: a shelf for each aisle with enough on it; the aisles with one or two items share the last block
  const big = groups.filter(([, l]) => l.length > 2), few = groups.filter(([, l]) => l.length < 3).flatMap(([, l]) => l).sort((a, b) => +b.in_stock - +a.in_stock)
  const cards = (list: readonly Item[], cls = 'po-grid') => <ul className={cls}>{list.map((x) => row(x))}</ul>
  const bar = <div className="po-filt"><button aria-pressed={only} onClick={() => setOnly(!only)}>{only && <Icon name="tick" size={18} stroke={3} />}{L.inStock}</button><label><Icon name="sort" size={18} /><select aria-label={L.sBest} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="best">{L.sBest}</option><option value="low">{L.sLow}</option><option value="high">{L.sHigh}</option></select></label></div>
  const rail = <nav className="po-rail" aria-label={L.aisles}>
    {wide && <button aria-current={!cat && !qq ? 'page' : undefined} onClick={() => { setQ(''); goCat(null) }}><i><Icon name="home" size={24} /></i>{L.home}</button>}
    {groups.map(([c]) => <button key={c} ref={c === cat?.[0] ? railOn : undefined} aria-current={c === cat?.[0] ? 'page' : undefined} onClick={() => { setQ(''); goCat(c, !!cat) }}><i><AisleArt cat={c} /></i>{catLabel(c)}</button>)}</nav>
  const basket = lines.length === 0 ? <div className="po-none"><Icon name="cart" size={36} /><b>{L.emptyCart}</b><p>{L.emptyCartSub}</p></div> : <>
    <ul className="po-cl">{lines.map(([id, n]) => { const i = byId.get(id)!; return <li key={id}><Pic i={i} cat={catOf(i)} size={44} /><div className="t"><b>{nm(i)}</b><small><span className="n">{price(i.price)}</span>{units[i.unit] ? ' / ' + units[i.unit] : ''}</small></div><Stepper n={n} unit={i.unit} label={nm(i)} less={L.minus} more={L.plus} onLess={() => add(id, -stepOf(i))} onMore={() => add(id, stepOf(i))} /><span className="a n">{rupees(n * Number(i.price))}</span></li> })}</ul>
    <div className="po-next"><Icon name="store" size={24} /><div><b>{L.pickup}</b><span>{d.opens ? OPENS[lang](clockIn(d.opens, lang)) : L.next}</span></div></div>
    {d.online_on && (fill ? fields : <div className="po-as"><Icon name="user" size={24} /><div><span>{L.as}</span><b>{who.name}, {who.phone}</b></div><button onClick={() => setFill(true)}>{L.change}</button></div>)}
    {err && <p className="po-note warn" role="alert"><Icon name="alert" size={20} />{err}</p>}
    <div className="po-foot"><span>{L.total}<b className="n">{rupees(total)}</b></span>{d.online_on && <button className="po-btn primary" disabled={busy} onClick={place}>{busy ? L.sending : editTok ? L.saveEdit : L.order}</button>}</div>
  </>
  const itemSheet = (i: Item) => {
    const packs = packsOf(i, d.items), like = alike(i, d.items, catOf, kindOf), n = cart[i.id] ?? 0
    return <>
      <div className="po-big"><Pic i={i} cat={catOf(i)} size={220} /></div>
      <p className="po-price"><b className="n">{price(i.price)}</b>{units[i.unit] && '/' + units[i.unit]}</p>{!i.in_stock && <span className="po-tag">{L.out}</span>}
      <h2 id="po-sh-t" tabIndex={-1} ref={headRef}>{nm(i)}</h2>
      {packs.length > 0 && <><h3 className="po-h3">{L.pack}</h3><div className="po-packs">{packs.map((x) => <button key={x.id} aria-pressed={x.id === i.id} onClick={() => open(x)}><b>{splitSize(x.name)[1]}</b><span className="n">{x.in_stock ? price(x.price) : L.out}</span></button>)}</div></>}
      {i.in_stock ? null
        : asked[i.id] ? <p className="po-note" role="status"><Icon name="tick" size={20} stroke={3} />{L.asked}</p> : <>
        {!like.length && <p className="po-why">{L.askWhy}</p>}
        {(!nameOk || !phoneOk || tried) && fields}
        {err && <p className="po-note warn" role="alert"><Icon name="alert" size={20} />{err}</p>}
        <button className="po-btn line po-send" onClick={() => request(i)}><Icon name="send" size={22} />{L.ask}</button></>}
      {like.length > 0 && <section className="po-sec"><h3 className="po-h3">{i.in_stock ? L.like : L.instead}</h3>{cards(like, 'po-shelf')}</section>}
      {i.in_stock && d.online_on && <div className="po-buy">{n ? <><Stepper n={n} unit={i.unit} label={nm(i)} less={L.minus} more={L.plus} onLess={() => add(i.id, -stepOf(i))} onMore={() => add(i.id, stepOf(i))} /><button className="po-btn primary" onClick={() => (wide ? close() : open('cart'))}>{L.view}</button></> : <button className="po-btn primary" onClick={() => add(i.id, 1)}><Icon name="plus" size={22} stroke={2.6} />{L.add}</button>}</div>}
    </>
  }
  const list = (h: string, l: readonly Item[]) => { const s = shown(l); return <><div className="po-lh"><h1 id="h-cat">{h}<small>{s.length} {itemsWord(s.length, lang, L.items)}</small></h1>{l.length > 1 && bar}</div>{cards(s)}</> }
  const front = <>
    {editTok && <p className="po-note warn"><Icon name="doc" size={20} />{L.editing}</p>}
    {d.items.length === 0 ? <div className="po-empty"><Icon name="box" size={40} /><h2>{L.empty}</h2>{d.phone && <a className="po-btn line" href={'tel:' + d.phone}><Icon name="phone" size={20} />{L.call}</a>}</div>
      : groups.length === 0 ? <div className="po-empty"><Icon name="search" size={36} /><h2>{L.none2}</h2><button className="po-btn line" onClick={() => setQ('')}>{L.clear}</button></div>
      : qq ? list(L.found, groups.flatMap(([, l]) => l).sort((a, b) => +nm(b).toLowerCase().startsWith(qq) - +nm(a).toLowerCase().startsWith(qq))) : <>
      {!editTok && now && <button className="po-now" onClick={() => navigate('/o/' + now.t)}><Icon name={now.s === 'ready' || now.s === 'billing' ? 'bag' : 'clock'} size={26} /><span className="t"><b>{L.now} #{orderCode(now.t)}</b><span>{M[lang].st[now.s]}</span></span><Icon name="chev" size={22} /></button>}
      {!editTok && !now && lines.length === 0 && lastLines.length > 0 && d.online_on && <button className="po-again" onClick={() => { setCart(Object.fromEntries(lastLines.map((l) => [l.item_id, l.qty]))); if (!wide) open('cart') }}>
        <span className="t"><b>{L.again}</b><span>{lastLines.length} {itemsWord(lastLines.length, lang, L.items)}</span></span>
        <span className="pics" aria-hidden="true">{lastLines.slice(0, 3).map((l) => <Pic key={l.item_id} i={byId.get(l.item_id)!} cat={catOf(byId.get(l.item_id)!)} size={34} />)}</span><Icon name="chev" size={22} /></button>}
      {!wide && groups.length > 2 && <section className="po-sec"><h2>{L.aisles}</h2><nav className="po-aisles" aria-label={L.aisles}>{(allCats || groups.length <= 8 ? groups : groups.slice(0, 7)).map(([c]) => <button key={c} onClick={() => goCat(c)}><i><AisleArt cat={c} /></i>{catLabel(c)}</button>)}{!allCats && groups.length > 8 && <button aria-expanded="false" onClick={() => setAllCats(true)}><i className="all"><Icon name="grid" size={30} /></i>{L.all}</button>}</nav></section>}
      {before.length > 0 && <section className="po-sec" aria-labelledby="h-bef"><h2 id="h-bef">{L.before}</h2>{cards(before, 'po-shelf')}</section>}
      {spon.length > 0 && <section ref={sponRef} className="po-sec po-spon" aria-labelledby="h-spon"><h2 id="h-spon">Sponsored / प्रायोजित</h2><ul className="po-shelf">{spon.map((s) => row(byId.get(s.item_id)!, s.offer))}</ul></section>}
      {big.map(([c, l]) => <section key={c} className="po-sec" aria-labelledby={'h-' + c}><header><h2 id={'h-' + c}>{catLabel(c)}</h2><button onClick={() => goCat(c)} aria-label={`${L.all}: ${catLabel(c)}`}>{L.all}<Icon name="chev" size={18} /></button></header>{cards(l.slice(0, 10), 'po-shelf')}</section>)}
      {few.length > 0 && <section className="po-sec" aria-labelledby="h-few"><h2 id="h-few">{L.more}</h2>{cards(few)}</section>}
    </>}
    <Brand />
  </>
  const main = cat ? <section className="po-aisle" aria-labelledby="h-cat">{list(catLabel(cat[0]), cat[1])}</section> : front
  return (
    <main className={`po po-shopp${showBar && !wide ? ' has-bar' : ''}`}>
      {(!cat || wide) && head}
      {d.items.length > 0 && <div className={`po-stick${cat ? ' in' : ''}`}>
        {cat && !wide && <button className="po-tool" aria-label={L.back} onClick={() => ((history.state as { d?: number } | null)?.d ? history.back() : goCat(null, true))}><Icon name="back" size={24} /></button>}
        <label className="po-find"><Icon name="search" size={22} /><input type="search" enterKeyHint="search" placeholder={L.search} aria-label={L.search} value={q} onChange={(e) => setQ(e.target.value)} />{q && <button aria-label={L.clear} onClick={() => setQ('')}><Icon name="x" size={20} /></button>}</label>
      </div>}
      {wide ? <div className="po-wide">{rail}<div className="po-main">{main}</div><aside className="po-side" aria-label={L.cart}><h2>{editTok ? L.editing : L.cart}</h2>{basket}</aside></div>
        : cat ? <div className="po-shop">{rail}{main}</div> : <div className="po-body">{main}</div>}
      {meSheet}
      {showBar && !wide && <div className="po-bar"><button ref={barRef} onClick={() => open('cart')}><span className="pics" aria-hidden="true">{lines.slice(-3).map(([id]) => <Pic key={id} i={byId.get(id)!} cat={catOf(byId.get(id)!)} size={28} />)}</span><span className="m"><span className="n">{rupees(total)}</span><small>{count} {itemsWord(count, lang, L.items)}</small></span><span className="go">{L.view}<Icon name="chev" size={20} /></span></button></div>}
      {sheet && <>
        <div className="po-scrim" onClick={close} />
        <section key={sheet === 'cart' ? 'cart' : sheet.id} className={`po-sheet${sheet === 'cart' ? '' : ' po-item'}`} role="dialog" aria-modal="true" aria-labelledby="po-sh-t">
          {sheet === 'cart' ? <><header><h2 id="po-sh-t" tabIndex={-1} ref={headRef}>{editTok ? L.editing : L.cart}</h2><button className="po-x" aria-label={L.close} onClick={close}><Icon name="x" size={22} /></button></header>{basket}</>
            : <><button className="po-x" aria-label={L.close} onClick={close}><Icon name="x" size={22} /></button>{itemSheet(sheet)}</>}
        </section>
      </>}
    </main>
  )
}

// Order status page (/o/<token>): each step is a postmark; the current one is stamped in red. A declined order says nothing is owed.
const S = {
  hi: { none: ['ऑर्डर नहीं मिला', 'यह लिंक ग़लत या पुराना है। दुकान से पूछ लें।'], steps: ['भेजा', 'मान लिया', 'पैक हो रहा', 'तैयार है'], heads: ['ऑर्डर दुकान को भेज दिया', 'दुकान ने ऑर्डर मान लिया', 'आपका सामान पैक हो रहा है'], ready: 'आपका सामान तैयार है! दुकान से ले लें।', done: 'हो गया, धन्यवाद', cancelled: 'आपने यह ऑर्डर रद्द किया', rejected: 'दुकान यह ऑर्डर नहीं ले पाई', ended: 'दुकान ने यह ऑर्डर बंद कर दिया', num: 'नंबर', wait: 'दुकान देखकर यहीं जवाब देगी।', pick: 'काउंटर पर यह नंबर बताएँ। पैसे वहीं दें, कैश या UPI।', cut: (n: number) => `${n} सामान नहीं मिला, कुल से हटा दिया।`, nothing: 'आपको कुछ नहीं देना है', which: 'दुकान ने नहीं बताया कौन सा सामान नहीं था, कॉल करके पूछ लें।', cancel: 'रद्द करें', sure: 'पक्का यह ऑर्डर रद्द करना है?', yes: 'हाँ, रद्द करें', no: 'नहीं', failed: 'नहीं हो पाया, दोबारा कोशिश करें', na: 'नहीं मिला', total: 'कुल', bill: 'बिल देखें', back: 'दुकान पर वापस', again: 'दोबारा ऑर्डर करें', call: 'दुकान को कॉल करें', edit: 'ऑर्डर बदलें', order: 'ऑर्डर', why: 'कारण', live: 'यह पेज अपने आप बदलता रहता है' },
  hinglish: { none: ['Order nahi mila', 'Yeh link galat ya purana hai. Dukaan se poochh lein.'], steps: ['Bheja', 'Maan liya', 'Pack ho raha', 'Taiyaar hai'], heads: ['Order dukaan ko bhej diya', 'Dukaan ne order maan liya', 'Aapka saaman pack ho raha hai'], ready: 'Aapka saaman taiyaar hai! Dukaan se le lein.', done: 'Ho gaya, Dhanyavaad', cancelled: 'Aapne yeh order radd kiya', rejected: 'Dukaan yeh order nahi le payi', ended: 'Dukaan ne yeh order band kar diya', num: 'Number', wait: 'Dukaan dekh kar yahin jawab degi.', pick: 'Counter par yeh number batayein. Paise wahin dein, cash ya UPI.', cut: (n: number) => `${n} saaman nahi mila, kul se hata diya.`, nothing: 'Aapko kuch nahi dena hai', which: 'Dukaan ne nahi bataya kaunsa saaman nahi tha, call karke poochh lein.', cancel: 'Radd karein', sure: 'Pakka yeh order radd karna hai?', yes: 'Haan, radd karein', no: 'Nahi', failed: 'Nahi ho paya, dobara koshish karein', na: 'Nahi mila', total: 'Kul', bill: 'Bill dekhein', back: 'Dukaan par wapas', again: 'Dobara order karein', call: 'Dukaan ko call karein', edit: 'Order badlein', order: 'Order', why: 'Kaaran', live: 'Yeh page apne aap badalta rehta hai' },
  en: { none: ['Order not found', 'This link is wrong or old. Please ask the shop.'], steps: ['Sent', 'Accepted', 'Packing', 'Ready'], heads: ['Order sent to the shop', 'The shop accepted your order', 'Your items are being packed'], ready: 'Your order is ready! Pick it up at the shop.', done: 'Done, Thank you', cancelled: 'You cancelled this order', rejected: 'The shop could not take this order', ended: 'The shop closed this order', num: 'Number', wait: 'The shop will check it and reply here.', pick: 'Show this number at the counter. Pay there, cash or UPI.', cut: (n: number) => `${n} ${n === 1 ? 'item was' : 'items were'} not available and ${n === 1 ? 'is' : 'are'} not in the total.`, nothing: 'You owe nothing', which: 'The shop did not say which item was missing, please call to ask.', cancel: 'Cancel', sure: 'Cancel this order?', yes: 'Yes, cancel', no: 'No', failed: 'That did not work, try again', na: 'Not available', total: 'Total', bill: 'See bill', back: 'Back to shop', again: 'Order again', call: 'Call the shop', edit: 'Change order', order: 'Order', why: 'Reason', live: 'This page updates by itself' },
}
/** 5:45 pm; with the day in front when it is not today */
const clockIn = (iso: string, lang: Lang) => {
  const at = new Date(iso), loc = lang === 'hi' ? 'hi-IN' : 'en-IN', h = at.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' })
  return at.toDateString() === new Date().toDateString() ? h : at.toLocaleDateString(loc, { weekday: 'long' }) + ' ' + h
}
const OPENS: Record<Lang, (t: string) => string> = { hi: (t) => `अभी बंद है, ${t} पर खुलेगी। ऑर्डर अभी भेज सकते हैं`, hinglish: (t) => `Abhi band hai, ${t} par khulegi. Order abhi bhej sakte hain`, en: (t) => `Closed now, opens ${t}. You can still order` }
const TIMES: Record<Lang, { reply: (t: string) => string; ready: (t: string) => string; late: string; noreply: string }> = {
  hi: { reply: (t) => `दुकान ${t} तक जवाब देगी, नहीं तो ऑर्डर अपने आप रद्द हो जाएगा।`, ready: (t) => `${t} तक तैयार`, late: 'थोड़ी देर और लग रही है', noreply: 'दुकान से जवाब नहीं आया, ऑर्डर रद्द हो गया' },
  hinglish: { reply: (t) => `Dukaan ${t} tak jawab degi, nahi to order apne aap radd ho jayega.`, ready: (t) => `${t} tak taiyaar`, late: 'Thodi der aur lag rahi hai', noreply: 'Dukaan se jawab nahi aaya, order radd ho gaya' },
  en: { reply: (t) => `The shop will reply by ${t}. If not, the order is cancelled by itself.`, ready: (t) => `Ready by ${t}`, late: 'Taking a little longer', noreply: 'The shop did not reply, so the order was cancelled' },
}
const MARK_ICONS = ['send', 'tick', 'box', 'bag']
type OS = { store: string; slug: string; phone: string | null; logo?: string | null; status: string; reason: string | null; name: string; at: string; bill: string | null; area?: string | null; ready_by?: string | null; reply_by?: string | null; lines: { item_id: string; name: string; catalog_id: string | null; name_hi: string | null; unit: string; qty: number; price: number; available: boolean }[] }
export function OrderPage({ token }: { token: string }) {
  usePoDoc()
  const [o, setO] = useState<OS | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(() => readLang('en'))
  const [sure, setSure] = useState(false)
  const [actErr, setActErr] = useState('')
  const [me, setMe] = useState(false)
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
  const meSheet = me && <MeSheet lang={lang} onLang={pickLang} onClose={() => setMe(false)} onSaved={() => {}} />
  const bare = <Head me={M[lang].title} onMe={() => setMe(true)} />
  if (failed && o === undefined) return <main className="po">{bare}<div className="po-body"><Fail lang={lang} onRetry={() => { setFailed(false); load() }} /></div>{meSheet}</main>
  if (o === undefined) return <main className="po">{bare}<div className="po-body"><Wait /></div></main>
  if (!o) return <main className="po"><Head gone me={M[lang].title} onMe={() => setMe(true)} /><div className="po-body"><div className="po-empty"><Icon name="doc" size={40} /><h2>{L.none[0]}</h2><p>{L.none[1]}</p></div><Brand /></div>{meSheet}</main>
  const idx = { new: 0, accepted: 1, packing: 2, ready: 3, billing: 3, done: 4 }[o.status as 'new'] ?? -1
  const closed = o.status === 'rejected' || o.status === 'cancelled'
  const total = o.lines.filter((l) => l.available).reduce((s, l) => s + l.qty * l.price, 0)
  const known = reasonOf(o.reason), reason = known?.text[lang] ?? o.reason
  const cut = o.lines.filter((l) => !l.available).length, code = orderCode(token)
  const loc = lang === 'hi' ? 'hi-IN' : 'en-IN', at = new Date(o.at)
  const when = at.toLocaleString(loc, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const time = at.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' })
  const state = o.status === 'ready' || o.status === 'billing' ? L.ready : o.status === 'done' ? L.done : o.status === 'cancelled' ? L.cancelled : o.status === 'rejected' ? (known?.id === 'noreply' ? TIMES[lang].noreply : known?.id === 'nocollect' || known?.id === 'asked' ? L.ended : L.rejected) : L.heads[idx] ?? L.steps[0]
  return (
    <main className="po po-order">
      <Head name={o.store} area={o.area} logo={o.logo} phone={o.phone} call={L.call} me={M[lang].title} onMe={() => setMe(true)} />
      {meSheet}
      <div className="po-body">
      <section className="po-slip"><div aria-live="polite">
        <p className="po-meta">{L.order} #{code}, {when}</p>
        <h2 className="po-state">{state}</h2>
        {(idx === 1 || idx === 2) && o.ready_by && <p className="po-by"><Icon name="clock" size={22} />{+new Date(o.ready_by) > Date.now() ? TIMES[lang].ready(clockIn(o.ready_by, lang)) : TIMES[lang].late}</p>}
        {idx === 3 && <div className="po-code"><span>{L.num}<b className="n">#{code}</b></span><span>{L.total}<b className="n">{rupees(total)}</b></span><p>{L.pick}</p></div>}
        {!closed && idx >= 0 && <ol className="po-marks">{L.steps.map((st, i) => {
          const k = i < idx ? 'past' : i === idx ? 'now' : 'next'
          return <li key={st} className={k} aria-current={k === 'now' ? 'step' : undefined}><span className={`po-pm${k === 'now' && fresh ? ' land' : ''}`} aria-hidden="true"><Icon name={k === 'past' ? 'tick' : MARK_ICONS[i]} size={22} stroke={k === 'past' ? 3 : 2.2} /></span><div><b>{st}</b>{i === 0 && <small className="n">{time}</small>}</div></li>
        })}</ol>}
        {o.status === 'rejected' && reason && known?.id !== 'noreply' && <p className="po-why">{L.why}: {reason}</p>}
        {known?.id === 'oos' && !cut && <p className="po-why">{L.which}</p>}
        {closed && <p className="po-owe"><Icon name="tick" size={22} stroke={3} />{L.nothing}</p>}
        {!closed && cut > 0 && <p className="po-why">{L.cut(cut)}</p>}
        {!closed && idx < 4 && <p className="po-live">{idx === 0 && (o.reply_by ? TIMES[lang].reply(clockIn(o.reply_by, lang)) : L.wait) + ' '}{L.live}</p>}
      </div>
      <ul className={`po-list po-ol${closed ? ' gone' : ''}`}>
        {o.lines.map((l) => <li key={l.item_id} className={`po-it${l.available ? '' : ' out'}`}>
          <Pic i={l} cat={catOf(l)} size={40} />
          <div className="t"><b>{sized(itemName({ ...l, amount: 0 }, lang), l.name)}</b><span>{qtyText(+l.qty, l.unit)} × <span className="n">{price(l.price)}</span>{!l.available && ', ' + L.na}</span></div>
          <span className={`a n${l.available && !closed ? '' : ' x'}`}>{rupees(l.qty * l.price)}</span>
        </li>)}
      </ul>
      {!closed && <div className="po-tot po-ot"><span>{L.total}</span><b className="n">{rupees(total)}</b></div>}
      </section>
      <div className="po-acts">
        {o.bill && <button className="po-btn primary" onClick={() => navigate('/b/' + o.bill)}><Icon name="receipt" size={22} />{L.bill}</button>}
        {closed && <button className="po-btn primary" onClick={() => navigate('/s/' + o.slug)}><Icon name="cart" size={22} />{L.again}</button>}
        {o.status === 'new' && (sure
          ? <div className="po-confirm" role="group" aria-label={L.sure}><p>{L.sure}</p><div className="po-two"><button className="po-btn primary" onClick={cancel}>{L.yes}</button><button className="po-btn line" onClick={() => setSure(false)}>{L.no}</button></div></div>
          : <div className="po-two"><button className="po-btn line" onClick={() => navigate('/s/' + o.slug + '?edit=' + token)}>{L.edit}</button><button className="po-btn line" onClick={() => setSure(true)}>{L.cancel}</button></div>)}
        {actErr && <p className="po-note warn" role="alert"><Icon name="alert" size={20} />{actErr}</p>}
        {o.phone && <a className="po-btn line" href={'tel:' + o.phone}><Icon name="phone" size={22} />{L.call}</a>}
        <button className="po-btn line" onClick={() => navigate('/s/' + o.slug)}><Icon name="store" size={22} />{L.back}</button>
      </div>
      <Brand />
      </div>
    </main>
  )
}
