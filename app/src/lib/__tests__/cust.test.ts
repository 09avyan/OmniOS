import { describe, expect, it } from 'vitest'
import { addSearch, changedPrices, hit } from '../cust'
import { hourText, phoneMsg, usualWords } from '../custText'

describe('the customer pages', () => {
  it('counts the phone number so far', () => {
    expect(phoneMsg('900000000', 'en')).toBe('9 numbers so far, one more needed')
    expect(phoneMsg('', 'en')).toBe('Enter a 10-digit number')
    expect(phoneMsg('90000 00001', 'en')).toBe('')
  })
  it('finds what costs another price than when it was added', () => {
    const now: Record<string, number> = { a: 27200, b: 4600 }
    expect(changedPrices(['a', 'b', 'c'], { a: [26500, 'Atta'], b: [4600, 'Sugar'], c: [100, 'Gone'] }, (id) => now[id])).toEqual([{ id: 'a', was: 26500, now: 27200 }])
  })
  it('names the usual things in everyday words, each once', () => {
    const l = [{ en: 'Aashirvaad Atta 5kg', shown: 'Aashirvaad Atta' }, { en: 'Sugar', shown: 'Sugar' }, { en: 'Madhur Sugar', shown: 'Madhur Sugar' }]
    expect(usualWords(l, 'en')).toBe('atta, cheeni')
  })
  it('keeps the last six searches, newest first, each once', () => {
    expect(addSearch(['b', 'Cheeni', 'c', 'd', 'e', 'f'], ' cheeni ')).toEqual(['cheeni', 'b', 'c', 'd', 'e', 'f'])
    expect(addSearch(['1', '2', '3', '4', '5', '6'], '7')).toEqual(['7', '1', '2', '3', '4', '5'])
    expect(addSearch(['a'], '  ')).toEqual(['a'])
  })
  it('marks the typed letters, and says hours as people do', () => {
    expect(hit('Madhur Sugar', 'sug')).toEqual(['Madhur ', 'Sug', 'ar'])
    expect([hourText('21:00'), hourText('08:30')]).toEqual(['9 pm', '8:30 am'])
  })
})
