// What Google's and Sarvam's speech services really wrote for sixteen spoken bills (24 Dec 2026): no commas, "₹45", mixed scripts.
import { beforeAll, describe, expect, it } from 'vitest'
import { parse } from '../parse'
import { fullShop, type TestShop } from './fullIndex'

let shop: TestShop
beforeAll(async () => { shop = await fullShop() })
const read = (t: string) => parse(t, shop.index, ['Sharma ji', 'Gupta ji', 'Verma ji'])
const lines = (t: string) => read(t).items.map((i) => `${i.candidates[0]?.item.hinglish.split(' ')[0]} ${i.qty}${i.unit ?? ''}${i.rate ? ' @' + i.rate.value : ''}`)

describe('a bill said without a pause', () => {
  it.each([
    ['basmati chawal 5 kilo rajma 1 kilo udhar likh do', ['Basmati 5kg', 'Rajma 1kg']],
    ['Parle-G 10 wala 5 Good Day do.', ['Parle-G 5 @10', 'Good 2']],
    ['maggi 3 parle g 5', ['Maggi 3', 'Parle-G 5']],
    ['चीनी ₹45 किलो 2 किलो चाय पत्ती 250 ग्राम', ['Cheeni 2kg @45', 'Chai 250g']],
    ['Cheeni paintalis rupaye kilo, do kilo, chai patti dhai sau gram.', ['Cheeni 2kg @45', 'Chai 250g']],
    ['Sava kilo pyaaz, dhai kilo aalu, hari mirch sau gram.', ['Pyaaz 1.25kg', 'Aloo 2.5kg', 'Hari 100g']],
    // number first stays number first, and "do" / "de do" at the end is still "give"
    ['2 kilo cheeni 1 maggi', ['Cheeni 2kg', 'Maggi 1']],
    ['cheeni do kilo do', ['Cheeni 2kg']],
    ['cheeni 2 kilo de do', ['Cheeni 2kg']],
    ['2 kilo cheeni aur 3 maggi do', ['Cheeni 2kg', 'Maggi 3']],
  ])('%s', (t, want) => expect(lines(t)).toEqual(want))
  it('the size, then how many', () => expect(read('Aashirvaad aata 10 kilo ka ek katta').items[0]).toMatchObject({ qty: 1, holds: { value: 10, unit: 'kg' } }))
})

describe('money put into a khata', () => {
  it.each(['Verma ji ke khate mein ₹500 jama', 'Verma ji ke khate mein paanch sau rupaye jama.', 'वर्मा जी के खाते में पाँच सौ रुपये जमा', 'Verma ji 500 rupaye jama karo'])('%s', (t) =>
    expect(read(t)).toMatchObject({ intent: 'payment', customer: 'Verma ji', amount: 500, sure: true, items: [] }))
  it('an unknown name is asked about', () => expect(read('Kamla bai ke 200 jama')).toMatchObject({ intent: 'payment', amount: 200, sure: false }))
})
