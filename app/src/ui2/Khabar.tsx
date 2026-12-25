import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { usePlan } from '../lib/plan'
import { useOrderCounts, refreshOrders } from '../lib/orders'
import { navigate } from '../lib/router'
import { clock, dayWord } from '../lib/when'
import { Tap, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { useL } from '../screens/plus/common'
import { useToolsToday } from '../screens/plus/HomeTools'

type Msg = { id: number; mine: boolean; body: string; at: string; read: boolean }
/** Behind the bell: what waits in the shop, then the messages from us. Opening the page marks them read.
 *  shortcut: the shop cannot write back here yet, because no admin page shows it; add the box (inbox_send) when that page exists. */
export function Khabar() {
  const { L, lang } = useL()
  const c = useOrderCounts(), d = useToolsToday(), { plan: p } = usePlan()
  const [msgs, setMsgs] = useState<Msg[] | null>(null)
  useEffect(() => {
    void supabase.rpc('inbox').then(({ data, error }) => { // a helper's login may not read them: the page then shows the rest
      const l = error ? [] : (data as Msg[]).filter((m) => !m.mine).reverse()
      setMsgs(l)
      if (l.some((m) => !m.read)) void supabase.rpc('inbox_seen', { p_last: l[0].id }).then(refreshOrders)
    })
  }, [c.inbox > 0]) // eslint-disable-line react-hooks/exhaustive-deps
  const rows = ([
    [c.new, 'bag', L(`${c.new} naye order`, `${c.new} नए ऑर्डर`, `${c.new} new orders`), L('Haan ya nahi batayein', 'हाँ या नहीं बताएँ', 'Say yes or no'), '/orders'],
    [c.pack, 'box', L(`${c.pack} order pack karne hain`, `${c.pack} ऑर्डर पैक करने हैं`, `${c.pack} orders to pack`), L('Saaman nikaal lein', 'सामान निकाल लें', 'Get the items together'), '/orders'],
    [c.ready, 'store', L(`${c.ready} order taiyaar`, `${c.ready} ऑर्डर तैयार`, `${c.ready} orders ready`), L('Grahak ka intezaar', 'ग्राहक का इंतज़ार', 'Waiting for the customer'), '/orders'],
    [d.rates, 'rate', L(`${d.rates} saaman ka rate badla`, `${d.rates} सामान का रेट बदला`, `Buying price changed on ${d.rates}`), L('Bechne ka daam dekh lein', 'बेचने का दाम देख लें', 'Check your selling price'), '/rate'],
    [d.asked, 'asked', L(`${d.asked} cheez mangi par nahi thi`, `${d.asked} चीज़ माँगी पर नहीं थी`, `${d.asked} asked for, not in shop`), L('Dekhein kya rakhna chahiye', 'देखें क्या रखना चाहिए', 'See what to start keeping'), '/mangi'],
    [p?.in_grace ? 1 : 0, 'spark', L('Plan ki date nikal gayi', 'प्लान की तारीख़ निकल गई', 'Your plan has run out'), L('Chalu rakhne ke liye dabayein', 'चालू रखने के लिए दबाएँ', 'Tap to keep it on'), '/plans'],
  ] as [number | undefined, string, string, string, string][]).filter((r) => r[0])
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={L('Khabar', 'ख़बर', 'Alerts')} />
      {rows.length > 0 && <><h2 className="pl-sec">{L('Dukaan mein', 'दुकान में', 'In the shop')}</h2><div className="vc">{rows.map(([, icon, a, b, to]) => (
        <Tap key={a} className="vrow need" onClick={() => navigate(to)}><i><Icon name={icon} size={24} /></i><span className="t"><b>{a}</b><span>{b}</span></span><Icon name="chev" size={18} /></Tap>))}</div></>}
      {msgs && msgs.length > 0 && <><h2 className="pl-sec">{L('Digi Udyog ke sandesh', 'डिजी उद्योग के संदेश', 'Messages from Digi Udyog')}</h2><div className="vc">{msgs.map((m) => (
        <article key={m.id} className={`kh-m ${m.read ? '' : 'new'}`}><p>{m.body}</p><small>{dayWord(m.at, lang)}, {clock(m.at)}</small></article>))}</div></>}
      {msgs && !msgs.length && !rows.length && <div className="vempty"><Icon name="bell" size={48} /><h2>{L('Sab dekh liya', 'सब देख लिया', 'All caught up')}</h2><p>{L('Naya order ya sandesh aate hi ghanti bajegi.', 'नया ऑर्डर या संदेश आते ही घंटी बजेगी।', 'A bell rings when an order or message comes.')}</p></div>}
      {p?.contact?.phone && <a className="btn outline tap pn-call" href={`tel:${p.contact.phone}`}><Icon name="phone" size={24} />{L('Humein call karein', 'हमें कॉल करें', 'Call us')}</a>}
    </main>
  )
}
