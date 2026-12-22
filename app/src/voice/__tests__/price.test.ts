// Prices said with the item, and prices changed by voice while reviewing the bill.
import { beforeAll, describe, expect, it } from 'vitest'
import { parse } from '../parse'
import { isNumberWord, readNumber } from '../numbers'
import { dropSaid, lineFrom, mergeSaid, saidPrice, type Line } from '../draft'
import { fullShop, type TestShop } from './fullIndex'
import type { Shop } from '../../lib/shop'

let shop: TestShop
beforeAll(async () => { shop = await fullShop() })
const items = (s: string) => parse(s, shop.index, ['Sharma ji', 'Ramesh']).items.map((i) => ({ q: i.qty, r: i.rate?.value ?? null, each: i.rate?.each ?? null, rs: i.rupees, id: i.candidates[0]?.id ?? '' }))

describe('a price said with the item', () => {
  const each: [string, number | null, number, RegExp][] = [
    ['2 kilo cheeni 45 rupaye kilo', 2, 45, /sugar/], ['cheeni 2 kilo 45 rupaye kilo', 2, 45, /sugar/], ['cheeni 45 rupaye kilo 2 kilo', 2, 45, /sugar/],
    ['do kilo cheeni 45 ke bhav', 2, 45, /sugar/], ['2 kilo cheeni 45 ke hisaab se', 2, 45, /sugar/], ['2 kilo cheeni 45 ka kilo', 2, 45, /sugar/],
    ['2 kilo cheeni rate 45', 2, 45, /sugar/], ['2 kilo cheeni ₹45 per kg', 2, 45, /sugar/], ['दो किलो चीनी पैंतालीस रुपये किलो', 2, 45, /sugar/], ['दो किलो चीनी 45 रुपये किलो', 2, 45, /sugar/],
    ['10 rupaye wala parle g 2', 2, 10, /parle/], ['10 wala parle g 2', 2, 10, /parle/], ['do maggi 14 rupaye wali', 2, 14, /maggi/], ['2 kilo cheeni, 45 rupaye kilo', 2, 45, /sugar/],
    ['sharma ji 2 kilo cheeni 45 rupaye kilo udhaar mein', 2, 45, /sugar/],
    ['cheeni ka rate 45', null, 45, /sugar/], ['cheeni ka daam 45 rupaye kilo', null, 45, /sugar/],
  ]
  it.each(each)('%s', (s, q, r, id) => { const x = items(s); expect(x).toHaveLength(1); expect(x[0]).toMatchObject({ q, r, each: true, rs: null }); expect(x[0].id).toMatch(id) })
  it('every Hindi number word 21..99, however it is spelt', () => {
    const n = (w: string) => readNumber(w.split(' '), 0)?.value
    for (const [w, v] of Object.entries({ paintalis: 45, paintalees: 45, 'पैंतालीस': 45, 'पैंतालिस': 45, adtaalees: 48, 'अड़तालीस': 48, pachpan: 55, chhappan: 56, 'छप्पन': 56, bahattar: 72, pachhattar: 75, 'पचहत्तर': 75, chauraasi: 84, ninyanwe: 99, pachanve: 95, chhattees: 36, baees: 22, 'बाइस': 22, 'ek sau paintis': 135 })) expect(n(w), w).toBe(v)
  })
  it('number words never swallow item or person names', () => { for (const w of ['basmati', 'chana', 'bansal', 'atta', 'chini', 'battery', 'biscuit', 'chaval', 'satish', 'pachranga', 'navratna']) expect(isNumberWord(w), w).toBe(false) })
  it('several items, each with its own price', () => {
    expect(items('2 kilo cheeni 45 rupaye kilo, 3 maggi 14 rupaye wali aur 1 kilo atta').map((x) => [x.q, x.r])).toEqual([[2, 45], [3, 14], [1, null]])
    expect(items('2 kilo cheeni 90 rupaye 1 maggi 14 rupaye').map((x) => [x.q, x.r, x.each])).toEqual([[2, 90, false], [1, 14, false]])
  })
  it('"hisaab se ... diya" is a bill, not a payment', () => expect(parse('2 kilo cheeni 45 ke hisaab se de diya', shop.index, []).intent).toBe('bill'))
  it('no catalogue word is read as a new number', () => {
    const w = new Set([...shop.index.byId.values()].flatMap((m) => `${m.en} ${m.hinglish} ${m.hi}`.toLowerCase().split(/[^\p{L}\p{M}]+/u)).filter(Boolean))
    expect([...w].filter((x) => { const n = isNumberWord(x) ? readNumber([x], 0) : null; return !!n && n.value > 20 && n.value % 10 !== 0 && n.value % 25 !== 0 && n.value !== 56 })).toEqual([])   // 56: "Chappan Bhog" sweets; as a price (chhappan rupaye) it is said far more
  })
  it('money-only items still work', () => {
    expect(items('50 rupaye ka dhaniya')[0]).toMatchObject({ rs: 50, r: null })
    expect(items('2 kilo cheeni 50 rupaye ka dhaniya').map((x) => [x.q, x.rs, x.r])).toEqual([[2, null, null], [null, 50, null]])
    expect(items('cheeni 50 rupaye ki')[0]).toMatchObject({ rs: 50, r: null })
  })
})

describe('rate or line total', () => {
  it('the shop price decides', () => { expect(saidPrice({ value: 90, each: false }, 2, 46)).toBe(45); expect(saidPrice({ value: 48, each: false }, 2, 46)).toBe(48); expect(saidPrice({ value: 25, each: false }, 0.5, 46)).toBe(50) })
  it('no shop price: under one unit is the total, else the rate', () => { expect(saidPrice({ value: 160, each: false }, 0.5, null)).toBe(320); expect(saidPrice({ value: 90, each: false }, 2, null)).toBe(90) })
  it('"per kilo" is never split', () => expect(saidPrice({ value: 90, each: true }, 2, 45)).toBe(90))
})

describe('on the bill', () => {
  const sh = () => shop as unknown as Shop
  const line = (s: string) => lineFrom(parse(s, shop.index, []).items[0], sh())
  it('the said price is on the line and needs no check', () => expect(line('2 kilo cheeni 45 rupaye kilo')).toMatchObject({ qty: 2, price: 45, priceSure: true, priceSaid: true }))
  it('"cheeni ka rate 48" changes the price, keeps the quantity, adds no line', () => {
    const cur: Line[] = [{ ...line('2 kilo cheeni'), price: 45 }]
    const out = mergeSaid(cur, parse('cheeni ka rate 48', shop.index, []).items, sh())
    expect(out).toHaveLength(1); expect(out[0]).toMatchObject({ qty: 2, price: 48, priceSure: true })
  })
  it('a packet item with an amount that is not whole packets: the amount is its price', () => {
    const maggi = { ...line('4 maggi'), price: 14, priceSure: true }
    const said = (s: string) => mergeSaid([maggi], parse(s, shop.index, []).items, sh())
    expect(said('maggi 13 rupaye')).toHaveLength(1)
    expect(said('maggi 13 rupaye')[0]).toMatchObject({ qty: 4, price: 13, priceSaid: true })
    expect(said('maggi 28 rupaye ki')[0]).toMatchObject({ qty: 2, price: 14 })
  })
  it('"parle g hatao" takes that line off and nothing else', () => {
    const cur = [line('2 kilo cheeni'), line('ek parle g')], drop = (s: string) => dropSaid(cur, parse(s, shop.index, []).items, sh())
    expect(drop('parle g').map((l) => l.match?.id)).toEqual([cur[0].match?.id])
    expect(drop('surf excel')).toBe(cur)
  })
  it('saying the item again with a new quantity keeps the price', () => {
    const out = mergeSaid([{ ...line('2 kilo cheeni'), price: 45 }], parse('3 kilo cheeni', shop.index, []).items, sh())
    expect(out[0]).toMatchObject({ qty: 3, price: 45 })
  })
})
