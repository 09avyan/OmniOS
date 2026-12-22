import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { readCache, swr } from '../../lib/swr'
import { navigate } from '../../lib/router'
import { trialLeft, usePlan, type PlanInfo } from '../../lib/plan'
import { rupees } from '../../lib/i18n'
import { Tap } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { pick, TOOLS, useL, type Say } from './common'

type Today = { rates?: number; asked?: number; damage?: number; dead?: number; dead_rs?: number; closed?: boolean }
/** What needs a look today, per tool. Empty on the free plan. */
export function useToolsToday() {
  const [v, setV] = useState<Today>(() => readCache<Today>('pt:today') ?? {})
  useEffect(() => { swr<Today>('pt:today', async () => { const { data, error } = await supabase.rpc('tools_today'); if (error) throw error; return data as Today }, setV).catch(() => {}) }, [])
  return v
}
export function toolNote(path: string, d: Today, L: Say): string | null {
  if (path === '/galla') return d.closed ? L('Aaj ho gaya', 'आज हो गया', 'Done today') : null
  if (path === '/rate') return d.rates ? L(`${d.rates} naye`, `${d.rates} नए`, `${d.rates} new`) : null
  if (path === '/mangi') return d.asked ? L(`${d.asked} is hafte`, `${d.asked} इस हफ़्ते`, `${d.asked} this week`) : null
  if (path === '/kharab') return d.damage ? L(`${d.damage} baaki`, `${d.damage} बाकी`, `${d.damage} open`) : null
  if (path === '/ruka') return d.dead ? L(`${rupees(d.dead_rs ?? 0)} phansa`, `${rupees(d.dead_rs ?? 0)} फँसा`, `${rupees(d.dead_rs ?? 0)} stuck`) : null
  return null
}

export function HomeTools() {
  const { L, lang } = useL()
  const { has, plan } = usePlan()
  const d = useToolsToday()
  return (
    <section className="nh-card" aria-labelledby="nh-tools">
      <h2 id="nh-tools" className="nh-h">{L('Dukaan ke auzaar', 'दुकान के औज़ार', 'Shop tools')}</h2>
      <div className="nh-grid">
        {TOOLS.map((x) => {
          const note = toolNote(x.path, d, L), lock = !!plan && !has(x.feature)
          return <Tap key={x.path} className="nh-act" onClick={() => navigate(x.path)}><Icon name={x.icon} size={24} /><span className="nh-act-t">{pick(x.name, lang)}{note && <small>{note}</small>}</span>{lock && <Icon name="lock" size={18} />}</Tap>
        })}
      </div>
    </section>
  )
}

const NUDGE = 'omni-nudge-at', OVER = 'omni-trial-over'
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
export type Win = { kind: 'collected' | 'sales'; rs: number }
/** The one thing worth saying about the plan right now, or null. A nudge needs a real win and comes at most once in 3 days. */
export function planCard(p: PlanInfo | null, win: Win | null, nudgedAt: number, overSeen: boolean, now = Date.now()): 'trial' | 'ending' | 'over' | 'grace' | 'nudge' | null {
  if (!p) return null
  if (p.in_grace) return 'grace'
  const left = trialLeft(p)
  if (left != null) return left <= 2 ? 'ending' : 'trial'
  if (p.source === 'paid') return null
  if (p.trial && !overSeen) return 'over'
  return win && now - nudgedAt > 3 * 86400e3 ? 'nudge' : null
}
export function PlanCard({ win }: { win: Win | null }) {
  const { L } = useL()
  const { plan: p } = usePlan()
  const [hide, setHide] = useState(false)
  const kind = planCard(p, win, +(read(NUDGE) ?? 0), read(OVER) === '1')
  if (!kind || hide || !p) return null
  const left = trialLeft(p) ?? 0, plus = p.plans.find((x) => x.month > 0)?.name ?? 'Plus'
  const text = kind === 'grace' ? L(`${p.name} ki date nikal gayi. Kuch din aur sab chalega.`, `${p.name} की तारीख़ निकल गई। कुछ दिन और सब चलेगा।`, `${p.name} has run out. Everything keeps working for a few more days.`)
    : kind === 'trial' ? L(`Shabaash! ${plus} aapke liye free khul gaya, ${left} din ke liye.`, `शाबाश! ${plus} आपके लिए फ़्री खुल गया, ${left} दिन के लिए।`, `Well done! ${plus} is open for you, free, for ${left} days.`)
    : kind === 'ending' ? (left === 1 ? L('Free hafte ka aaj aakhri din hai.', 'फ़्री हफ़्ते का आज आख़िरी दिन है।', 'Today is the last day of your free week.') : L(`Free hafte ke ${left} din baaki hain.`, `फ़्री हफ़्ते के ${left} दिन बाकी हैं।`, `${left} days left in your free week.`))
    : kind === 'over' ? L('Free hafta poora hua. Aapka sab data safe hai.', 'फ़्री हफ़्ता पूरा हुआ। आपका सब डेटा सुरक्षित है।', 'Your free week is over. All your data is safe.')
    : win!.kind === 'collected' ? L(`Aaj ${rupees(win!.rs)} udhaar wapas aaya! Mahine ka khata bhejenge to aur aayega.`, `आज ${rupees(win!.rs)} उधार वापस आया! महीने का खाता भेजेंगे तो और आएगा।`, `${rupees(win!.rs)} of udhaar came back today! Sending the monthly khata brings in more.`)
    : L(`Aaj kal se ${rupees(win!.rs)} zyada bika! Order list se maal kabhi khatam nahi hoga.`, `आज कल से ${rupees(win!.rs)} ज़्यादा बिका! ऑर्डर लिस्ट से माल कभी ख़त्म नहीं होगा।`, `${rupees(win!.rs)} more than yesterday! The order list helps you never run out.`)
  const close = () => { write(NUDGE, String(Date.now())); if (kind === 'over') write(OVER, '1'); setHide(true) }
  return (
    <section className="vc pt-plus nh-plan" role="note">
      <p><b>{text}</b></p>
      <div className="pt-plus-a"><Tap className="btn outline s" onClick={() => { if (kind === 'nudge' || kind === 'over') close(); navigate('/plans') }}><Icon name="spark" size={22} />{L('Plan dekhein', 'प्लान देखें', 'See the plan')}</Tap>
        {(kind === 'nudge' || kind === 'over') && <Tap className="btn quiet s" onClick={close}>{L('Abhi nahi', 'अभी नहीं', 'Not now')}</Tap>}</div>
    </section>
  )
}
