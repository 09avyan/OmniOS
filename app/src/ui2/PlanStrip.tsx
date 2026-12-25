import { offerFor, trialLeft, usePlan, type PlanInfo } from '../lib/plan'
import { navigate } from '../lib/router'
import { Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { rsPaise, TOOLS, useL, type Say } from '../screens/plus/common'

/** What the plan box on Home says. Shops that already pay see nothing, unless the date has passed. */
export function stripKind(p: PlanInfo | null): 'grace' | 'trial' | 'asked' | 'offer' | null {
  if (!p) return null
  if (p.in_grace) return 'grace'
  if (p.source === 'paid') return null
  if (p.request) return 'asked'
  if (trialLeft(p) != null) return 'trial'
  return offerFor(p).length ? 'offer' : null
}

/** What the money buys, in the shop's words. Only what works today, with the plan's own numbers. */
export function perks(x: PlanInfo['plans'][number], L: Say): string[] {
  const n = TOOLS.filter((k) => x.features.includes(k.feature)).length, m = x.limits
  return [
    x.features.includes('offline') ? L('Net band ho tab bhi bill bane', 'नेट बंद हो तब भी बिल बने', 'Bills even without internet') : '',
    !m.history_days ? L('Pura purana hisaab khula', 'पूरा पुराना हिसाब खुला', 'All your past records open') : '',
    n ? L(`${n} aur kaam: order list, mahine ka khata`, `${n} और काम: ऑर्डर लिस्ट, महीने का खाता`, `${n} more tools: order list, monthly khata`) : '',
    x.features.includes('delivery') ? m.staff ? L(`Ghar delivery, ${m.staff} staff account ke saath`, `घर डिलीवरी, ${m.staff} स्टाफ़ अकाउंट के साथ`, `Home delivery with ${m.staff} staff accounts`) : L('Ghar delivery', 'घर डिलीवरी', 'Home delivery') : '',
    (m.phones ?? 0) > 1 ? L(`${m.phones} phone ek saath`, `${m.phones} फ़ोन एक साथ`, `${m.phones} phones together`) : '',
    m.receipts_month ? L(`Mahine mein ${m.receipts_month} parchi ki photo`, `महीने में ${m.receipts_month} पर्ची की फ़ोटो`, `${m.receipts_month} bill photos a month`) : '',
  ].filter(Boolean)
}
/** ₹99 a month said as a day's cost, rounded up to a whole rupee. `month` is in paise. */
export const perDay = (month: number) => Math.ceil(month / 3000)

/** The plan on Home and in Aur: what it gives, what it costs, one button. */
export function PlanStrip() {
  const { L } = useL()
  const { plan: p } = usePlan()
  const kind = stripKind(p)
  if (!kind || !p) return null
  const left = trialLeft(p) ?? 0, best = offerFor(p).find((o) => o.id === (p.request?.plan ?? p.plan)) ?? offerFor(p)[0], name = best?.name ?? p.name
  const head = kind === 'grace' ? L(`${p.name} ki date nikal gayi`, `${p.name} की तारीख़ निकल गई`, `${p.name} has run out`)
    : kind === 'asked' ? L(`${name} maanga hai`, `${name} माँगा है`, `${name} requested`)
    : kind === 'trial' ? (left === 1 ? L('Free hafte ka aakhri din', 'फ़्री हफ़्ते का आख़िरी दिन', 'Last day of your free week') : L(`Free hafta: ${left} din baaki`, `फ़्री हफ़्ता: ${left} दिन बाकी`, `Free week: ${left} days left`))
    : name
  return (
    <section className="pb">
      <header><Icon name="spark" size={26} /><b>{head}</b>{best && <span><strong>{rsPaise(best.month)}</strong>{L('/mahina', '/महीना', ' a month')}</span>}</header>
      {kind === 'asked' ? <p>{L('Hum jaldi call karenge.', 'हम जल्दी कॉल करेंगे।', 'We will call you soon.')}</p>
        : best && <ul>{perks(best, L).slice(0, 3).map((x) => <li key={x}><Icon name="tick" size={20} />{x}</li>)}</ul>}
      <Tap className="btn primary" onClick={() => navigate('/plans')}>{kind === 'grace' ? L('Chalu rakhein', 'चालू रखें', 'Keep it on') : kind === 'asked' ? L('Plan dekhein', 'प्लान देखें', 'See the plan') : best ? L(`Roz ke ₹${perDay(best.month)}, plan dekhein`, `रोज़ के ₹${perDay(best.month)}, प्लान देखें`, `₹${perDay(best.month)} a day, see the plan`) : L('Plan dekhein', 'प्लान देखें', 'See the plan')}<Icon name="chev" size={20} /></Tap>
    </section>
  )
}
