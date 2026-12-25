import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Bar, CxError, CxNote, CxWait, LangPick, readLang, saveLang, Stepper, Tabs, type Tab } from '../components/Cx'
import { Icon } from '../components/Icon'
import { pub } from '../lib/supabase'
import { ask } from '../lib/early'
import { rupees } from '../lib/basics'
import { kindOf, Pic } from '../ui2/ItemArt'
import { alike, brandsIn, byName, packsOf, perWhole, splitSize } from '../lib/aisle'
import { buildFind, find } from '../lib/shopFind'
import { useWide } from '../lib/wide'
import { navigate } from '../lib/router'
import { tapFx, successFx, errorFx } from '../lib/feedback'
import { addMine, addSearch, addShop, catalogOf, get, getJson, nameOf, nameOk, phoneOk, price, put, readCart, readSearches, readSeen, saveCart, saveSearches, stepOf, units, useCustPage, type Cart, type Item, type Seen } from '../lib/cust'
import { CAT_ORDER, catOf, CATS, HOME, itemsOf, M, T, W, type IfOut } from '../lib/custText'
import type { L3 as Lang } from '../components/BillCard'
import { FindShop } from './FindShop'
import { WholeList } from './StoreList'
import { Card, CatPic, Grid, hasPhoto, Head, Over, Section, Shelf, sizeOf, Step, type Shop, type Spon, type StoreData, type To } from './store/parts'
import { FirstWords, HomeBody, HomeHead, HoursLine, isFirst, mostOf, partsOf, SearchDoor, smallOf, Strip, Tiles } from './store/Home'
import { Before, Finder, Results, Typing, type Search } from './store/Search'
import { Basket, Fields, homeOk, type Home } from './store/Basket'
import { Again, Me, MyOrders } from './store/Pages'

// The shop as its customers see it. One address, many pages in it, so the phone's own Back always works:
// front, search (?v=find, ?q=), buy again (?v=again), all categories (?v=aisles), one category (?c=), one item (?i=), a whole list (?v=list),
// best sellers and small packs (?v=most, ?v=small), the basket with the checkout (?v=basket), orders (?v=orders), the customer's details (?v=me).
// On a laptop the categories stand on the left and the basket is always open on the right (a drawer on a narrow one).

/** anonymous id for sponsored-item counts (the server keeps only a hash); no name or phone */
/** The number of this basket: pressing Send again after a bad connection finds the first order. A changed basket gets a new one. */
const sendKey = (slug: string, lines: unknown) => { const sig = JSON.stringify(lines), had = getJson<{ k?: string; sig?: string }>('omni-send-' + slug, {}); if (had.k && had.sig === sig) return had.k; const k = crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); put('omni-send-' + slug, JSON.stringify({ k, sig })); return k }
const devId = () => { let v = get('omni-cust-dev'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); put('omni-cust-dev', v) } return v }
type Page = { view: string; aisle: string | null; q: string }

// The shop as this phone last saw it (2 days at most), shown at once while the new list is on its way. Prices are always taken from the server when an order is sent.
const copyKey = 'omni-shop-copy'
const lastSeen = (slug: string) => { const c = getJson<{ slug: string; at: number; d: StoreData } | null>(copyKey, null); return c?.slug === slug && Date.now() - c.at < 2 * 864e5 ? c.d : undefined }
const keepCopy = (slug: string, d: StoreData) => { const v = JSON.stringify({ slug, at: Date.now(), d }); if (v.length < 600_000) put(copyKey, v) } // shortcut: one shop, enough while customers have one kirana
export function StorePage({ slug }: { slug: string }) {
  const [d, setD] = useState<StoreData | null | undefined>(() => lastSeen(slug))
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(() => readLang('en'))
  const query = new URLSearchParams(location.search), editTok = query.get('edit')
  const [cart, setCart] = useState<Cart>(() => (editTok ? {} : readCart(slug)))
  const [seen, setSeen] = useState<Seen>(() => (editTok ? {} : readSeen(slug)))
  const [typed, setTyped] = useState<{ on: string; text: string } | null>(null) // what stands in the search box, for one page
  const [asked, setAsked] = useState<Record<string, boolean>>({})
  const [who, setWho] = useState(() => ({ name: get('omni-cust-name'), phone: get('omni-cust-phone') }))
  const [tried, setTried] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [ifOut, setIfOut] = useState<IfOut>('call')
  const [toHome, setToHome] = useState(false), [addr, setAddr] = useState<Home>(() => ({ address: '', near: '', area: '', ...getJson<Partial<Home>>('omni-cust-home', {}) }))
  const [brand, setBrand] = useState(''), [sort, setSort] = useState<'best' | 'low' | 'high'>('best'), [only, setOnly] = useState(false)
  const wide = useWide(), [open, setOpen] = useState(() => !!editTok || query.get('v') === 'basket') // the drawer, narrow laptop only
  const L = T[lang]
  useCustPage(d?.name)
  const pickLang = (l: Lang) => { setLang(l); saveLang(l) }

  // where we are
  const itemId = query.get('i'), under = useRef<Page>({ view: '', aisle: null, q: '' })
  if (!itemId) under.current = { view: query.get('v') ?? '', aisle: query.get('c'), q: query.get('q') ?? '' } // an item lies over the page it was opened from
  const { view, aisle } = under.current, on = view + '|' + under.current.q
  const q = typed?.on === on ? typed.text : under.current.q
  const go = (to: To, replace = false) => {
    const p = new URLSearchParams(to as Record<string, string>)
    if (editTok) p.set('edit', editTok)
    setOpen(false); setErr(''); setTried(false); if (to.i) keepY.current = scrollY; else { pushed.current = true; setTyped(null); setBrand('') }
    navigate('/s/' + slug + (String(p) ? '?' + p : ''), replace)
  }
  const back = () => ((history.state as { d?: number } | null)?.d ? history.back() : go({}, true))
  // Back returns to the same spot in the list
  const pushed = useRef(false), spots = useRef(new Map<string, number>()), at = location.search
  useEffect(() => {
    const f = () => spots.current.set(location.search, scrollY), was = history.scrollRestoration
    history.scrollRestoration = 'manual'; addEventListener('scroll', f, { passive: true })
    return () => { history.scrollRestoration = was; removeEventListener('scroll', f) }
  }, [])
  const was = useRef(''), keepY = useRef(0)
  useLayoutEffect(() => {
    const sheet = /[?&]i=/, stay = sheet.test(at) || (sheet.test(was.current) && !pushed.current) // the page under an item does not move
    was.current = at
    if (!stay || sheet.test(at)) scrollTo(0, stay ? keepY.current : pushed.current ? 0 : spots.current.get(at) ?? 0)
    pushed.current = false
  }, [at])

  const load = useCallback(() => {
    setFailed(false)
    void ask('store_public', { p_slug: slug }).then(({ data, error }) => { if (error) { setFailed(true); return } const v = (data as StoreData) ?? null; if (v) { addShop({ slug, name: v.name, area: v.area }); keepCopy(slug, v) } setD(v) })
    if (editTok) pub.rpc('order_status', { p_token: editTok }).then(({ data }) => {
      const o = data as { mode?: string; if_out?: IfOut | null; lines: { item_id: string; qty: number }[] } | null
      if (o) { setCart(Object.fromEntries(o.lines.map((l) => [l.item_id, Number(l.qty)]))); if (o.if_out) setIfOut(o.if_out); setToHome(o.mode === 'delivery') }
    }, () => {})
  }, [slug, editTok])
  useEffect(load, [load])
  useEffect(() => { if (!editTok) saveCart(slug, cart, seen) }, [cart, seen, slug, editTok])

  const byId = useMemo(() => new Map((d?.items ?? []).map((i) => [i.id, i])), [d])
  const nm = useCallback((i: Item) => nameOf(i, lang), [lang])
  const catLabel = (c: string) => CATS[c]?.[lang === 'hi' ? 1 : lang === 'en' ? 2 : 0] ?? c
  // the categories, in a fixed order; what is there first, then what has a photo
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>()
    for (const i of d?.items ?? []) { const c = catOf(i), a = m.get(c); if (a) a.push(i); else m.set(c, [i]) }
    return [...m].sort((a, b) => CAT_ORDER.indexOf(a[0]) - CAT_ORDER.indexOf(b[0])).map(([c, l]) => [c, l.sort((a, b) => +b.in_stock - +a.in_stock || +hasPhoto(b) - +hasPhoto(a) || byName(nm(a), nm(b), lang === 'hi' ? 'hi' : 'en'))] as const)
  }, [d, nm, lang])
  const docs = useMemo(() => buildFind(d?.items ?? [], (i) => { const c = catalogOf(i); return [i.name, i.name_hi, c?.en, c?.hi, c?.hinglish, ...(c?.aliases ?? [])] }), [d])
  const cats = useMemo(() => buildFind(groups.map(([c]) => c), (c) => CATS[c]), [groups])
  const se = useMemo<Search>(() => {
    const bought = new Set(getJson<string[]>('omni-bought-' + slug, []))
    return { docs, cats, rank: (i) => (i.in_stock ? 0.6 : 0) + (bought.has(i.id) ? 0.5 : 0) }
  }, [docs, cats, slug])
  // only examples this shop really has
  const eg = useMemo(() => L.eg.filter((w) => { const r = find(docs, w); return r.items.length > 0 && !r.close }).map(L.egAs), [L, docs])

  const lines = Object.entries(cart).filter(([id, n]) => n > 0 && (editTok ? byId.has(id) : byId.get(id)?.in_stock))
  const count = lines.length, total = lines.reduce((s, [id, n]) => s + n * Number(byId.get(id)?.price ?? 0), 0)

  // sponsored strip: a view counts once it is on screen (the server keeps one per phone per day)
  const spon = useMemo(() => (d?.sponsored ?? []).filter((s) => byId.get(s.item_id)?.in_stock), [d, byId])
  const sponEvent = useCallback((s: Spon, kind: 'view' | 'add') => { pub.rpc('sponsor_event', { p_slug: slug, p_campaign: s.campaign_id, p_catalog: s.catalog_id, p_kind: kind, p_device: devId() }).then(() => {}, () => {}) }, [slug])
  const [sponBox, setSponBox] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!sponBox || !spon.length) return
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { spon.forEach((s) => sponEvent(s, 'view')); io.disconnect() } }, { threshold: 0.5 })
    io.observe(sponBox)
    return () => io.disconnect()
  }, [sponBox, spon, sponEvent])

  /** what it cost and was called when it went in, to say so if that changes */
  const note = (ids: string[]) => setSeen((v) => ({ ...v, ...Object.fromEntries(ids.filter((id) => !cart[id] && byId.has(id)).map((id) => [id, [Number(byId.get(id)!.price), byId.get(id)!.name] as [number, string]])) }))
  const add = (id: string, by: number) => {
    tapFx()
    if (by > 0 && !cart[id]) { const s = spon.find((x) => x.item_id === id); if (s) sponEvent(s, 'add'); note([id]) }
    setCart((c) => ({ ...c, [id]: Math.max(0, +((c[id] ?? 0) + by).toFixed(3)) }))
  }
  const addMany = (l: { item_id: string; qty: number }[]) => { if (l.length) successFx(); note(l.map((x) => x.item_id)); setCart((c) => ({ ...c, ...Object.fromEntries(l.map((x) => [x.item_id, Math.max(c[x.item_id] ?? 0, Number(x.qty))])) })); toBasket() }
  const toBasket = () => { if (!wide) go({ v: 'basket' }); else { go({}); if (innerWidth < 1200) setOpen(true) } }

  const keepWho = () => { put('omni-cust-name', who.name.trim()); put('omni-cust-phone', who.phone) }
  const whoOk = nameOk(who.name) && phoneOk(who.phone)
  // the shop may stop delivering while the page is open: then the order is for picking up again
  const sendHome = toHome && (!!d?.home || !!editTok)
  async function place() {
    setTried(true)
    const rule = editTok ? null : sendHome ? d!.home! : null
    if (rule && total < rule.min) { document.getElementById('h-way')?.scrollIntoView({ block: 'center' }); return }
    if (!whoOk || (rule && !homeOk(addr, rule.areas))) { setTimeout(() => [...document.querySelectorAll<HTMLElement>('.c-fields [aria-invalid=true]')].find((e) => e.offsetParent)?.focus()); return }
    setBusy(true); setErr(''); keepWho()
    const p_lines = lines.map(([item_id, qty]) => ({ item_id, qty })), near = addr.near.trim(), p_to = rule ? { address: addr.address.trim() + (near ? `, ${near}` : ''), area: addr.area } : null
    if (rule) put('omni-cust-home', JSON.stringify(addr))
    const sent = (t: string) => {
      successFx(); put('omni-last-order-' + slug, JSON.stringify(p_lines)); addMine({ t, s: slug, n: d?.name ?? '', at: new Date().toISOString(), amt: total, c: count })
      put('omni-bought-' + slug, JSON.stringify([...new Set([...p_lines.map((l) => l.item_id), ...getJson<string[]>('omni-bought-' + slug, [])])].slice(0, 24)))
      navigate('/o/' + t, true) // Back from the order goes to the shop, not to an emptied basket
    }
    try {
      if (editTok) {
        const { error } = await pub.rpc('customer_edit_order', { p_token: editTok, p_lines, p_cancel: false, p_if_out: ifOut })
        if (error) throw error
        sent(editTok); return
      }
      const { data, error } = await pub.rpc('place_order', { p_slug: slug, p_name: who.name.trim(), p_phone: who.phone, p_lines, p_if_out: ifOut, p_key: sendKey(slug, p_to ? [p_lines, p_to] : p_lines), ...(p_to && { p_to }) })
      if (error) throw error
      put('omni-send-' + slug, '')
      saveCart(slug, {}, {}); setCart({}); setSeen({}); sent(String(data))
    } catch (e) {
      const m = String((e as { message?: string })?.message ?? '')
      errorFx(); setErr(m.includes('too_many') ? L.tooMany : m.includes('closed') ? L.closed : m.includes('below_min') ? HOME[lang].min(rupees(d?.home?.min ?? 0), rupees(Math.max(1, Math.ceil((d?.home?.min ?? 0) - total)))) : m.includes('no_delivery') || m.includes('bad_area') ? HOME[lang].off : L.failed)
    } finally { setBusy(false) }
  }
  async function request(i: Item) {
    if (!whoOk) { setTried(true); return }
    keepWho()
    const { error } = await pub.rpc('request_item', { p_slug: slug, p_item: i.id, p_name: who.name.trim(), p_phone: who.phone }).then((r) => r, () => ({ error: true }))
    if (error) { errorFx(); setErr(L.failed); return }
    successFx(); setErr(''); setAsked((a) => ({ ...a, [i.id]: true }))
  }

  if (d === null) return <FindShop bad />
  if (!d) return <main className="c"><Bar lang={lang} onLang={pickLang} title={failed ? L.shop : undefined} />{failed ? <CxError lang={lang} onRetry={load} /> : <CxWait />}</main>

  const s: Shop = { d, slug, lang, wide, cart, byId, groups, nm, add, addMany, go, back }
  const known = !!aisle && groups.some(([c]) => c === aisle), seenItem = itemId ? byId.get(itemId) : undefined
  const v = known && !view ? 'cat' : view
  /** enter, "see all" or a last search: the results get their own address, and the words are remembered */
  const run = (text: string) => { const t = text.trim(); saveSearches(addSearch(readSearches(), t)); go({ v: 'find', q: t }, view === 'find' && !!under.current.q) }
  const type = (text: string) => setTyped({ on, text })
  // suggestions while the box holds something that has not been searched yet
  const searching = () => (!q.trim() ? (wide && view !== 'find' ? null : <Before s={s} onPick={run} />) : q.trim() === under.current.q ? <Results key={q} s={s} se={se} q={q.trim()} /> : <Typing s={s} se={se} q={q} onSee={run} />)

  // one item: a sheet over the page
  const whole = (i: Item) => { const w = perWhole(i.price, splitSize(i.name)[1]); return w && w[0] !== i.price ? L.per(price(w[0] > 20 ? Math.round(w[0]) : w[0]), w[1]) : '' }
  const oneItem = (i: Item) => {
    const packs = packsOf(i, d.items), like = alike(i, d.items, catOf, kindOf), w = whole(i)
    return <article className="c-item">
      <div className="c-big"><Pic i={i} cat={catOf(i)} size={248} /></div>
      <h2>{nm(i)}</h2>
      <p className="c-cost">{i.in_stock ? <><span className="c-pr">{price(i.price)}{units[i.unit] && <i> / {units[i.unit]}</i>}</span>{w && <> ({w})</>}</> : <span className="c-no">{L.out}</span>}</p>
      {packs.length > 0 && <div className="c-packs" role="group" aria-label={L.pack}>{packs.map((x) => <button key={x.id} aria-pressed={x.id === i.id} onClick={() => go({ i: x.id }, true)}><b>{sizeOf(s, x)}</b>{x.in_stock ? price(x.price) : L.out}{x.in_stock && whole(x) && <small>{whole(x)}</small>}</button>)}</div>}
      {!i.in_stock && (asked[i.id] ? <p className="c-tell ok" role="status">{L.asked}. {L.askWhy}</p> : <><p className="c-say">{L.askWhy}</p>{(!whoOk || tried) && <Fields s={s} who={who} setWho={setWho} tried={tried} />}{err && <p className="c-tell" role="alert">{err}</p>}<button className="c-btn main" onClick={() => request(i)}>{L.ask}</button></>)}
      {like.length > 0 && <Section id="like" title={i.in_stock ? L.like : L.instead} lang={lang}><Shelf wide={wide}>{like.map((x) => <Card key={x.id} s={s} i={x} over />)}</Shelf></Section>}
      {i.in_stock && d.online_on && (cart[i.id] ? <div className="c-buy"><Step s={s} i={i} /><button className="c-btn main" onClick={toBasket}>{L.view}</button></div> : <Buy key={i.id} i={i} label={nm(i)} lang={lang} onAdd={(n) => { add(i.id, n); back() }} />)}
    </article>
  }
  const sheet = seenItem && <Over name="c-one" title={nm(seenItem)} close={L.close} at={seenItem.id} onClose={back}>{oneItem(seenItem)}</Over>

  const till = { lines, total, seen, who, setWho, tried, busy, err, editing: !!editTok, toHome: sendHome, setToHome, home: addr, setHome: setAddr, ifOut, setIfOut, place,
    keep: (id: string) => setSeen((x) => ({ ...x, [id]: [Number(byId.get(id)!.price), byId.get(id)!.name] })),
    drop: (id: string) => { setCart((c) => { const n = { ...c }; delete n[id]; return n }); setSeen((x) => { const n = { ...x }; delete n[id]; return n }) } }
  const basket = <Basket s={s} k={till} />
  const me = <Me lang={lang} onLang={pickLang} onWiped={() => { setCart({}); setSeen({}); setWho({ name: '', phone: '' }) }} />

  const oneAisle = (c: string, l: readonly Item[]) => {
    const brands = brandsIn(l.map((i) => ({ name: i.name, unit: i.unit }))), has = l.filter((i) => (!only || i.in_stock) && (!brand || i.name.startsWith(brand)))
    const list = sort === 'best' ? has : [...has].sort((x, y) => +y.in_stock - +x.in_stock || (x.price - y.price) * (sort === 'low' ? 1 : -1))
    const V = W[lang], pick = (b: string) => <button key={b} className="c-ch" aria-pressed={brand === b} onClick={() => setBrand(b)}>{b || L.allTab}</button>
    return <>
      {!wide && <nav className="c-rail" aria-label={L.aisles}>{groups.map(([x]) => <button key={x} ref={x === c ? intoView : undefined} aria-current={x === c ? 'page' : undefined} onClick={() => go({ c: x }, true)}><CatPic s={s} c={x} size={48} /><span>{catLabel(x)}</span></button>)}</nav>}
      <div className="c-of">
        {(wide || l.length > 3) && <div className="c-top">{wide && <h1>{catLabel(c)} <small>{itemsOf(list.length, lang)}</small></h1>}{l.length > 3 && <>
          <label className="c-ch c-sort"><Icon name="sort" size={18} />{sort === 'best' ? L.sort : sort === 'low' ? L.sLow : L.sHigh}<select aria-label={L.sort} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="best">{L.sBest}</option><option value="low">{L.sLow}</option><option value="high">{L.sHigh}</option></select></label>
          {brands.length > 0 && ['', ...brands].map(pick)}
          {l.some((i) => !i.in_stock) && <button className="c-ch" aria-pressed={only} onClick={() => setOnly(!only)}>{V.inStock}</button>}</>}</div>}
        <Grid key={c + brand} s={s} items={list} /></div></>
  }

  const searchingNow = v === 'find' || (wide && !!q.trim())
  const page = () => {
    if (searchingNow) return searching()
    if (v === 'aisles') return partsOf(s).map((p, n) => <div key={p.title} className={'c-g' + T[lang].parts.indexOf(p.title)}><Section id={'a' + n} title={p.title} lang={lang}><Tiles s={s} cats={p.cats} /></Section></div>)
    if (v === 'again') return <Again s={s} />
    if (v === 'most') return <Grid s={s} items={mostOf(s)} />
    if (v === 'small') return <Grid s={s} items={smallOf(s)} />
    if (v === 'list') return <WholeList lang={lang} items={d.items} near={(t) => find(docs, t, se.rank).items.map((i) => i.id)} onAdd={addMany} />
    if (v === 'orders') return <MyOrders s={s} />
    if (v === 'me') return me
    if (v === 'basket' && !wide) return basket
    if (v === 'cat') return oneAisle(aisle!, groups.find(([c]) => c === aisle)![1])
    return d.items.length ? <HomeBody s={s} spon={spon} sponBox={setSponBox} editing={!!editTok} />
      : <CxNote title={L.empty}>{d.phone && <a className="c-btn" href={'tel:' + d.phone}><Icon name="phone" size={22} />{L.call}</a>}</CxNote>
  }
  const V = W[lang]
  const titles: Record<string, string> = { aisles: L.aisles, again: V.usualT, most: V.most, small: V.small, list: L.listTitle, orders: M[lang].orders, me: V.me, basket: V.checkout, cat: known ? catLabel(aisle!) : '' }
  const home = !titles[v] && v !== 'find'
  const editing = editTok && <p className="c-tell">{L.editing}</p>

  if (wide) return (
    <main className="c c-wide">
      <header className="c-head"><button className="c-shop" onClick={() => go({})}>{d.name}<HoursLine s={s} /></button>
        <Finder s={s} value={q} hint={eg[0] ?? L.find} focus={view === 'find'} onText={type} onEnter={run} />
        {d.online_on && <button className="c-top-b li" onClick={() => go({ v: 'list' })}><Icon name="list" size={24} />{V.list}</button>}<button className="c-top-b" onClick={() => go({ v: 'orders' })}><Icon name="receipt" size={24} />{V.ordersTab}</button><LangPick wide lang={lang} onPick={pickLang} />
        <button className="c-me" aria-label={V.me} onClick={() => go({ v: 'me' })}><Icon name="user" size={24} /></button>
        <button className="c-mine-b" aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="cart" size={24} />{count > 0 ? rupees(total) : L.cart}</button></header>
      <div className="c-cols">
        <nav className="c-side" aria-label={L.aisles}><button aria-current={home && !q ? 'page' : undefined} onClick={() => go({})}><Icon name="store" size={30} /><span>{L.allTab}</span></button>{groups.map(([c]) => <button key={c} aria-current={c === aisle && v === 'cat' ? 'page' : undefined} onClick={() => go({ c })}><CatPic s={s} c={c} size={40} /><span>{catLabel(c)}</span></button>)}</nav>
        <div className="c-body">
          {home && !q.trim() && <><h1 className="c-hide">{d.name}</h1>{editing}{!editTok && d.online_on && <WideFirst s={s} />}</>}
          {!searchingNow && titles[v] && v !== 'cat' && v !== 'basket' && <h1>{titles[v]}</h1>}
          {page()}</div>
        <aside className="c-now-b" aria-label={L.cart}><h2>{L.cart}</h2>{basket}</aside>
      </div>
      {open && <Over name="c-draw" title={L.cart} close={L.close} onClose={() => setOpen(false)}><div className="c-now-b"><h2>{L.cart}</h2>{basket}</div></Over>}
      {sheet}
    </main>
  )
  const paying = v === 'basket', pill = !paying && count > 0 && d.online_on && v !== 'list' && v !== 'me' && v !== 'again'
  const tab: Tab | null = v === 'again' ? 'again' : v === 'aisles' || v === 'cat' ? 'aisles' : v === 'orders' ? 'orders' : home ? '' : null
  return (
    <main className={`c${paying ? ' pay' : ''}${pill ? ' has' : ''}${paying || v === 'again' ? ' gy' : ''}`}>
      {v === 'find' ? <div className="c-stop"><Finder s={s} value={q} hint={eg[0] ?? L.find} focus={!under.current.q} onText={type} onEnter={run} onBack={back} /></div>
        : home ? <><HomeHead s={s} />{d.items.length > 0 && <SearchDoor s={s} eg={eg} />}<Under s={s} /></>
        : <Head lang={lang} title={titles[v]} sub={paying ? (count ? V.fromShop(itemsOf(count, lang), d.name) : d.name) : v === 'cat' ? itemsOf(groups.find(([c]) => c === aisle)![1].length, lang) : undefined} onBack={back} />}
      {(v === 'aisles' || v === 'cat') && <SearchDoor s={s} eg={eg} />}
      <div className={`c-body${v === 'cat' ? ' c-split' : ''}`}>{home && editing}{page()}</div>
      {pill && <button className="c-bask" onClick={toBasket}><i>{lines.slice(-3).map(([id]) => { const i = byId.get(id)!; return <Pic key={id} i={i} cat={catOf(i)} size={37} /> })}</i><span>{rupees(total)}<small>{itemsOf(count, lang)}</small></span>{L.view}<Icon name="chev" size={18} /></button>}
      {!(paying && count > 0) && v !== 'find' && <Tabs lang={lang} on={tab} onGo={(t) => go(t ? { v: t } : {})} />}
      {sheet}
    </main>
  )
}
/** under the search of the front page: how it works on a first visit, else the strip of categories */
function Under({ s }: { s: Shop }) {
  const first = isFirst(s)
  if (first && s.d.online_on && s.d.items.length) return <FirstWords s={s} />
  return s.groups.length > 2 ? <Strip s={s} /> : null
}
function WideFirst({ s }: { s: Shop }) { return isFirst(s) && s.d.items.length ? <FirstWords s={s} /> : null }
/** how many, and Add with the price of that many */
function Buy({ i, label, lang, onAdd }: { i: Item; label: string; lang: Lang; onAdd: (n: number) => void }) {
  const [n, setN] = useState(1), s = stepOf(i), L = T[lang]
  return <div className="c-buy"><Stepper n={n} unit={i.unit} label={label} less={L.minus} more={L.plus} onLess={() => setN(Math.max(s, n - s))} onMore={() => setN(n + s)} /><button className="c-btn main" onClick={() => onAdd(n)}>{L.add}, {price(n * i.price)}</button></div>
}
const intoView = (b: HTMLButtonElement | null) => { const r = b?.parentElement; if (b && r) r.scrollTop = b.offsetTop - r.clientHeight / 3 }
