import { DELIVERY } from '../lib/delivery'
import { useState } from 'react'
import { useL } from '../lib/i18n'
import { offerFor, trialLeft, usePlan, usePlanDown, type PlanInfo } from '../lib/plan'
import { dayWord } from '../lib/when'
import { Icon } from '../components/Icon'
import { LoadError, Tap, TopBar } from '../components/ui'
import { pick, rsPaise, TOOLS } from '../screens/plus/common'
import { FEAT, useWant } from '../screens/Plans'
import { Crown, Rows } from './Tiles'
import { perDay, perks } from './PlanStrip'

type Plan = PlanInfo['plans'][number]
const TOOL_ICON: Record<string, string> = { day_close: 'close', order_list: 'list', asked_list: 'asked', month_khata: 'book', rate_alert: 'rate', damage: 'alert', dead_stock: 'dead', gullak: 'pot' }
// promised, not built: named in one line, never among what the money buys today
const SOON = ['staff_soon', 'forecast', 'auto_vasooli', 'auto_bill', 'order_taker', 'ask_reports']

/** The plan page: what you have, what you can get and its price with one button, the difference side by side, then the extra tools. */
export function Plans2() {
  const { L, lang } = useL()
  const { plan: p, reload } = usePlan()
  const down = usePlanDown()
  const { want, busy } = useWant()
  const [sel, setSel] = useState('')
  if (!p) return <main className="screen v2 has-bar"><TopBar back="/" title={L('Mera plan', 'मेरा प्लान', 'My plan')} />{down ? <LoadError onRetry={reload} /> : <><i className="vsk" style={{ height: 88, borderRadius: 16 }} /><i className="vsk" style={{ height: 320, borderRadius: 16, marginTop: 12 }} /></>}</main>
  const base = p.plans.find((x) => x.id === (p.is_pilot ? 'pilot' : 'free'))
  const offers = offerFor(p).sort((a, b) => Number(b.id === 'pilot_pro') - Number(a.id === 'pilot_pro'))
  const x: Plan | undefined = offers.find((o) => o.id === sel) ?? offers.find((o) => o.id === p.plan) ?? offers[0]
  const paid = p.source === 'paid', mine = paid && x?.id === p.plan, asked = p.request?.plan === x?.id, left = trialLeft(p)
  const status = p.in_grace ? L('Date nikal gayi. Kuch din aur chalega.', 'तारीख़ निकल गई। कुछ दिन और चलेगा।', 'The date has passed. It works for a few more days.')
    : paid ? p.ends_on && p.ends_on < '2090' /* 2099 = given for good */ ? L(`${dayWord(p.ends_on, lang)} tak chalu`, `${dayWord(p.ends_on, lang)} तक चालू`, `On till ${dayWord(p.ends_on, lang)}`) : L('Chalu hai', 'चालू है', 'On')
    : left != null ? (left === 1 ? L('Free hafte ka aakhri din', 'फ़्री हफ़्ते का आख़िरी दिन', 'Last day of your free week') : L(`Free hafta, ${left} din baaki`, `फ़्री हफ़्ता, ${left} दिन बाकी`, `Free week, ${left} days left`))
    : L('Bill, udhaar aur stock free', 'बिल, उधार और स्टॉक फ़्री', 'Bills, udhaar and stock are free')
  const days = (y: Plan) => y.limits.history_days ? L(`${y.limits.history_days} din`, `${y.limits.history_days} दिन`, `${y.limits.history_days} days`) : L('Pura', 'पूरा', 'All')
  const yes = (y: Plan, f: string) => y.features.includes(f)
  const mark = (on: boolean) => on ? <Icon name="tick" size={20} /> : '–'
  const month = (n?: number, w = '') => n ? `${n}${w}` : '–'
  const rows: [string, (y: Plan) => React.ReactNode][] = [
    [L('Mahina', 'महीना', 'Per month'), (y) => rsPaise(y.month)],
    [L('Bill, udhaar, stock, online dukaan', 'बिल, उधार, स्टॉक, ऑनलाइन दुकान', 'Bills, udhaar, stock, online shop'), () => mark(true)],
    [L('Purana hisaab', 'पुराना हिसाब', 'Past records'), days],
    [L('Phone', 'फ़ोन', 'Phones'), (y) => y.limits.phones ?? '–'],
    ...(DELIVERY ? [
    [L('Ghar delivery', 'घर डिलीवरी', 'Home delivery'), (y) => mark(yes(y, 'delivery'))],
    [L('Staff ke account', 'स्टाफ़ के अकाउंट', 'Staff accounts'), (y) => y.features.includes('staff_soon') ? L('Jaldi aayega', 'जल्द आएगा', 'Coming soon') : month(y.limits.staff)],
    ] as [string, (y: Plan) => React.ReactNode][] : []),
    [L('Bina net ke bill', 'बिना नेट के बिल', 'Bills without internet'), (y) => mark(yes(y, 'offline'))],
    [L('Roz ke sawaal', 'रोज़ के सवाल', 'Questions a day'), (y) => y.limits.asks_day || L('Koi limit nahi', 'कोई लिमिट नहीं', 'No limit')],
    [L('Raseed photo, mahina', 'रसीद फ़ोटो, महीना', 'Receipt photos a month'), (y) => month(y.limits.receipts_month)],
    [L('Behtar sunna, mahina', 'बेहतर सुनना, महीना', 'Better hearing a month'), (y) => month(y.limits.sarvam_min_month, ' min')],
    [L('Dukaan ke aur kaam', 'दुकान के और काम', 'Extra shop tools'), (y) => month(TOOLS.filter((k) => yes(y, k.feature)).length)],
  ]
  const tools = x ? TOOLS.filter((k) => yes(x, k.feature)) : []
  const soon = x ? SOON.filter((f) => yes(x, f)).map((f) => pick(FEAT[f], lang).replace(/ \([^)]*\)$/, '')) : []
  return (
    <main className="screen v2 has-bar pn">
      <TopBar back="/" title={L('Mera plan', 'मेरा प्लान', 'My plan')} />
      <section className="dn" role="status"><i><Icon name="spark" size={28} /></i><span className="t"><b>{p.name}</b><span>{status}</span></span></section>

      {x && <section className="vc pn-o" aria-labelledby="pn-h">
        {offers.length > 1 && <div className="hm-f" role="group" aria-label={L('Plan chunein', 'प्लान चुनें', 'Choose a plan')}>{offers.map((o) => <Tap key={o.id} aria-pressed={o.id === x.id} onClick={() => setSel(o.id)}>{o.name}</Tap>)}</div>}
        <h2 id="pn-h">{x.name}<Crown /></h2>
        <p className="pn-p"><b>{rsPaise(x.month)}</b> {L(`mahina, yaani roz ₹${perDay(x.month)}`, `महीना, यानी रोज़ ₹${perDay(x.month)}`, `a month, ₹${perDay(x.month)} a day`)}</p>
        <ul className="pn-k">{perks(x, L).map((w) => <li key={w}><Icon name="tick" size={22} />{w}</li>)}</ul>
        {mine && !p.in_grace ? null : asked
          ? <p className="pn-ok"><Icon name="tick" size={22} />{L('Aapne maanga hai. Hum call karenge.', 'आपने माँगा है। हम कॉल करेंगे।', 'Requested. We will call you.')}</p>
          : <Tap className="btn primary" disabled={!!busy} onClick={() => want(x.id)}>{busy ? '…' : p.in_grace ? L('Aage chalu rakhein', 'आगे चालू रखें', 'Keep it on') : L('Mujhe yeh chahiye', 'मुझे यह चाहिए', 'I want this')}</Tap>}
        {!mine && !asked && <p className="pn-n">{L('App mein paisa nahi katta. Hum call karke UPI ya cash lenge.', 'ऐप में पैसा नहीं कटता। हम कॉल करके UPI या कैश लेंगे।', 'Nothing is charged here. We call you and take UPI or cash.')}</p>}
      </section>}

      {x && base && <section>
        <h2 className="pl-sec">{L(`Free aur ${x.name} mein farak`, `फ़्री और ${x.name} में फ़र्क़`, `Free and ${x.name} compared`)}</h2>
        <div className="vc"><table className="pn-t">
          <thead><tr><td /><th scope="col">{L('Free', 'फ़्री', 'Free')}</th><th scope="col">{x.name}</th></tr></thead>
          <tbody>{rows.map(([w, f]) => <tr key={w}><th scope="row">{w}</th><td>{f(base)}</td><td>{f(x)}</td></tr>)}</tbody>
        </table></div>
      </section>}

      {x && tools.length > 0 && <section>
        <h2 className="pl-sec">{L(`${x.name} ke aur kaam`, `${x.name} के और काम`, `More in ${x.name}`)}</h2>
        <Rows list={tools.map((k) => ({ word: pick(k.name, lang), to: k.path, note: pick(k.why, lang).split(/[.।]/)[0], icon: TOOL_ICON[k.feature] ?? k.icon, paid: true }))} />
        {soon.length > 0 && <p className="pn-n">{L('Jaldi aayega', 'जल्द आएगा', 'Coming soon')}: {soon.join(', ')}</p>}
      </section>}
      {p.contact?.phone && <a className="btn outline tap pn-call" href={`tel:${p.contact.phone}`}><Icon name="phone" size={24} />{L('Humein call karein', 'हमें कॉल करें', 'Call us')}</a>}
    </main>
  )
}
