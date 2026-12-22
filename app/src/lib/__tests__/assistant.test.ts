import { describe, expect, it } from 'vitest'
import { EXAMPLES, parse, rangeOf, plan } from '../assistant'

const NOW = new Date(2026, 10, 27) // Fri 27 Nov 2026
const q = (s: string) => parse(s, NOW)

describe('assistant parse', () => {
  const cases: [string, string, string?][] = [
    ['Aaj kitna bika?', 'sales'],
    ['aaj kitni chini biki', 'item_sales', 'chini'],
    ['aakhri tees dino me kitna bika', 'sales'],
    ['pichle 7 din ki bikri', 'sales'],
    ['last 30 days mein kitni cheeni bechi', 'item_sales', 'cheeni'],
    ['is hafte kitna atta bika', 'item_sales', 'atta'],
    ['maggi kitne bik gaye kal', 'item_sales', 'maggi'],
    ['kal ki bikri', 'sales'],
    ['is mahine ka total', 'sales'],
    ['Sharma ji ka udhaar kitna hai', 'customer_balance', 'sharma'],
    ['sabka udhaar', 'top_debtors'],
    ['kis kis ka udhaar baaki hai', 'top_debtors'],
    ['Kya kya khatam ho raha hai', 'low_stock'],
    ['cheeni kitni bachi', 'item_stock', 'cheeni'],
    ['sabse zyada kya bika is hafte', 'top_items'],
    ['galla mein kitna hona chahiye', 'cash_expected'],
    ['maggi ka last rate', 'last_price', 'maggi'],
    ['kaun sa maal nahi bik raha', 'slow_items'],
    ['kitne bill bane aaj', 'bill_count'],
    ['kab sabse zyada bheed hoti hai', 'busiest_hour'],
    ['udhaar kitna wapas aaya', 'udhaar_collected'],
    ['profit kitna hua', 'profit'],
    ['online order aaye kya', 'online_orders'],
    ['गुप्ता जी का हिसाब', 'customer_history'],
    ['आज कितना बिका', 'sales'],
    ['शर्मा जी का उधार कितना है', 'customer_balance'],
    ['क्या क्या ख़त्म हो रहा है', 'low_stock'],
    ['किस किस का उधार बाकी है', 'top_debtors'],
    ['मैगी का भाव क्या है', 'last_price'],
    ['चीनी का स्टॉक कितना है', 'item_stock'],
    ['कौन सा माल नहीं बिका', 'slow_items'],
    ['सप्लायर को कितना देना है', 'supplier_due'],
    ['आज कितने बिल बने', 'bill_count'],
    ['supplier ko kitna dena hai', 'supplier_due'],
  ]
  for (const [text, intent, name] of cases) {
    it(`${text} -> ${intent}`, () => {
      const r = q(text)
      expect(r?.intent).toBe(intent)
      if (name) expect(r?.name).toContain(name)
    })
  }
  it('unknown -> null', () => expect(q('mausam kaisa hai')).toBeNull())
  it('ranges', () => {
    expect(rangeOf('kal', NOW)).toMatchObject({ from: '2026-11-26', to: '2026-11-26' })
    expect(rangeOf('is hafte', NOW)).toMatchObject({ from: '2026-11-23', to: '2026-11-27' })
    expect(rangeOf('pichle hafte', NOW)).toMatchObject({ from: '2026-11-16', to: '2026-11-22' })
    expect(rangeOf('pichle mahine', NOW)).toMatchObject({ from: '2026-10-01', to: '2026-10-31' })
  })
  it('last N days', () => { expect(rangeOf('aakhri tees dino me kitna bika', NOW)).toMatchObject({ from: '2026-10-29', to: '2026-11-27', label: 'days' }); expect(rangeOf('pichle 7 din', NOW)).toMatchObject({ from: '2026-11-21' }) })
  it('plan', () => expect(plan(q('Aaj kitna bika')!)).toEqual({ fn: 'ask_sales', args: { p_from: '2026-11-27', p_to: '2026-11-27' } }))
})

describe('example questions', () => {
  it.each(EXAMPLES.hinglish.map((x, i) => [x, EXAMPLES.hi[i], EXAMPLES.en[i]]))('"%s" means the same in Hindi and English', (hg, hi, en) => {
    const a = q(hg)!
    for (const x of [q(hi), q(en)]) expect([x?.intent, !!x?.name === !!a.name]).toEqual([a.intent, true])
  })
})
