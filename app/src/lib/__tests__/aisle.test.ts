import { expect, it } from 'vitest'
import { alike, brandsIn, byName, packsOf, perWhole, sizeNum, splitSize } from '../aisle'
import { guessCat } from '../../ui2/ItemArt'

const I = (id: string, name: string, in_stock = true) => ({ id, name, in_stock, price: 1 })
const all = [I('a', 'Aashirvaad Atta 5 kg'), I('b', 'Aashirvaad Atta 500 g'), I('c', 'Fortune Atta 5 kg'), I('d', 'Aashirvaad Atta 10 kg', false), I('e', 'Lux Soap')]
it('splits the size off a name', () => { expect(splitSize('Aashirvaad Atta 5 kg')).toEqual(['Aashirvaad Atta', '5 kg']); expect(splitSize('Lux Soap')).toEqual(['Lux Soap', '']); expect(splitSize('Parle-G Biscuits (small pack 80 g)')).toEqual(['Parle-G Biscuits (small pack)', '80 g']); expect(splitSize('Maggi 4 Pack (280g)')).toEqual(['Maggi (280g)', '4 Pack']); expect(sizeNum('1.5 L')).toBe(1500) })
it('finds the other packs, small to large', () => { expect(packsOf(all[0], all).map((x) => x.id)).toEqual(['b', 'a', 'd']); expect(packsOf(all[4], all)).toEqual([]) })
it('offers what is in stock from the same aisle, never another pack of the same thing', () => { expect(alike(all[0], all, (x) => (x.id === 'e' ? 's' : 'a'), () => 'k').map((x) => x.id)).toEqual(['c']) })
it('gives items from the big list an aisle by name', () => { expect(guessCat('Sprite 750 ml')).toBe('beverages'); expect(guessCat('Harpic Toilet Cleaner')).toBe('cleaning'); expect(guessCat('Unibic Choco Cookies')).toBe('snacks-biscuits'); expect(guessCat('Xyz')).toBe('frozen-misc') })
it('lists A to Z with packs small to large', () => { expect(['Atta 10kg', 'Atta 1kg', 'Besan', 'Atta 500 g', 'Atta 5kg'].sort((a, b) => byName(a, b))).toEqual(['Atta 500 g', 'Atta 1kg', 'Atta 5kg', 'Atta 10kg', 'Besan']) })
it('gives the price of a whole kilo or litre', () => { expect(perWhole(265, '5 kg')).toEqual([53, 'kg']); expect(perWhole(35, '400 g')).toEqual([87.5, 'kg']); expect(perWhole(30, '500 ml')).toEqual([60, 'l']); expect(perWhole(90, '2 लीटर')).toEqual([45, 'l']); expect(perWhole(90, '2 किलो')).toEqual([45, 'kg']); expect(perWhole(20, '6 pcs')).toBeNull(); expect(perWhole(20, '')).toBeNull() })
it('finds the brands of a list, never from loose goods or other packs of one thing', () => {
  const P = (name: string, unit = 'pc') => ({ name, unit })
  expect(brandsIn([P('Amul Masti Dahi 400g'), P('Amul Gold Milk'), P('Milky Mist Paneer'), P('Milky Mist Curd'), P('Bread 400g'), P('Bread 800g'), P('Toor Dal', 'kg'), P('Toor Chilka', 'kg')])).toEqual(['Amul', 'Milky Mist'])
  expect(brandsIn([P('Amul Gold Milk'), P('Amul Butter')])).toEqual([])
})
