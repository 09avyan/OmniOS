import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { orderCode } from '../lib/orders'
import { Bar, CxBrand, CxError, CxNote, CxWait, LangPick, readLang, saveLang, Stepper } from '../components/Cx'
import { Icon } from '../components/Icon'
import { pub } from '../lib/supabase'
import { rupees } from '../lib/i18n'
import { AisleArt, kindOf, Pic } from '../ui2/ItemArt'
import { packOf } from '../ui2/packs'
import { alike, byName, packsOf, splitSize } from '../lib/aisle'
import { buildFind, find } from '../lib/shopFind'
import { useWide } from '../lib/wide'
import { navigate } from '../lib/router'
import { tapFx, successFx, errorFx } from '../lib/feedback'
import { addMine, catalogOf, get, getJson, itemsWord, nameOf, nameOk, OPEN, phoneOk, price, put, readCart, readMine, saveCart, stepOf, units, useCustPage, wipeMe, type Cart, type Item } from '../lib/cust'
import { CAT_ORDER, CAT_GROUPS, catOf, CATS, clockIn, M, OPENS, T } from '../lib/custText'
import type { L3 as Lang } from '../components/BillCard'
import { SpeakKey, WholeList } from './StoreList'

// The shop as its customers see it. One address, five pages in it, so the phone's own Back always works:
// front, all aisles (?v=aisles), one aisle (?c=), one item (?i=), a whole list (?v=list), the basket (?v=basket), orders and details (?v=orders).
// Laid out like the quick-commerce apps: on a phone a strip of categories, tiles, shelves and a basket pill; on a laptop full-width shelves,
// a category page with its list on the left, and the basket as a drawer from the right.
type Spon = { item_id: string; campaign_id: string; catalog_id: string; offer: string | null }
type StoreData = { name: string; area: string | null; phone?: string | null; logo?: string | null; online_on: boolean; opens?: string | null; items: Item[]; sponsored?: Spon[] }
/** anonymous id for sponsored-item counts (the server keeps only a hash); no name or phone */
const devId = () => { let v = get('omni-cust-dev'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); put('omni-cust-dev', v) } return v }
const FIRST = 40 // rows drawn at once: a long aisle stays quick on an old phone

export function StorePage({ slug }: { slug: string }) {
  const [d, setD] = useState<StoreData | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<Lang>(() => readLang('en'))
  const [q, setQ] = useState('')
  const [only, setOnly] = useState(false), [sort, setSort] = useState<'best' | 'low' | 'high'>('best'), [most, setMost] = useState(FIRST)
  const query = new URLSearchParams(location.search), editTok = query.get('edit')
  const [cart, setCart] = useState<Cart>(() => (editTok ? {} : readCart(slug)))
  const [asked, setAsked] = useState<Record<string, boolean>>({})
  const [who, setWho] = useState(() => ({ name: get('omni-cust-name'), phone: get('omni-cust-phone') }))
  const [fill, setFill] = useState(() => !nameOk(get('omni-cust-name')) || !phoneOk(get('omni-cust-phone'))) // name and number still to be typed
  const [tried, setTried] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const [now, setNow] = useState<{ t: string; s: string } | null>(null) // an order of this phone that this shop is working on
  const wide = useWide(), [open, setOpen] = useState(() => !!editTok || query.get('v') === 'basket') // the drawer, laptop only
  const L = T[lang]
  useCustPage(d?.name)
  const pickLang = (l: Lang) => { setLang(l); saveLang(l) }

  // where we are
  const view = query.get('v') ?? '', aisle = query.get('c'), itemId = query.get('i')
  const typed = itemId ? '' : q.trim() // an item opened from a search: the results wait behind it for Back
  const go = (to: { v?: string; c?: string; i?: string }, replace = false) => {
    const p = new URLSearchParams(to as Record<string, string>)
    if (editTok) p.set('edit', editTok)
    pushed.current = true; setOpen(false); setErr(''); setTried(false); setMost(FIRST); if (!to.i) setQ('')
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
  useLayoutEffect(() => { scrollTo(0, pushed.current ? 0 : spots.current.get(at) ?? 0); pushed.current = false }, [at])

  const load = useCallback(() => {
    setFailed(false); setD(undefined)
    pub.rpc('store_public', { p_slug: slug }).then(({ data, error }) => { if (error) setFailed(true); else setD((data as StoreData) ?? null) }, () => setFailed(true))
    if (editTok) pub.rpc('order_status', { p_token: editTok }).then(({ data }) => { const o = data as { lines: { item_id: string; qty: number }[] } | null; if (o) setCart(Object.fromEntries(o.lines.map((l) => [l.item_id, Number(l.qty)]))) }, () => {})
  }, [slug, editTok])
  useEffect(load, [load])
  useEffect(() => { if (!editTok) saveCart(slug, cart) }, [cart, slug, editTok])
  useEffect(() => {
    const m = readMine().find((x) => x.s === slug && Date.now() - +new Date(x.at) < 864e5)
    if (m) pub.rpc('order_status', { p_token: m.t }).then(({ data }) => { const s = (data as { status?: string } | null)?.status; if (s && OPEN.has(s)) setNow({ t: m.t, s }) }, () => {})
  }, [slug])

  const byId = useMemo(() => new Map((d?.items ?? []).map((i) => [i.id, i])), [d])
  const nm = useCallback((i: Item) => nameOf(i, lang), [lang])
  const catLabel = (c: string) => CATS[c]?.[lang === 'hi' ? 1 : lang === 'en' ? 2 : 0] ?? c
  // the aisles, in a fixed order; what is there first, then what has a photo
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>()
    for (const i of d?.items ?? []) { const c = catOf(i), a = m.get(c); if (a) a.push(i); else m.set(c, [i]) }
    const pic = (i: Item) => +!!(i.catalog_id && packOf(i.catalog_id))
    return [...m].sort((a, b) => CAT_ORDER.indexOf(a[0]) - CAT_ORDER.indexOf(b[0])).map(([c, l]) => [c, l.sort((a, b) => +b.in_stock - +a.in_stock || pic(b) - pic(a) || byName(nm(a), nm(b), lang === 'hi' ? 'hi' : 'en'))] as const)
  }, [d, nm, lang])
  const usual = useMemo(() => getJson<string[]>('omni-bought-' + slug, []).map((id) => byId.get(id)).filter((i): i is Item => !!i?.in_stock), [byId, slug])
  const last = useMemo(() => getJson<{ item_id: string; qty: number }[]>('omni-last-order-' + slug, []).filter((l) => byId.get(l.item_id)?.in_stock), [byId, slug])
  const docs = useMemo(() => buildFind(d?.items ?? [], (i) => { const c = catalogOf(i); return [i.name, i.name_hi, c?.en, c?.hi, c?.hinglish, ...(c?.aliases ?? [])] }), [d])
  const aisleDocs = useMemo(() => buildFind(groups.map(([c]) => c), (c) => CATS[c]), [groups])
  const search = useCallback((s: string) => find(docs, s, (i) => (i.in_stock ? 0.6 : 0) + (usual.includes(i) ? 0.5 : 0)), [docs, usual])

  /** a photo of something this shop sells there; a drawing when it has none */
  const catPic = (c: string, size: number) => { const i = groups.find(([x]) => x === c)?.[1].find((x) => x.catalog_id && packOf(x.catalog_id)); return i ? <Pic i={i} cat={c} size={size} /> : <span className="pic"><AisleArt cat={c} size={size} /></span> }
  // only examples this shop really has
  const eg = useMemo(() => L.eg.filter((w) => { const r = find(docs, w); return r.items.length > 0 && !r.close }).map(L.egAs), [L, docs])

  const lines = Object.entries(cart).filter(([id, n]) => n > 0 && (editTok ? byId.has(id) : byId.get(id)?.in_stock))
  const count = lines.length, total = lines.reduce((s, [id, n]) => s + n * Number(byId.get(id)?.price ?? 0), 0)

  // sponsored strip: a view counts once it is on screen (the server keeps one per phone per day)
  const spon = useMemo(() => (d?.sponsored ?? []).filter((s) => byId.get(s.item_id)?.in_stock), [d, byId])
  const sponEvent = useCallback((s: Spon, kind: 'view' | 'add') => { pub.rpc('sponsor_event', { p_slug: slug, p_campaign: s.campaign_id, p_catalog: s.catalog_id, p_kind: kind, p_device: devId() }).then(() => {}, () => {}) }, [slug])
  const sponRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sponRef.current
    if (!el || !spon.length) return
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { spon.forEach((s) => sponEvent(s, 'view')); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [spon, sponEvent, q, at])

  const add = (id: string, by: number) => {
    tapFx()
    if (by > 0 && !cart[id]) { const s = spon.find((x) => x.item_id === id); if (s) sponEvent(s, 'add') }
    setCart((c) => ({ ...c, [id]: Math.max(0, +((c[id] ?? 0) + by).toFixed(3)) }))
  }
  /** several at once (last order, a list): never takes away what is already in the basket */
  const addMany = (l: { item_id: string; qty: number }[]) => { successFx(); setCart((c) => ({ ...c, ...Object.fromEntries(l.map((x) => [x.item_id, Math.max(c[x.item_id] ?? 0, Number(x.qty))])) })); if (wide) { go({}); setOpen(true) } else go({ v: 'basket' }) }

  const keepWho = () => { put('omni-cust-name', who.name.trim()); put('omni-cust-phone', who.phone) }
  const whoOk = nameOk(who.name) && phoneOk(who.phone)
  async function place() {
    setTried(true)
    if (!whoOk) { setFill(true); setTimeout(() => document.querySelector<HTMLElement>('.c-fields [aria-invalid=true]')?.focus()); return }
    setBusy(true); setErr(''); keepWho()
    const p_lines = lines.map(([item_id, qty]) => ({ item_id, qty }))
    const sent = (t: string) => {
      successFx(); put('omni-last-order-' + slug, JSON.stringify(p_lines)); addMine({ t, s: slug, n: d?.name ?? '', at: new Date().toISOString(), amt: total, c: count })
      put('omni-bought-' + slug, JSON.stringify([...new Set([...p_lines.map((l) => l.item_id), ...usual.map((i) => i.id)])].slice(0, 24)))
      navigate('/o/' + t)
    }
    try {
      if (editTok) {
        const { error } = await pub.rpc('customer_edit_order', { p_token: editTok, p_lines, p_cancel: false })
        if (error) throw error
        sent(editTok); return
      }
      const { data, error } = await pub.rpc('place_order', { p_slug: slug, p_name: who.name.trim(), p_phone: who.phone, p_lines })
      if (error) throw error
      saveCart(slug, {}); setCart({}); sent(String(data))
    } catch (e) {
      const m = String((e as { message?: string })?.message ?? '')
      errorFx(); setErr(m.includes('too_many') ? L.tooMany : m.includes('closed') ? L.closed : L.failed)
    } finally { setBusy(false) }
  }
  async function request(i: Item) {
    if (!whoOk) { setTried(true); return }
    keepWho()
    const { error } = await pub.rpc('request_item', { p_slug: slug, p_item: i.id, p_name: who.name.trim(), p_phone: who.phone }).then((r) => r, () => ({ error: true }))
    if (error) { errorFx(); setErr(L.failed); return }
    successFx(); setErr(''); setAsked((a) => ({ ...a, [i.id]: true }))
  }

  const langs = { lang, onLang: pickLang }
  if (failed || d === undefined || !d) return <main className="c"><Bar {...langs} title={failed ? L.shop : d === null ? L.none : undefined} />{failed ? <CxError lang={lang} onRetry={load} /> : d === undefined ? <CxWait /> : <CxNote title={L.none} text={L.noneSub} />}</main>

  const call = d.phone && <a className="c-btn" href={'tel:' + d.phone}><Icon name="phone" size={22} />{L.call}</a>
  const pickAt = [L.pick, d.area].filter(Boolean).join(', ')
  const state = <p className={`c-fact${d.online_on ? '' : ' off'}`}>{!d.online_on ? L.closed : d.opens ? OPENS[lang](clockIn(d.opens, lang)) : L.openNow + '. ' + L.payAt + '.'}</p>

  // one item: the same card on every page. Add sits on the picture, as in the delivery apps people already use.
  const step = (i: Item) => <Stepper n={cart[i.id]} unit={i.unit} label={nm(i)} less={L.minus} more={L.plus} onLess={() => add(i.id, -stepOf(i))} onMore={() => add(i.id, stepOf(i))} />
  const per = (i: Item) => <span className="c-pr">{price(i.price)}{units[i.unit] && <i> / {units[i.unit]}</i>}</span>
  const cell = (i: Item, offer?: string | null): ReactNode => {
    const [name, size] = splitSize(nm(i)), open = () => go({ i: i.id })
    return (
      <li key={i.id} className={i.in_stock ? undefined : 'out'}>
        <div className="c-pic"><button tabIndex={-1} aria-hidden="true" onClick={open}><Pic i={i} cat={catOf(i)} size={112} /></button>
          {!i.in_stock ? !asked[i.id] && <button className="c-add" aria-label={`${L.ask}: ${nm(i)}`} onClick={open}>{L.ask}</button>
            : !d.online_on ? null
            : cart[i.id] ? step(i) : <button className="c-add" aria-label={`${L.add}: ${nm(i)}`} onClick={() => add(i.id, 1)}>{L.add}</button>}</div>
        <button className="c-nm" onClick={open}><small>{size?.replace(/(\d)(?=[a-z])/i, '$1 ') || (units[i.unit] && `1 ${units[i.unit]}`)}</small><b>{name}</b>{offer && <em>{offer}</em>}{i.in_stock ? <span className="c-pr">{price(i.price)}</span> : <span className="c-no">{asked[i.id] ? L.asked : L.out}</span>}</button>
      </li>
    )
  }
  const rows = (l: readonly Item[]) => <><ul className="c-grid">{l.slice(0, most).map((i) => cell(i))}</ul>{l.length > most && <button className="c-btn" onClick={() => setMost(most + FIRST)}>{L.showMore} ({l.length - most})</button>}</>
  const shelf = (id: string, title: string, l: ReactNode[], more?: () => void, ref?: typeof sponRef) => <section key={id} ref={ref} className="c-sec" aria-labelledby={'h-' + id}><header><h2 id={'h-' + id}>{title}</h2>{more && <button className="c-link" aria-label={`${L.seeAll}: ${title}`} onClick={more}>{L.seeAll}<Icon name="chev" size={18} /></button>}</header><Shelf wide={wide}>{l}</Shelf></section>
  const howMany = (n: number) => `${n} ${itemsWord(n, lang, L.items)}`

  const tiles = (cs: string[], cols?: number) => <nav className="c-aisles" style={cols ? { gridTemplateColumns: `repeat(${cols},1fr)` } : undefined} aria-label={L.aisles}>{cs.map((c) => <button key={c} onClick={() => go({ c })}><i>{catPic(c, 72)}</i><span>{catLabel(c)}</span></button>)}</nav>
  const parts = CAT_GROUPS.map((g, n) => [L.parts[n], g.filter((c) => groups.some(([x]) => x === c))] as const).filter(([, cs]) => cs.length)
  const allAisles = <>{parts.map(([t, cs]) => <section key={t} className="c-sec"><header><h2>{t}</h2></header>{tiles(cs)}</section>)}</>
  const strip = <nav className="c-strip" aria-label={L.aisles}><button aria-current="page"><Icon name="bags" size={32} />{L.allTab}</button>{groups.map(([c]) => <button key={c} onClick={() => go({ c })}>{catPic(c, 40)}{catLabel(c)}</button>)}</nav>

  const editing = editTok && <p className="c-tell">{L.editing}</p>
  const front = () => {
    const names = last.slice(0, 3).map((l) => nm(byId.get(l.item_id)!)).join(', '), sum = last.reduce((s, l) => s + l.qty * Number(byId.get(l.item_id)!.price), 0)
    const again = !editTok && d.online_on && last.length > 0 && last.some((l) => !cart[l.item_id])
    const big = groups.filter(([, l]) => l.length > 2), few = groups.filter(([, l]) => l.length < 3).flatMap(([, l]) => l)
    return <>
      {wide && groups.length > 2 && tiles(groups.map(([c]) => c), groups.length > 10 ? Math.ceil(groups.length / 2) : 10)}
      {editing}
      {!editTok && now && <button className="c-now" onClick={() => navigate('/o/' + now.t)}><span><b>{L.now} #{orderCode(now.t)}</b>{M[lang].st[now.s]}</span><Icon name="chev" size={24} /></button>}
      {state}
      {again && <section className="c-again"><div><h2>{L.again}</h2><p>{names}{last.length > 3 && ` ${L.andMore} ${howMany(last.length - 3)}`}</p></div><button className="c-btn main" onClick={() => addMany(last)}>{L.addAll}, {rupees(sum)}</button></section>}
      {usual.length > 0 && shelf('usual', L.usual, usual.slice(0, 12).map((i) => cell(i)))}
      {d.online_on && d.items.length > 0 && <button className="c-list" onClick={() => go({ v: 'list' })}><Icon name="list" size={26} /><span>{L.listRow}</span><Icon name="chev" size={22} /></button>}
      {!wide && groups.length > 2 && allAisles}
      {spon.length > 0 && shelf('spon', 'Sponsored / प्रायोजित', spon.map((s) => cell(byId.get(s.item_id)!, s.offer)), undefined, sponRef)}
      {big.map(([c, l]) => shelf(c, catLabel(c), l.slice(0, 14).map((i) => cell(i)), () => go({ c })))}
      {few.length > 0 && shelf('few', L.more, few.map((i) => cell(i)))}
      {d.items.length === 0 && <CxNote title={L.empty}>{call}</CxNote>}
      {!wide && <CxBrand photos />}
    </>
  }
  const oneAisle = (c: string, l: readonly Item[]) => {
    const has = only ? l.filter((i) => i.in_stock) : l
    const s = sort === 'best' ? has : [...has].sort((x, y) => +y.in_stock - +x.in_stock || (x.price - y.price) * (sort === 'low' ? 1 : -1))
    return <>
      {!wide && <nav className="c-rail" aria-label={L.aisles}>{groups.map(([x]) => <button key={x} ref={x === c ? intoView : undefined} aria-current={x === c ? 'page' : undefined} onClick={() => go({ c: x }, true)}>{catPic(x, 52)}<span>{catLabel(x)}</span></button>)}</nav>}
      <div className="c-of">
      <div className="c-top">{wide && <h1>{catLabel(c)} <small>{howMany(s.length)}</small></h1>}{l.length > 3 && <>
        <label className="c-sort"><select aria-label={L.sBest} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="best">{L.sBest}</option><option value="low">{L.sLow}</option><option value="high">{L.sHigh}</option></select><Icon name="chev" size={18} /></label>
        {l.some((i) => !i.in_stock) && <label className="c-tick"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />{L.inStock}</label>}</>}</div>
      {rows(s)}</div></>
  }
  const results = () => {
    const r = search(q), a = find(aisleDocs, q)
    return <>
      <p className="c-got" role="status">{!r.items.length ? <b>{L.notSold}: “{q.trim()}”</b> : r.close ? L.closest : `${howMany(r.items.length)} ${L.results}`}</p>
      {!a.close && a.items.length > 0 && <div className="c-went">{a.items.slice(0, 3).map((c) => <button key={c} className="c-btn" onClick={() => go({ c })}><AisleArt cat={c} size={30} />{catLabel(c)}</button>)}</div>}
      {r.items.length > 0 ? rows(r.close ? r.items.slice(0, 8) : r.items) : null}
      {(!r.items.length || r.close) && <div className="c-stack">{d.phone && <a className="c-btn" href={`https://wa.me/91${d.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`${L.askMsg}: ${q.trim()}?`)}`} target="_blank" rel="noopener"><Icon name="wa" size={22} />{L.askShop}</a>}<button className="c-btn" onClick={() => { setQ(''); if (!wide) go({ v: 'aisles' }) }}>{L.aisles}</button></div>}
    </>
  }

  const fields = <div className="c-fields">
    <label><span>{L.name}</span><input autoComplete="name" value={who.name} aria-invalid={tried && !nameOk(who.name)} onChange={(e) => setWho({ ...who, name: e.target.value })} />{tried && !nameOk(who.name) && <em>{L.nameErr}</em>}</label>
    <label><span>{L.phone}</span><input type="tel" autoComplete="tel" inputMode="numeric" maxLength={14} value={who.phone} aria-invalid={tried && !phoneOk(who.phone)} onChange={(e) => setWho({ ...who, phone: e.target.value.replace(/[^\d+]/g, '') })} />{tried && !phoneOk(who.phone) && <em>{L.phoneErr}</em>}</label>
  </div>
  const oops = err && <p className="c-tell" role="alert">{err}</p>

  const oneItem = (i: Item) => {
    const packs = packsOf(i, d.items), like = alike(i, d.items, catOf, kindOf)
    return <article className="c-item">
      <div className="c-big"><Pic i={i} cat={catOf(i)} size={240} /></div>
      <h2>{nm(i)}</h2>
      <p className="c-cost">{i.in_stock ? per(i) : <span className="c-no">{L.out}</span>}</p>
      {packs.length > 0 && <><h3>{L.pack}</h3><div className="c-packs">{packs.map((x) => <button key={x.id} aria-pressed={x.id === i.id} onClick={() => go({ i: x.id }, true)}><b>{splitSize(x.name)[1]}</b>{x.in_stock ? price(x.price) : L.out}</button>)}</div></>}
      {!i.in_stock && (asked[i.id] ? <p className="c-tell ok" role="status">{L.asked}. {L.askWhy}</p> : <><p className="c-say">{L.askWhy}</p>{(!whoOk || tried) && fields}{oops}<button className="c-btn main" onClick={() => request(i)}>{L.ask}</button></>)}
      {i.in_stock && d.online_on && <div className="c-buy">{cart[i.id] ? step(i) : <button className="c-btn main" onClick={() => add(i.id, 1)}>{L.add}, {price(i.price)}</button>}</div>}
      {like.length > 0 && shelf('like', i.in_stock ? L.like : L.instead, like.map((x) => cell(x)))}
    </article>
  }

  const basket = () => {
    if (!count) return <CxNote title={L.emptyCart} text={L.emptyCartSub}>{!wide && <button className="c-btn main" onClick={() => go({ v: 'aisles' })}>{L.aisles}</button>}</CxNote>
    const rest = usual.filter((i) => !cart[i.id]).slice(0, 8)
    return <>
      {editing}
      <section className="c-box"><ul className="c-lines">{lines.map(([id, n]) => { const i = byId.get(id)!; return <li key={id}><Pic i={i} cat={catOf(i)} size={56} /><div><b>{nm(i)}</b>{per(i)}</div><strong>{rupees(n * Number(i.price))}</strong>{step(i)}</li> })}</ul>
        {!wide && <button className="c-link" onClick={() => go({})}><Icon name="plus" size={20} stroke={2.6} />{L.addMore}</button>}</section>
      {rest.length > 0 && shelf('rest', L.forgot, rest.map((i) => cell(i)))}
      {d.online_on && <section className="c-box"><header><h2>{L.nobody}</h2>{!fill && <button className="c-link" onClick={() => setFill(true)}>{L.change}</button>}</header>{fill ? fields : <p className="c-who"><b>{who.name}</b>{who.phone}</p>}</section>}
      <section className="c-box"><p className="c-total"><span>{L.total}, {howMany(count)}</span><b>{rupees(total)}</b></p><p className="c-say">{d.online_on ? `${L.payAt}. ${d.opens ? OPENS[lang](clockIn(d.opens, lang)) : L.next}` : L.closed}</p></section>
      {oops}
      {d.online_on && <div className="c-send"><p>{L.total}<b>{rupees(total)}</b></p><button className="c-btn main" disabled={busy} onClick={place}>{busy ? L.sending : editTok ? L.saveEdit : L.order}</button></div>}
    </>
  }

  const type = (s: string) => { if (itemId) go({}); setMost(FIRST); setQ(s) }
  const page = typed ? results()
    : view === 'aisles' ? allAisles
    : view === 'list' ? <WholeList lang={lang} items={d.items} near={(s) => search(s).items.map((i) => i.id)} onAdd={addMany} />
    : view === 'orders' ? <Orders lang={lang} wide={wide} call={call} onWiped={() => { setCart({}); setWho({ name: '', phone: '' }); setFill(true); setNow(null) }} />
    : view === 'basket' && !wide ? basket()
    : itemId && byId.get(itemId) ? oneItem(byId.get(itemId)!)
    : aisle && groups.some(([c]) => c === aisle) ? oneAisle(aisle, groups.find(([c]) => c === aisle)![1])
    : front()
  const known = !!aisle && groups.some(([c]) => c === aisle), inner = !!(view || known || itemId), title = view === 'aisles' ? L.aisles : view === 'list' ? L.listTitle : view === 'orders' ? M[lang].orders : view === 'basket' ? L.cart : known ? catLabel(aisle!) : d.name
  const paying = view === 'basket' && !wide && !typed
  const searchBox = <Finder lang={lang} eg={eg} value={itemId ? '' : q} onText={type} />
  const tab = (v: string, label: string, icon: string, on: boolean) => <button aria-current={on ? 'page' : undefined} onClick={() => go(v ? { v } : {})}><Icon name={icon} size={26} />{label}</button>

  const inAisle = known && !typed && !view && !itemId
  if (wide) return (
    <main className="c c-wide">
      <header className="c-head"><button className="c-shop" onClick={() => go({})}>{d.name}</button><p className="c-at"><b>{L.pick}</b>{d.area}</p>{searchBox}<button className="c-top-b" onClick={() => go({ v: 'orders' })}>{M[lang].orders}</button><LangPick lang={lang} onPick={pickLang} />
        <button className="c-mine-b" aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="cart" size={26} /><span>{count > 0 ? <><b>{howMany(count)}</b><b>{rupees(total)}</b></> : <b>{L.cart}</b>}</span></button></header>
      <div className={inAisle ? 'c-cols' : undefined}>
        {inAisle && <nav className="c-side" aria-label={L.aisles}>{groups.map(([c]) => <button key={c} aria-current={c === aisle ? 'page' : undefined} onClick={() => go({ c })}>{catPic(c, 44)}<span>{catLabel(c)}</span></button>)}</nav>}
        <div className="c-body">{!inner && !typed ? <h1 className="c-hide">{d.name}</h1> : view && view !== 'basket' && !typed ? <h1>{title}</h1> : null}{page}</div>
      </div>
      <footer className="c-foot"><h2>{L.aisles}</h2><nav aria-label={L.aisles}>{groups.map(([c]) => <button key={c} onClick={() => go({ c })}>{catLabel(c)}</button>)}</nav><CxBrand photos /></footer>
      {open && <Drawer title={L.cart} close={L.close} onClose={() => setOpen(false)}>{basket()}</Drawer>}
    </main>
  )
  return (
    <main className={`c${paying ? ' pay' : ''}${count > 0 && d.online_on ? ' has' : ''}`}>
      <Bar {...langs} title={title} sub={inner ? null : pickAt} logo={inner ? null : d.logo} onBack={inner ? back : undefined} />
      {!paying && view !== 'orders' && view !== 'list' && d.items.length > 0 && searchBox}
      {!inner && !typed && groups.length > 2 && strip}
      <div className={`c-body${inAisle ? ' c-split' : ''}`}>{page}</div>
      {!paying && count > 0 && d.online_on && view !== 'list' && <button className="c-bask" onClick={() => go({ v: 'basket' })}><i>{lines.slice(-3).map(([id]) => { const i = byId.get(id)!; return <Pic key={id} i={i} cat={catOf(i)} size={40} /> })}</i><span><b>{L.view}</b>{howMany(count)}, {rupees(total)}</span><Icon name="chev" size={24} /></button>}
      {!(paying && count > 0) && <nav className="c-tabs" aria-label={d.name}>{tab('', L.shop, 'store', !inner)}{tab('aisles', L.aislesTab, 'grid', view === 'aisles' || known)}{tab('orders', L.ordersTab, 'receipt', view === 'orders')}</nav>}
    </main>
  )
}
/** the search box with the mic in it; the example in it changes, without drawing the page again */
function Finder({ lang, eg, value, onText }: { lang: Lang; eg: string[]; value: string; onText: (s: string) => void }) {
  const L = T[lang], box = useRef<HTMLInputElement>(null)
  useEffect(() => {
    let n = 0
    const show = () => { if (box.current) box.current.placeholder = eg.length ? eg[n++ % eg.length] : L.find }
    show()
    if (eg.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(show, 3000)
    return () => clearInterval(t)
  }, [eg, L])
  return <div className="c-find" role="search"><label><Icon name="search" size={24} /><input ref={box} type="search" enterKeyHint="search" autoComplete="off" aria-label={L.search} value={value} onChange={(e) => onText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />{value.trim() && <button aria-label={L.clear} onClick={() => onText('')}><Icon name="x" size={22} /></button>}</label><SpeakKey lang={lang} label={L.say} onText={onText} /></div>
}
/** a row of items that slides; on a laptop with an arrow at each end that has more */
function Shelf({ wide, children }: { wide: boolean; children: ReactNode[] }) {
  const ul = useRef<HTMLUListElement>(null), [more, setMore] = useState([false, false])
  const look = () => { const u = ul.current; if (u && wide) { const m = [u.scrollLeft > 4, u.scrollLeft + u.clientWidth < u.scrollWidth - 4]; setMore((x) => (x[0] === m[0] && x[1] === m[1] ? x : m)) } }
  useEffect(() => { look(); addEventListener('resize', look); return () => removeEventListener('resize', look) }, [wide, children.length])
  // the arrows are for the mouse: Tab already walks along the row
  const arrow = (dir: -1 | 1) => <button className={dir < 0 ? 'c-arr l' : 'c-arr'} tabIndex={-1} aria-hidden="true" onClick={() => ul.current?.scrollBy({ left: dir * ul.current.clientWidth * 0.85, behavior: 'smooth' })}><Icon name="chev" size={24} /></button>
  return <div className="c-slide"><ul ref={ul} className="c-shelf" onScroll={look}>{children}</ul>{wide && more[0] && arrow(-1)}{wide && more[1] && arrow(1)}</div>
}
/** the basket on a laptop: a drawer over the page. The browser's own dialog keeps the keyboard inside and closes on Esc. */
function Drawer({ title, close, onClose, children }: { title: string; close: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { box.current?.showModal() }, [])
  return <dialog ref={box} className="c c-draw" aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}><div><header><h2>{title}</h2><button aria-label={close} onClick={onClose}><Icon name="x" size={24} /></button></header>{children}</div></dialog>
}
const intoView = (b: HTMLButtonElement | null) => { const r = b?.parentElement; if (b && r) r.scrollTop = b.offsetTop - r.clientHeight / 3 }

/** The customer's orders and details. Everything here lives on this phone; the shop only sees name and number with an order. */
function Orders({ lang, wide, call, onWiped }: { lang: Lang; wide: boolean; call: ReactNode; onWiped: () => void }) {
  const L = M[lang], F = T[lang]
  const [mine, setMine] = useState(readMine), [st, setSt] = useState<Record<string, string>>({}), [sure, setSure] = useState(false), [gone, setGone] = useState(false)
  // the latest state, for the newest few only
  useEffect(() => { readMine().slice(0, 6).forEach((m) => pub.rpc('order_status', { p_token: m.t }).then(({ data }) => { const s = (data as { status?: string } | null)?.status; if (s) setSt((x) => ({ ...x, [m.t]: s })) }, () => {})) }, [])
  const name = get('omni-cust-name'), phone = get('omni-cust-phone')
  return <>
    {mine.length === 0 ? <CxNote title={L.noOrders} /> : <ul className="c-mine">{mine.map((m) => <li key={m.t}><button onClick={() => navigate('/o/' + m.t)}><span><b>{m.n}</b>{new Date(m.at).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, {m.c} {itemsWord(m.c, lang, L.items)}</span><span className="r"><b>{rupees(m.amt)}</b>{st[m.t] && <em className={OPEN.has(st[m.t]) ? 'on' : undefined}>{L.st[st[m.t]] ?? st[m.t]}</em>}</span></button></li>)}</ul>}
    <section className="c-sec"><header><h2>{F.details}</h2></header>
      {name && <p className="c-who"><b>{name}</b>{phone}</p>}
      <p className="c-say">{L.note}</p>
      {gone ? <p className="c-tell ok" role="status">{L.removed}</p> : sure ? <div className="c-sure" role="group" aria-label={L.sure}><p>{L.sure}</p><button className="c-btn" onClick={() => setSure(false)}>{L.no}</button><button className="c-btn" onClick={() => { wipeMe(); setMine([]); setSure(false); setGone(true); onWiped() }}>{L.yes}</button></div>
        : (name || mine.length > 0) && <button className="c-link" onClick={() => setSure(true)}>{L.wipe}</button>}
    </section>
    {call && <div className="c-stack">{call}</div>}
    {!wide && <CxBrand photos />}
  </>
}
