import { Lid } from '../ui2/Lid'
import { Icon } from '../components/Icon'
import { useEffect, useRef, useState } from 'react'
import { useT, rupees } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { navigate, UI2 } from '../lib/router'
import { HomeBtn, LoadError, Tap, TopBar } from '../components/ui'
import { NumberSheet } from '../components/Pad'
import { itemName } from '../components/BillCard'
import { successFx } from '../lib/feedback'
import { PeriodBar, periodOf, type Period } from '../components/Period'
import { markDirty, readCache, swr } from '../lib/swr'
import { historyFrom, usePlan } from '../lib/plan'
import { errorFx } from '../lib/feedback'
import { toast } from '../components/ui'
import { PlusNote, rsPaise, useL, useTool } from './plus/common'
import { listen, speechSupported } from '../lib/speech'
import { numberIn } from '../voice/normalize'

type Top = { name: string; catalog_id: string | null; name_hi: string | null; qty: number; unit: string; amount: number }
type Sum = { supplier_due: number | null; suppliers: number; sales: number; cash: number; upi: number; udhaar_given: number; udhaar_collected: number; bills: number; days: number; busy_hour: number | null; top: Top[] }
type Pt = { day: string; sales: number; bills: number }

// India date as yyyy-mm-dd, n days back
const day = (back = 0) => new Date(Date.now() + 5.5 * 3600e3 - back * 86400e3).toISOString().slice(0, 10)
const ms = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10))
const iso = (m: number) => new Date(m).toISOString().slice(0, 10)
const span = (a: string, b: string) => Math.round((ms(b) - ms(a)) / 86400e3) + 1
const hourLabel = (h: number, lang: string) => {
  const f = (x: number) => `${((x + 11) % 12) + 1}`
  const part = h < 12 ? (lang === 'en' ? 'am' : 'subah') : h < 17 ? (lang === 'en' ? 'pm' : 'dopahar') : (lang === 'en' ? 'pm' : 'shaam')
  return lang === 'en' ? `${f(h)}–${f(h + 1)} ${part}` : `${part} ${f(h)}–${f(h + 1)} baje`
}

const clean = (d: Sum): Sum => ({ ...d, sales: +d.sales, cash: +d.cash, upi: +d.upi, udhaar_given: +d.udhaar_given, udhaar_collected: +d.udhaar_collected, bills: +d.bills, top: d.top ?? [] })

/** Cached copy shows at once; a fresh one swaps in quietly. `failed` only when there is nothing to show. */
function useRpc<T>(key: string, run: () => PromiseLike<{ data: unknown; error: unknown }>, fix: (d: unknown) => T, on = true) {
  const [v, setV] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!on) { setV(null); setFailed(false); return }
    let live = true
    setV(readCache<T>(key) ?? null); setFailed(false)
    swr<T>(key, async () => { const { data, error } = await run(); if (error || data == null) throw error ?? new Error('empty'); return fix(data) }, (x) => live && setV(x))
      .catch(() => { if (live && readCache<T>(key) === undefined) setFailed(true) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, n, on])
  return { v, failed, retry: () => setN((x) => x + 1) }
}

export function useSummary(from: string, to: string, on = true) {
  const r = useRpc<Sum>(`hs:sum:${from}:${to}`, () => supabase.rpc('day_summary', { p_from: from, p_to: to }), (d) => clean(d as Sum), on)
  return { s: r.v, failed: r.failed, retry: r.retry }
}

// ---------- chart ----------
type Bar = { from: string; to: string; sales: number; bills: number }
function bucketize(pts: Pt[]): { bars: Bar[]; kind: 'D' | 'W' | 'M' } {
  const n = pts.length
  if (n <= 45) return { kind: 'D', bars: pts.map((p) => ({ from: p.day, to: p.day, sales: p.sales, bills: p.bills })) }
  const kind = n <= 200 ? 'W' : 'M'
  const m = new Map<string, Bar>()
  for (const p of pts) {
    const d = new Date(ms(p.day))
    const k = kind === 'W' ? iso(ms(p.day) - ((d.getUTCDay() + 6) % 7) * 86400e3) : p.day.slice(0, 7)
    const b = m.get(k)
    if (b) { b.to = p.day; b.sales += p.sales; b.bills += p.bills } else m.set(k, { from: p.day, to: p.day, sales: p.sales, bills: p.bills })
  }
  return { kind, bars: [...m.values()] }
}

function SalesChart({ pts, period }: { pts: Pt[]; period: Period }) {
  const { t, lang } = useT()
  const [sel, setSel] = useState<number | null>(null)
  const loc = lang === 'hi' ? 'hi-IN' : 'en-IN'
  const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(ms(d)).toLocaleDateString(loc, { timeZone: 'UTC', ...o })
  useEffect(() => setSel(null), [period.from, period.to])
  let list = pts
  if (period.key === 'all') { const i = list.findIndex((p) => p.sales > 0); list = i > 0 ? list.slice(i) : list }
  const { bars, kind } = bucketize(list)
  const n = bars.length
  const max = Math.max(1, ...bars.map((b) => b.sales))
  const W = 360, H = 140, slot = W / Math.max(n, 1), bw = Math.max(2, slot * (n > 30 ? 0.62 : 0.7))
  const label = (b: Bar) => kind === 'M' ? fmt(b.from, { month: 'short', year: 'numeric' }) : kind === 'W' ? `${fmt(b.from, { day: 'numeric', month: 'short' })} – ${fmt(b.to, { day: 'numeric', month: 'short' })}` : fmt(b.from, { weekday: 'short', day: 'numeric', month: 'short' })
  const short = (b: Bar) => kind === 'M' ? fmt(b.from, { month: 'short' }) : fmt(b.from, { day: 'numeric', month: 'short' })
  const at = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setSel(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n))))
  }
  const b = sel != null ? bars[sel] : null
  const peak = bars.reduce((a, x) => (x.sales > a ? x.sales : a), 0)
  return (
    <div className="vc hs-chart">
      <div className="hs-chead"><b>{t(kind === 'D' ? 'hsChartD' : kind === 'W' ? 'hsChartW' : 'hsChartM')}</b><span>{t('hsMax')} {rupees(Math.round(peak))}</span></div>
      <div className="hs-plot" tabIndex={0} role="img" aria-label={t(kind === 'D' ? 'hsChartD' : 'hsChartW')}
        onPointerDown={at} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') at(e) }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') setSel((x) => Math.min(n - 1, (x ?? -1) + 1)); if (e.key === 'ArrowLeft') setSel((x) => Math.max(0, (x ?? n) - 1)) }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" x2={W} y1="0.5" y2="0.5" className="hs-grid" />
          <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="hs-grid d" />
          {bars.map((x, i) => {
            const h = x.sales > 0 ? Math.max(3, (x.sales / max) * (H - 4)) : 3
            return <rect key={i} x={i * slot + (slot - bw) / 2} y={H - h} width={bw} height={h} rx="1.5" className={x.sales > 0 ? (i === sel ? 'hs-col on' : 'hs-col') : 'hs-col nil'} />
          })}
          <line x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} className="hs-base" />
        </svg>
      </div>
      <div className="hs-axis"><span>{short(bars[0])}</span>{n > 4 && <span>{short(bars[Math.floor(n / 2)])}</span>}<span>{n > 1 ? short(bars[n - 1]) : ''}</span></div>
      <div className="hs-read" aria-live="polite">{b ? <><b>{label(b)}</b><span><i className="n">{rupees(Math.round(b.sales))}</i>, {b.bills} {t('billsWord')}</span></> : <span>{t('hsTapBar')}</span>}</div>
    </div>
  )
}

// ---------- blocks ----------
const Sk = ({ h, r = 18 }: { h: number; r?: number }) => <i className="vsk" style={{ height: h, borderRadius: r }} />

function Split({ cash, upi, ud, total }: { cash: number; upi: number; ud: number; total: number }) {
  const { t } = useT()
  const parts = [{ k: 'cash', l: t('payCash'), v: cash }, { k: 'upi', l: t('payUpi'), v: upi }, { k: 'ud', l: t('udhaarGiven'), v: ud }]
  const live = parts.filter((p) => p.v > 0)
  const sum = cash + upi + ud
  return (
    <div className="vc hs-split">
      <div className="hs-chead"><b>{t('hsSplit')}</b></div>
      <div className="hs-stack" role="img" aria-label={parts.map((p) => `${p.l} ${rupees(p.v)}`).join(', ')}>
        {live.length ? live.map((p) => <i key={p.k} className={`s-${p.k}`} style={{ flexGrow: p.v }} />) : <i className="s-nil" style={{ flexGrow: 1 }} />}
      </div>
      {parts.map((p) => (
        <div key={p.k} className="hs-leg"><i className={`dot s-${p.k}`} /><b>{p.l}</b><span className={`n ${p.k === 'ud' ? 'ud' : ''}`}>{rupees(p.v)}</span></div>
      ))}
      {live.length > 1 && <p className="hs-proof">{t('payCash')} + {t('payUpi')} + {t('udhaarGiven')} = <b className="n">{rupees(total)}</b>{sum !== total ? ` (${rupees(sum)})` : ''}</p>}
    </div>
  )
}

// Aaj ka hisaab: real numbers only. No profit (Phase 2), supplier dues come with receipts.
export function Hisaab() {
  const { t, lang } = useT()
  const [period, setPeriod] = useState<Period>(() => periodOf(new URLSearchParams(location.search).get('r') === 'yday' ? 'yday' : 'today'))
  const limited = !!historyFrom(usePlan().plan)
  const { from, to } = period
  const n = span(from, to)
  const prevTo = iso(ms(from) - 86400e3), prevFrom = iso(ms(from) - n * 86400e3)
  const { s, failed, retry } = useSummary(from, to)
  const prev = useSummary(prevFrom, prevTo, period.key !== 'all').s
  // series: the database allows 366 days; for "all time" that is the last year
  const sFrom = n > 366 ? iso(ms(to) - 365 * 86400e3) : n === 1 ? iso(ms(to) - 6 * 86400e3) : from
  const ser = useRpc<Pt[]>(`hs:ser:${sFrom}:${to}`, () => supabase.rpc('day_series', { p_from: sFrom, p_to: to }), (d) => (d as Pt[]).map((x) => ({ day: x.day, sales: +x.sales, bills: +x.bills })))
  const empty = !!s && s.bills === 0

  const pct = s && prev && prev.sales > 0 && period.key !== 'all' ? Math.round(((s.sales - prev.sales) / prev.sales) * 100) : null
  // rupees, not a percentage: "kal se ₹2,436 zyada" is how a shopkeeper says it, and the same words as Home
  const diff = s && prev ? Math.round(s.sales - prev.sales) : 0
  const than = n === 1 ? t('hsVs1') : t('hsVsN').replace('{n}', String(n))
  const gap = pct == null || !diff ? '' : lang === 'en' ? `${rupees(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} ${than}` : `${than} ${rupees(Math.abs(diff))} ${diff > 0 ? (lang === 'hi' ? 'ज़्यादा' : 'zyada') : lang === 'hi' ? 'कम' : 'kam'}`
  let hero = null as React.ReactNode
  if (s) {
    const R = Math.round(s.sales)
    hero = UI2 ? null : (
      <div className="vc hs-hero">
        <div className="vlab">{t('totalSales')}</div>
        <div className="vbig n">{rupees(R)}</div>
        <div className="hs-sub"><span><b className="n">{s.bills}</b> {t('billsWord')}</span>{s.bills > 0 && <span>{t('avgBill')} <b className="n">{rupees(Math.round(s.sales / s.bills))}</b></span>}</div>
        {pct != null && <div className={`hs-chg ${pct >= 0 ? 'up' : 'dn'}`}><b className="n">{pct > 0 ? '+' : pct < 0 ? '−' : ''}{Math.abs(pct)}%</b><span>{n === 1 ? t('hsVs1') : t('hsVsN').replace('{n}', String(n))}</span></div>}
      </div>
    )
  }
  // whole rupees that add up exactly to the hero: udhaar takes the rounding rest
  const R = s ? Math.round(s.sales) : 0
  const cash = s ? Math.round(s.cash) : 0, upi = s ? Math.round(s.upi) : 0
  const exact = s ? Math.abs(s.cash + s.upi + s.udhaar_given - s.sales) < 1 : true
  const ud = s ? (exact ? R - cash - upi : Math.round(s.udhaar_given)) : 0
  const net = s ? Math.round(s.udhaar_given) - Math.round(s.udhaar_collected) : 0
  const top = s?.top ?? []
  const topMax = Math.max(1, ...top.map((x) => +x.amount))

  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={t('hisaabTitle')} />
      <Lid place="hisaab" label={t('totalSales')} value={s ? rupees(Math.round(s.sales)) : failed ? '–' : undefined}
        sub={s && s.bills > 0 ? <>{s.bills} {t('billsWord')}, {t('avgBill')} {rupees(Math.round(s.sales / s.bills))}{gap && <><br />{gap}</>}</> : undefined} />
      <PeriodBar value={period} onChange={setPeriod} />
      {failed ? <LoadError onRetry={retry} /> : !s ? (
        <div className="vstack"><Sk h={150} /><Sk h={250} /><Sk h={210} /><Sk h={140} /></div>
      ) : empty ? (
        <div className="vc hs-empty">
          <Icon name="chart" size={40} />
          <h2>{t('hsEmptyH')}</h2>
          <p>{t('noBillsRange')}</p>
          {period.key !== 'all' && !limited && <Tap className="btn outline" onClick={() => setPeriod(periodOf('all'))}><Icon name="chart" size={22} />{t('hsSeeAll')}</Tap>}
        </div>
      ) : (
        <div className="vstack">
          {hero}
          {ser.v ? <SalesChart pts={ser.v} period={period} /> : ser.failed ? (
            <div className="vc hs-chart"><div className="hs-chead"><b>{t('hsNoData')}</b></div><Tap className="btn outline" onClick={ser.retry}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          ) : <Sk h={250} />}
          <Split cash={cash} upi={upi} ud={ud} total={R} />
          <div className="vc">
            <div className="vrow" style={{ minHeight: 64 }}><span className="t"><b>{t('udhaarBack')}</b>{net !== 0 && <span className={net > 0 ? 'ud' : ''}>{t(net > 0 ? 'hsNetUp' : 'hsNetDown').replace('{x}', rupees(Math.abs(net)))}</span>}</span><span className="a n">{rupees(Math.round(s.udhaar_collected))}</span></div>
            {s.busy_hour != null && <div className="vrow" style={{ minHeight: 64 }}><Icon name="spark" size={24} /><span className="t"><b>{t('busyHour')}</b><span>{hourLabel(s.busy_hour, lang)}</span></span></div>}
          </div>
          {top.length > 0 && <>
            <div className="vhead" style={{ margin: '8px 4px 0' }}><span className="vlab">{t('topItems')}</span></div>
            <div className="vc">{top.map((it, i) => (
              <div key={i} className="vrow hs-top">
                <span className="t"><b>{itemName({ ...it, price: 0 }, lang)}</b><span className="n">{+it.qty} {it.unit}</span></span>
                <span className="a n">{rupees(Math.round(+it.amount))}</span>
                <i className="hs-tb" style={{ width: `${Math.max(3, (+it.amount / topMax) * 100)}%` }} />
              </div>))}</div>
          </>}
          {s.suppliers > 0 && <Tap className="vrow vc" style={{ minHeight: 64 }} onClick={() => navigate('/suppliers')}><Icon name="truck" size={24} /><span className="t"><b>{t('supTitle')}</b></span><span className="a n">{rupees(Math.round(+(s.supplier_due ?? 0)))}</span><Icon name="chev" size={22} /></Tap>}
        </div>
      )}
      {!UI2 && period.key === 'today' && !failed && s && <Tap className="btn primary" style={{ marginTop: 16 }} onClick={() => navigate('/galla')}><Icon name="cash" size={24} />{t('rowGalla')}</Tap>}
    </main>
  )
}

// Close the day: expected cash = (morning cash) + today's cash bills + udhaar collected in cash; count the drawer by keypad or voice.
// Matching is free. Morning cash, saving the day and the last closes are part of Pilot Plus (day_close, migration 0041).
type Close = { day: string; expected_paise: number; counted_paise: number }
type CloseInfo = { day: string; supplier_paid: number; opening_paise: number | null; closed: (Close & { opening_paise: number; udhaar_cash: boolean }) | null; last: Close[] }
const UDCASH = 'omni-udhaar-cash' // how udhaar usually comes in here; asked once, then remembered
export function Galla() {
  const { t, lang } = useT()
  const { L } = useL()
  const { store } = useStore()
  const { s, failed, retry } = useSummary(day(), day())
  const tool = useTool<CloseInfo>('day_close', 'day_close_info')
  const plus = !tool.locked && !!tool.v
  const [said, setSaid] = useState<number | null>(() => { const n = Number(new URLSearchParams(location.search).get('said')); return n > 0 ? Math.round(n) : null })
  const [pad, setPad] = useState<'count' | 'open' | null>(null)
  const [ud, setUd] = useState<'cash' | 'upi' | null>(() => { try { return (localStorage.getItem(UDCASH) as 'cash' | 'upi' | null) } catch { return null } })
  const [opening, setOpening] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [live, setLive] = useState(false)
  const [heard, setHeard] = useState('')
  const [miss, setMiss] = useState(false)
  const stop = useRef<{ stop(): void } | null>(null)
  useEffect(() => () => stop.current?.stop(), [])
  const cashBills = s ? Math.round(s.cash) : 0
  const col = s ? Math.round(s.udhaar_collected) : 0
  const ready = !!s && (col === 0 || ud != null)
  const open = plus ? opening ?? Math.round((tool.v!.closed?.opening_paise ?? tool.v!.opening_paise ?? 0) / 100) : 0
  const expected = open + cashBills + (ud === 'cash' ? col : 0)
  const gap = said != null && ready ? said - expected : null
  const setWay = (w: 'cash' | 'upi') => { setUd(w); try { localStorage.setItem(UDCASH, w) } catch { /* private mode */ } }
  const log = (n: number, via: string) => {
    if (n === expected && ready) successFx()
    if (store && s) supabase.from('usage_events').insert({ store_id: store.id, kind: 'galla', meta: { said: n, cash: s.cash, expected, via } }).then(() => {})
  }
  const mic = () => {
    if (live) { stop.current?.stop(); return }
    if (!speechSupported()) { setMiss(true); return }
    setLive(true); setMiss(false); setHeard('')
    stop.current = listen({
      lang: lang === 'en' ? 'en-IN' : 'hi-IN', silenceMs: 1800,
      onWords: setHeard,
      onDone: (tx) => { setLive(false); const n = numberIn(tx); if (n) { setSaid(Math.round(n)); log(Math.round(n), 'voice') } else setMiss(true) },
      onError: () => { setLive(false); setMiss(true) },
    })
  }
  const save = async () => {
    setBusy(true)
    const { error } = await supabase.rpc('day_close', { p: { counted_paise: said! * 100, opening_paise: open * 100, udhaar_cash: ud === 'cash' } })
    setBusy(false)
    if (error) { errorFx(); toast({ text: t('saveFailed') }); return }
    successFx(); markDirty(); tool.load(); toast({ text: L('Din band ho gaya', 'दिन बंद हो गया', 'Day closed') })
  }
  const closed = plus ? tool.v!.closed : null
  const same = closed && said == null
  const dm = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
  const gapText = (c: Close) => { const g = Math.round((c.counted_paise - c.expected_paise) / 100); return g === 0 ? L('Barabar', 'बराबर', 'Matched') : g < 0 ? L(`${rupees(-g)} kam`, `${rupees(-g)} कम`, `${rupees(-g)} short`) : L(`${rupees(g)} zyada`, `${rupees(g)} ज़्यादा`, `${rupees(g)} extra`) }
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={L('Din band karein', 'दिन बंद करें', 'Close the day')} />
      {failed ? <LoadError onRetry={retry} /> : !s ? <div className="vstack"><Sk h={190} /><Sk h={140} /></div> : (
        <div className="vstack">
          {same && <div className="vbanner" role="status"><Icon name="tick" size={26} stroke={3} /><b>{L('Aaj ka din band ho chuka hai', 'आज का दिन बंद हो चुका है', 'Today is already closed')}: {gapText(closed)}</b></div>}
          <div className="vc hs-hero">
            <div className="vlab">{t('hsGExpect')}</div>
            {ready ? <div className="vbig n">{rupees(expected)}</div> : <div className="vbig n hs-dash">₹ –</div>}
            <div className="hs-eq">
              {plus && <div><Tap className="hs-open" onClick={() => setPad('open')}><span>{L('Subah galle mein tha', 'सुबह गल्ले में था', 'In the drawer this morning')}</span><b className="n">{rupees(open)}</b><Icon name="chev" size={20} /></Tap></div>}
              <div><span>{plus ? '+ ' : ''}{t('hsGCash')}</span><b className="n">{rupees(cashBills)}</b></div>
              {ud === 'cash' && col > 0 && <div><span>+ {t('hsGUd')}</span><b className="n">{rupees(col)}</b></div>}
            </div>
          </div>
          {col > 0 && (
            <div className="vc hs-q">
              <p>{t('hsGUdQ').replace('{x}', rupees(col))}</p>
              <div className="vgrid2">
                <Tap className="hs-ch" aria-pressed={ud === 'cash'} onClick={() => setWay('cash')}><Icon name="cash" size={22} />{t('hsGInCash')}</Tap>
                <Tap className="hs-ch" aria-pressed={ud === 'upi'} onClick={() => setWay('upi')}><Icon name="qr" size={22} />{t('hsGInUpi')}</Tap>
              </div>
            </div>
          )}
          <div className="vc hs-q">
            <p>{t('gallaHow')}</p>
            <div className={`hs-count ${said != null ? 'has' : ''}`}><span>{t('hsGCounted')}</span><b className="n">{said != null ? rupees(said) : '₹ –'}</b></div>
            <div className="vgrid2">
              <Tap className="btn outline" disabled={!ready} onClick={() => setPad('count')}><Icon name="plus" size={22} />{t('hsGType')}</Tap>
              <Tap className={`btn outline ${live ? 'hs-live' : ''}`} disabled={!ready} onClick={mic}><Icon name="mic" size={22} />{live ? t('hsGListen') : t('hsGSay')}</Tap>
            </div>
            {!ready && <p className="hs-hint">{t('hsGPickFirst')}</p>}
            {live && heard && <p className="hs-hint">“{heard}”</p>}
            {miss && !live && <p className="hs-hint">{t('hsGMicFail')}</p>}
            {!live && !miss && said == null && ready && <p className="hs-hint">{t('gallaSay')}</p>}
          </div>
          {gap != null && (gap === 0
            ? <div className="vbanner hs-res ok" aria-live="polite"><Icon name="tick" size={26} stroke={3} /><b>{t('gallaMatch')}</b></div>
            : <div className="hs-res off" aria-live="polite"><b className="n">{t(gap < 0 ? 'hsGShort' : 'hsGExtra').replace('{x}', rupees(Math.abs(gap)))}</b><span>{t(gap < 0 ? 'hsGShortWhy' : 'hsGExtraWhy')}</span>{!plus && <span>{t('gallaNote')}</span>}
              <Tap className="btn outline" onClick={() => setPad('count')}><Icon name="undo" size={22} />{t('hsGAgain')}</Tap></div>)}
          {plus && <>
            {gap != null && <Tap className="btn primary" disabled={busy} onClick={save}><Icon name="lock" size={22} />{closed ? L('Naya hisaab save karein', 'नया हिसाब सेव करें', 'Save the new count') : L('Din band karein', 'दिन बंद करें', 'Close the day')}</Tap>}
            <div className="vc">
              <div className="vrow" style={{ minHeight: 60 }}><span className="t"><b>{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</b></span><span className="a n">{rupees(Math.round(s.sales))}</span></div>
              <div className="vrow" style={{ minHeight: 60 }}><span className="t"><b>{L('Udhaar diya', 'उधार दिया', 'Udhaar given')}</b></span><span className="a n ud">{rupees(Math.round(s.udhaar_given))}</span></div>
              <div className="vrow" style={{ minHeight: 60 }}><span className="t"><b>{L('Udhaar wapas aaya', 'उधार वापस आया', 'Udhaar received')}</b></span><span className="a n">{rupees(col)}</span></div>
              {tool.v!.supplier_paid > 0 && <div className="vrow" style={{ minHeight: 60 }}><span className="t"><b>{L('Supplier ko diya', 'सप्लायर को दिया', 'Paid to suppliers')}</b><span>{L('Cash mein diya ho to galla utna kam hoga', 'कैश में दिया हो तो गल्ला उतना कम होगा', 'If paid in cash, the drawer is lower by this')}</span></span><span className="a n">{rupees(+tool.v!.supplier_paid)}</span></div>}
            </div>
            {tool.v!.last.length > 0 && <>
              <h2 className="pl-sec">{L('Pichhle din', 'पिछले दिन', 'Earlier days')}</h2>
              <div className="vc">{tool.v!.last.map((c) => <div key={c.day} className="vrow" style={{ minHeight: 60 }}><span className="t"><b>{dm(c.day)}</b><span>{gapText(c)}</span></span><span className="a n">{rsPaise(c.counted_paise)}</span></div>)}</div>
            </>}
            <Tap className="btn outline" onClick={() => navigate('/gullak')}><Icon name="lock" size={22} />{L('Gullak mein kuch rakhein', 'गुल्लक में कुछ रखें', 'Put some in the savings box')}</Tap>
          </>}
          {tool.locked && <PlusNote>{L('Subah ka cash jodna, roz ka hisaab save karna aur pichhle 7 din dekhna Plus mein milta hai.', 'सुबह का कैश जोड़ना, रोज़ का हिसाब सेव करना और पिछले 7 दिन देखना Plus में मिलता है।', 'Adding the morning cash, saving each day and seeing the last 7 days come with Plus.')}</PlusNote>}
        </div>
      )}
      <div style={{ marginTop: 16 }} />
      <HomeBtn />
      <NumberSheet open={pad === 'count'} title={t('gallaAsk')} unit="₹" initial={said} decimals={false} zero onClose={() => setPad(null)} onDone={(n) => { setSaid(Math.round(n)); setPad(null); log(Math.round(n), 'type') }} />
      <NumberSheet open={pad === 'open'} title={L('Subah galle mein kitna tha?', 'सुबह गल्ले में कितना था?', 'How much was in the drawer this morning?')} unit="₹" initial={open || null} decimals={false} zero onClose={() => setPad(null)} onDone={(n) => { setOpening(Math.round(n)); setPad(null) }} />
    </main>
  )
}
