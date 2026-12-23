import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { aisleOf } from '../aisleOf'

it('puts everyday goods on the right aisle', () => {
  const want: Record<string, string> = { Onion: 'fruit-veg', Sugar: 'sugar-salt', 'Balaji Crunchem Masala Masti 45g': 'snacks-biscuits', 'Maggi 2-Minute Masala': 'noodles-pasta', 'Mapro Guava Crush 750ml': 'beverages', 'Amul Butter 100g': 'dairy-bread', 'Colgate Toothpaste': 'personal-care', Camphor: 'pooja' }
  expect(Object.fromEntries(Object.keys(want).map((n) => [n, aisleOf(n)]))).toEqual(want)
  expect(aisleOf('')).toBeUndefined()
})
it('agrees with the item list for at least 85 in 100 names (else run scripts/build-aisles.mjs)', () => {
  const AISLE: Record<string, string> = { staples: 'atta-rice-dal', dal: 'atta-rice-dal', snacks: 'snacks-biscuits', biscuits: 'snacks-biscuits', dairy: 'dairy-bread', bakery: 'dairy-bread', drinks: 'beverages', veg: 'fruit-veg', fruit: 'fruit-veg', 'ready-food': 'noodles-pasta', noodles: 'noodles-pasta', spreads: 'sauces', pickles: 'sauces' }
  const j = JSON.parse(readFileSync('../supabase/seed/universe.json', 'utf8')), all: { en: string; category: string }[] = Array.isArray(j) ? j : j.items
  expect(all.filter((i) => aisleOf(i.en) === (AISLE[i.category] ?? i.category)).length / all.length).toBeGreaterThan(0.85)
})
