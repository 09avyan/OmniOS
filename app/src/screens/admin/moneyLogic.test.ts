import { describe, expect, it } from 'vitest'
import { discountProblem, payMissing, pilotChecks, priceAfter, reminderText, statusOf, toPaise, upiLink, waLink, type Discount, type Eff } from './moneyLogic'

const eff = (o: Partial<Eff>): Eff => ({ plan: 'free', ends_on: null, in_grace: false, days_left: null, source: 'free', ...o })
const d50: Discount = { id: '1', code: 'DIWALI50', kind: 'percent', value: 50, plan_ids: ['plus', 'pro'], first_cycle_only: true, valid_from: '2026-12-01', valid_to: '2026-12-31', max_uses: null, used: 0, note: null, active: true }

describe('statusOf', () => {
  it('sorts paid stores by how close they are to lapsing', () => {
    expect(statusOf(eff({ plan: 'plus', source: 'paid', days_left: 20 }), null, '2026-12-20')).toBe('paid')
    expect(statusOf(eff({ plan: 'plus', source: 'paid', days_left: 7 }), null, '2026-12-20')).toBe('due7')
    expect(statusOf(eff({ plan: 'plus', source: 'paid', days_left: -2, in_grace: true }), null, '2026-12-20')).toBe('grace')
    expect(statusOf(eff({ plan: 'pilot_pro', source: 'paid', days_left: 3 }), null, '2026-12-20')).toBe('due7')
    expect(statusOf(eff({ plan: 'pilot_pro', source: 'trial', days_left: 5 }), null, '2026-12-20')).toBe('trial')
  })
  it('expired only for 30 days after the last plan ended', () => {
    expect(statusOf(eff({}), '2026-12-01', '2026-12-20')).toBe('expired')
    expect(statusOf(eff({}), '2026-10-01', '2026-12-20')).toBe('free')
    expect(statusOf(eff({ source: 'pilot', plan: 'pilot' }), null, '2026-12-20')).toBe('pilot')
    expect(statusOf(eff({}), '2026-12-25', '2026-12-20')).toBe('free') // ends in future but cancelled
  })
})

describe('discounts', () => {
  it('prices in paise', () => {
    expect(priceAfter(14900, d50)).toBe(7450)
    expect(priceAfter(14900, { ...d50, kind: 'flat', value: 20000 })).toBe(0)
    expect(priceAfter(14900, null)).toBe(14900)
  })
  it('explains why a code cannot be used', () => {
    expect(discountProblem(d50, 'plus', '2026-12-20')).toBe('')
    expect(discountProblem(d50, 'pilot_pro', '2026-12-20')).toMatch(/only for/)
    expect(discountProblem(d50, 'plus', '2027-01-02')).toMatch(/ended/)
    expect(discountProblem({ ...d50, max_uses: 1, used: 1 }, 'plus', '2026-12-20')).toBe('used up')
  })
  it('reads rupee text as paise', () => {
    expect(toPaise('74.5')).toBe(7450)
    expect(toPaise('-1')).toBeNaN()
  })
})

describe('reminders', () => {
  it('builds wa.me and UPI links', () => {
    expect(waLink('98765 43210', 'hi')).toBe('https://wa.me/919876543210?text=hi')
    expect(waLink('123', 'hi')).toBe('')
    expect(upiLink('shop@upi', 'Avi', 14900, 'Plus')).toContain('am=149.00')
  })
  it('mentions grace and UPI when known', () => {
    const t = reminderText({ shop: 'Ram Kirana', planName: 'Dukaan Plus', endsOn: '2026-12-18', amountPaise: 14900, vpa: 'me@upi', graceUntil: '2026-12-25' })
    expect(t).toContain('₹149')
    expect(t).toContain('me@upi')
    expect(t).toContain('Free plan')
  })
})

describe('pilotChecks', () => {
  it('needs all four habits', () => {
    const now = Date.parse('2026-12-20T00:00:00Z')
    expect(pilotChecks({ bill_days: 25, bills: 700, stock_weeks: 4, first_bill: '2026-08-01T00:00:00Z' }, now).regular).toBe(true)
    expect(pilotChecks({ bill_days: 25, bills: 500, stock_weeks: 4, first_bill: '2026-08-01T00:00:00Z' }, now).regular).toBe(false)
    expect(pilotChecks({ bill_days: 0, bills: 0, stock_weeks: 0, first_bill: null }, now).checks[3].got).toBe('no bill yet')
  })
})

describe('payMissing', () => {
  const full = { paise: 14900, cycle: 'month', until: '', reference: '412345678901', paidOn: '2026-12-20', method: 'upi', short: false, why: '' }
  it('lets a payment be saved only when every detail is filled in', () => {
    expect(payMissing(full)).toBe('')
    expect(payMissing({ ...full, reference: ' ' })).toBe('transaction number')
    expect(payMissing({ ...full, method: 'cash', reference: '', paidOn: '' })).toBe('who gave the cash, payment date')
    expect(payMissing({ ...full, paise: NaN, cycle: 'custom' })).toBe('amount, paid-till date')
    expect(payMissing({ ...full, short: true })).toBe('reason for the lower amount')
  })
})
