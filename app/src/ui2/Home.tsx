import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { rupees, useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { supabase } from '../lib/supabase'
import { swr } from '../lib/swr'
import { navigate } from '../lib/router'
import { custLabel, loadShop, type ShopMatchable } from '../lib/shop'
import { BottomBar, Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { NetNote } from '../components/NetNote'
import { CheckList } from '../screens/v2/CheckList'
import { PlanCard, useToolsToday } from '../screens/plus/HomeTools'
import { useL } from '../screens/plus/common'
import { dayPhase, istDay, vsYesterday } from '../screens/v2/homeLogic'
import { useNewOrders } from '../screens/Orders'
import { topItems } from '../screens/Voice'
import { clock, keepSize } from '../lib/when'

type Row = { id: string; total: number; pay: 'cash' | 'upi' | 'udhaar'; created_at: string; customers: { name: string } | null; bill_lines: { name: string }[] }
type HD = {
  sum: Record<string, number>; rows: Row[]; low: { name: string; stock: number }[] | null; owing: number; sups: { name: string; due: number }[]
  brief: { yday: { sales: number }; udhaar_total: number; collect: { id: string; name: string; tag: string | null; balance: number; days: number | null }[]; check_done: boolean; check: unknown[] }
}
const HIDE = 'omni-hide-money'

// Version 2 Home: the masala dabba. Six places around the mic; below it only what needs doing now, and one-tap daily items.
export function Home2() {
  const { t, lang } = useT()
  const { L } = useL()
  const { store } = useStore()
  const fresh = useNewOrders()
  const tools = useToolsToday()
  const [h, setH] = useState<HD | null | undefined>(undefined)
  const [quick, setQuick] = useState<ShopMatchable[] | undefined>(undefined) // undefined = still loading: its place is kept, so nothing below jumps
  const [hide, setHide] = useState(() => { try { return localStorage.getItem(HIDE) === '1' } catch { return false } })
  const [tinSeen, setTinSeen] = useState(true)
  const tin = useRef<HTMLDivElement>(null)

  const load = useCallback(() => {
    const now = new Date(), day = istDay(now)
    swr<HD>(`v2:home:${day}`, async () => { const { data, error } = await supabase.rpc('home_data', { p_from: istDay(now, -6), p_to: day }); if (error) throw error; return data as HD }, setH).catch(() => setH((v) => v ?? null))
  }, [])
  useEffect(load, [load])
  // the billing screen and the shop's own items, ready before the first tap
  useEffect(() => { const id = setTimeout(() => { loadShop().then((s) => setQuick(topItems(s, 6)), () => setQuick([])) }, 300); return () => clearTimeout(id) }, [])
  useEffect(() => {
    if (!tin.current || typeof IntersectionObserver === 'undefined') return
    const o = new IntersectionObserver(([e]) => setTinSeen(e.isIntersecting), { rootMargin: '-90px 0px 0px' })
    o.observe(tin.current); return () => o.disconnect()
  }, [])
  const flip = () => { const v = !hide; setHide(v); try { localStorage.setItem(HIDE, v ? '1' : '0') } catch { /* private mode */ } }

  const sales = h ? +h.sum.sales : 0, bills = h ? +h.sum.bills : 0, back = h ? +(h.sum.udhaar_collected ?? 0) : 0
  const cmp = h ? vsYesterday(sales, +h.brief.yday.sales) : null
  const word = L(`${bills} bill`, `${bills} बिल`, `${bills} ${bills === 1 ? 'bill' : 'bills'}`)
  const sub = !cmp ? word : cmp.dir === 'same' ? word + L(', kal jitna', ', कल जितना', ', same as yesterday')
    : cmp.dir === 'up' ? word + L(`, kal se ${rupees(cmp.gap)} zyada`, `, कल से ${rupees(cmp.gap)} ज़्यादा`, `, ${rupees(cmp.gap)} more than yesterday`)
    : word + L(`, kal poore din ${rupees(+h!.brief.yday.sales)}`, `, कल पूरे दिन ${rupees(+h!.brief.yday.sales)}`, `, ${rupees(+h!.brief.yday.sales)} all of yesterday`)
  const win = back > 0 ? { kind: 'collected' as const, rs: back } : cmp?.dir === 'up' ? { kind: 'sales' as const, rs: cmp.gap } : null

  const K = 0.331, X = K / 2, Y = K * 0.866
  const places: [string, string, string, string, number, number, number?][] = [
    ['bill', '/bill', 'bill', L('Bill', 'बिल', 'Bills'), -X, -Y],
    ['udhaar', '/udhaar', 'book', L('Udhaar', 'उधार', 'Udhaar'), X, -Y],
    ['online', '/orders', 'bag', L('Online', 'ऑनलाइन', 'Online'), K, 0, fresh],
    ['hisaab', '/hisaab', 'chart', L('Hisaab', 'हिसाब', 'Hisaab'), X, Y],
    ['supplier', '/suppliers', 'truck', L('Supplier', 'सप्लायर', 'Supplier'), -X, Y],
    ['maal', '/maal', 'box', L('Maal', 'माल', 'Stock'), -K, 0],
  ]

  // what needs a hand now, most urgent first, never more than three
  const todo: { key: string; place: string; icon: string; head: string; sub: string; to: string }[] = []
  if (fresh > 0) todo.push({ key: 'o', place: 'online', icon: 'bag', head: L(`${fresh} naya online order`, `${fresh} नया ऑनलाइन ऑर्डर`, `${fresh} new online ${fresh === 1 ? 'order' : 'orders'}`), sub: L('Dekhein aur pack karein', 'देखें और पैक करें', 'Open and pack'), to: '/orders' })
  if (dayPhase(new Date()) === 'evening' && bills > 0 && !tools.closed) todo.push({ key: 'd', place: 'hisaab', icon: 'lock', head: L('Din band karein', 'दिन बंद करें', 'Close the day'), sub: L('Galla ginein aur milayein', 'गल्ला गिनें और मिलाएँ', 'Count the drawer and match it'), to: '/galla' })
  const debtor = h?.brief.collect.find((c) => +c.balance > 0)
  if (debtor) todo.push({ key: 'u', place: 'udhaar', icon: 'cash', head: L(`${custLabel(debtor)} se ${rupees(+debtor.balance)}`, `${custLabel(debtor)} से ${rupees(+debtor.balance)}`, `${rupees(+debtor.balance)} from ${custLabel(debtor)}`), sub: debtor.days ? L(`${debtor.days} din se baaki`, `${debtor.days} दिन से बाकी`, `Due for ${debtor.days} ${debtor.days === 1 ? 'day' : 'days'}`) : L('Udhaar lena hai', 'उधार लेना है', 'To collect'), to: '/udhaar/' + debtor.id })
  if (tools.rates) todo.push({ key: 'r', place: 'supplier', icon: 'chart', head: L(`${tools.rates} saaman ka rate badla`, `${tools.rates} सामान का रेट बदला`, `Buying price changed on ${tools.rates}`), sub: L('Bechne ka daam dekh lein', 'बेचने का दाम देख लें', 'Check your selling price'), to: '/rate' })
  const low = h?.low ?? []
  if (low.length) todo.push({ key: 'l', place: 'maal', icon: 'box', head: L(`${low.length} saaman khatam ya kam`, `${low.length} सामान ख़त्म या कम`, `${low.length} ${low.length === 1 ? 'item is' : 'items are'} out or low`), sub: low.slice(0, 3).map((x) => x.name).join(', '), to: '/maal?f=low' })

  const label = (m: ShopMatchable) => keepSize(lang === 'hi' ? m.hi : lang === 'en' ? m.en : m.family ? m.hinglish : m.shop?.name ?? m.hinglish)
  const price = (m: ShopMatchable) => m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null
  const big = rupees(sales)
  return (
    <div className="hm2">
      <header className="hl">
        <div className="hn">
          <h1>{store?.name}</h1>
          <Tap className="rd" aria-pressed={hide} aria-label={hide ? L('Bikri dikhayein', 'बिक्री दिखाएँ', 'Show sales') : L('Bikri chhupayein', 'बिक्री छुपाएँ', 'Hide sales')} onClick={flip}><Icon name={hide ? 'eyeOff' : 'eye'} size={26} /></Tap>
          <Tap className="rd" aria-label={t('settings')} onClick={() => navigate('/settings')}><Icon name="gear" size={26} /></Tap>
        </div>
        {h === null
          ? <div className="hm-f"><p>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</p><Tap className="btn quiet s" onClick={load}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          : <Tap className="hm" onClick={() => navigate('/hisaab')} aria-busy={!h}>
              <span>{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</span>
              {!h ? <i className="vsk" style={{ width: 190, height: 50 }} /> : <b className={hide ? 'off' : big.length > 8 ? 'long' : ''}>{hide ? '₹ ••••' : big}</b>}
              <span className="sub">{!h ? ' ' : hide ? word : sub}</span>
            </Tap>}
      </header>
      <nav className="tin" ref={tin} aria-label={L('Dukaan ke hisse', 'दुकान के हिस्से', 'Parts of the shop')}>
        {places.map(([p, to, icon, w, x, y, n], i) => (
          <Tap key={p} className={`kt k-${p}`} style={{ '--x': x, '--y': y, '--i': i } as CSSProperties} onClick={() => navigate(to)}>
            <Icon name={icon} size={34} stroke={2} />{w}{!!n && <span className="bd">{n}</span>}
          </Tap>
        ))}
        <Tap className="kt mic" onClick={() => navigate('/bolo')}><Icon name="mic" size={42} stroke={2.2} />{t('mic')}</Tap>
      </nav>

      <main className="hb">
        <NetNote />
        {(!quick || quick.length >= 3) && <>
          <h2>{L('Roz ka maal', 'रोज़ का माल', 'Everyday items')}</h2>
          <div className="quick">
            {!quick ? [0, 1, 2, 3, 4, 5].map((k) => <button key={k} disabled aria-hidden="true"><i className="vsk" style={{ width: '80%', height: 18 }} /><i className="vsk" style={{ width: 44, height: 20 }} /></button>) : quick.map((m) => { const p = price(m); return <Tap key={m.id} onClick={() => navigate('/bolo?manual=1&add=' + encodeURIComponent(m.id))}><span>{label(m)}</span><b>{p != null ? `₹${+p.toFixed(2)}` : '+'}</b></Tap> })}
          </div>
        </>}
        <CheckList L={L} />
        {todo.length > 0 && <>
          <h2>{L('Abhi karna hai', 'अभी करना है', 'To do now')}</h2>
          <div className="todos">{todo.slice(0, 3).map((x) => (
            <Tap key={x.key} className="todo" onClick={() => navigate(x.to)}>
              <i className={`di k-${x.place}`}><Icon name={x.icon} size={28} stroke={2} /></i>
              <span><b>{x.head}</b><span>{x.sub}</span></span><Icon name="chev" size={24} />
            </Tap>
          ))}</div>
        </>}
        <PlanCard win={hide ? null : win} />
        {h && <>
          <h2>{L('Abhi abhi', 'अभी अभी', 'Just now')}{h.rows.length > 0 && <Tap onClick={() => navigate('/bill')}>{L('Saare bill', 'सारे बिल', 'All bills')}</Tap>}</h2>
          {h.rows.length === 0
            ? <p className="hm-e">{L('Aaj abhi koi bill nahi bana. Peela Bolo dabayein aur saaman bolein.', 'आज अभी कोई बिल नहीं बना। पीला बोलो दबाएँ और सामान बोलें।', 'No bills yet today. Press the yellow button and say the items.')}</p>
            : <div className="vc">{h.rows.slice(0, 4).map((b) => {
              const n = b.bill_lines.map((l) => l.name)
              return <Tap key={b.id} className="vrow" onClick={() => navigate('/bill/' + b.id)}>
                <span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{clock(b.created_at)}{n.length ? `, ${n.slice(0, 2).join(', ')}${n.length > 2 ? ` +${n.length - 2}` : ''}` : ''}</span></span>
                <span className={`a ${b.pay === 'udhaar' ? 'ud' : ''}`}>{hide ? '••' : rupees(+b.total)}<small>{b.pay === 'udhaar' ? t('udhaar') : b.pay === 'upi' ? 'UPI' : 'Cash'}</small></span>
              </Tap>
            })}</div>}
        </>}
        {h !== undefined && <div className="hm-end">
          <Tap className="btn quiet s" onClick={() => navigate('/plans')}><Icon name="spark" size={22} />{L('Mera plan', 'मेरा प्लान', 'My plan')}</Tap>
          <Tap className="btn quiet s" onClick={() => navigate('/settings')}><Icon name="gear" size={22} />{t('settings')}</Tap>
        </div>}
      </main>
      <BottomBar active="home" away={tinSeen} onMic={() => navigate('/bolo')} />
    </div>
  )
}
