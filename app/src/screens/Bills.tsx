import { useEffect, useState } from 'react'
import { useT, rupees } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { navigate, UI2 } from '../lib/router'
import { invalidateShop } from '../lib/shop'
import { errorFx, successFx } from '../lib/feedback'
import { askText, LoadError, NotFound, Sheet, Tap, toast, TopBar } from '../components/ui'
import { canUndo } from '../lib/prefs'
import { Icon } from '../components/Icon'
import { PeriodBar, periodOf, rangeInstants, type Period } from '../components/Period'
import { swr, useSynced } from '../lib/swr'
import { billMessage, itemName } from '../components/BillCard'
import { clock, dayWord } from '../lib/when'

type BillRow = { id: string; total: number; pay: 'cash' | 'upi' | 'udhaar'; status: string; created_at: string; share_token: string; customers: { id: string; name: string; phone: string | null } | null; order_id?: string | null; bill_lines: { returned_qty?: number; name: string; variant?: string | null; variant_hi?: string | null; qty: number; unit: string; price: number; amount: number; items: { catalog_id: string | null; name_hi: string | null } | null }[]; subtotal: number; discount: number }

const initials = (n: string) => (Array.from(n.trim())[0] ?? '•').toUpperCase()
const ArtBills = () => (
  <svg width="120" height="104" viewBox="0 0 120 104" fill="none" stroke="var(--ink3)" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M28 8h64v88l-10-6-11 6-11-6-11 6-11-6-10 6z" fill="var(--s)" /><path d="M42 30h36M42 44h36M42 58h20" strokeDasharray="1 7" strokeWidth="3" /><path d="M78 58h0" stroke="var(--vt)" strokeOpacity="1" strokeWidth="6" />
  </svg>
)

// Bills tab: bills of any period (today by default). Making a bill is the Bolo bar (or the + for choosing items by hand).
const PAGE = 40
export function Bills() {
  const { t, lang } = useT()
  const [period, setPeriod] = useState<Period>(() => periodOf('today'))
  const [bills, setBills] = useState<BillRow[] | null>(null)
  const [more, setMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [failed, setFailed] = useState(false)
  const [sum, setSum] = useState<{ sales: number; bills: number } | null>(null)
  const sel = 'id,total,subtotal,discount,pay,status,created_at,share_token,customers(name),bill_lines(name,qty,returned_qty,unit,price,amount,items(catalog_id,name_hi))'
  const page = async (from: number) => {
    const { gte, lt } = rangeInstants(period)
    const { data, error } = await supabase.from('bills').select(sel).gte('created_at', gte).lt('created_at', lt).order('created_at', { ascending: false }).range(from, from + PAGE - 1)
    if (error) throw error
    return (data ?? []) as unknown as BillRow[]
  }
  const load = () => {
    setFailed(false)
    swr('bills:' + period.from + ':' + period.to, () => page(0), (v) => { setBills(v); setMore(v.length === PAGE) }).catch(() => setFailed(true))
    // totals come from the database for the whole period (the list below is paged), so the number is always the true one
    swr('billsum:' + period.from + ':' + period.to, async () => { const { data, error } = await supabase.rpc('day_summary', { p_from: period.from, p_to: period.to }); if (error || !data) throw error; return { sales: +data.sales, bills: +data.bills } }, setSum).catch(() => {})
  }
  useEffect(() => { setBills(null); setSum(null); load() }, [period.from, period.to]) // eslint-disable-line react-hooks/exhaustive-deps
  useSynced(() => { if (!bills || bills.length <= PAGE) load() }) // a longer list the owner is reading stays as it is
  async function showMore() {
    if (!bills || loadingMore) return
    setLoadingMore(true)
    try { const next = await page(bills.length); setBills([...bills, ...next]); setMore(next.length === PAGE) } catch { toast({ text: t('netDown') }) }
    setLoadingMore(false)
  }
  const multiDay = period.from !== period.to
  const nBills = sum?.bills ?? bills?.filter((b) => b.status === 'saved').length ?? 0
  const payLabel = (p: BillRow['pay']) => p === 'udhaar' ? t('udhaar') : p === 'upi' ? 'UPI' : t('payCash')
  const dayLabel = (s: string) => dayWord(s, lang)
  return (
    <main className="screen v2 has-bar">
      <TopBar title={t('tabBill')} right={<Tap className="pl-topbtn" onClick={() => navigate('/bolo?manual=1')}><Icon name="plus" size={22} />{t('plNew')}</Tap>} />
      <PeriodBar value={period} onChange={setPeriod} />
      {failed ? <LoadError onRetry={load} />
        : !bills ? <><div className="pl-hero"><i className="vsk" style={{ height: 20, width: 90 }} /><i className="vsk" style={{ height: 48, width: 180, marginTop: 8 }} /></div><div className="vc">{[0, 1, 2, 3].map((k) => <div key={k} className="vrow"><i className="vsk" style={{ width: 44, height: 44, borderRadius: 22 }} /><span className="t"><i className="vsk" style={{ width: 140, height: 20 }} /><i className="vsk" style={{ width: 90, height: 18, marginTop: 6 }} /></span><i className="vsk" style={{ width: 56, height: 20 }} /></div>)}</div></>
        : bills.length === 0 ? (
          <div className="vempty">
            <ArtBills />
            <h2>{t('billsEmptyH')}</h2>
            <p>{t('billsEmptyP')}</p>
            <span className="vsay"><Icon name="mic" size={22} />{t('sayEg')}</span>
            <Tap className="btn vo pl-one" onClick={() => navigate('/bolo')}><Icon name="mic" size={24} />{t('plMakeBill')}</Tap>
          </div>
        ) : (
          <>
            <div className="pl-hero">
              <div className="vlab">{nBills} {t(nBills === 1 ? 'billWord1' : 'billsWord')}</div>
              {sum ? <div className="vbig">{rupees(sum.sales)}</div> : <i className="vsk" style={{ height: 48, width: 180, marginTop: 8 }} />}
            </div>
            <div className="vc">
              {bills.map((b) => {
                const back = b.status === 'saved' && b.bill_lines.reduce((a, l) => a + Number(l.returned_qty ?? 0), 0) > 0
                return (
                  <Tap key={b.id} className="vrow" style={b.status === 'saved' ? undefined : { opacity: .55 }} onClick={() => navigate('/bill/' + b.id)}>
                    <span className="vav">{b.customers?.name ? initials(b.customers.name) : UI2 ? <Icon name="user" size={24} /> : '—'}</span>
                    <span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{multiDay ? dayLabel(b.created_at) + ', ' : ''}{clock(b.created_at)}, {b.status !== 'saved' ? t('removedWord') : payLabel(b.pay)}{back ? ', ' + (lang === 'en' ? 'returns' : 'wapas') : ''}</span></span>
                    <span className={`a ${b.pay === 'udhaar' ? 'ud' : ''}`} style={b.status === 'saved' ? undefined : { textDecoration: 'line-through' }}>{rupees(b.total)}</span>
                  </Tap>)
              })}
            </div>
            {more && <Tap className="btn outline" style={{ marginTop: 12 }} disabled={loadingMore} onClick={showMore}>{loadingMore ? '…' : lang === 'en' ? 'Show more' : lang === 'hi' ? 'और दिखाएँ' : 'Aur dikhayein'}</Tap>}
          </>
        )}
    </main>
  )
}

export function BillDetail({ id }: { id: string }) {
  const { t, lang } = useT()
  const [b, setB] = useState<BillRow | null | undefined>(undefined)
  const [sure, setSure] = useState(false)
  const [failed, setFailed] = useState(false)
  // variant columns come with migration 0012; until it is applied, fall back to the old column list so bills still open
  const sel = (v: boolean) => `id,total,subtotal,discount,pay,status,created_at,share_token,order_id,customers(id,name,phone),bill_lines(name,${v ? 'variant,variant_hi,' : ''}qty,returned_qty,unit,price,amount,items(catalog_id,name_hi))`
  const load = () => { setFailed(false); return supabase.from('bills').select(sel(true)).eq('id', id).maybeSingle()
    .then((r) => r.error ? supabase.from('bills').select(sel(false)).eq('id', id).maybeSingle() : r)
    .then(({ data, error }) => { if (error && error.code !== '22P02') setFailed(true); else setB((data ?? null) as unknown as BillRow | null) }, () => setFailed(true)) }
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  useSynced(load)
  if (failed) return <main className="screen v2 has-bar"><TopBar back="/bill" /><LoadError onRetry={() => { setB(undefined); load() }} /></main>
  if (b === undefined) return <main className="screen v2 has-bar"><TopBar back="/bill" /><i className="vsk" style={{ height: 200, borderRadius: 18 }} /></main>
  if (!b) return <NotFound back="/bill" title={t('billWord')} text={lang === 'hi' ? 'यह बिल नहीं मिला' : lang === 'en' ? 'This bill was not found' : 'Yeh bill nahi mila'} all={lang === 'hi' ? 'सभी बिल देखें' : lang === 'en' ? 'See all bills' : 'Sabhi bill dekhein'} />
  const link = `${location.origin}/b/${b.share_token}`
  const ph = (b.customers?.phone ?? '').replace(/\D/g, '')
  const lines = b.bill_lines.map((l) => ({ ...l, catalog_id: l.items?.catalog_id ?? null, name_hi: l.items?.name_hi ?? null, amount: Number(l.amount) }))
  const wa = `https://wa.me/${ph ? (ph.length === 10 ? '91' + ph : ph) : ''}?text=${encodeURIComponent(billMessage('', lang, b.total, lines.map((l) => ({ name: itemName(l, lang), qty: l.qty, amount: l.amount })), link))}`
  const removed = b.status !== 'saved'
  const undoOk = !removed && canUndo(b.created_at)
  const when = `${dayWord(b.created_at, lang)}, ${clock(b.created_at)}`
  async function remove() {
    setSure(false)
    if (!canUndo(b!.created_at)) { toast({ text: t('undoGone') }); load(); return }
    const { error } = await supabase.rpc('undo_bill', { p_bill: b!.id })
    if (error) { errorFx(); toast({ text: t('saveFailed') }); return }
    successFx(); invalidateShop(); toast({ text: b!.order_id ? t('orderBackReady') : t('billRemoved'), action: b!.order_id ? { label: t('rowOrders'), run: () => navigate('/orders/' + b!.order_id) } : undefined }); load()
  }
  const gross = lines.reduce((x, l) => x + l.amount, 0)
  const retVal = lines.reduce((x, l) => x + (Number(l.returned_qty ?? 0) > 0 && Number(l.qty) > 0 ? Math.round(Number(l.returned_qty) * l.amount / Number(l.qty)) : 0), 0)
  const disc = Number(b.discount) > 0 ? Math.round(Number(b.discount)) : 0
  const quiet = [retVal > 0 || disc > 0 ? `${t('plBill')} ${rupees(gross)}` : '', retVal > 0 ? `${t('plWapasWord')} −${rupees(retVal)}` : '', disc > 0 ? `${t('plChhoot')} −${rupees(disc)}` : ''].filter(Boolean).join(', ')
  const payLabel = removed ? t('removedWord') : b.pay === 'udhaar' ? t('udhaar') : b.pay === 'upi' ? 'UPI' : t('payCash')
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/bill" title={`${t('billWord')} #${b.share_token.slice(0, 4).toUpperCase()}`} />
      <div className="pl-hero" style={{ opacity: removed ? .7 : 1 }}>
        <div className="vlab">{b.customers?.name ?? t('walkInShort')}, {when}</div>
        <div className="vbig" style={{ textDecoration: removed ? 'line-through' : undefined }}>{rupees(Number(b.total))}</div>
        <div className="pl-meta"><span className={`vchip ${b.pay === 'udhaar' ? 'ud' : ''}`}>{payLabel}</span>{quiet && <span className="vlab">{quiet}</span>}</div>
      </div>
      <div className="vc">
        {lines.map((l, i) => {
          const r = Number(l.returned_qty ?? 0), q = Number(l.qty)
          const net = r > 0 ? l.amount - Math.round(r * (q > 0 ? l.amount / q : 0)) : l.amount
          return (
            <div key={i} className="vrow"><span className="t"><b>{itemName(l, lang)}</b><span>{+q.toFixed(3)} × {rupees(Number(l.price))}{r > 0 ? `, ${+r.toFixed(3)} ${t('plWapasWord')}` : ''}</span></span>
              <span className="a">{r > 0 && <s className="pl-was">{rupees(l.amount)}</s>}{rupees(net)}</span></div>)
        })}
      </div>
      {b.customers && <Tap className="vrow vc pl-phone" onClick={async () => { const p = await askText({ title: t('phoneOpt'), initial: b.customers!.phone ?? '' }) ?? ''; const dg = p.replace(/\D/g, ''); if (!dg) return; const { error } = await supabase.from('customers').update({ phone: dg }).eq('id', b.customers!.id); if (error) { errorFx(); return } successFx(); load() }}>
        <Icon name="phone" size={22} /><span className="t"><b>{b.customers.phone ?? t('addPhone')}</b></span><Icon name="chev" size={22} /></Tap>}
      {!removed && (
        <div className="pl-acts">
          <a className="btn wa tap" style={{ textDecoration: 'none' }} href={wa} target="_blank" rel="noreferrer"><Icon name="wa" size={22} />WhatsApp</a>
          <Tap className="btn outline" onClick={() => navigate('/wapas?bill=' + b.id)}><Icon name="undo" size={22} />{lang === 'en' ? 'Return items' : lang === 'hi' ? 'सामान वापस' : 'Saaman wapas'}</Tap>
          {undoOk ? <Tap className="btn quiet" onClick={() => setSure(true)}><Icon name="x" size={22} />{t('removeBill')}</Tap> : <p className="vlab pl-note">{t('undoGone')}</p>}
        </div>)}
      <Sheet open={sure} onClose={() => setSure(false)}>
        <h2 className="h2">{t('removeSure').replace('{x}', rupees(b.total))}</h2><div className="gap8" />
        <p>{t(b.pay === 'udhaar' ? 'removeSureU' : 'removeSureS')}</p><div className="gap16" />
        <Tap className="btn primary" onClick={remove}><Icon name="x" size={22} />{t('removeBill')}</Tap><div className="gap8" />
        <Tap className="btn quiet" onClick={() => setSure(false)}>{t('back')}</Tap>
      </Sheet>
    </main>
  )
}
