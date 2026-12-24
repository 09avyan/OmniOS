import { useEffect, useMemo, useState } from 'react'
import { rupees, useL, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { goBack, navigate } from '../lib/router'
import { custLabel, isLow, loadShop, type Shop } from '../lib/shop'
import { keepSize, clock, dayWord } from '../lib/when'
import { nameHit } from '../lib/find'
import { searchItems } from '../voice/draft'
import { Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { qtyText } from '../screens/plus/common'
import { Pic } from './ItemArt'
import { useJobs } from './jobs'

type Bill = { id: string; total: number; pay: string; created_at: string; customers: { name: string } | null }
/** One search for the whole shop: customers, items, bills and the app's own pages. */
export function Search() {
  const { L, lang } = useL()
  const { t } = useT()
  const [q, setQ] = useState(() => new URLSearchParams(location.search).get('q') ?? '')
  const [shop, setShop] = useState<Shop | null>(null)
  const [bills, setBills] = useState<Bill[]>([])
  const jobs = useJobs()
  useEffect(() => { loadShop().then((s) => { setShop(s); void s.uniReady.then(() => setShop({ ...s })) }, () => {}) }, [])
  const s = q.trim(), digits = s.replace(/\D/g, '')
  useEffect(() => { // what was typed stays when the owner opens a result and comes back
    history.replaceState(history.state, '', location.pathname + (s ? '?q=' + encodeURIComponent(s) : ''))
    if (s.length < 2) { setBills([]); return }
    let on = true
    const id = setTimeout(() => {
      const cols = 'id,total,pay,created_at'
      const amount = /^₹?\s*\d[\d,]*$/.test(s) ? Number(digits) : null
      const ask = amount != null
        ? supabase.from('bills').select(cols + ',customers(name)').eq('total', amount)
        : supabase.from('bills').select(cols + ',customers!inner(name)').ilike('customers.name', `%${s.replace(/[%_\\,()]/g, '')}%`)
      ask.eq('status', 'saved').order('created_at', { ascending: false }).limit(5).then(({ data }) => { if (on) setBills((data ?? []) as unknown as Bill[]) }, () => {})
    }, 250)
    return () => { on = false; clearTimeout(id) }
  }, [s, digits])
  const people = useMemo(() => !shop || !s ? [] : shop.customers.filter((c) => nameHit(custLabel(c), s) || (digits.length > 3 && (c.phone ?? '').includes(digits))).sort((a, b) => b.balance - a.balance).slice(0, 5), [shop, s, digits])
  const items = useMemo(() => { if (!shop || s.length < 2) return []; const l = searchItems(s, shop, 12); return [...l.filter((m) => m.shop), ...l.filter((m) => !m.shop)].slice(0, 6) }, [shop, s])
  const pages = s.length < 2 ? [] : jobs.flatMap(([, l]) => l).filter((j) => nameHit(j.word, s)).slice(0, 4)
  const nothing = s.length > 1 && shop && !people.length && !items.length && !bills.length && !pages.length
  return (
    <main className="screen v2 hm-sr">
      <div className="hm-sb"><Tap className="ib" aria-label={t('back')} onClick={() => goBack('/')}><Icon name="back" size={24} /></Tap>
        <label className="pl-search"><input type="search" enterKeyHint="search" autoFocus autoComplete="off" placeholder={L('Naam, saaman ya bill ki rakam', 'नाम, सामान या बिल की रकम', 'Name, item or bill amount')} aria-label={L('Dhoondhein', 'ढूँढें', 'Search')} value={q} onChange={(e) => setQ(e.target.value)} />{q && <Tap className="od-clr" aria-label={L('Mitayein', 'मिटाएँ', 'Clear')} onClick={() => setQ('')}><Icon name="x" size={22} /></Tap>}</label></div>
      {!s && <p className="hm-e">{L('Jaise: Gupta ji, cheeni, 250', 'जैसे: गुप्ता जी, चीनी, 250', 'Try: Gupta ji, cheeni, 250')}</p>}
      {nothing && <div className="vempty"><h2>{t('noMatch')}</h2><p>{L('Doosri spelling se dekhein, ya sirf pehla shabd likhein.', 'दूसरी स्पेलिंग से देखें, या सिर्फ़ पहला शब्द लिखें।', 'Try another spelling, or only the first word.')}</p></div>}
      {people.length > 0 && <section><h2 className="pl-sec">{L('Grahak', 'ग्राहक', 'Customers')}</h2><div className="vc">{people.map((c) => <Tap key={c.id} className="vrow" onClick={() => navigate('/udhaar/' + c.id)}>
        <i className="vav" aria-hidden="true">{c.name.trim().slice(0, 1).toUpperCase()}</i><span className="t"><b>{custLabel(c)}</b>{c.phone && <span>{c.phone}</span>}</span><span className="a">{rupees(Math.abs(c.balance))}<small>{c.balance < 0 ? t('advance') : t('udhaar')}</small></span></Tap>)}</div></section>}
      {items.length > 0 && <section><h2 className="pl-sec">{L('Saaman', 'सामान', 'Items')}</h2><div className="vc">{items.map((m) => {
        const pr = m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null, nm = keepSize(lang === 'hi' ? m.hi : lang === 'en' ? m.en : m.hinglish)
        return <div key={m.id} className="hm-act"><Tap className="vrow" onClick={() => navigate(m.shop ? '/maal?q=' + encodeURIComponent(m.shop.name) : '/bolo?manual=stock&add=' + encodeURIComponent(m.id))}>
          <Pic i={{ name: m.hinglish, catalog_id: m.id }} size={36} /><span className="t"><b>{nm}</b><span>{pr != null ? `₹${+pr.toFixed(2)}` : t('noPrice')}{m.shop?.stock_known ? `, ${m.shop.stock <= 0 ? L('khatam', 'ख़त्म', 'out') : L(`${qtyText(m.shop.stock, m.shop.unit)} bacha`, `${qtyText(m.shop.stock, m.shop.unit)} बचा`, `${qtyText(m.shop.stock, m.shop.unit)} left`)}${isLow(m.shop) && m.shop.stock > 0 ? L(', kam', ', कम', ', low') : ''}` : ''}</span></span></Tap>
          <Tap className="btn s small outline" aria-label={`${nm}: ${L('Bill', 'बिल', 'Bill')}`} onClick={() => navigate('/bolo?manual=1&add=' + encodeURIComponent(m.id))}><Icon name="plus" size={18} />{L('Bill', 'बिल', 'Bill')}</Tap></div> })}</div></section>}
      {bills.length > 0 && <section><h2 className="pl-sec">{L('Bill', 'बिल', 'Bills')}</h2><div className="vc">{bills.map((b) => <Tap key={b.id} className="vrow" onClick={() => navigate('/bill/' + b.id)}>
        <i className="pay"><Icon name={b.pay === 'udhaar' ? 'book' : b.pay === 'upi' ? 'qr' : 'cash'} size={24} /></i><span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{dayWord(b.created_at, lang)}, {clock(b.created_at)}</span></span><span className="a">{rupees(+b.total)}</span></Tap>)}</div></section>}
      {pages.length > 0 && <section><h2 className="pl-sec">{L('App mein', 'ऐप में', 'In the app')}</h2><div className="vc">{pages.map((j) => <Tap key={j.to} className="vrow" onClick={() => navigate(j.to)}><Icon name={j.icon} size={24} /><span className="t"><b>{j.word}</b></span><Icon name="chev" size={18} /></Tap>)}</div></section>}
    </main>
  )
}
