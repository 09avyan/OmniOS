// Pure helpers for the admin Money screens. Money is integer paise everywhere; dates are 'YYYY-MM-DD' (Asia/Kolkata).

export type Eff = { plan: string; ends_on: string | null; in_grace: boolean; days_left: number | null; source: 'paid' | 'trial' | 'pilot' | 'free' }
export type Status = 'paid' | 'due7' | 'grace' | 'expired' | 'free' | 'pilot' | 'trial'
export type Discount = { id: string; code: string; kind: 'percent' | 'flat' | 'credit'; value: number; plan_ids: string[]; first_cycle_only: boolean; valid_from: string | null; valid_to: string | null; max_uses: number | null; used?: number; note: string | null; active: boolean }

export const STATUS_LABEL: Record<Status, string> = { paid: 'Paid', due7: 'Due in 7 days', grace: 'In grace', expired: 'Expired', free: 'Free', pilot: 'Pilot', trial: 'Free week' }
export const STATUS_ORDER: Status[] = ['grace', 'due7', 'expired', 'paid', 'trial', 'pilot', 'free']

const day = (s: string) => Date.parse(s + 'T00:00:00Z') / 864e5

// One chip per store. "Expired" = no paid plan now, but one ended in the last 30 days.
export function statusOf(eff: Eff, lastEnds: string | null, today: string): Status {
  if (eff.source === 'trial') return 'trial'
  if (eff.source === 'paid') {
    if (eff.in_grace) return 'grace'
    if ((eff.days_left ?? 99) <= 7) return 'due7'
    return 'paid'
  }
  if (lastEnds && day(today) - day(lastEnds) <= 30 && day(today) > day(lastEnds)) return 'expired'
  return eff.source === 'pilot' ? 'pilot' : 'free'
}

export function priceAfter(listPaise: number, d: Discount | null | undefined) {
  if (!d) return listPaise
  if (d.kind === 'percent') return Math.round((listPaise * (100 - d.value)) / 100)
  return Math.max(0, listPaise - d.value)
}

// Why a discount can't be used for this plan today ('' = usable).
export function discountProblem(d: Discount, plan: string, today: string) {
  if (!d.active) return 'switched off'
  if (d.plan_ids.length && !d.plan_ids.includes(plan)) return `only for ${d.plan_ids.join(', ')}`
  if (d.valid_from && today < d.valid_from) return `starts ${d.valid_from}`
  if (d.valid_to && today > d.valid_to) return `ended ${d.valid_to}`
  if (d.max_uses != null && (d.used ?? 0) >= d.max_uses) return 'used up'
  return ''
}

export const rupees = (paise: number) => '₹' + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })
export const toPaise = (rupeeText: string) => { const n = Number(rupeeText); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN }

// wa.me needs the country code; Indian 10-digit mobiles get 91.
export function waLink(phone: string | null | undefined, text: string) {
  const d = String(phone ?? '').replace(/\D/g, '')
  const to = d.length === 10 ? '91' + d : d.length === 12 && d.startsWith('91') ? d : ''
  return to ? `https://wa.me/${to}?text=${encodeURIComponent(text)}` : ''
}

export function upiLink(vpa: string, name: string | null | undefined, paise: number, note: string) {
  const q = new URLSearchParams({ pa: vpa, am: (paise / 100).toFixed(2), cu: 'INR', tn: note })
  if (name) q.set('pn', name)
  return 'upi://pay?' + q.toString()
}

const fmt = (s: string) => new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

// Hinglish reminder the owner sends from their own WhatsApp.
export function reminderText(o: { shop: string; planName: string; endsOn: string; amountPaise: number; vpa?: string | null; graceUntil?: string | null }) {
  const lines = [`Namaste ${o.shop} ji,`,
    o.graceUntil ? `Aapka ${o.planName} plan ${fmt(o.endsOn)} ko khatam ho gaya. ${fmt(o.graceUntil)} tak chalta rahega, uske baad Free plan par aa jayega.`
      : `Aapka ${o.planName} plan ${fmt(o.endsOn)} ko khatam ho raha hai.`,
    `Agle mahine ke liye ${rupees(o.amountPaise)}${o.vpa ? ` UPI karein: ${o.vpa}` : ''}.`,
    'Payment ke baad screenshot bhej dijiye. Dhanyavaad, Digi Udyog']
  return lines.join('\n')
}

// Pilot "regular use": bills on 24+ of 30 days, 20+ bills a day on average, a stock count each of the last 4 weeks, first bill 90+ days ago.
export type PilotRow = { bill_days: number; bills: number; stock_weeks: number; first_bill: string | null }
export function pilotChecks(r: PilotRow, now = Date.now()) {
  const days = r.first_bill ? (now - new Date(r.first_bill).getTime()) / 864e5 : 0
  const checks = [
    { label: 'Bills on 24+ of 30 days', ok: r.bill_days >= 24, got: `${r.bill_days} days` },
    { label: '20+ bills a day', ok: r.bills / 30 >= 20, got: `${Math.round(r.bills / 30)} a day` },
    { label: 'Stock count every week', ok: r.stock_weeks >= 4, got: `${r.stock_weeks} of 4 weeks` },
    { label: 'Using it 90+ days', ok: days >= 90, got: r.first_bill ? `${Math.floor(days)} days` : 'no bill yet' },
  ]
  return { checks, regular: checks.every((c) => c.ok) }
}

/** A payment can be saved only when every detail is there. Returns what is missing, in plain words ('' = complete). */
export function payMissing(o: { paise: number; cycle: string; until: string; reference: string; paidOn: string; method: string; short: boolean; why: string }) {
  const miss: string[] = []
  if (!(o.paise > 0)) miss.push('amount')
  if (o.cycle === 'custom' && !o.until) miss.push('paid-till date')
  if (o.reference.trim().length < 3) miss.push(o.method === 'cash' ? 'who gave the cash' : 'transaction number')
  if (!o.paidOn) miss.push('payment date')
  if (o.short && o.why.trim().length < 3) miss.push('reason for the lower amount')
  return miss.join(', ')
}
