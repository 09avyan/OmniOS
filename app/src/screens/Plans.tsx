import { useEffect, useState } from 'react'
import { useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { successFx } from '../lib/feedback'
import { Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'

// No payments yet: every paid plan is "coming soon" + an interest count for Admin.
// `premium` stays false until paid plans exist (then the Home row hides).
export const isPremium = () => false

type Plan = { id: string; name: string; mo: number; feats: [string, string, string][] }
const PLANS: Plan[] = [
  { id: 'free', name: 'Free', mo: 0, feats: [
    ['Voice billing, udhaar khata, stock', 'आवाज़ से बिल, उधार खाता, स्टॉक', 'Voice billing, udhaar khata, stock'],
    ['E-bill on WhatsApp, Poochho', 'WhatsApp पर ई-बिल, पूछो', 'E-bill on WhatsApp, Poochho'],
    ['1 phone, last 30 days', '1 फ़ोन, पिछले 30 दिन', '1 phone, last 30 days'],
  ] },
  { id: 'plan_dukaan', name: 'Dukaan', mo: 99, feats: [
    ['Sab kuch Free ka', 'Free का सब कुछ', 'Everything in Free'],
    ['Poori history, kisi bhi samay ka hisaab', 'पूरी हिस्ट्री, किसी भी समय का हिसाब', 'Full history, any-period hisaab'],
    ['Receipt photo, online store, wapas, 3 phone', 'रसीद फ़ोटो, ऑनलाइन स्टोर, वापस, 3 फ़ोन', 'Receipt photo, online store, returns, 3 phones'],
  ] },
  { id: 'plan_plus', name: 'Dukaan Plus', mo: 249, feats: [
    ['Sab kuch Dukaan ka', 'Dukaan का सब कुछ', 'Everything in Dukaan'],
    ['Behtar awaaz, GST invoice', 'बेहतर आवाज़, GST इनवॉइस', 'Better voice, GST invoice'],
    ['Staff login, distributor order', 'स्टाफ़ लॉगिन, डिस्ट्रीब्यूटर ऑर्डर', 'Staff logins, distributor ordering'],
  ] },
]

export function Plans() {
  const { t, lang } = useT()
  const L = (h: string, hi: string, en: string) => (lang === 'en' ? en : lang === 'hi' ? hi : h)
  const [yearly, setYearly] = useState(false)
  const [want, setWant] = useState<Set<string>>(new Set())
  useEffect(() => { supabase.from('feature_interest').select('feature').then(({ data }) => setWant(new Set((data ?? []).map((r) => r.feature as string)))) }, [])
  async function ask(id: string) {
    const prev = want
    setWant(new Set([...prev, id])); successFx()
    const { error } = await supabase.rpc('want_feature', { p_feature: id })
    if (error) { setWant(prev); toast({ text: t('offline') }) } else toast({ text: t('soonNoted') })
  }
  const price = (mo: number) => (yearly ? Math.round((mo * 12 * 0.75 + 1) / 100) * 100 - 1 : mo) // 891→899, 2241→2199
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={L('Plan', 'प्लान', 'Plans')} />
      <div className="vblock" style={{ background: 'var(--sub, transparent)' }}>
        <b style={{ font: '700 20px/28px var(--font)' }}>{L('Pilot offer: pehle 3 mahine free', 'पायलट ऑफ़र: पहले 3 महीने फ़्री', 'Pilot offer: first 3 months free')}</b>
        <p style={{ color: 'var(--ink2)', marginTop: 4 }}>{L('Phir 1 saal tak aadha daam.', 'फिर 1 साल तक आधा दाम।', 'Then half price for a year.')}</p>
      </div>
      <div className="vseg vseg3" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Tap className={'vseg-b' + (!yearly ? ' on' : '')} onClick={() => setYearly(false)}>{L('Mahina', 'महीना', 'Monthly')}</Tap>
        <Tap className={'vseg-b' + (yearly ? ' on' : '')} onClick={() => setYearly(true)}>{L('Saal (25% kam)', 'साल (25% कम)', 'Yearly (25% off)')}</Tap>
      </div>
      <div className="vstack">
        {PLANS.map((p) => (
          <div key={p.id} className="vblock">
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <h2 style={{ font: '700 22px/30px var(--font)' }}>{p.name}</h2>
              <b style={{ font: '700 22px/30px var(--font)' }}>{p.mo === 0 ? '₹0' : '₹' + price(p.mo) + (yearly ? L('/saal', '/साल', '/year') : L('/mahina', '/महीना', '/month'))}</b>
            </div>
            <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none' }}>
              {p.feats.map((f, i) => <li key={i} style={{ display: 'flex', gap: 8, padding: '4px 0' }}><Icon name="tick" size={20} stroke={3} /><span>{L(f[0], f[1], f[2])}</span></li>)}
            </ul>
            {p.mo === 0
              ? <span className="vchip ok" style={{ marginTop: 12 }}>{L('Abhi aapka plan', 'अभी आपका प्लान', 'Your plan now')}</span>
              : want.has(p.id)
                ? <span className="vchip ok" style={{ marginTop: 12 }}><Icon name="tick" size={20} stroke={3} />{t('soonWanted')}</span>
                : <><span className="vchip" style={{ marginTop: 12 }}>{t('rowSoon')}</span>
                  <Tap className="btn outline s" style={{ marginTop: 8 }} onClick={() => ask(p.id)}><Icon name="bag" size={22} />{t('soonWant')}</Tap></>}
          </div>
        ))}
      </div>
    </main>
  )
}
