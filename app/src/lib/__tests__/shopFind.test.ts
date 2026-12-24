import { describe, expect, it } from 'vitest'
import { buildFind, find } from '../shopFind'
import { listReader } from '../shopList'
import { CATALOG } from '../../voice/catalog'

const N = ['Aashirvaad Atta 5 kg', 'Aashirvaad Atta 10 kg', 'Cheeni', 'Maggi Masala 70 g', 'Parle-G 100 g', 'Good Day Cashew 75 g', 'Amul Taaza Doodh 500 ml', 'Surf Excel Easy Wash 1 kg', 'Haldiram Bhujia 200 g', 'Red Label Chai 250 g', 'Colgate 100 g', 'Fortune Soyabean Oil 1 L']
const extra: Record<string, string[]> = { Cheeni: ['Sugar', 'चीनी'], 'Amul Taaza Doodh 500 ml': ['Milk', 'दूध'], 'Maggi Masala 70 g': ['मैगी'], 'Aashirvaad Atta 5 kg': ['आटा'], 'Aashirvaad Atta 10 kg': ['आटा'] }
const docs = buildFind(N, (n) => [n, ...(extra[n] ?? [])])
const first = (q: string) => find(docs, q).items[0]

describe('customer search', () => {
  it('finds the item however it is written', () => {
    for (const [q, n] of [['chini', 'Cheeni'], ['suger', 'Cheeni'], ['चीनी', 'Cheeni'], ['magi', 'Maggi Masala 70 g'], ['मैगी', 'Maggi Masala 70 g'], ['mgagi', 'Maggi Masala 70 g'], ['goodday', 'Good Day Cashew 75 g'],
      ['dudh', 'Amul Taaza Doodh 500 ml'], ['colgat', 'Colgate 100 g'], ['cologate', 'Colgate 100 g'], ['ashirwad', 'Aashirvaad Atta 5 kg'], ['haldiraam', 'Haldiram Bhujia 200 g'], ['parle g', 'Parle-G 100 g'], ['soyabeen', 'Fortune Soyabean Oil 1 L']]) expect(first(q), q).toBe(n)
  })
  it('puts the asked size first', () => { expect(first('atta 10kg')).toBe('Aashirvaad Atta 10 kg'); expect(first('atta 5 kilo')).toBe('Aashirvaad Atta 5 kg'); expect(first('आटा 10 किलो')).toBe('Aashirvaad Atta 10 kg') })
  it('says when it is only close, and gives nothing for what is not there', () => {
    expect(find(docs, 'cheeni').close).toBe(false)
    expect(find(docs, 'amul butter')).toMatchObject({ close: true, items: ['Amul Taaza Doodh 500 ml'] })
    expect(find(docs, 'helicopter').items).toEqual([])
    expect(find(docs, '  ').items).toEqual([])
  })
})

describe('a whole list', () => {
  const pick = ['Cheeni', 'Maggi', 'Doodh', 'Namak'].map((w) => CATALOG.find((c) => c.hinglish.toLowerCase().startsWith(w.toLowerCase()))!)
  const read = listReader(pick, () => 40)
  it('reads items and how much, and keeps what the shop does not have', () => {
    const r = read('2 kilo cheeni, 3 maggi\nnamak\nhelicopter')
    expect(r.map((x) => [x.ids[0] ?? null, x.qty])).toEqual([[pick[0].id, 2], [pick[1].id, 3], [pick[3].id, 1], [null, 1]])
  })
  it('5 kg of something sold in packets is one 5 kg packet', () => {
    const atta = (id: string, z: string) => ({ id, hinglish: `Aashirvaad Atta ${z}`, hi: '', en: '', brand: null, unit: 'pc', loose: false, aliases: ['atta', 'aashirvaad atta'] })
    expect(listReader([atta('a', '10 kg'), atta('b', '5 kg')], () => 250)('5 kilo atta')[0]).toMatchObject({ ids: ['b', 'a'], qty: 1 })
  })
})
