import { useState } from 'react'
import { useL } from '../lib/i18n'
import { offerFor, trialLeft, usePlan, type PlanInfo } from '../lib/plan'
import { dayWord } from '../lib/when'
import { Icon } from '../components/Icon'
import { Tap, TopBar } from '../components/ui'
import { pick, rsPaise, TOOLS } from '../screens/plus/common'
import { FEAT, useWant } from '../screens/Plans'
import { Tiles } from './Tiles'

type Plan = PlanInfo['plans'][number]
const TOOL_ICON: Record<string, string> = { day_close: 'close', order_list: 'list', asked_list: 'asked', month_khata: 'book', rate_alert: 'rate', damage: 'alert', dead_stock: 'dead', gullak: 'pot' }
// promised, not built: named in one line, never among what the money buys today
const SOON = ['forecast', 'auto_vasooli', 'auto_bill', 'order_taker', 'ask_reports']

/** The plan page: what you have, what you can get and its price with one button, the difference side by side, then the extra tools. */
export function Plans2() {
  const { L, lang } = useL()
  const { plan: p } = usePlan()
  const { want, busy } = useWant()
  const [sel, setSel] = useState('')
  if (!p) return <main className="screen v2 has-bar"><TopBar back="/" title={L('Mera plan', 'मेरा प्लान', 'My plan')} /><i className="vsk" style={{ height: 88, borderRadius: 16 }} /><i className="vsk" style={{ height: 320, borderRadius: 16, marginTop: 12 }} /></main>
  const base = p.plans.find((x) => x.id === (p.is_pilot ? 'pilot' : 'free'))
  const offers = offerFor(p).sort((a, b) => Number(b.id === 'pilot_pro') - Number(a.id === 'pilot_pro'))
  const x: Plan | undefined = offers.find((o) => o.id === sel) ?? offers.find((o) => o.id === p.plan) ?? offers[0]
  const paid = p.source === 'paid', mine = paid && x?.id === p.plan, asked = p.request?.plan === x?.id, left = trialLeft(p)
  const status = p.in_grace ? L('Date nikal gayi. Kuch din aur chalega.', 'तारीख़ निकल गई। कुछ दिन और चलेगा।', 'The date has passed. It works for a few more days.')
    : paid ? p.ends_on ? L(`${dayWord(p.ends_on, lang)} tak chalu`, `${dayWord(p.ends_on, lang)} तक चालू`, `On till ${dayWord(p.ends_on, lang)}`) : L('Chalu hai', 'चालू है', 'On')
    : left != null ? (left === 1 ? L('Free hafte ka aakhri din', 'फ़्री हफ़्ते का आख़िरी दिन', 'Last day of your free week') : L(`Free hafta, ${left} din baaki`, `फ़्री हफ़्ता, ${left} दिन बाकी`, `Free week, ${left} days left`))
    : L('Free', 'फ़्री', 'Free')
  const days = (y: Plan) => y.limits.history_days ? L(`${y.limits.history_days} din`, `${y.limits.history_days} दिन`, `${y.limits.history_days} days`) : L('Pura', 'पूरा', 'All')
  const yes = (y: Plan, f: string) => y.features.includes(f)
  const mark = (on: boolean) => on ? <Icon name="tick" size={20} /> : '–'
  const month = (n?: number, w = '') => n ? `${n}${w}` : '–'
  const rows: [string, (y: Plan) => React.ReactNode][] = [
    [L('Purana hisaab', 'पुराना हिसाब', 'Past records'), days],
    [L('Phone', 'फ़ोन', 'Phones'), (y) => y.limits.phones ?? '–'],
    [L('Bina net ke bill', 'बिना नेट के बिल', 'Bills without internet'), (y) => mark(yes(y, 'offline'))],
    [L('Roz ke sawaal', 'रोज़ के सवाल', 'Questions a day'), (y) => y.limits.asks_day || L('Koi limit nahi', 'कोई लिमिट नहीं', 'No limit')],
    [L('Raseed photo, mahina', 'रसीद फ़ोटो, महीना', 'Receipt photos a month'), (y) => month(y.limits.receipts_month)],
    [L('Behtar sunna, mahina', 'बेहतर सुनना, महीना', 'Better hearing a month'), (y) => month(y.limits.sarvam_min_month, ' min')],
  ]
  const top: [string, string, string][] = x ? [
    ['net', 'offline', L('Net na ho tab bhi bill banega', 'नेट न हो तब भी बिल बनेगा', 'Bills work without internet')],
    ['history', '', L('Pura purana hisaab khula', 'पूरा पुराना हिसाब खुला', 'All your past records, open')],
    ['hear', 'better_hearing', L('Shor mein bhi awaaz theek samjhe', 'शोर में भी आवाज़ ठीक समझे', 'Understands you in a noisy shop')],
    ['devices', '', L(`${x.limits.phones} phone par ek dukaan`, `${x.limits.phones} फ़ोन पर एक दुकान`, `One shop on ${x.limits.phones} phones`)],
  ].filter(([i, f]) => (f ? yes(x, f) : i === 'history' ? !x.limits.history_days : (x.limits.phones ?? 1) > 1)) as [string, string, string][] : []
  const tools = x ? TOOLS.filter((k) => yes(x, k.feature)) : []
  const soon = x ? SOON.filter((f) => yes(x, f)).map((f) => pick(FEAT[f], lang).replace(/ \([^)]*\)$/, '')) : []
  return (
    <main className="screen v2 has-bar pn">
      <TopBar back="/" title={L('Mera plan', 'मेरा प्लान', 'My plan')} />
      <div className="vc pn-now" role="status"><Icon name="spark" size={28} /><span className="t"><b>{p.name}</b><span>{status}</span></span></div>

      {x && <section className="vc pn-o" aria-labelledby="pn-h">
        {offers.length > 1 && <div className="hm-f" role="group" aria-label={L('Plan chunein', 'प्लान चुनें', 'Choose a plan')}>{offers.map((o) => <Tap key={o.id} aria-pressed={o.id === x.id} onClick={() => setSel(o.id)}>{o.name}</Tap>)}</div>}
        <h2 id="pn-h">{x.name}</h2>
        <p className="pn-p"><b>{rsPaise(x.month)}</b> {L('mahina', 'महीना', 'a month')}</p>
        <ul>{top.map(([i, , w]) => <li key={i}><Icon name={i} size={24} />{w}</li>)}
          {tools.length > 0 && <li><Icon name="tools" size={24} />{L(`${tools.length} aur kaam, neeche dekhein`, `${tools.length} और काम, नीचे देखें`, `${tools.length} more tools, see below`)}</li>}</ul>
        {mine && !p.in_grace ? null : asked
          ? <p className="pn-ok"><Icon name="tick" size={22} />{L('Aapne maanga hai. Hum call karenge.', 'आपने माँगा है। हम कॉल करेंगे।', 'Requested. We will call you.')}</p>
          : <Tap className="btn primary" disabled={!!busy} onClick={() => want(x.id)}>{busy ? '…' : p.in_grace ? L('Aage chalu rakhein', 'आगे चालू रखें', 'Keep it on') : L('Mujhe yeh chahiye', 'मुझे यह चाहिए', 'I want this')}</Tap>}
        {!mine && !asked && <p className="pn-n">{L('App mein paisa nahi katta. Hum call karke UPI ya cash lenge.', 'ऐप में पैसा नहीं कटता। हम कॉल करके UPI या कैश लेंगे।', 'Nothing is charged here. We call you and take UPI or cash.')}</p>}
      </section>}

      {x && base && <section>
        <h2 className="pl-sec">{L('Farak dekhein', 'फ़र्क़ देखें', 'Compare')}</h2>
        <div className="vc"><table className="pn-t">
          <thead><tr><td /><th scope="col">{base.name}</th><th scope="col">{x.name}</th></tr></thead>
          <tbody>{rows.map(([w, f]) => <tr key={w}><th scope="row">{w}</th><td>{f(base)}</td><td>{f(x)}</td></tr>)}</tbody>
        </table></div>
        <p className="pn-n">{L('Bill, udhaar, stock aur online dukaan dono mein hain.', 'बिल, उधार, स्टॉक और ऑनलाइन दुकान दोनों में हैं।', 'Both include bills, udhaar, stock and the online shop.')}</p>
      </section>}

      {x && tools.length > 0 && <section>
        <h2 className="pl-sec">{L(`${x.name} ke aur kaam`, `${x.name} के और काम`, `More in ${x.name}`)}</h2>
        <Tiles wide list={tools.map((k) => ({ word: pick(k.name, lang), to: k.path, icon: TOOL_ICON[k.feature] ?? k.icon }))} />
        {soon.length > 0 && <p className="pn-n">{L('Jaldi aayega', 'जल्द आएगा', 'Coming soon')}: {soon.join(', ')}</p>}
      </section>}
      {p.contact?.phone && <a className="btn outline tap pn-call" href={`tel:${p.contact.phone}`}><Icon name="phone" size={24} />{L('Humein call karein', 'हमें कॉल करें', 'Call us')}</a>}
    </main>
  )
}
