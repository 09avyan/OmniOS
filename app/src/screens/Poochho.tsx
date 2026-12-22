import { useEffect, useRef, useState } from 'react'
import { useT, rupees, type Lang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { listen, speechSupported } from '../lib/speech'
import { command } from '../voice/commands'
import { navigate } from '../lib/router'
import { historyFrom, usePlan } from '../lib/plan'
import { PlusNote } from './plus/common'
import { EXAMPLES, parse, plan, type Parsed } from '../lib/assistant'
import { HomeBtn, LoadError, Tap, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { loadShop } from '../lib/shop'
import { matchName } from '../voice/match'
import { dayWord } from '../lib/when'

type Row = { a: string; b?: string; ud?: boolean }
type Answer = { period?: string; big?: string; sub?: string; rows?: Row[]; empty?: string }
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- ask_* RPCs return JSON of many shapes
type J = Record<string, any>

const num = (x: unknown) => Number(x ?? 0)
const hour = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`
const qty = (n: number, u?: string) => `${+num(n).toFixed(2)}${u ? ' ' + u : ''}`

/** Turn one ask_* result into something short to read on screen. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- see J
export function format(p: Parsed, d: any, L: (hi: string, hl: string, en: string) => string): Answer {
  const when = (iso?: string) => (iso ? dayWord(iso, L('hi', 'hinglish', 'en') as Lang) : '')
  const none = (hi: string, hl: string, en: string): Answer => ({ empty: L(hi, hl, en) })
  switch (p.intent) {
    case 'sales': {
      const r = d as J
      if (!num(r.bills)) return none('इस दौरान कोई बिल नहीं', 'Is dauran koi bill nahi', 'No bills in this period')
      return { big: rupees(num(r.sales)), sub: L(`${num(r.bills)} बिल, औसत ${rupees(num(r.avg_bill))}`, `${num(r.bills)} bill, average ${rupees(num(r.avg_bill))}`, `${num(r.bills)} bills, average ${rupees(num(r.avg_bill))}`), rows: [
        { a: 'Cash', b: rupees(num(r.cash)) }, { a: 'UPI', b: rupees(num(r.upi)) }, { a: L('उधार', 'Udhaar', 'Udhaar'), b: rupees(num(r.udhaar)), ud: true }] }
    }
    case 'top_items': {
      const l = d as J[]
      if (!l.length) return none('कोई बिक्री नहीं', 'Koi bikri nahi', 'No sales')
      return { rows: l.map((x) => ({ a: x.name, b: `${qty(x.qty, x.unit)}, ${rupees(num(x.amount))}` })) }
    }
    case 'slow_items': {
      const l = d as J[]
      if (!l.length) return none('सब कुछ बिक रहा है', 'Sab kuch bik raha hai', 'Everything is selling')
      return { sub: L('इतने दिन से नहीं बिका', 'Itne din se nahi bika', 'Not sold for a while'), rows: l.map((x) => ({ a: x.name, b: x.last_sold ? when(x.last_sold) : L('कभी नहीं', 'Kabhi nahi', 'Never') })) }
    }
    case 'low_stock': {
      const l = d as J[]
      if (!l.length) return none('स्टॉक ठीक है', 'Stock theek hai', 'Stock looks fine')
      return { rows: l.map((x) => ({ a: x.name, b: num(x.stock) <= 0 ? L('खत्म', 'Khatam', 'Out') : `${qty(x.stock, x.unit)}${x.days_left != null ? `, ${x.days_left} ${L('दिन', 'din', 'days')}` : ''}` })) }
    }
    case 'item_stock': {
      const l = d as J[]
      if (!l.length) return none('यह सामान नहीं मिला', 'Yeh item nahi mila', 'Item not found')
      return { rows: l.map((x) => ({ a: x.name, b: x.stock_known ? qty(x.stock, x.unit) : L('गिनती नहीं', 'Ginti nahi', 'Not counted') })) }
    }
    case 'customer_balance': {
      const l = d as J[]
      if (!l.length) return none('यह नाम नहीं मिला', 'Yeh naam nahi mila', 'Name not found')
      if (l.length === 1) return { big: rupees(Math.max(0, num(l[0].balance))), sub: `${l[0].name}${l[0].last_at ? ', ' + when(l[0].last_at) : ''}` }
      return { rows: l.map((x) => ({ a: x.name, b: rupees(num(x.balance)), ud: true })) }
    }
    case 'top_debtors': {
      const l = (d as J).list as J[]
      if (!l?.length) return none('किसी का उधार बाकी नहीं', 'Kisi ka udhaar baaki nahi', 'No udhaar pending')
      return { big: rupees(num((d as J).total)), sub: L('कुल बाकी', 'Kul baaki', 'Total outstanding'), rows: l.map((x) => ({ a: x.name, b: rupees(num(x.balance)), ud: true })) }
    }
    case 'customer_history': {
      const r = d as J
      if (!r.customer) return none('यह नाम नहीं मिला', 'Yeh naam nahi mila', 'Name not found')
      return { big: rupees(Math.max(0, num(r.balance))), sub: r.customer, rows: (r.entries as J[]).map((e) => ({ a: `${when(e.at)}, ${e.kind === 'payment' ? L('जमा', 'Jama', 'Paid') : L('उधार', 'Udhaar', 'Udhaar')}`, b: rupees(Math.abs(num(e.amount))), ud: e.kind !== 'payment' })) }
    }
    case 'supplier_due': {
      const l = d as J[]
      if (!l.length) return none('कोई सप्लायर बाकी नहीं', 'Koi supplier baaki nahi', 'No supplier dues')
      return { rows: l.map((x) => ({ a: x.name, b: rupees(num(x.due)) })) }
    }
    case 'last_price': {
      const l = d as J[]
      if (!l.length) return none('कोई बिक्री नहीं मिली', 'Koi bikri nahi mili', 'No sale found')
      return { big: rupees(num(l[0].price)), sub: `${l[0].name}${l[0].variant ? ' ' + l[0].variant : ''}, ${when(l[0].at)}${l[0].customer ? ', ' + l[0].customer : ''}` }
    }
    case 'cash_expected': {
      const r = d as J
      return { big: rupees(num(r.expected)), sub: L('गल्ले में होना चाहिए', 'Galla mein hona chahiye', 'Should be in the drawer'), rows: [{ a: L('कैश बिक्री', 'Cash bikri', 'Cash sales'), b: rupees(num(r.cash_sales)) }, { a: L('उधार वसूली', 'Udhaar vasooli', 'Udhaar collected'), b: rupees(num(r.udhaar_collected)) }] }
    }
    case 'bill_count': return { big: String(num((d as J).bills)), sub: L('बिल', 'bill', 'bills') }
    case 'busiest_hour': {
      const h = ((d as J).hours as J[]) ?? []
      if (!h.length) return none('अभी डेटा नहीं', 'Abhi data nahi', 'No data yet')
      return { big: hour(num(h[0].hour)), sub: L('सबसे ज़्यादा भीड़', 'Sabse zyada bheed', 'Busiest hour'), rows: h.map((x) => ({ a: hour(num(x.hour)), b: `${num(x.bills)} bills` })) }
    }
    case 'udhaar_collected': return { big: rupees(num((d as J).collected)), sub: `${num((d as J).payments)} ${L('भुगतान', 'payments', 'payments')}` }
    case 'profit': return none('मुनाफ़ा निकालने के लिए खरीद भाव चाहिए, अभी दर्ज नहीं', 'Munafa ke liye kharid bhav chahiye, abhi darj nahi', 'Profit needs your buying prices, not recorded yet')
    case 'bill_search': {
      const l = d as J[]
      if (!l.length) return none('कोई बिल नहीं मिला', 'Koi bill nahi mila', 'No bill found')
      return { rows: l.map((x) => ({ a: `${when(x.at)}, ${x.customer ?? L('ग्राहक', 'Grahak', 'Customer')}`, b: rupees(num(x.total)), ud: x.pay === 'udhaar' })) }
    }
    case 'item_sales': {
      const rows = ((d as J).rows ?? []) as J[]
      if (!rows.length) return none('इस दौरान यह नहीं बिका', 'Is dauran yeh nahi bika', 'None sold in this period')
      const units = new Set(rows.map((r) => r.unit))
      const q = rows.reduce((a, r) => a + num(r.qty), 0)
      return { big: units.size === 1 ? qty(q, rows[0].unit) : rupees(rows.reduce((a, r) => a + num(r.amount), 0)), sub: `${rupees(rows.reduce((a, r) => a + num(r.amount), 0))}, ${rows.reduce((a, r) => a + num(r.bills), 0)} bills`, rows: rows.map((r) => ({ a: r.name, b: `${qty(r.qty, r.unit)}, ${rupees(num(r.amount))}` })) }
    }
    case 'online_orders': {
      const s = ((d as J).by_status ?? {}) as J, n = Object.values(s).reduce<number>((a, v) => a + num(v), 0)
      if (!n) return none('इस हफ़्ते कोई ऑनलाइन ऑर्डर नहीं', 'Is hafte koi online order nahi', 'No online orders this week')
      return { big: String(n), sub: L('इस हफ़्ते के ऑर्डर', 'Is hafte ke orders', 'Orders this week'), rows: Object.entries(s).map(([k, v]) => ({ a: k, b: String(v) })) }
    }
  }
}

export function Poochho() {
  const { t, lang } = useT()
  const L = (hi: string, hl: string, en: string) => (lang === 'hi' ? hi : lang === 'en' ? en : hl)
  const [heard, setHeard] = useState('')
  const [text, setText] = useState('')
  const [ans, setAns] = useState<Answer | null>(null)
  const [miss, setMiss] = useState(false)
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState(false)
  const [live, setLive] = useState(false)
  const [wall, setWall] = useState<'asks' | 'old' | null>(null)
  const { plan: shopPlan } = usePlan()
  const stop = useRef<{ stop(): void } | null>(null)
  useEffect(() => () => stop.current?.stop(), [])

  async function ask(q: string) {
    const s = q.trim()
    if (!s) return
    setHeard(s); setMiss(false); setFail(false); setAns(null); setWall(null)
    const to = command(s)
    if (to) { navigate(to, true); return } // "order bana do": opens the tool
    const p = parse(s)
    if (!p) { setMiss(true); return }
    const from = historyFrom(shopPlan)
    if (from && p.range && p.range.from < from && ['sales', 'top_items', 'item_sales', 'bill_count', 'udhaar_collected', 'busiest_hour'].includes(p.intent)) { setWall('old'); return }
    setBusy(true)
    const { fn, args } = plan(p)
    const use = supabase.rpc('ask_use') // the free plan has a set number of questions a day; if the count itself fails, the answer still shows
    if (p.intent === 'item_sales') {
      // the spoken word ("chini") -> this shop's real item names, through the same matcher the billing screen uses
      try {
        const shop = await loadShop()
        const names = matchName(p.name ?? '', shop.index, 3).filter((c) => c.score >= 0.6).flatMap((c) => [(c.item as { shop?: { name?: string } }).shop?.name, c.item.hinglish, c.item.en].filter(Boolean) as string[])
        if (names.length) (args as { p_names: string[] }).p_names = [...new Set(names)]
      } catch { /* keep the spoken word */ }
    }
    const [{ data, error }, u] = await Promise.all([supabase.rpc(fn, args), use])
    setBusy(false)
    if (!u.error && (u.data as { ok?: boolean } | null)?.ok === false) { setWall('asks'); return }
    if (error) { setFail(true); return }
    const a = format(p, data, L)
    if (['sales', 'top_items', 'item_sales', 'bill_count', 'udhaar_collected', 'busiest_hour'].includes(p.intent)) { const f = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); a.period = p.range.from === p.range.to ? f(p.range.from) : `${f(p.range.from)} – ${f(p.range.to)}` }
    setAns(a)
  }
  useEffect(() => { const q = new URLSearchParams(location.search).get('q'); if (q) ask(q) }, [])   // arrives here from the Bolo mic
  function mic() {
    if (live) { stop.current?.stop(); return }
    if (!speechSupported()) { setMiss(true); return }
    setLive(true); setAns(null); setMiss(false); setHeard('')
    stop.current = listen({
      lang: lang === 'en' ? 'en-IN' : 'hi-IN', silenceMs: 1800,
      onWords: setHeard, onDone: (tx) => { setLive(false); ask(tx) }, onError: () => { setLive(false); setMiss(true) },
    })
  }

  return (
    <main className="screen v2 has-bar">
      <TopBar title={t('poochho')} back="/" />
      <form onSubmit={(e) => { e.preventDefault(); ask(text); setText('') }}>
        <div className="pl-ask">
          <input aria-label={t('poochho')} value={text} onChange={(e) => setText(e.target.value)} placeholder={L('यहाँ लिखें…', 'Yahan likhein…', 'Type here…')} />
          <Tap type="submit" className="pl-send" aria-label="Send"><Icon name="send" size={22} /></Tap>
        </div>
      </form>
      {heard && <div className="pl-q"><span className="vsay" style={{ margin: 0 }}><Icon name="mic" size={22} />{heard}</span></div>}
      {busy && <div className="vc pl-ans"><i className="vsk" style={{ height: 20, width: 120 }} /><i className="vsk" style={{ height: 48, width: 200, marginTop: 10 }} /><i className="vsk" style={{ height: 20, width: 240, marginTop: 10 }} /></div>}
      {wall && <PlusNote>{wall === 'old'
        ? L(`आपके प्लान में ${shopPlan?.limits.history_days} दिन तक का जवाब मिलता है। पुराना हिसाब सुरक्षित है।`, `Aapke plan mein ${shopPlan?.limits.history_days} din tak ka jawab milta hai. Purana hisaab safe hai.`, `Your plan answers for the last ${shopPlan?.limits.history_days} days. Older records are safe.`)
        : L(`आज के ${shopPlan?.limits.asks_day ?? 5} सवाल पूरे हो गए। कल फिर पूछें, या Plus में जितने चाहें पूछें।`, `Aaj ke ${shopPlan?.limits.asks_day ?? 5} sawaal poore ho gaye. Kal phir poochhein, ya Plus mein jitne chahein poochhein.`, `Today's ${shopPlan?.limits.asks_day ?? 5} questions are used. Ask again tomorrow, or ask as many as you like with Plus.`)}</PlusNote>}
      {fail && <LoadError onRetry={() => ask(heard)} />}
      {ans && !busy && (
        <div className="vc pl-ans" aria-live="polite">
          <div className="pl-ans-h">
            {ans.period && <p className="vlab">{ans.period}</p>}
            {ans.empty && <p style={{ font: '700 20px/28px var(--font)' }}>{ans.empty}</p>}
            {ans.big && <div className="vbig">{ans.big}</div>}
            {ans.sub && <p className="vlab">{ans.sub}</p>}
          </div>
          {ans.rows?.map((r, i) => <div className="vrow" key={i}><span className="t"><b>{r.a}</b></span>{r.b && <span className={`a ${r.ud ? 'ud' : ''}`}>{r.b}</span>}</div>)}
        </div>
      )}
      {miss && <p className="vnote" style={{ marginTop: 16 }}><b>{L('समझ नहीं आया। ऐसे पूछें:', 'Samajh nahi aaya. Aise poochho:', 'Did not get that. Try:')}</b></p>}
      {(!heard || miss || ans) && !live && (
        <>
          <h2 className="pl-sec">{ans ? t('plMoreAsk') : t('plTryAsk')}</h2>
          <div className="vc">{EXAMPLES[lang].map((e) => <Tap key={e} className="vrow pl-eg" onClick={() => ask(e)}><span className="t"><b>“{e}”</b></span></Tap>)}</div>
        </>
      )}
      <div className="vgrid2" style={{ marginTop: 20 }}>
        <Tap className={`btn vo ${live ? 'on' : ''}`} onClick={mic}><Icon name="mic" size={24} />{live ? L('सुन रहा हूँ…', 'Sun raha hoon…', 'Listening…') : t('poochho')}</Tap>
        <HomeBtn className="outline" />
      </div>
    </main>
  )
}
