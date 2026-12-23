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
import { vsYesterday, weekBars } from '../screens/v2/homeLogic'
import { useOrderCounts } from '../lib/orders'
import { itemName } from '../components/BillCard'
import { Pic } from './ItemArt'
import { Tiles } from './Tiles'
import { PlanStrip } from './PlanStrip'
import { useHome, type Row } from './homeData'
import { clock, keepSize } from '../lib/when'
import { logoUrl } from '../lib/logo'
import { markedAt, setMark } from '../lib/marks'
import { keptDraft } from '../voice/draft'
import { contacts, remindUrl, reminded } from '../lib/remind'

const HomeOrders = lazy(() => import('./HomeActs').then((m) => ({ default: m.HomeOrders })))

/** A block of Home: its name, a way to the full page, then the content. */
function Block({ title, to, link, children }: { title: string; to: string; link: string; children: React.ReactNode }) {
  return <section><header className="hm-h"><h2>{title}</h2><Tap onClick={() => navigate(to)} aria-label={`${title}: ${link}`}>{link}<Icon name="chev" size={18} /></Tap></header>{children}</section>
}

// Home, top to bottom: the shop and one search for everything, today's money, lena / dena, the jobs done all day, the plan, what waits (orders, small notices),
// the week, who owes, what is running out, what sells, today's bills. Every number is the shop's own; an empty block is left out.
export function Home2() {
  const { t } = useT()
  const { L, lang } = useL()
  const { store } = useStore()
  const orders = useOrderCounts()
  const tools = useToolsToday()
  const { h, low, load, hide, flip } = useHome()
  const rs = (n: number) => (hide ? '₹ ••' : rupees(n))

  const sales = h ? +h.sum.sales : 0, bills = h ? +h.sum.bills : 0, back = h ? +(h.sum.udhaar_collected ?? 0) : 0, now = new Date()
  const cmp = h ? vsYesterday(sales, +h.brief.yday.sales) : null
  const win = back > 0 ? { kind: 'collected' as const, rs: back } : cmp?.dir === 'up' ? { kind: 'sales' as const, rs: cmp.gap } : null
  const split: [string, number][] = h ? [[t('payCash'), +h.sum.cash], ['UPI', +h.sum.upi], [t('udhaar'), +h.sum.udhaar_given]] : []
  const week = weekBars(h?.week ?? [], now, sales), sold = week.days.filter((d) => d.sales > 0).length
  const owe = (h?.brief.collect ?? []).filter((c) => +c.balance > 0).slice(0, 3)
  const lena = +(h?.brief.udhaar_total ?? 0), dena = h?.dena
  const all = L('Sab', 'सब', 'All')
  const [kept] = useState(() => keptDraft('bill'))
  const [, redraw] = useState(0)
  const [who, setWho] = useState<Awaited<ReturnType<typeof contacts>>>(new Map())
  const oweIds = owe.map((c) => c.id).join()
  useEffect(() => { if (oweIds) contacts(oweIds.split(',')).then(setWho, () => {}) }, [oweIds])
  const lowNow = low.filter((i) => !markedAt('ordered', i.id))
  const waits = orders.new || orders.pack + orders.ready

  const todo: { key: string; icon: string; head: string; sub: string; to: string }[] = []
  if (tools.rates) todo.push({ key: 'r', icon: 'rate', head: L(`${tools.rates} saaman ka rate badla`, `${tools.rates} सामान का रेट बदला`, `Buying price changed on ${tools.rates}`), sub: L('Bechne ka daam dekh lein', 'बेचने का दाम देख लें', 'Check your selling price'), to: '/rate' })
  if (tools.asked) todo.push({ key: 'a', icon: 'asked', head: L(`${tools.asked} cheez mangi par nahi thi`, `${tools.asked} चीज़ माँगी पर नहीं थी`, `${tools.asked} asked for, not in shop`), sub: L('Dekhein kya rakhna chahiye', 'देखें क्या रखना चाहिए', 'See what to start keeping'), to: '/mangi' })

  return (
    <div className="app">
      <main className="screen v2 has-bar hm">
        <header className="hm-id">
          {store?.logo_path ? <img src={logoUrl(store.logo_path)} alt="" width={48} height={48} /> : <i aria-hidden="true">{(Array.from(store?.name?.trim() ?? '')[0] ?? '').toUpperCase()}</i>}
          <h1>{store?.name}<small>{now.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })}</small></h1>
          <Tap className="hm-bell" aria-label={L(`Online order: ${waits}`, `ऑनलाइन ऑर्डर: ${waits}`, `Online orders: ${waits}`)} onClick={() => navigate('/orders')}><Icon name="bell" size={26} />{waits > 0 && <em className={orders.new ? 'new' : ''}>{waits}</em>}</Tap>
        </header>
        <Tap className="hm-find" onClick={() => navigate('/dhoondo')}><Icon name="search" size={22} />{L('Grahak, saaman ya bill dhoondhein', 'ग्राहक, सामान या बिल ढूँढें', 'Search customers, items, bills')}</Tap>
        {h === null
          ? <div className="vnote"><p>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</p><Tap className="btn outline s" onClick={load}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          : <section className="hm-money" aria-busy={!h}>
              <div className="hm-mh"><h2>{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</h2>
                <Tap className="hm-eye" aria-pressed={hide} aria-label={hide ? L('Bikri dikhayein', 'बिक्री दिखाएँ', 'Show sales') : L('Bikri chhupayein', 'बिक्री छुपाएँ', 'Hide sales')} onClick={flip}><Icon name={hide ? 'eyeOff' : 'eye'} size={20} /></Tap>
                <Tap className="hm-go" onClick={() => navigate('/hisaab')}>{h ? L(`${bills} bill`, `${bills} बिल`, `${bills} ${bills === 1 ? 'bill' : 'bills'}`) : L('Hisaab', 'हिसाब', 'Report')}<Icon name="chev" size={16} /></Tap></div>
              {!h ? <i className="vsk" style={{ width: 180, height: 44, margin: '4px 0' }} /> : <b className="vbig">{hide ? '₹ ••••' : rupees(sales)}</b>}
              {!hide && cmp && cmp.dir !== 'same' && <p>{cmp.dir === 'up' ? <><Icon name="up" size={16} />{L(`Kal se ${rupees(cmp.gap)} zyada`, `कल से ${rupees(cmp.gap)} ज़्यादा`, `${rupees(cmp.gap)} more than yesterday`)}</> : L(`Kal poore din ${rupees(+h!.brief.yday.sales)}`, `कल पूरे दिन ${rupees(+h!.brief.yday.sales)}`, `Yesterday, whole day: ${rupees(+h!.brief.yday.sales)}`)}</p>}
              {(!h || bills > 0) && <dl className="hm-p">{(h ? split : [[t('payCash'), 0], ['UPI', 0], [t('udhaar'), 0]] as [string, number][]).map(([w, v]) => <div key={w}><dt>{w}</dt><dd>{h ? rs(v) : '–'}</dd></div>)}</dl>}
            </section>}
        {(h === undefined || (h && (lena > 0 || (dena ?? 0) > 0))) && <div className="hm-l" aria-busy={!h}>
          <Tap onClick={() => navigate('/udhaar')}><span>{L('Lena hai', 'लेना है', 'To collect')}<Icon name="chev" size={18} /></span>{h ? <><b>{rs(lena)}</b><small>{h.owing ? L(`${h.owing} grahak`, `${h.owing} ग्राहक`, `${h.owing} ${h.owing === 1 ? 'customer' : 'customers'}`) : '\u00a0'}</small></> : <i className="vsk" />}</Tap>
          <Tap onClick={() => navigate('/suppliers')}><span>{L('Dena hai', 'देना है', 'To pay')}<Icon name="chev" size={18} /></span>{h ? <><b>{dena == null ? '–' : rs(dena)}</b><small>{h.sups ? L(`${h.sups} supplier`, `${h.sups} सप्लायर`, `${h.sups} ${h.sups === 1 ? 'supplier' : 'suppliers'}`) : '\u00a0'}</small></> : <i className="vsk" />}</Tap>
        </div>}
        {kept && <Tap className="hm-kept" onClick={() => navigate('/bolo?manual=1')}><Icon name="bill" size={24} /><span className="t"><b>{L('Adhoora bill', 'अधूरा बिल', 'Unfinished bill')}</b><span>{kept.draft.customerName ? kept.draft.customerName + ', ' : ''}{L(`${kept.lines.length} saaman`, `${kept.lines.length} सामान`, `${kept.lines.length} ${kept.lines.length === 1 ? 'item' : 'items'}`)}{kept.total > 0 && !hide ? `, ${rupees(kept.total)}` : ''}</span></span><b>{L('Poora karein', 'पूरा करें', 'Finish')}</b></Tap>}
        <PlanStrip win={hide ? null : win} />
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
        <NetNote />
        {orders.new > 0 && <Suspense fallback={null}><HomeOrders n={orders.new} /></Suspense>}
        <CheckList L={L} />
        {todo.length > 0 && <section>
          <header className="hm-h"><h2>{L('Dhyan dein', 'ध्यान दें', 'Needs you')}</h2></header>
          <div className="vc">{todo.map((x) => (
            <Tap key={x.key} className="vrow need" onClick={() => navigate(x.to)}>
              <i><Icon name={x.icon} size={24} /></i>
              <span className="t"><b>{x.head}</b><span>{x.sub}</span></span><Icon name="chev" size={18} />
            </Tap>
          ))}</div>
        </section>}
        {h && !hide && sold > 1 && <Block title={L('7 din ki bikri', '7 दिन की बिक्री', 'Sales, 7 days')} to="/hisaab" link={L('Hisaab', 'हिसाब', 'Report')}>
          <div className="vc hm-w">
            <dl><div><dt>{L('Kul', 'कुल', 'Total')}</dt><dd>{rupees(week.total)}</dd></div><div><dt>{L('Roz ka ausat', 'रोज़ का औसत', 'Average a day')}</dt><dd>{rupees(week.total / sold)}</dd></div></dl>
            <ol>{week.days.map((d) => <li key={d.day} className={d.today ? 'now' : ''}>
              <i style={{ height: `${d.sales ? Math.max(4, (d.sales / week.max) * 72) : 2}px` }} />
              <span aria-label={`${d.day}: ${rupees(d.sales)}`}>{new Date(d.day + 'T06:00:00Z').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' })}</span></li>)}</ol>
          </div>
        </Block>}
        {owe.length > 0 && <Block title={L('Udhaar lena hai', 'उधार लेना है', 'Udhaar to collect')} to="/udhaar" link={all}>
          <div className="vc">{owe.map((c) => { const w = who.get(c.id), sent = markedAt('remind', c.id); return <div key={c.id} className="hm-act"><Tap className="vrow" onClick={() => navigate('/udhaar/' + c.id)}>
            <i className="vav" aria-hidden="true">{c.name.trim().slice(0, 1).toUpperCase()}</i>
            <span className="t"><b>{custLabel(c)}</b><span>{rs(+c.balance)}{c.days ? L(`, ${c.days} din se`, `, ${c.days} दिन से`, `, ${c.days} ${c.days === 1 ? 'day' : 'days'}`) : L(', aaj ka', ', आज का', ', today')}</span></span></Tap>
            {w?.phone && <a className={`btn s small ${sent ? 'quiet' : 'outline'}`} href={remindUrl({ ...c, balance: +c.balance, ...w }, store?.name ?? '', lang)} target="_blank" rel="noreferrer" onClick={() => { reminded(c.id); redraw((n) => n + 1) }}><Icon name={sent ? 'tick' : 'wa'} size={20} />{sent ? L('Bheja', 'भेजा', 'Sent') : L('Yaad', 'याद', 'Remind')}</a>}</div> })}</div>
        </Block>}
        {lowNow.length > 0 && <Block title={L('Khatam ya kam', 'ख़त्म या कम', 'Out or low')} to="/maal?f=low" link={low.length > 3 ? `${all} ${low.length}` : all}>
          <div className="vc">{lowNow.slice(0, 3).map((i) => <div key={i.id} className="hm-act"><Tap className="vrow" onClick={() => navigate('/maal?f=low')}>
            <Pic i={i} size={36} /><span className="t"><b>{keepSize(itemName({ ...i, qty: 0, price: 0, amount: 0 }, lang))}</b><span>{i.stock > 0 ? L(`${qtyText(i.stock, i.unit)} bacha`, `${qtyText(i.stock, i.unit)} बचा`, `${qtyText(i.stock, i.unit)} left`) : L('Khatam', 'ख़त्म', 'Out of stock')}</span></span></Tap>
            <Tap className="btn s small outline" onClick={() => { setMark('ordered', i.id); redraw((n) => n + 1) }}>{L('Mangaya', 'मँगाया', 'Ordered')}</Tap></div>)}</div>
        </Block>}
        {h && !hide && (h.best?.length ?? 0) > 1 && <Block title={L('Sabse zyada bika', 'सबसे ज़्यादा बिका', 'Best sellers')} to="/hisaab" link={L('7 din', '7 दिन', '7 days')}>
          <div className="vc hm-b">{h.best!.map((x) => <div key={x.name + x.unit} className="vrow"><span className="t"><b>{keepSize(x.name)}</b><span>{qtyText(+x.qty, x.unit)}</span></span><span className="a">{rupees(+x.amount)}</span></div>)}</div>
        </Block>}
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
      <header className="hm-h"><h2>{L('Aaj ke bill', 'आज के बिल', "Today's bills")}</h2>{bills > 5 && <Tap onClick={() => navigate('/bill')}>{L('Sab', 'सब', 'All')} {bills}<Icon name="chev" size={18} /></Tap>}</header>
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
        </>}
    </section>
  )
}
