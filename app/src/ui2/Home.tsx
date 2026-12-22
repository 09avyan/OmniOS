import { useCallback, useEffect, useState } from 'react'
import { rupees, useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { supabase } from '../lib/supabase'
import { swr } from '../lib/swr'
import { navigate } from '../lib/router'
import { custLabel, loadShop } from '../lib/shop'
import { BottomBar, Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { NetNote } from '../components/NetNote'
import { CheckList } from '../screens/v2/CheckList'
import { PlanCard, useToolsToday } from '../screens/plus/HomeTools'
import { useL } from '../screens/plus/common'
import { dayPhase, istDay, vsYesterday } from '../screens/v2/homeLogic'
import { useNewOrders } from '../screens/Orders'
import { Tiles } from './Tiles'
import { clock } from '../lib/when'

type Row = { id: string; total: number; pay: 'cash' | 'upi' | 'udhaar'; created_at: string; customers: { name: string } | null; bill_lines: { name: string }[] }
type HD = {
  sum: Record<string, number>; rows: Row[]; low: { name: string; stock: number }[] | null
  brief: { yday: { sales: number }; collect: { id: string; name: string; tag: string | null; balance: number; days: number | null }[] }
}
const HIDE = 'omni-hide-money'

// Version 2 Home: today's money, eight shortcuts, at most three things that need a hand, today's bills. The rest is in Aur.
export function Home2() {
  const { t } = useT()
  const { L } = useL()
  const { store } = useStore()
  const fresh = useNewOrders()
  const tools = useToolsToday()
  const [h, setH] = useState<HD | null | undefined>(undefined)
  const [hide, setHide] = useState(() => { try { return localStorage.getItem(HIDE) === '1' } catch { return false } })

  const load = useCallback(() => {
    const now = new Date(), day = istDay(now)
    swr<HD>(`v2:home:${day}`, async () => { const { data, error } = await supabase.rpc('home_data', { p_from: istDay(now, -6), p_to: day }); if (error) throw error; return data as HD }, setH).catch(() => setH((v) => v ?? null))
  }, [])
  useEffect(load, [load])
  // the billing screen's own data, ready before the first tap
  useEffect(() => { const id = setTimeout(() => { loadShop().catch(() => {}) }, 300); return () => clearTimeout(id) }, [])
  const flip = () => { const v = !hide; setHide(v); try { localStorage.setItem(HIDE, v ? '1' : '0') } catch { /* private mode */ } }

  const sales = h ? +h.sum.sales : 0, bills = h ? +h.sum.bills : 0, back = h ? +(h.sum.udhaar_collected ?? 0) : 0
  const cmp = h ? vsYesterday(sales, +h.brief.yday.sales) : null
  const word = L(`${bills} bill`, `${bills} बिल`, `${bills} ${bills === 1 ? 'bill' : 'bills'}`)
  const win = back > 0 ? { kind: 'collected' as const, rs: back } : cmp?.dir === 'up' ? { kind: 'sales' as const, rs: cmp.gap } : null

  // what needs a hand now, most urgent first, never more than three
  const todo: { key: string; icon: string; head: string; sub: string; to: string }[] = []
  if (fresh > 0) todo.push({ key: 'o', icon: 'bag', head: L(`${fresh} naya online order`, `${fresh} नया ऑनलाइन ऑर्डर`, `${fresh} new online ${fresh === 1 ? 'order' : 'orders'}`), sub: L('Dekhein aur pack karein', 'देखें और पैक करें', 'Open and pack'), to: '/orders' })
  if (dayPhase(new Date()) === 'evening' && bills > 0 && !tools.closed) todo.push({ key: 'd', icon: 'lock', head: L('Din band karein', 'दिन बंद करें', 'Close the day'), sub: L('Galla ginein aur milayein', 'गल्ला गिनें और मिलाएँ', 'Count the drawer and match it'), to: '/galla' })
  const debtor = h?.brief.collect.find((c) => +c.balance > 0)
  if (debtor) todo.push({ key: 'u', icon: 'cash', head: L(`${custLabel(debtor)} se ${rupees(+debtor.balance)}`, `${custLabel(debtor)} से ${rupees(+debtor.balance)}`, `${rupees(+debtor.balance)} from ${custLabel(debtor)}`), sub: debtor.days ? L(`${debtor.days} din se baaki`, `${debtor.days} दिन से बाकी`, `Due for ${debtor.days} ${debtor.days === 1 ? 'day' : 'days'}`) : L('Udhaar lena hai', 'उधार लेना है', 'To collect'), to: '/udhaar/' + debtor.id })
  if (tools.rates) todo.push({ key: 'r', icon: 'chart', head: L(`${tools.rates} saaman ka rate badla`, `${tools.rates} सामान का रेट बदला`, `Buying price changed on ${tools.rates}`), sub: L('Bechne ka daam dekh lein', 'बेचने का दाम देख लें', 'Check your selling price'), to: '/rate' })
  const low = h?.low ?? []
  if (low.length) todo.push({ key: 'l', icon: 'box', head: L(`${low.length} saaman khatam ya kam`, `${low.length} सामान ख़त्म या कम`, `${low.length} ${low.length === 1 ? 'item is' : 'items are'} out or low`), sub: low.slice(0, 2).map((x) => x.name).join(', '), to: '/maal?f=low' })

  return (
    <div className="app">
      <main className="screen v2 has-bar hm">
        <div className="hm-top"><header className="vtop"><h1>{store?.name}</h1>
          <Tap className="ib" aria-pressed={hide} aria-label={hide ? L('Bikri dikhayein', 'बिक्री दिखाएँ', 'Show sales') : L('Bikri chhupayein', 'बिक्री छुपाएँ', 'Hide sales')} onClick={flip}><Icon name={hide ? 'eyeOff' : 'eye'} size={24} /></Tap>
        </header>
        {h === null
          ? <div className="vnote"><p>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</p><Tap className="btn outline s" onClick={load}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          : <Tap className="hm-s" onClick={() => navigate('/hisaab')} aria-busy={!h}>
              <span>{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</span>
              {!h ? <i className="vsk" style={{ width: 180, height: 44, margin: '6px 0' }} /> : <b className="vbig">{hide ? '₹ ••••' : rupees(sales)}</b>}
              <span>{h ? word : '\u00a0'}{!hide && cmp?.dir === 'up' && L(`, kal se ${rupees(cmp.gap)} zyada`, `, कल से ${rupees(cmp.gap)} ज़्यादा`, `, ${rupees(cmp.gap)} more than yesterday`)}</span>
            </Tap>}</div>
        <Tiles list={[
          { word: L('Bill likhein', 'बिल लिखें', 'New bill'), to: '/bolo?manual=1', icon: 'receipt' },
          { word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock', icon: 'plus' },
          { word: L('Online order', 'ऑनलाइन ऑर्डर', 'Online orders'), to: '/orders', icon: 'bag', n: fresh },
          { word: L('Hisaab', 'हिसाब', 'Sales report'), to: '/hisaab', icon: 'chart' },
          { word: L('Supplier', 'सप्लायर', 'Suppliers'), to: '/suppliers', icon: 'truck' },
          { word: L('Parchi photo', 'पर्ची फ़ोटो', 'Bill photo'), to: '/receipt', icon: 'camera' },
          { word: L('Saaman wapas', 'सामान वापस', 'Items returned'), to: '/wapas', icon: 'undo' },
          { word: L('Din band', 'दिन बंद', 'Close day'), to: '/galla', icon: 'moon' },
        ]} />
        <NetNote />
        <CheckList L={L} />
        {todo.length > 0 && <section>
          <h2 className="pl-sec">{L('Dhyan dein', 'ध्यान दें', 'Needs you')}</h2>
          <div className="vc">{todo.slice(0, 3).map((x) => (
            <Tap key={x.key} className="vrow need" onClick={() => navigate(x.to)}>
              <i><Icon name={x.icon} size={22} /></i>
              <span className="t"><b>{x.head}</b><span>{x.sub}</span></span><Icon name="chev" size={22} />
            </Tap>
          ))}</div>
        </section>}
        {h && <section>
          <h2 className="pl-sec">{L('Aaj ke bill', 'आज के बिल', "Today's bills")}</h2>
          {h.rows.length === 0
            ? <p className="hm-e">{L('Abhi koi bill nahi. Bolo dabayein aur saaman bolein.', 'अभी कोई बिल नहीं। बोलो दबाएँ और सामान बोलें।', 'No bills yet. Press Bolo and say the items.')}</p>
            : <><div className="vc">{h.rows.slice(0, 5).map((b) => {
              const n = b.bill_lines.map((l) => l.name)
              return <Tap key={b.id} className="vrow" onClick={() => navigate('/bill/' + b.id)}>
                <i className="pay"><Icon name={b.pay === 'udhaar' ? 'book' : b.pay === 'upi' ? 'qr' : 'cash'} size={22} /></i>
                <span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{clock(b.created_at)}{n.length ? `, ${n[0]}${n.length > 1 ? ` +${n.length - 1}` : ''}` : ''}</span></span>
                <span className="a">{hide ? '••' : rupees(+b.total)}<small>{b.pay === 'udhaar' ? t('udhaar') : b.pay === 'upi' ? 'UPI' : t('payCash')}</small></span>
              </Tap>
            })}</div>
            {bills > 5 && <Tap className="btn quiet" onClick={() => navigate('/bill')}>{L('Saare bill dekhein', 'सारे बिल देखें', 'See all bills')}</Tap>}</>}
        </section>}
        <PlanCard win={hide ? null : win} />
      </main>
      <BottomBar active="home" onMic={() => navigate('/bolo')} />
    </div>
  )
}
