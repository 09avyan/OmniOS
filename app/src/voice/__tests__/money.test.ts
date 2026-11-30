import { describe, expect, it } from 'vitest'
import { draftTotal, lineTotal, netOf, paise, type Draft, type Line } from '../draft'
import { rupees } from '../../lib/i18n'

const L = (qty: number, price: number): Line => ({ key: 'k', said: '', match: null, candidates: [], sure: true, qty, price, priceSure: true })
const D = (lines: Line[]) => ({ lines } as Draft)
describe('money is exact', () => {
  it('lines round to paise', () => { expect(lineTotal(L(0.333, 45))).toBe(14.99); expect(lineTotal(L(2.5, 46))).toBe(115); expect(lineTotal(L(0.25, 150))).toBe(37.5) })
  it('0.1 + 0.2 = 0.3', () => expect(draftTotal(D([L(1, 0.1), L(1, 0.2)]))).toBe(0.3))
  it('many awkward lines add up exactly', () => {
    const lines = Array.from({ length: 50 }, (_, i) => L(0.1 * (i + 1), 12.34 + i / 7))
    const expected = lines.reduce((s, l) => s + paise(lineTotal(l)), 0) / 100
    expect(draftTotal(D(lines))).toBe(expected)
    expect(String(draftTotal(D(lines))).length).toBeLessThan(10)   // no 0.30000000000000004 tails
  })
  it('discount never goes below zero and is exact', () => { expect(netOf(100.1, 0.2)).toBe(99.9); expect(netOf(50, 80)).toBe(0); expect(netOf(1.1, 0.1)).toBe(1) })
  it('display shows paise when there are paise, plain rupees otherwise', () => { expect(rupees(92.5)).toBe('₹92.50'); expect(rupees(100)).toBe('₹100'); expect(rupees(1234567.8)).toBe('₹12,34,567.80'); expect(rupees(0.1 + 0.2)).toBe('₹0.30') })
})
