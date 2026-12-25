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
import { TOOLS, useL } from '../screens/plus/common'
import { vsYesterday, weekBars } from '../screens/v2/homeLogic'
import { useOrderCounts } from '../lib/orders'
import { Pic } from './ItemArt'
import { Crown, Tiles } from './Tiles'
import { PlanStrip } from './PlanStrip'
import { useHome, type Row } from './homeData'
import { clock, keepSize } from '../lib/when'
import { ShopMark } from '../components/ShopMark'
import { markedAt, setMark } from '../lib/marks'
import { keptDraft } from '../voice/draft'
import { contacts, remindUrl, reminded } from '../lib/remind'
import { usePlan } from '../lib/plan'
import { JUST_MS, justSaved, undoBill } from '../lib/undo'

const BellAsk = lazy(() => import('./HomeActs').then((m) => ({ default: m.BellAsk })))
const HomeOrders = lazy(() => import('./HomeActs').then((m) => ({ default: m.HomeOrders })))

/** A block of Home: its name, a way to the full page, then the content. */
function Block({ title, to, link, children }: { title: string; to: string; link: string; children: React.ReactNode }) {
  return <section><header className="hm-h"><h2>{title}</h2><Tap onClick={() => navigate(to)} aria-label={`${title}: ${link}`}>{link}<Icon name="chev" size={18} /></Tap></header>{children}</section>
}

// Home, top to bottom: the shop and one search for everything, today's money, lena / dena, the four things done all day, what waits (each job is finished right here),
// the plan, the week, today's bills. Every number is the shop's own; an empty block is left out.
export function Home2() {
  const { t } = useT()
  const { L, lang } = useL()
  const { store } = useStore()
  const orders = useOrderCounts()
  const tools = useToolsToday()
  const { h, low, load } = useHome()

  const sales = h ? +h.sum.sales : 0, bills = h ? +h.sum.bills : 0, now = new Date()
  const cmp = h ? vsYesterday(sales, +h.brief.yday.sales) : null
  const split: [string, number][] = h ? [[t('payCash'), +h.sum.cash], ['UPI', +h.sum.upi], [t('udhaar'), +h.sum.udhaar_given]] : []
  const week = weekBars(h?.week ?? [], now, sales), sold = week.days.filter((d) => d.sales > 0).length
  const lena = +(h?.brief.udhaar_total ?? 0), dena = h?.dena
  const [kept] = useState(() => keptDraft('bill'))
  const [, redraw] = useState(0)
  const { has } = usePlan()
  const [just, setJustNow] = useState(justSaved)
  const [undoing, setUndoing] = useState(false)
  useEffect(() => { if (just) { const id = setTimeout(() => setJustNow(null), JUST_MS - (Date.now() - just.at)); return () => clearTimeout(id) } }, [just])
  const [bar, setBar] = useState(6) // the day pressed in the 7 day bars; 6 = today
  // one khata to remind: quiet for a week, not reminded in the last 7 days; after the press it stays, ticked, until Home opens again
  const [asked, setAsked] = useState('')
  const due = (h?.brief.collect ?? []).find((c) => +c.balance > 0 && (c.days ?? 0) >= 7 && (c.id === asked || !(markedAt('remind', c.id) > Date.now() - 7 * 864e5)))
  const [who, setWho] = useState<Awaited<ReturnType<typeof contacts>>>(new Map())
  const dueId = due?.id
  useEffect(() => { if (dueId) contacts([dueId]).then(setWho, () => {}) }, [dueId])
  const dueAt = due && who.get(due.id)
  const lowNow = low.filter((i) => !markedAt('ordered', i.id)), out = lowNow.filter((i) => i.stock <= 0).length
  const waits = orders.new || orders.pack + orders.ready, bell = orders.new + orders.inbox

  const todo: { key: string; icon: string; head: string; sub: string; to: string }[] = []
  if (orders.pack) todo.push({ key: 'p', icon: 'box', head: L(`${orders.pack} order pack karne hain`, `${orders.pack} ऑर्डर पैक करने हैं`, `${orders.pack} ${orders.pack === 1 ? 'order' : 'orders'} to pack`), sub: L('Saaman nikaal lein', 'सामान निकाल लें', 'Get the items together'), to: '/orders' })
  if (orders.ready) todo.push({ key: 'd', icon: 'store', head: L(`${orders.ready} order taiyaar`, `${orders.ready} ऑर्डर तैयार`, `${orders.ready} ${orders.ready === 1 ? 'order' : 'orders'} ready`), sub: L('Grahak aaye to bill banayein', 'ग्राहक आए तो बिल बनाएँ', 'Make the bill when the customer comes'), to: '/orders' })
  if (tools.rates) todo.push({ key: 'r', icon: 'rate', head: L(`${tools.rates} saaman ka rate badla`, `${tools.rates} सामान का रेट बदला`, `Buying price changed on ${tools.rates}`), sub: L('Bechne ka daam dekh lein', 'बेचने का दाम देख लें', 'Check your selling price'), to: '/rate' })
  if (tools.asked) todo.push({ key: 'a', icon: 'asked', head: L(`${tools.asked} cheez mangi par nahi thi`, `${tools.asked} चीज़ माँगी पर नहीं थी`, `${tools.asked} asked for, not in shop`), sub: L('Dekhein kya rakhna chahiye', 'देखें क्या रखना चाहिए', 'See what to start keeping'), to: '/mangi' })
  const jobs = orders.new + (due && due.id !== asked ? 1 : 0) + (lowNow.length ? 1 : 0) + todo.length

  return (
    <div className="app">
      <main className="screen v2 has-bar hm">
        <header className="hm-id">
          <ShopMark store={store} />
          <h1>{store?.name}<small>{now.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })}</small></h1>
          <Tap className="hm-bell" aria-label={L(`Khabar: ${bell} nayi`, `ख़बर: ${bell} नई`, `Alerts: ${bell} new`)} onClick={() => navigate('/khabar')}><Icon name="bell" size={26} />{bell > 0 && <em className="new">{bell}</em>}</Tap>
        </header>
        {just ? <div className="hm-just" role="status"><b>{rupees(just.total)} {just.pay === 'udhaar' ? L('udhaar likha', 'उधार लिखा', 'on udhaar') : just.pay === 'upi' ? L('UPI se aaya', 'UPI से आया', 'by UPI') : L('cash aaya', 'कैश आया', 'in cash')}</b>
          <Tap className="btn s" disabled={undoing} onClick={async () => { setUndoing(true); if (await undoBill(just, t)) { setJustNow(null); load() } setUndoing(false) }}><Icon name="undo" size={20} />{t('undoBill')}</Tap></div>
        : <Tap className="hm-find" onClick={() => navigate('/dhoondo')}><Icon name="search" size={22} />{L('Grahak, saaman ya bill dhoondhein', 'ग्राहक, सामान या बिल ढूँढें', 'Search customers, items, bills')}</Tap>}
        {h === null
          ? <div className="vnote"><p>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</p><Tap className="btn outline s" onClick={load}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          : <section className="hm-money" aria-busy={!h}>
              <div className="hm-mh"><h2>{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</h2>
                <Tap className="hm-go" onClick={() => navigate('/hisaab')}>{h ? L(`${bills} bill`, `${bills} बिल`, `${bills} ${bills === 1 ? 'bill' : 'bills'}`) : L('Hisaab', 'हिसाब', 'Report')}<Icon name="chev" size={16} /></Tap></div>
              {!h ? <i className="vsk" style={{ width: 180, height: 44, margin: '4px 0' }} /> : <b className="vbig">{rupees(sales)}</b>}
              {cmp && cmp.dir !== 'same' && <p>{cmp.dir === 'up' ? <><Icon name="up" size={16} />{L(`Kal se ${rupees(cmp.gap)} zyada`, `कल से ${rupees(cmp.gap)} ज़्यादा`, `${rupees(cmp.gap)} more than yesterday`)}</> : L(`Kal poore din ${rupees(+h!.brief.yday.sales)}`, `कल पूरे दिन ${rupees(+h!.brief.yday.sales)}`, `Yesterday, whole day: ${rupees(+h!.brief.yday.sales)}`)}</p>}
              {(!h || bills > 0) && <dl className="hm-p">{(h ? split : [[t('payCash'), 0], ['UPI', 0], [t('udhaar'), 0]] as [string, number][]).map(([w, v], i) => { const pc = sales > 0 ? Math.round((v / sales) * 100) : 0; return (
                <div key={w}><i aria-hidden="true" style={{ width: `${pc}%` }} /><dt><Icon name={['cash', 'qr', 'book'][i]} size={22} />{w}</dt><dd>{h ? <>{pc > 0 && pc < 100 && <small>{pc}%</small>}{rupees(v)}</> : '–'}</dd></div>) })}</dl>}
            </section>}
        {(h === undefined || (h && (lena > 0 || (dena ?? 0) > 0))) && <div className="hm-l" aria-busy={!h}>
          <Tap onClick={() => navigate('/udhaar')}><span>{L('Lena hai', 'लेना है', 'To collect')}<Icon name="chev" size={18} /></span>{h ? <><b>{rupees(lena)}</b><small>{h.owing ? L(`${h.owing} grahak`, `${h.owing} ग्राहक`, `${h.owing} ${h.owing === 1 ? 'customer' : 'customers'}`) : '\u00a0'}</small></> : <i className="vsk" />}</Tap>
          <Tap onClick={() => navigate('/suppliers')}><span>{L('Dena hai', 'देना है', 'To pay')}<Icon name="chev" size={18} /></span>{h ? <><b>{dena == null ? '–' : rupees(dena)}</b><small>{h.sups ? L(`${h.sups} supplier`, `${h.sups} सप्लायर`, `${h.sups} ${h.sups === 1 ? 'supplier' : 'suppliers'}`) : '\u00a0'}</small></> : <i className="vsk" />}</Tap>
        </div>}
        {kept && <Tap className="hm-kept" onClick={() => navigate('/bolo?manual=1')}><Icon name="bill" size={24} /><span className="t"><b>{L('Adhoora bill', 'अधूरा बिल', 'Unfinished bill')}</b><span>{kept.draft.customerName ? kept.draft.customerName + ', ' : ''}{L(`${kept.lines.length} saaman`, `${kept.lines.length} सामान`, `${kept.lines.length} ${kept.lines.length === 1 ? 'item' : 'items'}`)}{kept.total > 0 ? `, ${rupees(kept.total)}` : ''}</span></span><b>{L('Poora karein', 'पूरा करें', 'Finish')}</b></Tap>}
        <Tiles list={[
          { word: L('Bill likhein', 'बिल लिखें', 'New bill'), to: '/bolo?manual=1', icon: 'bill' },
          { word: L('Order', 'ऑर्डर', 'Orders'), to: '/orders', icon: 'bag', n: waits },
          { word: L('Paisa mila', 'पैसा मिला', 'Got paid'), to: '/udhaar?pay=1', icon: 'cash' },
          { word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock', icon: 'stockin' },
        ]} />
        <NetNote />
        {h && <Suspense fallback={null}><BellAsk /></Suspense>}
        {(jobs > 0 || due) && <section className="hm-jobs">
          <header className="hm-h"><h2>{L('Abhi karna hai', 'अभी करना है', 'To do now')}{jobs > 0 && <em>{jobs}</em>}</h2></header>
          <div className="vc">
            {orders.new > 0 && <Suspense fallback={null}><HomeOrders n={orders.new} /></Suspense>}
            {due && <article className="hm-j">
              <Tap className="hm-jt" onClick={() => navigate('/udhaar/' + due.id)}>
                <span className="t"><b>{custLabel(due)}</b><span>{L(`${due.days} din se udhaar baaki`, `${due.days} दिन से उधार बाकी`, `Due for ${due.days} days`)}</span></span><strong>{rupees(+due.balance)}</strong>
              </Tap>
              <div className="hm-ja">{due.id === asked ? <p role="status"><Icon name="tick" size={22} />{L('Yaad dila diya', 'याद दिला दिया', 'Reminder sent')}</p>
                : dueAt?.phone ? <a className="btn vo" href={remindUrl({ ...due, balance: +due.balance, ...dueAt }, store?.name ?? '', lang)} target="_blank" rel="noreferrer" onClick={() => { reminded(due.id); setAsked(due.id) }}><Icon name="wa" size={24} />{L('WhatsApp par yaad dilayein', 'WhatsApp पर याद दिलाएँ', 'Remind on WhatsApp')}</a>
                : <Tap className="btn vo" onClick={() => navigate('/udhaar/' + due.id)}><Icon name="book" size={24} />{L('Khata dekhein', 'खाता देखें', 'Open khata')}</Tap>}</div>
            </article>}
            {lowNow.length > 0 && <article className="hm-j">
              <Tap className="hm-jt" onClick={() => navigate('/maal?f=low')}>
                <span className="t"><b>{L(`${lowNow.length} saaman mangwana hai`, `${lowNow.length} सामान मँगवाना है`, `${lowNow.length} ${lowNow.length === 1 ? 'item' : 'items'} to order`)}</b><span>{[out ? L(`${out} khatam`, `${out} ख़त्म`, `${out} out`) : '', lowNow.length > out ? L(`${lowNow.length - out} kam`, `${lowNow.length - out} कम`, `${lowNow.length - out} low`) : ''].filter(Boolean).join(', ')}</span></span>
                <span className="hm-ps">{lowNow.slice(0, 3).map((i) => <Pic key={i.id} i={i} size={32} />)}</span>
              </Tap>
              <div className="hm-ja">
                <Tap className="btn outline" onClick={() => navigate('/maal?f=low')}>{L('List dekhein', 'लिस्ट देखें', 'See list')}</Tap>
                {has('order_list')
                  ? <Tap className="btn vo" onClick={() => navigate('/mangwana')}><Icon name="wa" size={24} />{L('Mangayein', 'मँगाएँ', 'Order')}</Tap>
                  : <Tap className="btn vo" onClick={() => { lowNow.forEach((i) => setMark('ordered', i.id)); redraw((n) => n + 1) }}><Icon name="tick" size={22} />{L('Manga liya', 'मँगा लिया', 'Ordered')}</Tap>}
              </div>
            </article>}
            {todo.map((x) => (
              <Tap key={x.key} className="vrow need" onClick={() => navigate(x.to)}>
                <i><Icon name={x.icon} size={24} /></i>
                <span className="t"><b>{x.head}{TOOLS.some((k) => k.path === x.to) && <Crown />}</b><span>{x.sub}</span></span><Icon name="chev" size={18} />
              </Tap>
            ))}
          </div>
        </section>}
        <PlanStrip />
        <CheckList L={L} />
        {h && sold > 1 && <Block title={L('7 din ki bikri', '7 दिन की बिक्री', 'Sales, 7 days')} to="/hisaab" link={L('Hisaab', 'हिसाब', 'Report')}>
          <div className="vc hm-w">
            <dl><div role="status"><dt>{bar === 6 ? L('Aaj', 'आज', 'Today') : new Date(week.days[bar].day + 'T06:00:00Z').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' })}</dt><dd>{rupees(week.days[bar].sales)}</dd></div><div><dt>{L('Kul 7 din', 'कुल 7 दिन', 'All 7 days')}</dt><dd>{rupees(week.total)}</dd></div></dl>
            <ol onPointerMove={(e) => { if (e.pressure > 0) { const r = e.currentTarget.getBoundingClientRect(); setBar(Math.min(6, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 7)))) } }}>{week.days.map((d, i) => <li key={d.day} className={i === bar ? 'now' : ''}><Tap aria-pressed={i === bar} aria-label={`${d.day}: ${rupees(d.sales)}`} onClick={() => setBar(i)}>
              <i style={{ height: `${d.sales ? Math.max(4, (d.sales / week.max) * 72) : 2}px` }} />
              <span>{new Date(d.day + 'T06:00:00Z').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' })}</span></Tap></li>)}</ol>
          </div>
        </Block>}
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
              const n = b.bill_lines.map((l) => l.name)
              return <Tap key={b.id} className="vrow" onClick={() => navigate('/bill/' + b.id)}>
                <i className="pay"><Icon name={b.pay === 'udhaar' ? 'book' : b.pay === 'upi' ? 'qr' : 'cash'} size={24} /></i>
                <span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{clock(b.created_at)}{n.length ? `, ${keepSize(n[0])}${n.length > 1 ? ` +${n.length - 1}` : ''}` : ''}</span></span>
                <span className="a">{rupees(+b.total)}<small>{words[b.pay]}</small></span>
              </Tap>
            })}</div>
        </>}
    </section>
  )
}
