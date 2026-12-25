import { useEffect, useState } from 'react'
import { rupees, useL, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { visibleInterval } from '../lib/poll'
import { readCache, writeCache } from '../lib/swr'
import { errorFx, notifyFx, successFx } from '../lib/feedback'
import { BACK, backWord, mapUrl } from '../lib/delivery'
import { orderCode } from '../lib/orders'
import { askPick, LoadError, Sheet, Tap, toast } from '../components/ui'
import { Icon } from '../components/Icon'
import { itemName } from '../components/BillCard'
import { UpiQr } from '../components/UpiSheet'
import { useOnline } from '../lib/offlineQueue'

type Line = { name: string; name_hi: string | null; catalog_id: string | null; unit: string; qty: number }
type Trip = { id: string; token: string; name: string; phone: string; address: string; area: string | null; out_at: string; total: number; lines: Line[] }
type Done = { id: string; token: string; name: string; paid: 'cash' | 'upi' | 'later'; at: string; total: number }
type Home = { name: string; shop: string; phone: string | null; upi: string | null; city: string | null; later: boolean; cash: number; orders: Trip[]; done: Done[] }

/** The whole app for a delivery person: their orders, the address, the money, and nothing else of the shop. */
export function Rider() {
  const { L, lang } = useL(), { setLang } = useT()
  const online = useOnline()
  const [h, setH] = useState<Home | undefined>(() => readCache<Home>('rider'))
  const [failed, setFailed] = useState(false)
  const [pay, setPay] = useState<Trip | null>(null), [qr, setQr] = useState(false), [back, setBack] = useState<Trip | null>(null)
  const [busy, setBusy] = useState(false)
  const load = () => { void supabase.rpc('rider_home').then(({ data, error }) => {
    if (error) { setFailed(true); return }
    setFailed(false)
    const v = data as Home, had = readCache<Home>('rider')
    if (had && v.orders.some((o) => !had.orders.some((x) => x.id === o.id))) notifyFx() // a new delivery was handed to this person
    writeCache('rider', v); setH(v)
  }, () => setFailed(true)) }
  useEffect(() => visibleInterval(load, 20000), []) // eslint-disable-line react-hooks/exhaustive-deps
  async function send(call: PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true)
    const { error } = await call
    setBusy(false); load()
    if (!error) { successFx(); setPay(null); setQr(false); setBack(null); return true }
    errorFx()
    toast({ text: /not_yours/.test(error.message) ? L('Yeh order ab aapke paas nahi hai. Dukaan se poochhein.', 'यह ऑर्डर अब आपके पास नहीं है। दुकान से पूछें।', 'This order is not with you any more. Ask the shop.') : L('Net nahi mila. Dobara dabayein, bill do baar nahi banega.', 'नेट नहीं मिला। दोबारा दबाएँ, बिल दो बार नहीं बनेगा।', 'No internet. Press again, it will not be billed twice.') })
    return false
  }
  const done = (o: Trip, paid: Done['paid']) => send(supabase.rpc('rider_done', { p_order: o.id, p_paid: paid }))
  async function out() {
    if (await askPick({ title: L('Is phone se bahar jayein?', 'इस फ़ोन से बाहर जाएँ?', 'Log out of this phone?'), pick: [L('Nahi', 'नहीं', 'No'), L('Haan, bahar jayein', 'हाँ, बाहर जाएँ', 'Yes, log out')] }) === 1) void supabase.auth.signOut({ scope: 'local' })
  }
  const paidWord = (p: Done['paid']) => p === 'cash' ? L('Cash', 'कैश', 'Cash') : p === 'upi' ? 'UPI' : L('Baad mein', 'बाद में', 'Later')
  if (!h) return <main className="screen v2 rd">{failed ? <LoadError onRetry={load} /> : <><i className="vsk" style={{ height: 100, borderRadius: 18 }} /><i className="vsk" style={{ height: 300, borderRadius: 18, marginTop: 12 }} /></>}
    {failed && <Tap className="btn quiet" onClick={out}>{L('Bahar jayein', 'बाहर जाएँ', 'Log out')}</Tap>}</main>
  return (
    <main className="screen v2 rd">
      <header className="rd-h"><div><h1>{h.name}</h1><p>{h.shop}</p></div>
        {h.phone && <a className="ib tap" href={'tel:' + h.phone} aria-label={L('Dukaan ko call karein', 'दुकान को कॉल करें', 'Call the shop')}><Icon name="phone" size={24} /></a>}
        <Tap className="ib" aria-label={L('Bahar jayein', 'बाहर जाएँ', 'Log out')} onClick={out}><Icon name="out" size={24} /></Tap></header>
      {(!online || failed) && <p className="vnote" role="status">{L('Internet nahi hai. Pata aur phone chalega, "de diya" net aane par dabayein.', 'इंटरनेट नहीं है। पता और फ़ोन चलेगा, "दे दिया" नेट आने पर दबाएँ।', 'No internet. Address and phone still work, press “Delivered” when it is back.')}</p>}
      <section className="dn"><i><Icon name="cash" size={28} /></i><span className="t"><span>{L('Dukaan ko dena hai', 'दुकान को देना है', 'To hand to the shop')}</span><b>{rupees(Number(h.cash))}</b></span></section>

      {h.orders.length === 0 && <div className="vc od-none"><p>{L('Abhi koi delivery nahi. Dukaan se milte hi yahan dikhegi.', 'अभी कोई डिलीवरी नहीं। दुकान से मिलते ही यहाँ दिखेगी।', 'No delivery now. It shows here when the shop gives you one.')}</p></div>}
      <div className="od-list">{h.orders.map((o) => <article key={o.id} className="vc rd-o">
        <header><span><b>{o.name}</b><small>#{orderCode(o.token)}</small></span><strong>{rupees(Number(o.total))}</strong></header>
        <p className="rd-a"><Icon name="pin" size={24} /><span>{[o.address, o.area].filter(Boolean).join(', ')}</span></p>
        <div className="vgrid2">
          <a className="btn outline s tap" href={'tel:' + o.phone}><Icon name="phone" size={22} />{L('Call', 'कॉल', 'Call')}</a>
          <a className="btn outline s tap" href={mapUrl([o.address, o.area, h.city ?? 'Indore'])} target="_blank" rel="noreferrer"><Icon name="pin" size={22} />{L('Rasta', 'रास्ता', 'Map')}</a>
        </div>
        <details><summary>{L(`${o.lines.length} saaman`, `${o.lines.length} सामान`, `${o.lines.length} ${o.lines.length === 1 ? 'item' : 'items'}`)}</summary><ul>{o.lines.map((l, i) => <li key={i}><span>{itemName({ ...l, price: 0, amount: 0 }, lang)}</span><b>{+l.qty}{/^(pc|pcs|nag)$/i.test(l.unit) ? '' : ' ' + l.unit}</b></li>)}</ul></details>
        <Tap className="btn primary" disabled={busy} onClick={() => { setQr(false); setPay(o) }}><Icon name="tick" size={24} stroke={3} />{L('Saaman de diya', 'सामान दे दिया', 'Delivered')}</Tap>
        <Tap className="btn quiet" disabled={busy} onClick={() => setBack(o)}>{L('Nahi de paya', 'नहीं दे पाया', 'Could not deliver')}</Tap>
      </article>)}</div>

      {h.done.length > 0 && <><h2 className="pl-sec">{L(`Aaj pahunchaye: ${h.done.length}`, `आज पहुँचाए: ${h.done.length}`, `Delivered today: ${h.done.length}`)}</h2>
        <div className="vc">{h.done.map((o) => <div key={o.id} className="vrow"><Icon name="tick" size={24} /><span className="t"><b>{o.name}</b><span>#{orderCode(o.token)}, {paidWord(o.paid)}</span></span><span className="a">{rupees(Number(o.total))}</span></div>)}</div></>}
      <div className="vseg vseg3" role="group" aria-label={L('Bhasha', 'भाषा', 'Language')} style={{ marginTop: 24 }}>{([['hi', 'हिन्दी'], ['hinglish', 'Hinglish'], ['en', 'English']] as const).map(([k, w]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{w}</button>)}</div>

      <Sheet open={!!pay} onClose={() => { setPay(null); setQr(false) }}>{pay && <>
        <h2 className="h2">{L(`${pay.name} se ${rupees(Number(pay.total))}`, `${pay.name} से ${rupees(Number(pay.total))}`, `${rupees(Number(pay.total))} from ${pay.name}`)}</h2>
        {qr ? <><div className="center"><UpiQr upi={h.upi!} name={h.shop} amount={Number(pay.total)} /></div>
          <p className="vlab">{L('Grahak ke phone par "payment ho gaya" dekh kar dabayein.', 'ग्राहक के फ़ोन पर "पेमेंट हो गया" देखकर दबाएँ।', 'Press only after seeing “paid” on the customer’s phone.')}</p><div className="gap8" />
          <Tap className="btn primary" disabled={busy} onClick={() => done(pay, 'upi')}>{busy ? '…' : L('UPI mil gaya', 'UPI मिल गया', 'UPI received')}</Tap></>
        : <><p className="vlab">{L('Paise kaise mile?', 'पैसे कैसे मिले?', 'How did they pay?')}</p><div className="gap16" />
          <Tap className="btn primary" disabled={busy} onClick={() => done(pay, 'cash')}><Icon name="cash" size={24} />{busy ? '…' : L('Cash mila', 'कैश मिला', 'Got cash')}</Tap><div className="gap8" />
          <Tap className="btn outline" disabled={busy} onClick={() => h.upi ? setQr(true) : void done(pay, 'upi')}><Icon name="qr" size={24} />UPI</Tap>
          {h.later && <><div className="gap8" /><Tap className="btn outline" disabled={busy} onClick={() => done(pay, 'later')}><Icon name="book" size={24} />{L('Paise baad mein denge', 'पैसे बाद में देंगे', 'They will pay later')}</Tap></>}</>}
        <div className="gap8" /><Tap className="btn quiet" onClick={() => { if (qr) setQr(false); else setPay(null) }}>{L('Wapas', 'वापस', 'Back')}</Tap>
      </>}</Sheet>
      <Sheet open={!!back} onClose={() => setBack(null)}>{back && <>
        <h2 className="h2">{L('Kya hua?', 'क्या हुआ?', 'What happened?')}</h2><p className="vlab">{L('Saaman dukaan wapas le jayein.', 'सामान दुकान वापस ले जाएँ।', 'Take the items back to the shop.')}</p>
        <div className="od-rs">{BACK.map((r) => <Tap key={r} className="od-rc" disabled={busy} onClick={() => send(supabase.rpc('rider_back', { p_order: back.id, p_reason: r }))}>{backWord(r, L)}<Icon name="chev" size={20} /></Tap>)}</div>
        <Tap className="btn quiet" onClick={() => setBack(null)}>{L('Wapas', 'वापस', 'Back')}</Tap>
      </>}</Sheet>
    </main>
  )
}
