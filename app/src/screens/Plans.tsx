import { useState } from 'react'
import { useL, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { successFx } from '../lib/feedback'
import { refreshPlan } from '../lib/plan'
import { TOOLS } from './plus/common'
import { toast } from '../components/ui'

// What each plan feature is called, and the "I want this" button (the page is ui2/Plans.tsx).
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
