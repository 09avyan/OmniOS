import { useCallback, useEffect, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import '@fontsource/martel-sans/latin-400.css'
import '@fontsource/martel-sans/devanagari-400.css'
import '@fontsource/martel-sans/latin-600.css'
import '@fontsource/martel-sans/devanagari-600.css'
import '@fontsource/martel-sans/latin-800.css'
import '@fontsource/martel-sans/devanagari-800.css'
import './home.css'
import { useT, rupees } from '../../lib/i18n'
import type { Lang } from '../../lib/i18n'
import { useStore } from '../../lib/store'
import { supabase } from '../../lib/supabase'
import { swr } from '../../lib/swr'
import { navigate } from '../../lib/router'
import { useQueued } from '../../lib/offlineQueue'
import { custLabel, loadShop } from '../../lib/shop'
import { Tap } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { useNewOrders } from '../Orders'
import { istDay, vsYesterday, weekBars } from './homeLogic'
import type { DayPt } from './homeLogic'

// v2 Home (SPEC-v2-home.md): every part of the shop on one screen, real data only.
// Taps open today's working screens until each one is redone for v2.

type Sum = { sales: number; bills: number; cash: number; upi: number; udhaar_given: number; udhaar_collected: number }
type Debtor = { id: string; name: string; tag: string | null; phone: string | null; share_token: string; balance: number; days: number | null }
type Brief = {
  yday: { sales: number; bills: number }
  udhaar_total: number
  collect: Debtor[]
  check_done: boolean
  check: { id: string; name: string; name_hi: string | null }[]
}
type Low = { name: string; unit: string; stock: number; days_left: number | null }
type Sup = { id: string; name: string; due: number }
type Row = { id: string; total: number; pay: 'cash' | 'upi' | 'udhaar'; created_at: string; customers: { name: string } | null; bill_lines: { name: string }[] }
// undefined = loading, null = could not load
type Slot<T> = T | null | undefined
type Say = (hg: string, hi: string, en: string) => string
type T = ReturnType<typeof useT>['t']

const GREEN = '#3F6A35'
const pickL = (lang: Lang): Say => (hg, hi, en) => (lang === 'en' ? en : lang === 'hi' ? hi : hg)
const clock = (s: string) => new Date(s).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
const num = (n: number) => n.toLocaleString('en-IN')
const qty = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '')).replace('-', '\u2212')
const DAYS_HG = ['Ravivaar', 'Somvaar', 'Mangalvaar', 'Budhvaar', 'Guruvaar', 'Shukravaar', 'Shanivaar']

function dateLine(lang: Lang, now: Date) {
  const tz = { timeZone: 'Asia/Kolkata' } as const
  if (lang === 'hi') return now.toLocaleDateString('hi-IN', { ...tz, weekday: 'long', day: 'numeric', month: 'long' })
  if (lang === 'en') return now.toLocaleDateString('en-IN', { ...tz, weekday: 'long', day: 'numeric', month: 'long' })
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(now.toLocaleDateString('en-US', { ...tz, weekday: 'short' }))
  return `${DAYS_HG[wd] ?? ''}, ${now.toLocaleDateString('en-IN', { ...tz, day: 'numeric', month: 'long' })}`
}
const dayMonth = (iso: string, lang: Lang) => new Date(iso + 'T12:00:00+05:30').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })

function useOnline() {
  const [on, setOn] = useState(navigator.onLine)
  useEffect(() => {
    const u = () => setOn(true), d = () => setOn(false)
    window.addEventListener('online', u); window.addEventListener('offline', d)
    return () => { window.removeEventListener('online', u); window.removeEventListener('offline', d) }
  }, [])
  return on
}

// the phone's status bar matches the green header while this screen is open
function useStatusBar(color: string) {
  useEffect(() => {
    const m = document.querySelector('meta[name="theme-color"]')
    const old = m?.getAttribute('content')
    m?.setAttribute('content', color)
    return () => { if (m && old) m.setAttribute('content', old) }
  }, [color])
}

function waLink(d: Debtor, template: string) {
  const text = template.replace('{x}', rupees(+d.balance)).replace('{link}', `${location.origin}/k/${d.share_token}`)
  const p = (d.phone ?? '').replace(/\D/g, '')
  return `https://wa.me/${p ? (p.length === 10 ? '91' + p : p) : ''}?text=${encodeURIComponent(text)}`
}

async function rpc<R>(fn: string, args?: Record<string, unknown>) {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw error
  return data as R
}

export function HomeV2() {
  const { t, lang } = useT()
  const L = pickL(lang)
  const { store } = useStore()
  const online = useOnline()
  const queued = useQueued()
  const newOrders = useNewOrders()
  const [now] = useState(() => new Date())
  const [sum, setSum] = useState<Slot<Sum>>(undefined)
  const [brief, setBrief] = useState<Slot<Brief>>(undefined)
  const [series, setSeries] = useState<Slot<DayPt[]>>(undefined)
  const [owing, setOwing] = useState<Slot<number>>(undefined)
  const [low, setLow] = useState<Slot<Low[]>>(undefined)
  const [sups, setSups] = useState<Slot<Sup[]>>(undefined)
  const [rows, setRows] = useState<Slot<Row[]>>(undefined)
  useStatusBar(GREEN)

  const load = useCallback(() => {
    const today = new Date(), day = istDay(today)
    const start = new Date(day + 'T00:00:00+05:30').toISOString()
    // Each part loads on its own. A failed refresh keeps the copy already on screen (offline);
    // only a part with nothing to show says it did not load. Day-scoped parts are cached per IST day,
    // so yesterday's numbers never show as today's.
    const keep = <V,>(set: Dispatch<SetStateAction<Slot<V>>>) => () => set((v) => v ?? null)
    swr(`v2:sum:${day}`, async () => {
      const d = await rpc<Record<string, number>>('today_summary')
      return { sales: +d.sales, bills: +d.bills, cash: +(d.cash ?? 0), upi: +(d.upi ?? 0), udhaar_given: +(d.udhaar_given ?? 0), udhaar_collected: +(d.udhaar_collected ?? 0) }
    }, setSum).catch(keep(setSum))
    swr(`v2:brief:${day}`, () => rpc<Brief>('briefing'), setBrief).catch(keep(setBrief))
    swr(`v2:week:${day}`, async () => ((await rpc<DayPt[]>('day_series', { p_from: istDay(today, -6), p_to: istDay(today) })) ?? []).map((p) => ({ day: p.day, sales: +p.sales, bills: +p.bills })), setSeries).catch(keep(setSeries))
    swr('v2:owing', async () => {
      const { count, error } = await supabase.from('customer_balances').select('id', { count: 'exact', head: true }).gt('balance', 0)
      if (error || count == null) throw error ?? new Error('no count')
      return count
    }, setOwing).catch(keep(setOwing))
    swr('v2:low', async () => ((await rpc<Low[]>('ask_low_stock', { p_limit: 3 })) ?? []).map((x) => ({ ...x, stock: +x.stock })), setLow).catch(keep(setLow))
    swr('v2:sups', async () => {
      const { data, error } = await supabase.from('supplier_balances').select('id,name,due').gt('due', 0).order('due', { ascending: false }).limit(3)
      if (error) throw error
      return ((data ?? []) as Sup[]).map((s) => ({ ...s, due: +s.due }))
    }, setSups).catch(keep(setSups))
    swr(`v2:rows:${day}`, async () => {
      const { data, error } = await supabase.from('bills').select('id,total,pay,created_at,customers(name),bill_lines(name)')
        .eq('status', 'saved').gte('created_at', start).order('created_at', { ascending: false }).limit(5)
      if (error) throw error
      return (data ?? []) as unknown as Row[]
    }, setRows).catch(keep(setRows))
  }, [])
  useEffect(() => { load() }, [load])
  // warm the voice flow after first paint, like the live Home
  useEffect(() => { const id = setTimeout(() => { void import('../Voice'); void loadShop().catch(() => {}) }, 1200); return () => clearTimeout(id) }, [])

  return (
    <div className="nh">
      <header className="nh-head">
        <div className="nh-top">
          <span className="nh-date">{dateLine(lang, now)}</span>
          <Tap className="nh-hb" onClick={() => navigate('/dukaan')}><Icon name="qr" size={24} />QR</Tap>
          <Tap className="nh-hb" onClick={() => navigate('/settings')}><Icon name="gear" size={24} />{t('settings')}</Tap>
        </div>
        <h1 className="nh-name">{store?.name}</h1>
        <Today L={L} lang={lang} sum={sum} yday={brief ? brief.yday : brief} series={series} now={now} onRetry={load} />
      </header>

      <main className="nh-body">
        {(!online || queued > 0) && (
          <div className="nh-note" role="status">
            <Icon name="cloudOff" size={26} />
            <span>
              {!online && L('Net nahi hai. Bill phir bhi banenge, net aate hi jud jayenge.', 'नेट नहीं है। बिल फिर भी बनेंगे, नेट आते ही जुड़ जाएँगे।', 'No internet. Bills still save and sync when it is back.')}
              {queued > 0 && <b>{' '}{L(`${queued} bill judna baaki.`, `${queued} बिल जुड़ने बाकी।`, `${queued} ${queued === 1 ? 'bill' : 'bills'} waiting to sync.`)}</b>}
            </span>
          </div>
        )}

        {newOrders > 0 && (
          <Tap className="nh-orders" onClick={() => navigate('/orders')}>
            <i className="nh-tile or"><Icon name="bag" size={26} /></i>
            <span className="nh-t"><b>{L(newOrders === 1 ? `1 naya online order` : `${newOrders} naye online order`, newOrders === 1 ? '1 नया ऑनलाइन ऑर्डर' : `${newOrders} नए ऑनलाइन ऑर्डर`, `${newOrders} new online ${newOrders === 1 ? 'order' : 'orders'}`)}</b><span>{L('Dekhein aur pack karein', 'देखें और पैक करें', 'Open and pack')}</span></span>
            <Icon name="chev" size={24} />
          </Tap>
        )}

        <Actions L={L} />
        <Udhaar L={L} brief={brief} owing={owing} givenToday={sum ? sum.udhaar_given : 0} collectedToday={sum ? sum.udhaar_collected : 0} waMsg={t('waRemind')} />
        <Maal L={L} lang={lang} low={low} brief={brief} sups={sups} />
        <Bills L={L} t={t} rows={rows} count={sum ? sum.bills : null} />
        <More L={L} t={t} />
      </main>

      <Dock L={L} t={t} />
    </div>
  )
}

/* ---------- header: today's money and the last 7 days ---------- */

function Today({ L, lang, sum, yday, series, now, onRetry }: { L: Say; lang: Lang; sum: Slot<Sum>; yday: Slot<Brief['yday']>; series: Slot<DayPt[]>; now: Date; onRetry: () => void }) {
  if (sum === null) return (
    <div className="nh-fail">
      <span>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</span>
      <Tap className="nh-retry" onClick={onRetry}><Icon name="undo" size={22} />{L('Phir se kholein', 'फिर से खोलें', 'Try again')}</Tap>
    </div>
  )
  if (!sum) return <div className="nh-today" aria-busy="true"><i className="nh-sk g" style={{ width: 150, height: 24 }} /><i className="nh-sk g" style={{ width: 210, height: 56, marginTop: 10 }} /><i className="nh-sk g" style={{ height: 78, marginTop: 18 }} /></div>
  const cmp = yday ? vsYesterday(sum.sales, yday.sales) : null
  const cmpText = !cmp ? '' : cmp.dir === 'same' ? L('kal jitna', 'कल जितना', 'same as yesterday')
    : cmp.dir === 'up' ? L(`kal se ${rupees(cmp.gap)} zyada`, `कल से ${rupees(cmp.gap)} ज़्यादा`, `${rupees(cmp.gap)} more than yesterday`)
    : L(`kal se ${rupees(cmp.gap)} kam`, `कल से ${rupees(cmp.gap)} कम`, `${rupees(cmp.gap)} less than yesterday`)
  const bills = L(`${num(sum.bills)} bill`, `${num(sum.bills)} बिल`, `${num(sum.bills)} ${sum.bills === 1 ? 'bill' : 'bills'}`)
  return (
    <div className="nh-today">
      <Tap className="nh-sales" onClick={() => navigate('/hisaab')}>
        <span className="nh-lab">{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</span>
        <span className="nh-big">{rupees(sum.sales)}</span>
        <span className="nh-sub">{bills}{cmpText ? `, ${cmpText}` : ''}</span>
      </Tap>
      <div className="nh-split">
        {([['cash', L('Cash', 'नकद', 'Cash'), sum.cash, ''], ['qr', 'UPI', sum.upi, ''], ['book', L('Udhaar', 'उधार', 'Udhaar'), sum.udhaar_given, 'nh-split-ud']] as const).map(([ic, word, v, cls]) => {
          const r = rupees(v)
          return <span key={ic} className={cls}><span className="nh-sl"><Icon name={ic} size={20} />{word}</span><b className={r.length > 8 ? 'long' : undefined}>{r}</b></span>
        })}
      </div>
      <Week L={L} lang={lang} series={series} now={now} todaySales={sum.sales} />
    </div>
  )
}

function Week({ L, lang, series, now, todaySales }: { L: Say; lang: Lang; series: Slot<DayPt[]>; now: Date; todaySales: number }) {
  if (series === undefined) return <i className="nh-sk g" style={{ height: 120, marginTop: 14 }} />
  if (series === null) return null
  const w = weekBars(series, now, todaySales)
  const H = 64
  // an empty week is one honest line, not seven empty bars
  if (w.total === 0) return (
    <Tap className="nh-week nh-week-empty" onClick={() => navigate('/hisaab')}>
      <span>{L('Pichhle 7 din koi bill nahi bana', 'पिछले 7 दिन कोई बिल नहीं बना', 'No bills in the last 7 days')}</span>
      <span className="nh-go">{L('Poora hisaab', 'पूरा हिसाब', 'Full hisaab')}<Icon name="chev" size={20} /></span>
    </Tap>
  )
  return (
    <Tap className="nh-week" onClick={() => navigate('/hisaab')} aria-label={L('Pichhle 7 din ki bikri. Poora hisaab kholein', 'पिछले 7 दिन की बिक्री। पूरा हिसाब खोलें', 'Sales for the last 7 days. Open full hisaab')}>
      <span className="nh-week-head">
        <b>{L('Pichhle 7 din', 'पिछले 7 दिन', 'Last 7 days')}</b>
        <span>{rupees(w.total)}</span>
      </span>
      <span className="nh-bars" aria-hidden="true">
        {w.days.map((d) => (
          <span key={d.day} className={'nh-bar' + (d.today ? ' today' : '') + (d.sales === 0 ? ' zero' : '')}>
            <span className="nh-bar-well"><i style={{ height: w.max > 0 && d.sales > 0 ? Math.max(6, Math.round((d.sales / w.max) * H)) : 3 }} /></span>
            <small>{d.today ? L('Aaj', 'आज', String(+d.day.slice(8))) : String(+d.day.slice(8))}</small>
          </span>
        ))}
      </span>
      <span className="nh-week-foot">
        <span>{w.best && L(`Sabse zyada ${dayMonth(w.best.day, lang)}: ${rupees(w.best.sales)}`, `सबसे ज़्यादा ${dayMonth(w.best.day, lang)}: ${rupees(w.best.sales)}`, `Best day ${dayMonth(w.best.day, lang)}: ${rupees(w.best.sales)}`)}</span>
        <span className="nh-go">{L('Poora hisaab', 'पूरा हिसाब', 'Full hisaab')}<Icon name="chev" size={20} /></span>
      </span>
    </Tap>
  )
}

/* ---------- body ---------- */

function Actions({ L }: { L: Say }) {
  const a: [string, string, string, boolean?][] = [
    ['/bolo', 'mic', L('Bill banayein', 'बिल बनाएँ', 'Make a bill'), true],
    ['/bolo?stock=1', 'truck', L('Maal aaya', 'माल आया', 'Stock came in')],
    ['/receipt', 'camera', L('Parchi ki photo', 'पर्ची की फ़ोटो', 'Photo of a parchi')],
    ['/wapas', 'undo', L('Saaman wapas', 'सामान वापस', 'Item returned')],
    ['/galla', 'cash', L('Galla ginein', 'गल्ला गिनें', 'Count the galla')],
    ['/poochho', 'search', L('Kuch poochhein', 'कुछ पूछें', 'Ask a question')],
  ]
  return (
    <section className="nh-card" aria-labelledby="nh-do">
      <h2 id="nh-do" className="nh-h">{L('Kya karna hai?', 'क्या करना है?', 'What do you want to do?')}</h2>
      <div className="nh-grid">
        {a.map(([to, ic, w, main]) => (
          <Tap key={to} className={'nh-act' + (main ? ' main' : '')} onClick={() => navigate(to)}><Icon name={ic} size={26} />{w}</Tap>
        ))}
      </div>
    </section>
  )
}

function CardHead({ icon, tone, title, right, id }: { icon: string; tone: string; title: string; right?: ReactNode; id: string }) {
  return (
    <div className={'nh-ch ' + tone}>
      <Icon name={icon} size={26} stroke={2} />
      <h2 id={id} className="nh-h">{title}</h2>
      {right}
    </div>
  )
}

const Sk = ({ n = 3 }: { n?: number }) => <div aria-busy="true">{Array.from({ length: n }, (_, i) => <i key={i} className="nh-sk" style={{ height: 56, marginTop: 12 }} />)}</div>

function Fail({ L }: { L: Say }) {
  return <p className="nh-calm">{L('Yeh hissa nahi khula. Net dekh kar Home dobara kholein.', 'यह हिस्सा नहीं खुला। नेट देखकर होम दोबारा खोलें।', 'This part did not load. Check the internet and open Home again.')}</p>
}

function Udhaar({ L, brief, owing, givenToday, collectedToday, waMsg }: { L: Say; brief: Slot<Brief>; owing: Slot<number>; givenToday: number; collectedToday: number; waMsg: string }) {
  const list = brief ? brief.collect.filter((d) => +d.balance > 0).slice(0, 3) : []
  return (
    <section className="nh-card" aria-labelledby="nh-ud">
      <CardHead id="nh-ud" icon="book" tone="ud" title={L('Udhaar', 'उधार', 'Udhaar')}
        right={brief ? <span className="nh-total ud">{rupees(+brief.udhaar_total)}</span> : undefined} />
      {brief === undefined ? <Sk /> : brief === null ? <Fail L={L} /> : <>
        <p className="nh-line">
          {owing == null ? L('Logon par baaki', 'लोगों पर बाकी', 'Owed to you')
            : owing === 1 ? L('1 aadmi par baaki', '1 व्यक्ति पर बाकी', 'Owed by 1 person') : L(`${num(owing)} logon par baaki`, `${num(owing)} लोगों पर बाकी`, `Owed by ${num(owing)} people`)}
          {(givenToday > 0 || collectedToday > 0) && <>{'. '}{L(`Aaj diya ${rupees(givenToday)}, aaya ${rupees(collectedToday)}`, `आज दिया ${rupees(givenToday)}, आया ${rupees(collectedToday)}`, `Today given ${rupees(givenToday)}, received ${rupees(collectedToday)}`)}</>}
        </p>
        {list.length > 0 && <h3 className="nh-h3">{L('Inse paisa lena hai', 'इनसे पैसा लेना है', 'Collect from')}</h3>}
        {list.map((d) => (
          <div key={d.id} className="nh-row nh-debt">
            <Tap className="nh-row-in" onClick={() => navigate('/udhaar/' + d.id)}>
              <span className="nh-t"><b>{custLabel(d)}</b>
                <span><b className="nh-amt ud">{rupees(+d.balance)}</b>{d.days != null && d.days >= 1
                  ? L(`, ${d.days} din se`, `, ${d.days} दिन से`, `, due ${d.days} ${d.days === 1 ? 'day' : 'days'}`)
                  : L(' baaki', ' बाकी', ' due')}</span>
              </span>
            </Tap>
            <a className="nh-wa tap" href={waLink(d, waMsg)} target="_blank" rel="noreferrer"><Icon name="wa" size={22} />{L('Yaad dilayein', 'याद दिलाएँ', 'Remind')}</a>
          </div>
        ))}
        {list.length === 0 && <p className="nh-calm">{L('Abhi kisi se paisa lena baaki nahi.', 'अभी किसी से पैसा लेना बाकी नहीं।', 'Nobody owes you right now.')}</p>}
      </>}
      <Tap className="nh-more" onClick={() => navigate('/udhaar')}>{L('Poora udhaar khata', 'पूरा उधार खाता', 'Full udhaar book')}<Icon name="chev" size={22} /></Tap>
    </section>
  )
}

function Maal({ L, lang, low, brief, sups }: { L: Say; lang: Lang; low: Slot<Low[]>; brief: Slot<Brief>; sups: Slot<Sup[]> }) {
  const loading = low === undefined && brief === undefined
  const check = brief && !brief.check_done ? brief.check : []
  const supDue = (sups ?? []).reduce((s, x) => s + x.due, 0)
  return (
    <section className="nh-card" aria-labelledby="nh-maal">
      <CardHead id="nh-maal" icon="box" tone="ml" title={L('Maal', 'माल', 'Stock')} />
      {loading ? <Sk /> : <>
        {low === null ? <Fail L={L} /> : low && low.length > 0 && <>
          <h3 className="nh-h3">{L('Khatam ya kam', 'ख़त्म या कम', 'Out or running low')}</h3>
          {low.map((x, i) => (
            <Tap key={i + x.name} className="nh-row nh-row-in" onClick={() => navigate('/maal')}>
              <span className="nh-t"><b>{x.name}</b>
                <span>{x.stock <= 0
                  ? L(`Hisaab mein ${qty(x.stock)} ${x.unit}`, `हिसाब में ${qty(x.stock)} ${x.unit}`, `Records show ${qty(x.stock)} ${x.unit}`)
                  : x.days_left != null
                    ? L(`${qty(x.stock)} ${x.unit} bacha, lagbhag ${x.days_left} din ka`, `${qty(x.stock)} ${x.unit} बचा, लगभग ${x.days_left} दिन का`, `${qty(x.stock)} ${x.unit} left, about ${x.days_left} ${x.days_left === 1 ? 'day' : 'days'}`)
                    : L(`${qty(x.stock)} ${x.unit} bacha`, `${qty(x.stock)} ${x.unit} बचा`, `${qty(x.stock)} ${x.unit} left`)}</span>
              </span>
              <span className={'nh-chip ' + (x.stock <= 0 ? 'out' : 'lowc')}>{x.stock <= 0 ? L('Khatam', 'ख़त्म', 'Out') : L('Kam', 'कम', 'Low')}</span>
            </Tap>
          ))}
        </>}
        {brief && (
          <Tap className="nh-row nh-row-in" onClick={() => navigate('/check')}>
            <i className={'nh-tile sm ' + (check.length ? 'ml' : 'gr')}><Icon name="tick" size={22} /></i>
            <span className="nh-t">
              {check.length
                ? <><b>{L(`Aaj ke ${check.length} saaman ginein`, `आज के ${check.length} सामान गिनें`, `Count today's ${check.length} ${check.length === 1 ? 'item' : 'items'}`)}</b><span className="nh-clamp">{check.map((c) => (lang === 'hi' && c.name_hi) || c.name).join(', ')}</span></>
                : <><b>{L('Aaj ki ginti ho gayi', 'आज की गिनती हो गई', "Today's count is done")}</b><span>{L('Kal naye saaman milenge', 'कल नए सामान मिलेंगे', 'New items tomorrow')}</span></>}
            </span>
            <Icon name="chev" size={22} />
          </Tap>
        )}
        {supDue > 0 && sups && (
          <Tap className="nh-row nh-row-in" onClick={() => navigate('/suppliers')}>
            <i className="nh-tile sm ml"><Icon name="truck" size={22} /></i>
            <span className="nh-t"><b>{L('Supplier ko dena', 'सप्लायर को देना', 'You owe suppliers')}</b><span className="nh-clamp">{sups.map((s) => s.name).join(', ')}</span></span>
            <b className="nh-amt">{rupees(supDue)}</b>
          </Tap>
        )}
        {low && low.length === 0 && !check.length && supDue === 0 && <p className="nh-calm">{L('Sab maal theek hai.', 'सब माल ठीक है।', 'All stock looks fine.')}</p>}
      </>}
      <Tap className="nh-more" onClick={() => navigate('/maal')}>{L('Saara maal dekhein', 'सारा माल देखें', 'See all stock')}<Icon name="chev" size={22} /></Tap>
    </section>
  )
}

function Bills({ L, t, rows, count }: { L: Say; t: T; rows: Slot<Row[]>; count: number | null }) {
  const payWord = (p: Row['pay']) => (p === 'udhaar' ? L('Udhaar', 'उधार', 'Udhaar') : p === 'upi' ? 'UPI' : L('Cash', 'नकद', 'Cash'))
  return (
    <section className="nh-card" aria-labelledby="nh-bills">
      <CardHead id="nh-bills" icon="bill" tone="gr" title={L('Aaj ke bill', 'आज के बिल', "Today's bills")}
        right={count != null ? <span className="nh-total">{num(count)}</span> : undefined} />
      {rows === undefined ? <Sk /> : rows === null ? <Fail L={L} />
        : rows.length === 0 ? <p className="nh-calm">{L('Aaj abhi koi bill nahi bana. Neeche Bolo dabayein aur saaman bolein.', 'आज अभी कोई बिल नहीं बना। नीचे बोलो दबाएँ और सामान बोलें।', 'No bills yet today. Press Speak below and say the items.')}</p>
        : rows.map((b) => {
          const names = b.bill_lines.map((l) => l.name)
          const items = names.slice(0, 2).join(', ') + (names.length > 2 ? L(` +${names.length - 2} aur`, ` +${names.length - 2} और`, ` +${names.length - 2} more`) : '')
          return (
            <Tap key={b.id} className="nh-row nh-row-in" onClick={() => navigate('/bill/' + b.id)}>
              <span className="nh-t"><b>{b.customers?.name ?? t('walkInShort')}</b><span className="nh-clamp">{clock(b.created_at)}{items ? `, ${items}` : ''}</span></span>
              <span className="nh-amt-col"><b className={'nh-amt' + (b.pay === 'udhaar' ? ' ud' : '')}>{rupees(+b.total)}</b><small>{payWord(b.pay)}</small></span>
            </Tap>
          )
        })}
      <Tap className="nh-more" onClick={() => navigate('/bill')}>{L('Saare bill', 'सारे बिल', 'All bills')}<Icon name="chev" size={22} /></Tap>
    </section>
  )
}

function More({ L, t }: { L: Say; t: T }) {
  const items: [string, string, string][] = [
    ['/hisaab', 'chart', L('Hisaab', 'हिसाब', 'Hisaab')],
    ['/orders', 'bag', t('rowOrders')],
    ['/dukaan', 'store', t('myStore')],
    ['/suppliers', 'truck', L('Supplier', 'सप्लायर', 'Suppliers')],
    ['/receipts', 'receipt', t('rowReceipts')],
    ['/bags', 'cart', L('Thaile mangayein', 'थैले मँगाएँ', 'Order bags')],
    ['/plans', 'doc', L('Plan', 'प्लान', 'Plans')],
    ['/settings', 'gear', t('settings')],
  ]
  return (
    <section className="nh-card" aria-labelledby="nh-else">
      <h2 id="nh-else" className="nh-h">{L('Aur sab', 'और सब', 'Everything else')}</h2>
      <div className="nh-grid">
        {items.map(([to, ic, w]) => <Tap key={to} className="nh-act" onClick={() => navigate(to)}><Icon name={ic} size={24} />{w}</Tap>)}
      </div>
      <Tap className="nh-more" onClick={() => navigate('/terms')}>{t('terms')}<Icon name="chev" size={22} /></Tap>
    </section>
  )
}

/* ---------- bottom: 4 tabs and the mic, on every screen ---------- */

function Dock({ L, t }: { L: Say; t: T }) {
  const tab = (to: string, icon: string, word: string, on = false) => (
    <Tap className={'nh-tab' + (on ? ' on' : '')} aria-current={on ? 'page' : undefined} onClick={() => !on && navigate(to)}><Icon name={icon} size={26} />{word}</Tap>
  )
  return (
    <nav className="nh-dock" aria-label={L('Neeche ke button', 'नीचे के बटन', 'Main tabs')}>
      {tab('/v2', 'home', t('tabHome'), true)}
      {tab('/bill', 'bill', t('tabBill'))}
      <Tap className="nh-mic" onClick={() => navigate('/bolo')}><i><Icon name="mic" size={30} stroke={2.2} /></i>{t('mic')}</Tap>
      {tab('/udhaar', 'book', t('tabUdhaar'))}
      {tab('/maal', 'box', t('tabMaal'))}
    </nav>
  )
}
