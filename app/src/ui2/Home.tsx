import { useEffect, useState } from 'react'
import { rupees, useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { supabase } from '../lib/supabase'
import { swr } from '../lib/swr'
import { navigate } from '../lib/router'
import { custLabel } from '../lib/shop'
import { BottomBar, Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { NetNote } from '../components/NetNote'
import { periodOf, rangeInstants } from '../components/Period'
import { CheckList } from '../screens/v2/CheckList'
import { useToolsToday } from '../screens/plus/HomeTools'
import { useL } from '../screens/plus/common'
import { dayPhase, vsYesterday } from '../screens/v2/homeLogic'
import { useNewOrders } from '../screens/Orders'
import { Tiles } from './Tiles'
import { PlanStrip } from './PlanStrip'
import { useHome, type Row } from './homeData'
import { clock, keepSize } from '../lib/when'

// Version 2 Home, top to bottom: today's sales and how they were paid, lena / dena, the four jobs done all day,
// at most three things that need a hand, today's bills by payment. The rest is in Aur.
export function Home2() {
  const { t } = useT()
  const { L } = useL()
  const { store } = useStore()
  const fresh = useNewOrders()
  const tools = useToolsToday()
  const { h, low, load, hide, flip } = useHome()

  const sales = h ? +h.sum.sales : 0, bills = h ? +h.sum.bills : 0, back = h ? +(h.sum.udhaar_collected ?? 0) : 0
  const cmp = h ? vsYesterday(sales, +h.brief.yday.sales) : null
  const word = L(`${bills} bill`, `${bills} बिल`, `${bills} ${bills === 1 ? 'bill' : 'bills'}`)
  const win = back > 0 ? { kind: 'collected' as const, rs: back } : cmp?.dir === 'up' ? { kind: 'sales' as const, rs: cmp.gap } : null

  const week = (h?.week ?? []).map((d) => +d.sales), top = Math.max(...week, 1)
  const split: [string, number][] = h ? [[t('payCash'), +h.sum.cash], ['UPI', +h.sum.upi], [t('udhaar'), +h.sum.udhaar_given]] : []

  // what needs a hand now, most urgent first, never more than three
  const todo: { key: string; icon: string; head: string; sub: string; to: string }[] = []
  if (fresh > 0) todo.push({ key: 'o', icon: 'bag', head: L(`${fresh} naya online order`, `${fresh} नया ऑनलाइन ऑर्डर`, `${fresh} new online ${fresh === 1 ? 'order' : 'orders'}`), sub: L('Dekhein aur pack karein', 'देखें और पैक करें', 'Open and pack'), to: '/orders' })
  if (dayPhase(new Date()) === 'evening' && bills > 0 && !tools.closed) todo.push({ key: 'd', icon: 'close', head: L('Din band karein', 'दिन बंद करें', 'Close the day'), sub: L('Galla ginein aur milayein', 'गल्ला गिनें और मिलाएँ', 'Count the drawer and match it'), to: '/galla' })
  const debtor = h?.brief.collect.find((c) => +c.balance > 0)
  if (debtor) todo.push({ key: 'u', icon: 'book', head: L(`${custLabel(debtor)} se ${rupees(+debtor.balance)}`, `${custLabel(debtor)} से ${rupees(+debtor.balance)}`, `${rupees(+debtor.balance)} from ${custLabel(debtor)}`), sub: debtor.days ? L(`${debtor.days} din se baaki`, `${debtor.days} दिन से बाकी`, `Due for ${debtor.days} ${debtor.days === 1 ? 'day' : 'days'}`) : L('Udhaar lena hai', 'उधार लेना है', 'To collect'), to: '/udhaar/' + debtor.id })
  if (tools.rates) todo.push({ key: 'r', icon: 'rate', head: L(`${tools.rates} saaman ka rate badla`, `${tools.rates} सामान का रेट बदला`, `Buying price changed on ${tools.rates}`), sub: L('Bechne ka daam dekh lein', 'बेचने का दाम देख लें', 'Check your selling price'), to: '/rate' })
  if (low.length) todo.push({ key: 'l', icon: 'box', head: L(`${low.length} saaman khatam ya kam`, `${low.length} सामान ख़त्म या कम`, `${low.length} ${low.length === 1 ? 'item is' : 'items are'} out or low`), sub: low.slice(0, 2).join(', '), to: '/maal?f=low' })

  return (
    <div className="app">
      <main className="screen v2 has-bar hm">
        <div className="hm-top"><header className="vtop"><h1>{store?.name}</h1>
          <Tap className="ib" aria-pressed={hide} aria-label={hide ? L('Bikri dikhayein', 'बिक्री दिखाएँ', 'Show sales') : L('Bikri chhupayein', 'बिक्री छुपाएँ', 'Hide sales')} onClick={flip}><Icon name={hide ? 'eyeOff' : 'eye'} size={24} /></Tap>
        </header>
        {h === null
          ? <div className="vnote"><p>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</p><Tap className="btn outline s" onClick={load}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          : <><Tap className="hm-s" onClick={() => navigate('/hisaab')} aria-busy={!h}>
              <span className="w"><span className="go">{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}<Icon name="chev" size={20} /></span>
              {!h ? <i className="vsk" style={{ width: 180, height: 44, margin: '6px 0' }} /> : <b className="vbig">{hide ? '₹ ••••' : rupees(sales)}</b>}
              <span>{h ? word : '\u00a0'}{!hide && cmp?.dir === 'up' && L(`, kal se ${rupees(cmp.gap)} zyada`, `, कल से ${rupees(cmp.gap)} ज़्यादा`, `, ${rupees(cmp.gap)} more than yesterday`)}</span></span>
              {!hide && week.filter(Boolean).length > 1 && <span className="wk" aria-hidden="true"><span>{week.map((v, i) => <i key={i} style={{ height: `${Math.max(6, (v / top) * 100)}%` }} />)}</span>{L('7 din', '7 दिन', '7 days')}</span>}
            </Tap>
            {bills > 0 && <dl className="hm-p">{split.map(([w, v]) => <div key={w}><dt>{w}</dt><dd>{hide ? '••' : rupees(v)}</dd></div>)}</dl>}</>}</div>
        {(h === undefined || (h && (+(h.brief.udhaar_total ?? 0) > 0 || (h.dena ?? 0) > 0))) && <div className="hm-l" aria-busy={!h}>
          <Tap onClick={() => navigate('/udhaar')}><span>{L('Lena hai', 'लेना है', 'To collect')}<Icon name="chev" size={20} /></span>{h ? <b>{hide ? '₹ ••' : rupees(+(h.brief.udhaar_total ?? 0))}</b> : <i className="vsk" />}</Tap>
          <Tap onClick={() => navigate('/suppliers')}><span>{L('Dena hai', 'देना है', 'To pay')}<Icon name="chev" size={20} /></span>{h ? <b>{hide ? '₹ ••' : h.dena == null ? '–' : rupees(h.dena)}</b> : <i className="vsk" />}</Tap>
        </div>}
        <Tiles list={[
          { word: L('Bill likhein', 'बिल लिखें', 'New bill'), to: '/bolo?manual=1', icon: 'bill' },
          { word: L('Paisa mila', 'पैसा मिला', 'Got paid'), to: '/udhaar?pay=1', icon: 'cash' },
          { word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock', icon: 'stockin' },
          { word: L('Order', 'ऑर्डर', 'Orders'), to: '/orders', icon: 'bag', n: fresh },
        ]} />
        <PlanStrip win={hide ? null : win} />
        <NetNote />
        <CheckList L={L} />
        {todo.length > 0 && <section>
          <h2 className="pl-sec">{L('Dhyan dein', 'ध्यान दें', 'Needs you')}</h2>
          <div className="vc">{todo.slice(0, 3).map((x) => (
            <Tap key={x.key} className="vrow need" onClick={() => navigate(x.to)}>
              <i><Icon name={x.icon} size={24} /></i>
              <span className="t"><b>{x.head}</b><span>{x.sub}</span></span><Icon name="chev" size={22} />
            </Tap>
          ))}</div>
        </section>}
        {h && <TodayBills rows={h.rows} bills={bills} hide={hide} />}
      </main>
      <BottomBar active="home" onMic={() => navigate('/bolo')} />
    </div>
  )
}

type Pay = '' | Row['pay']
/** Today's bills with a filter by payment. Home's own data holds only the last five, so on a busier day a filter asks the server for its own five. */
function TodayBills({ rows, bills, hide }: { rows: Row[]; bills: number; hide: boolean }) {
  const { t } = useT()
  const { L } = useL()
  const [pay, setPay] = useState<Pay>('')
  const [got, setGot] = useState<Row[] | null | undefined>(undefined)
  const all = bills <= rows.length // every bill of the day is already here
  useEffect(() => {
    if (!pay || all) return
    let on = true
    setGot(undefined)
    const { gte } = rangeInstants(periodOf('today'))
    swr<Row[]>(`v2:pay:${pay}:${gte}`, async () => {
      const { data, error } = await supabase.from('bills').select('id,total,pay,created_at,customers(name),bill_lines(name)').eq('status', 'saved').eq('pay', pay).gte('created_at', gte).order('created_at', { ascending: false }).limit(5)
      if (error) throw error
      return data as unknown as Row[]
    }, (v) => { if (on) setGot(v) }).catch(() => { if (on) setGot((v) => v ?? null) })
    return () => { on = false }
  }, [pay, all, rows])
  const show = !pay ? rows.slice(0, 5) : all ? rows.filter((b) => b.pay === pay) : got
  const words: Record<Row['pay'], string> = { cash: t('payCash'), upi: 'UPI', udhaar: t('udhaar') }
  return (
    <section>
      <h2 className="pl-sec">{L('Aaj ke bill', 'आज के बिल', "Today's bills")}</h2>
      {rows.length === 0
        ? <p className="hm-e">{L('Abhi koi bill nahi. Bolo dabayein aur saaman bolein.', 'अभी कोई बिल नहीं। बोलो दबाएँ और सामान बोलें।', 'No bills yet. Press Bolo and say the items.')}</p>
        : <><div className="vc">
          {rows.length > 1 && <div className="hm-f" role="group" aria-label={L('Kaise mila', 'कैसे मिला', 'Paid by')}>{(['', 'cash', 'upi', 'udhaar'] as Pay[]).map((p) => <Tap key={p} aria-pressed={pay === p} onClick={() => setPay(p)}>{p ? words[p] : L('Sab', 'सब', 'All')}</Tap>)}</div>}
          {show === undefined ? <i className="vsk" style={{ height: 68, margin: '8px 0' }} />
            : show === null ? <p className="hm-e">{t('netDown')}</p>
            : show.length === 0 ? <p className="hm-e">{L('Aaj aisa koi bill nahi.', 'आज ऐसा कोई बिल नहीं।', 'No such bills today.')}</p>
            : show.map((b) => {
              const n = b.bill_lines.map((l) => l.name)
              return <Tap key={b.id} className="vrow" onClick={() => navigate('/bill/' + b.id)}>
                <i className="pay"><Icon name={b.pay === 'udhaar' ? 'book' : b.pay === 'upi' ? 'qr' : 'cash'} size={24} /></i>
                <span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{clock(b.created_at)}{n.length ? `, ${keepSize(n[0])}${n.length > 1 ? ` +${n.length - 1}` : ''}` : ''}</span></span>
                <span className="a">{hide ? '••' : rupees(+b.total)}<small>{words[b.pay]}</small></span>
              </Tap>
            })}</div>
        {bills > 5 && <Tap className="btn quiet" onClick={() => navigate('/bill')}>{L('Saare bill dekhein', 'सारे बिल देखें', 'See all bills')}</Tap>}</>}
    </section>
  )
}
