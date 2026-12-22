import { rupees } from '../lib/i18n'
import { offerFor, trialLeft, usePlan, type PlanInfo } from '../lib/plan'
import { navigate } from '../lib/router'
import { Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { rsPaise, useL } from '../screens/plus/common'
import type { Win } from '../screens/plus/HomeTools'

/** What the plan line on the first screen says. Shops that already pay see nothing, unless the date has passed. */
export function stripKind(p: PlanInfo | null): 'grace' | 'trial' | 'asked' | 'offer' | null {
  if (!p) return null
  if (p.in_grace) return 'grace'
  if (p.source === 'paid') return null
  if (p.request) return 'asked'
  if (trialLeft(p) != null) return 'trial'
  return offerFor(p).length ? 'offer' : null
}

/** One line about the plan on the first screen of /v2 and /v3 (owner decision: it was at the very bottom, where few saw it). */
export function PlanStrip({ win }: { win: Win | null }) {
  const { L } = useL()
  const { plan: p } = usePlan()
  const kind = stripKind(p)
  if (!kind || !p) return null
  const left = trialLeft(p) ?? 0, best = offerFor(p)[0], name = best?.name ?? p.name
  const price = best ? `${name}, ${L(`${rsPaise(best.month)}/mahina`, `${rsPaise(best.month)}/महीना`, `${rsPaise(best.month)} a month`)}` : ''
  const [head, sub] =
    kind === 'grace' ? [L(`${p.name} ki date nikal gayi`, `${p.name} की तारीख़ निकल गई`, `${p.name} has run out`), L('Chalu rakhne ke liye dabayein', 'चालू रखने के लिए दबाएँ', 'Tap to keep it on')]
    : kind === 'asked' ? [L(`${name} maanga hai`, `${name} माँगा है`, `${name} requested`), L('Hum jaldi call karenge', 'हम जल्दी कॉल करेंगे', 'We will call you soon')]
    : kind === 'trial' ? [left === 1 ? L('Free hafte ka aakhri din', 'फ़्री हफ़्ते का आख़िरी दिन', 'Last day of your free week') : L(`Free hafta: ${left} din baaki`, `फ़्री हफ़्ता: ${left} दिन बाकी`, `Free week: ${left} days left`), price]
    : [price, p.trial ? L('Free hafta poora hua, phir chalu karein', 'फ़्री हफ़्ता पूरा हुआ, फिर चालू करें', 'Free week is over, turn it back on')
      : win?.kind === 'collected' ? L(`Aaj ${rupees(win.rs)} udhaar aaya, isse aur aayega`, `आज ${rupees(win.rs)} उधार आया, इससे और आएगा`, `${rupees(win.rs)} came back today, bring in more`)
      : L('Bina net ke bill, pura purana hisaab', 'बिना नेट के बिल, पूरा पुराना हिसाब', 'Bills without internet, full history')]
  return (
    <Tap className="plan-s" onClick={() => navigate('/plans')}>
      <Icon name="spark" size={24} /><span className="t"><b>{head}</b>{sub && <span>{sub}</span>}</span><Icon name="chev" size={20} />
    </Tap>
  )
}
