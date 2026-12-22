import { useCallback, useEffect, useState } from 'react'
import { useT, rupees } from '../lib/i18n'
import { swr } from '../lib/swr'
import { supabase } from '../lib/supabase'
import { useNewOrders } from './Orders'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { LoadError, Tap } from '../components/ui'
import { Icon, Logo } from '../components/Icon'
import { loadShop } from '../lib/shop'
import { usePlan } from '../lib/plan'
import { useQueued } from '../lib/offlineQueue'

type Sum = { sales: number; udhaar_given: number; bills: number; cash?: number; upi?: number }
type Row = { id: string; total: number; pay: 'cash' | 'upi' | 'udhaar'; created_at: string; customers: { name: string } | null; bill_lines: { name: string }[] }
const clock = (s: string) => new Date(s).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: false })

function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const u = () => setOn(true), d = () => setOn(false)
    window.addEventListener('online', u); window.addEventListener('offline', d)
    return () => { window.removeEventListener('online', u); window.removeEventListener('offline', d) }
  }, [])
  return on
}

// Home: today's number, who owes you, Poochho, latest bills. Nothing else.
export function Home() {
  const { t, lang } = useT()
  const { store } = useStore()
  const { plan } = usePlan()
  const [sum, setSum] = useState<Sum | null>(null)
  const [oweTotal, setOweTotal] = useState<number | null>(null)
  const [oweN, setOweN] = useState(0)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [failed, setFailed] = useState(false)
  const queued = useQueued().length
  const online = useOnline()
  const newOrders = useNewOrders()

  const load = useCallback(() => {
    setFailed(false)
    const start = new Date(); start.setHours(0, 0, 0, 0)
    swr('home:sum', async () => { const { data, error } = await supabase.rpc('today_summary'); if (error || !data) throw error; return { sales: Number(data.sales), udhaar_given: Number(data.udhaar_given), bills: Number(data.bills), cash: data.cash != null ? Number(data.cash) : undefined, upi: data.upi != null ? Number(data.upi) : undefined } }, setSum).catch(() => setFailed(true))
    swr('home:owe', async () => { const { data, error } = await supabase.from('customer_balances').select('balance').gt('balance', 0); if (error) throw error; const rows = data ?? []; return { t: rows.reduce((a, c) => a + Number(c.balance), 0), n: rows.length } }, (v) => { setOweTotal(v.t); setOweN(v.n) }).catch(() => setFailed(true))
    swr('home:rows', async () => { const { data, error } = await supabase.from('bills').select('id,total,pay,created_at,customers(name),bill_lines(name)').eq('status', 'saved').gte('created_at', start.toISOString()).order('created_at', { ascending: false }).limit(3); if (error) throw error; return (data ?? []) as unknown as Row[] }, setRows).catch(() => setFailed(true))
  }, [])
  useEffect(() => { load() }, [load])
  // warm the shop + Universe after the first paint so the first bill opens fast (Home itself no longer waits for them)
  useEffect(() => { const id = setTimeout(() => { void loadShop().catch(() => {}) }, 1200); return () => clearTimeout(id) }, [])

  const loading = !failed && (!sum || oweTotal == null || !rows)
  const offline = !online || queued > 0
  const retry = () => { setSum(null); setOweTotal(null); setRows(null); load() }
  const payLabel = (p: Row['pay']) => p === 'udhaar' ? t('udhaar') : p === 'upi' ? 'UPI' : 'Cash'

  return (
    <main className="screen v2 has-bar">
      <div className="vtop" style={{ gap: 12 }}>
        <Logo size={40} />
        <h1>{store?.name}</h1>
        <Tap className="ib" aria-label="QR" onClick={() => navigate('/dukaan')}><Icon name="qr" size={24} /></Tap>
        <Tap className="ib" aria-label={t('settingsShort')} onClick={() => navigate('/settings')}><Icon name="sliders" size={24} /></Tap>
      </div>
      {offline && (
        <div className="vbanner" role="status">
          <Icon name="cloudOff" size={24} />
          <div style={{ flex: 1 }}>
            <b>{queued > 0 ? t('queueBanner').replace('{n}', String(queued)) : t('netDown')}</b>
            {queued > 0 && <span>{t('queueSub')}</span>}
          </div>
        </div>
      )}
      {failed && !sum ? <LoadError onRetry={retry} /> : loading ? <HomeSkeleton /> : (
        <div className="vstack">
          {/* 1. today, once: tap the card for the full Hisaab */}
          <Tap className="vc" style={{ textAlign: 'left', padding: 20, display: 'block' }} onClick={() => navigate('/hisaab')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="vlab">{t('todaySales')} · {sum!.bills} {t('billsWord')}</span>
              <span className="ulink vlab" style={{ color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>{t('hisaabTitle')}<Icon name="chev" size={18} /></span>
            </div>
            <div className="vbig" style={{ margin: '8px 0 16px' }}>{rupees(sum!.sales)}</div>
            <div className="vsplit">
              <div><div className="vlab">Cash</div><b>{rupees(sum!.cash ?? 0)}</b></div>
              <div><div className="vlab">UPI</div><b>{rupees(sum!.upi ?? 0)}</b></div>
              <div><div className="vlab">{t('udhaar')}</div><b className="ud">{rupees(sum!.udhaar_given)}</b></div>
            </div>
          </Tap>
          {/* 2. who owes you */}
          <Tap className="vnote" style={{ textAlign: 'left', width: '100%', minHeight: 72 }} onClick={() => navigate('/udhaar')}>
            <Icon name="book" size={24} />
            <b style={{ flex: 1 }}>{t('baakiUdhaar')}<span style={{ display: 'block', fontWeight: 500, fontSize: 16 }}>{oweN} {lang === 'en' ? 'people' : lang === 'hi' ? 'लोग' : 'log'}</span></b>
            <span className="vfig">{rupees(oweTotal ?? 0)}</span><Icon name="chev" size={22} />
          </Tap>
          {/* 3. the three things you do all day */}
          <div className="vgrid3">
            <Tap className="btn primary vq" onClick={() => navigate('/bolo')}><Icon name="receipt" size={26} /><span>{lang === 'en' ? 'Bill' : lang === 'hi' ? 'बिल' : 'Bill'}</span></Tap>
            <Tap className="btn outline vq" onClick={() => navigate('/bolo?stock=1')}><Icon name="box" size={26} /><span>{lang === 'en' ? 'Stock in' : lang === 'hi' ? 'माल आया' : 'Maal aaya'}</span></Tap>
            <Tap className="btn outline vq" onClick={() => navigate('/poochho')}><span style={{ color: 'var(--vt)', lineHeight: 0 }}><Icon name="mic" size={26} /></span><span>{t('poochho')}</span></Tap>
          </div>
          {/* 4. online orders, only loud when there is something new */}
          <Tap className="vrow vc" style={{ minHeight: 64 }} onClick={() => navigate('/orders')}>
            <Icon name="bag" size={24} /><span className="t"><b>{t('rowOrders')}</b></span>
            {newOrders > 0 ? <span className="vchip" style={{ background: 'var(--ink)', color: 'var(--on-ac)' }}>{t('newOrdersN').replace('{n}', String(newOrders))}</span> : <Icon name="chev" size={22} />}
          </Tap>
          {/* 4b. plan row: hidden once a paid plan is active */}
          {plan?.source !== 'paid' && (
            <Tap className="vrow vc" style={{ minHeight: 64 }} onClick={() => navigate('/plans')}>
              <Icon name="tick" size={24} /><span className="t"><b>{lang === 'en' ? 'Plans' : lang === 'hi' ? 'प्लान' : 'Plan'}</b><span>{lang === 'en' ? 'Prices and what you get' : lang === 'hi' ? 'दाम और क्या मिलेगा' : 'Daam aur kya milega'}</span></span><Icon name="chev" size={22} />
            </Tap>
          )}
          {/* 5. latest bills */}
          {rows && rows.length > 0 && (
            <div className="vc">
              <div className="vrow" style={{ minHeight: 56, padding: '8px 16px' }}>
                <span className="t"><b>{t('recentBills')}</b></span>
                <Tap className="ulink vlab" style={{ height: 40, color: 'var(--ink)' }} onClick={() => navigate('/bill')}>{t('seeAll')}</Tap>
              </div>
              {rows.map((b) => (
                <Tap key={b.id} className="vrow" onClick={() => navigate('/bill/' + b.id)}>
                  <span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{b.bill_lines.length} {t('itemsN').replace('{n} ', '')} · {clock(b.created_at)} · {payLabel(b.pay)}</span></span>
                  <span className={`a ${b.pay === 'udhaar' ? 'ud' : ''}`}>{rupees(Number(b.total))}</span>
                </Tap>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  )
}

function HomeSkeleton() {
  const { t } = useT()
  return (
    <div className="vstack" aria-busy="true">
      <div className="vc" style={{ padding: 20 }}>
        <i className="vsk" style={{ width: 120, height: 20 }} />
        <i className="vsk" style={{ width: 200, height: 56, margin: '12px 0 20px' }} />
        <div className="vsplit">{[0, 1, 2].map((k) => <div key={k}><i className="vsk" style={{ width: 48, height: 20 }} /><i className="vsk" style={{ width: 72, height: 24, marginTop: 8 }} /></div>)}</div>
      </div>
      <div className="vgrid2">{[0, 1].map((k) => <div key={k} className="vc" style={{ padding: 16, height: 120 }}><i className="vsk" style={{ width: 24, height: 24 }} /><i className="vsk" style={{ width: 104, height: 20, marginTop: 16 }} /><i className="vsk" style={{ width: 88, height: 24, marginTop: 8 }} /></div>)}</div>
      <p className="vlab" style={{ textAlign: 'center', marginTop: 4 }}>{t('loadingHisaab')}</p>
    </div>
  )
}
