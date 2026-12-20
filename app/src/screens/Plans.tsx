import { useState } from 'react'
import { useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { successFx } from '../lib/feedback'
import { usePlan, offerFor, refreshPlan, type PlanInfo } from '../lib/plan'
import { Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'

// Plans: prices and what each plan gives, the shop's current plan, and an "I want this" button.
// No payment in the app: the request shows up in Admin → Billing, the owner calls, takes UPI/cash and records it there.

type L3 = [string, string, string] // hinglish, hindi, english
const FEAT: Record<string, L3> = {
  better_hearing: ['Behtar awaaz pehchaan', 'बेहतर आवाज़ पहचान', 'Better voice hearing'],
  vasooli_assist: ['Udhaar vasooli mein madad', 'उधार वसूली में मदद', 'Help collecting udhaar'],
  briefing_push: ['Subah ka hisaab notification', 'सुबह का हिसाब नोटिफ़िकेशन', 'Morning summary notification'],
  weekly_report: ['Hafte ki report', 'हफ़्ते की रिपोर्ट', 'Weekly report'],
  reorder_list: ['Kya mangwana hai, list', 'क्या मँगवाना है, सूची', 'Reorder list'],
  festival_prep: ['Tyohaar ki taiyari', 'त्योहार की तैयारी', 'Festival prep'],
  forecast: ['Bikri ka andaaza (jaldi)', 'बिक्री का अंदाज़ा (जल्द)', 'Sales forecast (soon)'],
  auto_vasooli: ['Apne aap vasooli reminder', 'अपने आप वसूली रिमाइंडर', 'Automatic udhaar reminders'],
  briefing_whatsapp: ['Hisaab WhatsApp par', 'हिसाब WhatsApp पर', 'Summary on WhatsApp'],
  profit: ['Munafa kitna hua', 'मुनाफ़ा कितना हुआ', 'Profit report'],
  supplier_dues: ['Supplier ka baaki', 'सप्लायर का बाकी', 'Supplier dues'],
  staff_control: ['Staff ka control', 'स्टाफ़ का कंट्रोल', 'Staff controls'],
  monthly_statement: ['Mahine ka statement', 'महीने का स्टेटमेंट', 'Monthly statement'],
  winback: ['Purane grahak wapas', 'पुराने ग्राहक वापस', 'Win back old customers'],
  area_forecast: ['Mohalle ka trend', 'मोहल्ले का ट्रेंड', 'Area trends'],
  printer: ['Bill printer', 'बिल प्रिंटर', 'Bill printer'],
  priority_support: ['Pehle madad', 'पहले मदद', 'Priority help'],
}
// Each paid plan lists only what it adds over the plan below it.
const BASE: Record<string, string> = { plus: 'free', pro: 'plus', pilot_pro: 'pilot' }
const rs = (paise: number) => '₹' + Math.round(paise / 100).toLocaleString('en-IN')
const day = (s: string, lang: string) => new Date(s + 'T00:00:00').toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export function Plans() {
  const { t, lang } = useT()
  const L = (x: L3) => (lang === 'en' ? x[2] : lang === 'hi' ? x[1] : x[0])
  const { plan: p } = usePlan()
  const [yearly, setYearly] = useState(false)
  const [busy, setBusy] = useState('')
  async function want(id: string) {
    setBusy(id)
    const { error } = await supabase.rpc('request_plan', { p_plan: id, p_cycle: yearly ? 'year' : 'month' })
    setBusy('')
    if (error) { toast({ text: t('offline') }); return }
    successFx(); toast({ text: L(['Bata diya. Hum aapko call karenge.', 'बता दिया। हम आपको कॉल करेंगे।', 'Sent. We will call you.']) })
    refreshPlan()
  }
  // Pilot shops: their Pilot Pro offer first. Free / Pilot shown as the base everyone starts from.
  const shown = !p ? [] : [...p.plans.filter((x) => x.id === (p.is_pilot ? 'pilot' : 'free')), ...offerFor(p).sort((a, b) => Number(b.id === 'pilot_pro') - Number(a.id === 'pilot_pro'))]
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={L(['Plan', 'प्लान', 'Plans'])} />
      {!p ? <div className="vblock" aria-busy="true">{L(['Plan dekh rahe hain…', 'प्लान देख रहे हैं…', 'Loading plans…'])}</div> : <>
        <Current p={p} L={L} lang={lang} />
        {offerFor(p).some((x) => x.year != null) && <div className="vseg vseg3" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Tap aria-pressed={!yearly} onClick={() => setYearly(false)}>{L(['Mahina', 'महीना', 'Monthly'])}</Tap>
          <Tap aria-pressed={yearly} onClick={() => setYearly(true)}>{L(['Saal (2 mahine free)', 'साल (2 महीने फ़्री)', 'Yearly (2 months free)'])}</Tap>
        </div>}
        <div className="vstack">
          {shown.map((x) => {
            const base = BASE[x.id] ? shown.find((y) => y.id === BASE[x.id]) : undefined
            const feats = x.features.filter((f) => FEAT[f] && !base?.features.includes(f))
            const mine = x.id === p.plan, asked = p.request?.plan === x.id
            const yr = yearly && x.year != null
            return <div key={x.id} className="vc vblock" style={{ boxShadow: mine ? 'inset 0 0 0 2px var(--ok)' : 'inset 0 0 0 1px var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                <h2 style={{ font: '700 22px/30px var(--font)' }}>{x.name}</h2>
                <b style={{ font: '700 22px/30px var(--font)', whiteSpace: 'nowrap' }}>{x.month === 0 ? '₹0' : rs(yr ? x.year! : x.month) + (yr ? L(['/saal', '/साल', '/year']) : L(['/mahina', '/महीना', '/month']))}</b>
              </div>
              <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none' }}>
                <Li>{base ? L([`${base.name} ka sab kuch, aur:`, `${base.name} का सब कुछ, और:`, `Everything in ${base.name}, plus:`]) : L(['Bill, udhaar, stock, WhatsApp bill', 'बिल, उधार, स्टॉक, WhatsApp बिल', 'Billing, udhaar, stock, WhatsApp bills'])}</Li>
                {(!base || x.limits.phones !== base.limits.phones) && <Li>{L([`${x.limits.phones} phone`, `${x.limits.phones} फ़ोन`, `${x.limits.phones} phones`])}</Li>}
                {(!base || x.limits.receipts_month !== base.limits.receipts_month) && <Li>{L([`${x.limits.receipts_month} raseed photo/mahina`, `${x.limits.receipts_month} रसीद फ़ोटो/महीना`, `${x.limits.receipts_month} receipt photos/month`])}</Li>}
                {x.limits.sarvam_min_month > 0 && x.limits.sarvam_min_month !== base?.limits.sarvam_min_month && <Li>{L([`${x.limits.sarvam_min_month} min behtar awaaz/mahina`, `${x.limits.sarvam_min_month} मिनट बेहतर आवाज़/महीना`, `${x.limits.sarvam_min_month} min better hearing/month`])}</Li>}
                {feats.map((f) => <Li key={f}>{L(FEAT[f])}</Li>)}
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
  if (p.source !== 'paid') return null
  if (p.in_grace) return <div className="vblock" role="status" style={{ boxShadow: 'inset 0 0 0 2px var(--ink)' }}>
    <b>{L(['Plan ki date nikal gayi', 'प्लान की तारीख़ निकल गई', 'Your plan date has passed'])}</b>
    <p style={{ color: 'var(--ink2)', marginTop: 4 }}>{L([`${p.name} kuch din aur chalega. Payment ke liye humein call karein.`, `${p.name} कुछ दिन और चलेगा। पेमेंट के लिए हमें कॉल करें।`, `${p.name} keeps working for a few more days. Call us to pay.`])}</p>
  </div>
  return <div className="vblock"><b>{p.name}</b>{p.ends_on && <p style={{ color: 'var(--ink2)', marginTop: 4 }}>{L(['Paid hai', 'भुगतान हुआ है', 'Paid till'])} {day(p.ends_on, lang)}</p>}</div>
}
