import { describe, expect, it } from 'vitest'
import { draftTotal, lineTotal, netOf, type Draft, type Line } from '../draft'
import { rupees } from '../../lib/i18n'

const L = (qty: number, price: number): Line => ({ key: 'k', said: '', match: null, candidates: [], sure: true, qty, price, priceSure: true })
const D = (lines: Line[]) => ({ lines } as Draft)
describe('money is whole rupees and exact', () => {
  it('a line is a whole rupee, rounded half up', () => { expect(lineTotal(L(0.333, 45))).toBe(15); expect(lineTotal(L(2.5, 46))).toBe(115); expect(lineTotal(L(0.5, 45))).toBe(23); expect(lineTotal(L(0.25, 150))).toBe(38) })
  it('total = sum of the shown line amounts, always', () => {
    const lines = [L(0.5, 45), L(0.25, 150), L(1.5, 33), L(0.333, 45)]
    expect(draftTotal(D(lines))).toBe(lines.reduce((s, l) => s + lineTotal(l), 0))
    expect(Number.isInteger(draftTotal(D(lines)))).toBe(true)
  })
  it('many awkward lines add up with no decimals', () => { const lines = Array.from({ length: 50 }, (_, i) => L(0.1 * (i + 1), 12.34 + i / 7)); expect(Number.isInteger(draftTotal(D(lines)))).toBe(true) })
  it('discount is whole and never below zero', () => { expect(netOf(100, 25)).toBe(75); expect(netOf(50, 80)).toBe(0); expect(netOf(100, 0.4)).toBe(100) })
  it('display never shows decimals', () => { expect(rupees(92.5)).toBe('₹93'); expect(rupees(100)).toBe('₹100'); expect(rupees(1234567.4)).toBe('₹12,34,567'); expect(rupees(0.1 + 0.2)).toBe('₹0') })
})
