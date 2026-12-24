import { lazy, Suspense, useEffect, useState } from 'react'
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
import { qtyText, useL } from '../screens/plus/common'
import { vsYesterday } from '../screens/v2/homeLogic'
import { useOrderCounts } from '../lib/orders'
import { itemName } from '../components/BillCard'
import { Pic } from './ItemArt'
import { Tiles } from './Tiles'
import { PlanStrip } from './PlanStrip'
import { useHome, type Row } from './homeData'
import { clock, keepSize } from '../lib/when'
import { ShopMark } from '../components/ShopMark'
import { markedAt, setMark } from '../lib/marks'
import { keptDraft } from '../voice/draft'
import { contacts, remindUrl, reminded } from '../lib/remind'

const HomeOrders = lazy(() => import('./HomeActs').then((m) => ({ default: m.HomeOrders })))

// Home, top to bottom, in the order an owner needs it: the shop's name and one search for everything; today's sum, written as on paper;
// the jobs done all day; everything that waits for the owner in one place; who owes; today's bills. Every number is the shop's own; an empty block is left out.
export function Home2() {
  const { t } = useT()
  const { L, lang } = useL()
  const { store } = useStore()
  const orders = useOrderCounts()
  const tools = useToolsToday()
  const { h, low, load } = useHome()

  const sales = h ? +h.sum.sales : 0, bills = h ? +h.sum.bills : 0, back = h ? +(h.sum.udhaar_collected ?? 0) : 0, now = new Date()
  const cmp = h ? vsYesterday(sales, +h.brief.yday.sales) : null
  const win = back > 0 ? { kind: 'collected' as const, rs: back } : cmp?.dir === 'up' ? { kind: 'sales' as const, rs: cmp.gap } : null
  const sum: [string, number][] = [[t('payCash'), +(h?.sum.cash ?? 0)], ['UPI', +(h?.sum.upi ?? 0)], [t('udhaar'), +(h?.sum.udhaar_given ?? 0)]]
  const owe = (h?.brief.collect ?? []).filter((c) => +c.balance > 0).slice(0, 3)
  const lena = +(h?.brief.udhaar_total ?? 0), dena = h?.dena
  const [kept] = useState(() => keptDraft('bill'))
  const [, redraw] = useState(0)
  const [who, setWho] = useState<Awaited<ReturnType<typeof contacts>>>(new Map())
  const oweIds = owe.map((c) => c.id).join()
  useEffect(() => { if (oweIds) contacts(oweIds.split(',')).then(setWho, () => {}) }, [oweIds])
  const lowNow = low.filter((i) => !markedAt('ordered', i.id))
  const waits = orders.new || orders.pack + orders.ready
  const people = (n: number) => L(`${n} grahak`, `${n} ग्राहक`, `${n} ${n === 1 ? 'customer' : 'customers'}`)

  const todo: { key: string; head: string; sub: string; to: string }[] = []
  if (kept) todo.push({ key: 'k', head: L('Adhoora bill poora karein', 'अधूरा बिल पूरा करें', 'Finish the open bill'), sub: [kept.draft.customerName, L(`${kept.lines.length} saaman`, `${kept.lines.length} सामान`, `${kept.lines.length} ${kept.lines.length === 1 ? 'item' : 'items'}`), kept.total > 0 && rupees(kept.total)].filter(Boolean).join(', '), to: '/bolo?manual=1' })
  if (tools.rates) todo.push({ key: 'r', head: L(`${tools.rates} saaman ka rate badla`, `${tools.rates} सामान का रेट बदला`, `Buying price changed on ${tools.rates}`), sub: L('Bechne ka daam dekh lein', 'बेचने का दाम देख लें', 'Check your selling price'), to: '/rate' })
  if (tools.asked) todo.push({ key: 'a', head: L(`${tools.asked} cheez mangi par nahi thi`, `${tools.asked} चीज़ माँगी पर नहीं थी`, `${tools.asked} asked for, not in shop`), sub: L('Dekhein kya rakhna chahiye', 'देखें क्या रखना चाहिए', 'See what to start keeping'), to: '/mangi' })
  const waiting = todo.length > 0 || lowNow.length > 0

  return (
    <div className="app">
      <main className="screen v2 has-bar hm">
        <header className="hm-top">
          <div className="hm-nm">
            {store?.logo_path && <ShopMark store={store} />}
            <h1>{store?.name}</h1>
            {waits > 0 && <Tap className="hm-ord" aria-label={L(`Online order: ${waits}`, `ऑनलाइन ऑर्डर: ${waits}`, `Online orders: ${waits}`)} onClick={() => navigate('/orders')}><Icon name="bag" size={22} />{waits} {L('order', 'ऑर्डर', waits === 1 ? 'order' : 'orders')}</Tap>}
          </div>
          <Tap className="hm-find" onClick={() => navigate('/dhoondo')}><Icon name="search" size={22} />{L('Grahak, saaman ya bill dhoondhein', 'ग्राहक, सामान या बिल ढूँढें', 'Search customers, items, bills')}</Tap>
        </header>
        {h === null
          ? <div className="vnote"><p>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</p><Tap className="btn outline s" onClick={load}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          : <section className="hm-day" aria-busy={!h}>
              <header className="hm-h"><h2>{L('Aaj', 'आज', 'Today')}<small>{now.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })}</small></h2>
                <Tap onClick={() => navigate('/hisaab')}>{h && bills ? L(`${bills} bill`, `${bills} बिल`, `${bills} ${bills === 1 ? 'bill' : 'bills'}`) : L('Hisaab', 'हिसाब', 'Report')}<Icon name="chev" size={18} /></Tap></header>
              <dl className="sum">
                {sum.map(([w, v]) => <div key={w}><dt>{w}</dt><dd>{h ? rupees(v) : <i className="vsk" />}</dd></div>)}
                <div className="tot"><dt>{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</dt><dd>{h ? rupees(sales) : <i className="vsk" />}</dd></div>
              </dl>
              {cmp && cmp.dir !== 'same' && <p>{cmp.dir === 'up' ? L(`Kal se ${rupees(cmp.gap)} zyada`, `कल से ${rupees(cmp.gap)} ज़्यादा`, `${rupees(cmp.gap)} more than yesterday`) : L(`Kal poore din ${rupees(+h!.brief.yday.sales)}`, `कल पूरे दिन ${rupees(+h!.brief.yday.sales)}`, `Yesterday, whole day: ${rupees(+h!.brief.yday.sales)}`)}</p>}
            </section>}
        <Tiles list={[
          { word: L('Bill likhein', 'बिल लिखें', 'New bill'), to: '/bolo?manual=1', icon: 'bill' },
          { word: L('Paisa mila', 'पैसा मिला', 'Got paid'), to: '/udhaar?pay=1', icon: 'cash' },
          { word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock', icon: 'stockin' },
          { word: L('Order', 'ऑर्डर', 'Orders'), to: '/orders', icon: 'bag', n: orders.new },
          { word: L('Parchi photo', 'पर्ची फ़ोटो', 'Bill photo'), to: '/receipt', icon: 'camera' },
          { word: L('Wapasi', 'वापसी', 'Returns'), to: '/wapas', icon: 'undo' },
          { word: L('Poochhein', 'पूछें', 'Ask'), to: '/poochho', icon: 'ask' },
          { word: L('Din band', 'दिन बंद', 'Close day'), to: '/galla', icon: 'close' },
        ]} />
        <PlanStrip win={win} />
        <NetNote />
        {orders.new > 0 && <Suspense fallback={null}><HomeOrders n={orders.new} /></Suspense>}
        <CheckList L={L} />
        {waiting && <section>
          <header className="hm-h"><h2>{L('Aaj ke kaam', 'आज के काम', 'To do today')}</h2></header>
          <div className="vc">
            {todo.map((x) => <Tap key={x.key} className="vrow" onClick={() => navigate(x.to)}><span className="t"><b>{x.head}</b><span>{x.sub}</span></span><Icon name="chev" size={20} /></Tap>)}
            {lowNow.slice(0, 3).map((i) => <div key={i.id} className="hm-act"><Tap className="vrow" onClick={() => navigate('/maal?f=low')}>
              <Pic i={i} size={40} /><span className="t"><b>{keepSize(itemName({ ...i, qty: 0, price: 0, amount: 0 }, lang))}</b><span>{i.stock > 0 ? L(`${qtyText(i.stock, i.unit)} bacha`, `${qtyText(i.stock, i.unit)} बचा`, `${qtyText(i.stock, i.unit)} left`) : L('Khatam', 'ख़त्म', 'Out of stock')}</span></span></Tap>
              <Tap className="btn s small outline" onClick={() => { setMark('ordered', i.id); redraw((n) => n + 1) }}>{L('Mangaya', 'मँगाया', 'Ordered')}</Tap></div>)}
            {lowNow.length > 3 && <Tap className="vrow" onClick={() => navigate('/maal?f=low')}><span className="t"><b>{L(`${lowNow.length - 3} aur saaman kam ya khatam`, `${lowNow.length - 3} और सामान कम या ख़त्म`, `${lowNow.length - 3} more running out`)}</b></span><Icon name="chev" size={20} /></Tap>}
          </div>
        </section>}
        {h && lena > 0 && <section>
          <header className="hm-h"><h2>{L('Lena hai', 'लेना है', 'To collect')}{h.owing ? <small>{people(h.owing)}</small> : null}</h2><Tap className="rs" onClick={() => navigate('/udhaar')}>{rupees(lena)}<Icon name="chev" size={18} /></Tap></header>
          <div className="vc">{owe.map((c) => { const w = who.get(c.id), sent = markedAt('remind', c.id); return <div key={c.id} className="hm-act"><Tap className="vrow" onClick={() => navigate('/udhaar/' + c.id)}>
            <span className="t"><b>{custLabel(c)}</b><span>{rupees(+c.balance)}{c.days ? L(`, ${c.days} din se`, `, ${c.days} दिन से`, `, ${c.days} ${c.days === 1 ? 'day' : 'days'}`) : L(', aaj ka', ', आज का', ', today')}</span></span></Tap>
            {w?.phone && <a className={`btn s small ${sent ? 'quiet' : 'outline'}`} href={remindUrl({ ...c, balance: +c.balance, ...w }, store?.name ?? '', lang)} target="_blank" rel="noreferrer" onClick={() => { reminded(c.id); redraw((n) => n + 1) }}><Icon name={sent ? 'tick' : 'wa'} size={20} />{sent ? L('Bheja', 'भेजा', 'Sent') : L('Yaad dilayein', 'याद दिलाएँ', 'Remind')}</a>}</div> })}</div>
        </section>}
        {h && (dena ?? 0) > 0 && <section><header className="hm-h only"><h2>{L('Dena hai', 'देना है', 'To pay')}{h.sups ? <small>{L(`${h.sups} supplier`, `${h.sups} सप्लायर`, `${h.sups} ${h.sups === 1 ? 'supplier' : 'suppliers'}`)}</small> : null}</h2><Tap className="rs" onClick={() => navigate('/suppliers')}>{rupees(dena!)}<Icon name="chev" size={18} /></Tap></header></section>}
        {h && <TodayBills rows={h.rows} bills={bills} />}
      </main>
      <BottomBar active="home" onMic={() => navigate('/bolo')} />
    </div>
  )
}

type Pay = '' | Row['pay']
/** Today's bills with a filter by payment. Home's own data holds only the last five, so on a busier day a filter asks the server for its own five. */
function TodayBills({ rows, bills }: { rows: Row[]; bills: number }) {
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
      <header className="hm-h"><h2>{L('Aaj ke bill', 'आज के बिल', "Today's bills")}</h2>{bills > 5 && <Tap onClick={() => navigate('/bill')}>{L('Sab', 'सब', 'All')} {bills}<Icon name="chev" size={18} /></Tap>}</header>
      {rows.length === 0
        ? <p className="hm-e">{L('Abhi koi bill nahi. Bolo dabayein aur saaman bolein.', 'अभी कोई बिल नहीं। बोलो दबाएँ और सामान बोलें।', 'No bills yet. Press Bolo and say the items.')}</p>
        : <><div className="vc">
          {rows.length > 1 && <div className="hm-f" role="group" aria-label={L('Kaise mila', 'कैसे मिला', 'Paid by')}>{(['', 'cash', 'upi', 'udhaar'] as Pay[]).map((p) => <Tap key={p} aria-pressed={pay === p} onClick={() => setPay(p)}>{p ? words[p] : L('Sab', 'सब', 'All')}</Tap>)}</div>}
          {show === undefined ? <i className="vsk" style={{ height: 68, margin: '8px 0' }} />
            : show === null ? <p className="hm-e">{t('netDown')}</p>
            : show.length === 0 ? <p className="hm-e">{L('Aaj aisa koi bill nahi.', 'आज ऐसा कोई बिल नहीं।', 'No such bills today.')}</p>
            : show.map((b) => {
              const n = b.bill_lines.map((l) => l.name), what = n.length ? `${keepSize(n[0])}${n.length > 1 ? ` +${n.length - 1}` : ''}` : ''
              return <Tap key={b.id} className="vrow" onClick={() => navigate('/bill/' + b.id)}>
                <span className="t"><b>{b.customers?.name ?? (n.length ? what : t('walkInShort'))}</b><span>{clock(b.created_at)}{b.customers && n.length ? `, ${what}` : ''}</span></span>
                <span className="a">{rupees(+b.total)}<small>{words[b.pay]}</small></span>
              </Tap>
            })}</div>
        </>}
    </section>
  )
}
