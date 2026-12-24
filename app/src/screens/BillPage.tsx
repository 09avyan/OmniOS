import { href } from '../lib/router'
import { useCallback, useEffect, useState } from 'react'
import { pub } from '../lib/supabase'
import { Icon } from '../components/Icon'
import { BillCard, billMessage, itemName, type BillData, type BillLine, type L3 } from '../components/BillCard'
import { Bar, CxBrand, CxError, CxNote, CxWait, readLang, saveLang } from '../components/Cx'
import { upiUrl, useCustPage } from '../lib/cust'
import { rupees } from '../lib/i18n'

// Public bill page the customer opens from WhatsApp. No login; shows only this one bill.
type Raw = Omit<BillData, 'no' | 'lines'> & { lang: string; slug: string | null; phone: string | null; upi: string | null; khata: string | null; no: number; lines: BillLine[] }
const T: Record<L3, { order: string; khata: string; due: string; dueNow: string; pay: string; none: string; noneP: string; call: string }> = {
  hi: { order: 'ऑनलाइन ऑर्डर', khata: 'मेरा खाता', due: 'आपके खाते में लिखा', dueNow: 'अब कुल बाकी', pay: 'UPI से चुकाएँ', none: 'बिल नहीं मिला', noneP: 'यह लिंक गलत या पुराना है। दुकान से नया लिंक माँगें।', call: 'दुकान को कॉल करें' },
  hinglish: { order: 'Online order', khata: 'Mera khata', due: 'Aapke khate mein likha', dueNow: 'Ab kul baaki', pay: 'UPI se chukayein', none: 'Bill nahi mila', noneP: 'Yeh link galat ya purana hai. Dukaan se naya link maangein.', call: 'Dukaan ko call karein' },
  en: { order: 'Order online', khata: 'My khata', due: 'Written in your khata', dueNow: 'Total due now', pay: 'Pay by UPI', none: 'Bill not found', noneP: 'This link is wrong or old. Ask the shop for a new one.', call: 'Call the shop' },
}

export function BillPage({ token }: { token: string }) {
  const [bill, setBill] = useState<Raw | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [lang, setLang] = useState<L3>(readLang())
  const [due, setDue] = useState(0) // what this customer owes in all, from their own khata page
  const L = T[lang]
  useCustPage(bill?.store)
  const load = useCallback(() => {
    setFailed(false); setBill(undefined)
    pub.rpc('public_bill', { p_token: token }).then(({ data, error }) => {
      if (error) { setFailed(true); return }
      const b = (data as Raw | null) ?? null
      setBill(b)
      setLang(readLang(b?.lang))
      if (b?.pay === 'udhaar' && b.khata && b.status === 'saved') pub.rpc('public_balance', { p_token: b.khata }).then(({ data: k }) => setDue(Math.max(0, Number((k as { balance?: number } | null)?.balance ?? 0))), () => {})
    }, () => setFailed(true))
  }, [token])
  useEffect(load, [load])
  const pick = (n: L3) => { setLang(n); saveLang(n); pub.rpc('set_bill_lang', { p_token: token, p_lang: n }).then(() => {}, () => {}) }
  const share = () => {
    if (!bill) return
    const text = billMessage(bill.store, lang, bill.total, bill.lines.map((l) => ({ name: itemName(l, lang), qty: l.qty, amount: l.amount })), location.href)
    if (navigator.share) navigator.share({ text }).catch(() => {})
    else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener')
  }
  const top = { lang, onLang: pick }
  if (!bill) return <main className="c"><Bar {...top} title={bill === null ? L.none : failed ? 'Digi Udyog' : undefined} />{failed ? <CxError lang={lang} onRetry={load} /> : bill === undefined ? <CxWait /> : <CxNote title={L.none} text={L.noneP} />}</main>
  return (
    <main className="c c-paper">
      <Bar {...top} title={bill.store} sub={bill.area} />
      <div className="c-body">
        <BillCard lang={lang} b={{ ...bill, no: String(bill.no) }} />
        {due > 0 && <a className="c-due" href={href('/k/' + bill.khata)}><span><b>{L.due}</b>{L.dueNow}</span><b>{rupees(Math.round(due))}</b></a>}
        <div className="c-stack">
          {due > 0 && bill.upi && <a className="c-btn main" href={upiUrl(bill.upi, bill.store, due, bill.customer ?? '')}><Icon name="qr" size={22} />{L.pay}</a>}
          {bill.pay === 'udhaar' && bill.khata && <a className={`c-btn${due > 0 && bill.upi ? '' : ' main'}`} href={href('/k/' + bill.khata)}>{L.khata}</a>}
          {bill.slug && <a className={`c-btn${bill.pay === 'udhaar' && bill.khata ? '' : ' main'}`} href={href('/s/' + bill.slug)}>{L.order}</a>}
          <button className="c-btn" onClick={share}><Icon name="wa" size={22} />{lang === 'en' ? 'Share on WhatsApp' : lang === 'hi' ? 'WhatsApp पर भेजें' : 'WhatsApp par bhejein'}</button>
          {bill.phone && <a className="c-btn" href={'tel:' + bill.phone}><Icon name="phone" size={22} />{L.call}</a>}
        </div>
        <CxBrand />
      </div>
    </main>
  )
}
