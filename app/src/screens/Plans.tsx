import { useState } from 'react'
import { useL, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { successFx } from '../lib/feedback'
import { usePlan, offerFor, refreshPlan, trialLeft, type PlanInfo } from '../lib/plan'
import { TOOLS } from './plus/common'
import { Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'

// Plans: prices and what each plan gives, the shop's current plan, and an "I want this" button.
// No payment in the app: the request shows up in Admin → Billing, the owner calls, takes UPI/cash and records it there.

type L3 = [string, string, string] // hinglish, hindi, english
export const FEAT: Record<string, L3> = {
  offline: ['Net na ho tab bhi bill banega', 'नेट न हो तब भी बिल बनेगा', 'Bills work even without internet'],
  ...Object.fromEntries(TOOLS.map((x) => [x.feature, x.name])),
  delivery: ['Ghar delivery', 'घर डिलीवरी', 'Home delivery'],
  staff_soon: ['3 staff ke account (jaldi aayega)', '3 स्टाफ़ के अकाउंट (जल्द आएगा)', '3 staff accounts (coming soon)'],
  better_hearing: ['Shor mein bhi behtar awaaz pehchaan', 'शोर में भी बेहतर आवाज़ पहचान', 'Hears you better in a noisy shop'],
  forecast: ['Kitna mangwana hai, kitna cash chahiye (jaldi aayega)', 'कितना मँगवाना है, कितना कैश चाहिए (जल्द आएगा)', 'How much to order and the cash you need (coming soon)'],
  auto_vasooli: ['Hafte mein 1 udhaar reminder, apne aap (jaldi aayega)', 'हफ़्ते में 1 उधार रिमाइंडर, अपने आप (जल्द आएगा)', 'One automatic udhaar reminder a week (coming soon)'],
  auto_bill: ['Bill apne aap WhatsApp par (jaldi aayega)', 'बिल अपने आप WhatsApp पर (जल्द आएगा)', 'Bills sent on WhatsApp by themselves (coming soon)'],
  order_taker: ['WhatsApp par order lene wala (jaldi aayega)', 'WhatsApp पर ऑर्डर लेने वाला (जल्द आएगा)', 'Takes WhatsApp orders for you (coming soon)'],
  ask_reports: ['Puchhne par report WhatsApp par (jaldi aayega)', 'पूछने पर रिपोर्ट WhatsApp पर (जल्द आएगा)', 'Reports on WhatsApp when you ask (coming soon)'],
}
// Each paid plan lists only what it adds over the plan below it.
const BASE: Record<string, string> = { plus: 'free', pro: 'plus', pilot_pro: 'pilot' }
const rs = (paise: number) => '₹' + Math.round(paise / 100).toLocaleString('en-IN')
const day = (s: string, lang: string) => new Date(s + 'T00:00:00').toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'short', year: 'numeric' })

/** "I want this": tells the admin, who calls and takes the money. */
export function useWant() {
  const { t } = useT()
  const { L } = useL()
  const [busy, setBusy] = useState('')
  async function want(id: string) {
    setBusy(id)
    const { error } = await supabase.rpc('request_plan', { p_plan: id, p_cycle: 'month' })
    setBusy('')
    if (error) { toast({ text: t('offline') }); return }
    successFx(); toast({ text: L('Bata diya. Hum aapko call karenge.', 'बता दिया। हम आपको कॉल करेंगे।', 'Sent. We will call you.') })
    refreshPlan()
  }
  return { want, busy }
}

export function Plans() {
  const { lang } = useT()
  const L = (x: L3) => (lang === 'en' ? x[2] : lang === 'hi' ? x[1] : x[0])
  const { plan: p } = usePlan()
  const { want, busy } = useWant()
  // the plan everyone starts on, then the paid ones
  const shown = !p ? [] : [...p.plans.filter((x) => x.id === (p.is_pilot ? 'pilot' : 'free')), ...offerFor(p).sort((a, b) => Number(b.id === 'pilot_pro') - Number(a.id === 'pilot_pro'))]
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={L(['Plan', 'प्लान', 'Plans'])} />
      {!p ? <div className="vblock" aria-busy="true">{L(['Plan dekh rahe hain…', 'प्लान देख रहे हैं…', 'Loading plans…'])}</div> : <>
        <Current p={p} L={L} lang={lang} />
        <div className="vstack">
          {shown.map((x) => {
            const base = BASE[x.id] ? shown.find((y) => y.id === BASE[x.id]) : undefined
            const feats = x.features.filter((f) => FEAT[f] && !base?.features.includes(f))
            const mine = x.id === p.plan, asked = p.request?.plan === x.id
            return <div key={x.id} className={`vc vblock pl-card ${mine ? 'mine' : ''}`}>
              <div className="pl-cardh">
                <h2>{x.name}</h2>
                <b>{x.month === 0 ? '₹0' : rs(x.month) + L(['/mahina', '/महीना', '/month'])}</b>
              </div>
              <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none' }}>
                <Li>{base ? L([`${base.name} ka sab kuch, aur:`, `${base.name} का सब कुछ, और:`, `Everything in ${base.name}, plus:`]) : L(['Bill, udhaar, stock, online dukaan, supplier khata', 'बिल, उधार, स्टॉक, ऑनलाइन दुकान, सप्लायर खाता', 'Bills, udhaar, stock, online shop, supplier book'])}</Li>
                {(!base || x.limits.phones !== base.limits.phones) && <Li>{L([`${x.limits.phones} phone`, `${x.limits.phones} फ़ोन`, `${x.limits.phones} phone${x.limits.phones === 1 ? '' : 's'}`])}</Li>}
                <Li>{x.limits.history_days ? L([`${x.limits.history_days} din ka hisaab (udhaar hamesha pura)`, `${x.limits.history_days} दिन का हिसाब (उधार हमेशा पूरा)`, `${x.limits.history_days} days of history (udhaar always in full)`]) : L(['Pura purana hisaab', 'पूरा पुराना हिसाब', 'All your history'])}</Li>
                <Li>{x.limits.asks_day ? L([`Roz ${x.limits.asks_day} sawaal bolkar`, `रोज़ ${x.limits.asks_day} सवाल बोलकर`, `${x.limits.asks_day} questions a day by voice`]) : L(['Jitne chahein sawaal bolkar', 'जितने चाहें सवाल बोलकर', 'As many voice questions as you like'])}</Li>
                {(!base || x.limits.receipts_month !== base.limits.receipts_month) && <Li>{L([`${x.limits.receipts_month} raseed photo/mahina`, `${x.limits.receipts_month} रसीद फ़ोटो/महीना`, `${x.limits.receipts_month} receipt photos/month`])}</Li>}
                {!!x.limits.sarvam_min_month && x.limits.sarvam_min_month !== base?.limits.sarvam_min_month && <Li>{L([`${x.limits.sarvam_min_month} minute behtar awaaz pehchaan/mahina`, `${x.limits.sarvam_min_month} मिनट बेहतर आवाज़/महीना`, `${x.limits.sarvam_min_month} min better hearing/month`])}</Li>}
                {feats.filter((f) => f !== 'better_hearing').map((f) => <Li key={f}>{L(FEAT[f])}</Li>)}
              </ul>
              {mine ? <span className="vchip ok" style={{ marginTop: 12 }}>{L(['Abhi aapka plan', 'अभी आपका प्लान', 'Your plan now'])}</span>
                : x.month > 0 && (asked
                  ? <span className="vchip ok" style={{ marginTop: 12 }}><Icon name="tick" size={20} stroke={3} />{L(['Aapne maanga hai, hum call karenge', 'आपने माँगा है, हम कॉल करेंगे', 'Requested, we will call you'])}</span>
                  : <Tap className="btn primary" style={{ marginTop: 12 }} disabled={!!busy} onClick={() => want(x.id)}><Icon name="phone" size={22} />{busy === x.id ? '…' : L(['Mujhe yeh chahiye', 'मुझे यह चाहिए', 'I want this'])}</Tap>)}
            </div>
          })}
        </div>
        <p style={{ color: 'var(--ink2)', padding: '0 16px 24px' }}>{L(['App mein paisa nahi katta. Aap "Mujhe yeh chahiye" dabayenge to hum call karke UPI ya cash le lenge, aur plan turant chalu ho jayega.',
          'ऐप में पैसा नहीं कटता। आप "मुझे यह चाहिए" दबाएँगे तो हम कॉल करके UPI या कैश ले लेंगे, और प्लान तुरंत चालू हो जाएगा।',
          'Nothing is charged in the app. Tap "I want this", we call you, take UPI or cash, and the plan starts right away.'])}
          {p.contact?.phone && <> <a href={`tel:${p.contact.phone}`} style={{ color: 'var(--ink)', fontWeight: 700 }}>{L(['Call karein', 'कॉल करें', 'Call'])} {p.contact.phone}</a></>}</p>
      </>}
    </main>
  )
}

const Li = ({ children }: { children: React.ReactNode }) => <li style={{ display: 'flex', gap: 8, padding: '4px 0' }}><Icon name="tick" size={20} stroke={3} /><span>{children}</span></li>

function Current({ p, L, lang }: { p: PlanInfo; L: (x: L3) => string; lang: string }) {
  if (p.source === 'trial') return <div className="vbanner" role="status"><Icon name="spark" size={26} /><b>{L([`Free hafta chalu hai: ${trialLeft(p)} din baaki. Sab kuch khula hai.`, `फ़्री हफ़्ता चालू है: ${trialLeft(p)} दिन बाकी। सब कुछ खुला है।`, `Your free week is on: ${trialLeft(p)} ${trialLeft(p) === 1 ? 'day' : 'days'} left. Everything is open.`])}</b></div>
  if (p.source !== 'paid') return null
  if (p.in_grace) return <div className="vblock" role="status" style={{ boxShadow: 'inset 0 0 0 2px var(--ink)' }}>
    <b>{L(['Plan ki date nikal gayi', 'प्लान की तारीख़ निकल गई', 'Your plan date has passed'])}</b>
    <p style={{ color: 'var(--ink2)', marginTop: 4 }}>{L([`${p.name} kuch din aur chalega. Payment ke liye humein call karein.`, `${p.name} कुछ दिन और चलेगा। पेमेंट के लिए हमें कॉल करें।`, `${p.name} keeps working for a few more days. Call us to pay.`])}</p>
  </div>
  return <div className="vblock"><b>{p.name}</b>{p.ends_on && <p style={{ color: 'var(--ink2)', marginTop: 4 }}>{L(['Paid hai', 'भुगतान हुआ है', 'Paid till'])} {day(p.ends_on, lang)}</p>}</div>
}
