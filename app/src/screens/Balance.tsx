import { href } from '../lib/router'
import { useCallback, useEffect, useState } from 'react'
import { rupees } from '../lib/i18n'
import { pub } from '../lib/supabase'
import { Icon } from '../components/Icon'
import type { L3 } from '../components/BillCard'
import { Bar, CxBrand, CxError, CxNote, CxWait, readLang, saveLang } from '../components/Cx'
import { upiUrl, useCustPage } from '../lib/cust'

// Public page the customer opens from the reminder: their balance and recent entries. No login.
type Pub = { slug?: string | null; store: string; area: string | null; phone: string | null; upi: string | null; updated: string | null; customer: string; balance: number; entries: { amount: number; kind: string; at: string; bill: string | null }[] }
const BT: Record<L3, { due: string; clear: string; hisaab: string; took: string; paid: string; none: string; noneP: string; upi: string; call: string; after: string; upd: string; see: string }> = {
  hi: { due: 'आपका बाकी', clear: 'सब चुकता', hisaab: 'हिसाब', took: 'सामान लिया', paid: 'पैसे जमा किए', none: 'हिसाब नहीं मिला', noneP: 'यह लिंक गलत या पुराना है। दुकान से नया लिंक माँगें।', upi: 'UPI से चुकाएँ', call: 'दुकान को कॉल करें', after: 'बाकी', upd: 'अपडेट', see: 'बिल देखें' },
  hinglish: { due: 'Aapka baaki', clear: 'Sab chukta', hisaab: 'Hisaab', took: 'Saaman liya', paid: 'Paise jama kiye', none: 'Hisaab nahi mila', noneP: 'Yeh link galat ya purana hai. Dukaan se naya link maangein.', upi: 'UPI se chukayein', call: 'Dukaan ko call karein', after: 'Baaki', upd: 'Update', see: 'Bill dekhein' },
  en: { due: 'Balance due', clear: 'All paid', hisaab: 'Account', took: 'Bought items', paid: 'Paid', none: 'Account not found', noneP: 'This link is wrong or old. Ask the shop for a new one.', upi: 'Pay by UPI', call: 'Call the shop', after: 'Balance', upd: 'Updated', see: 'See bill' },
}

export function BalancePage({ token }: { token: string }) {
  const [d, setD] = useState<Pub | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [bl, setBl] = useState<L3>(readLang())
  const B = BT[bl]
  const load = useCallback(() => {
    setFailed(false); setD(undefined)
    pub.rpc('public_balance', { p_token: token }).then(({ data, error }) => { if (error) setFailed(true); else setD((data as Pub) ?? null) }, () => setFailed(true))
  }, [token])
  useEffect(load, [load])
  useCustPage(d?.store)
  const top = { lang: bl, onLang: (l: L3) => { setBl(l); saveLang(l) } }
  if (!d) return <main className="c"><Bar {...top} title={d === null ? B.none : failed ? 'Digi Udyog' : undefined} />{failed ? <CxError lang={bl} onRetry={load} /> : d === undefined ? <CxWait /> : <CxNote title={B.none} text={B.noneP} />}</main>
  const bal = Number(d.balance)
  const fmtD = (iso: string) => {
    const x = new Date(iso), h = x.getHours(), m = String(x.getMinutes()).padStart(2, '0')
    const day = x.toLocaleDateString(bl === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' })
    const part = bl === 'en' ? (h < 12 ? 'am' : 'pm') : h < 12 ? (bl === 'hi' ? 'सुबह' : 'subah') : h < 17 ? (bl === 'hi' ? 'दोपहर' : 'dopahar') : (bl === 'hi' ? 'शाम' : 'shaam')
    const hh = ((h + 11) % 12) + 1
    return bl === 'en' ? `${day}, ${hh}:${m} ${part}` : `${day}, ${part} ${hh}:${m}`
  }
  let run = bal
  const rows = d.entries.map((e) => { const r = { ...e, after: run }; run -= Number(e.amount); return r })
  return (
    <main className="c c-paper">
      <Bar {...top} title={d.store} sub={d.area} />
      <div className="c-body">
        <section className="c-state">
          <h2 className="sum">{bal > 0 ? rupees(Math.round(bal)) : B.clear}</h2>
          <p>{[bal > 0 && B.due, d.customer].filter(Boolean).join(', ')}</p>
          {d.updated && <p>{B.upd}: {fmtD(d.updated)}</p>}
        </section>
        <div className="c-stack">
          {bal > 0 && d.upi && <a className="c-btn main" href={upiUrl(d.upi, d.store, bal, d.customer)}><Icon name="qr" size={22} />{B.upi}</a>}
          {d.slug && <a className="c-btn" href={href('/s/' + d.slug)}><Icon name="bag" size={22} />{{ hinglish: 'Online order karein', hi: 'ऑनलाइन ऑर्डर करें', en: 'Order online' }[bl]}</a>}
          {d.phone && <a className="c-btn" href={'tel:' + d.phone}><Icon name="phone" size={22} />{B.call}</a>}
        </div>
        <section className="c-box"><header><h2>{B.hisaab}</h2></header>
          <ul className="c-mine">{rows.map((e, i) => {
            const took = Number(e.amount) > 0
            const inner = <><span><b>{took ? B.took : B.paid}</b>{fmtD(e.at)}{e.bill && <u>{B.see}</u>}</span><span className="r"><b>{took ? '+' : '−'} {rupees(Math.abs(Number(e.amount)))}</b><em>{B.after} {rupees(e.after)}</em></span></>
            return <li key={i}>{e.bill ? <a href={href('/b/' + e.bill)}>{inner}</a> : <div>{inner}</div>}</li>
          })}</ul>
        </section>
        <CxBrand />
      </div>
    </main>
  )
}
