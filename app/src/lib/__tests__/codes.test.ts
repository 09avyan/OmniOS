import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fullShop } from '../../voice/__tests__/fullIndex'
import codes from '../../../../supabase/seed/codes.json'
import universe from '../../../../supabase/seed/universe.json'
import { packCode, type CodeList } from '../barcode'

it('every barcode is a real number and points at a real item and size', () => {
  const items = new Map((universe as { items: { id: string; variants?: { id: string }[] }[] }).items.map((i) => [i.id, new Set((i.variants ?? []).map((v) => v.id))]))
  const rows = Object.entries((codes as unknown as { codes: Record<string, [string, string | null]> }).codes)
  expect(rows.length).toBeGreaterThan(10000)
  const bad = rows.filter(([c, [item, v]]) => packCode(c) !== c || !items.has(item) || (v !== null && !items.get(item)!.has(v)))
  expect(bad.slice(0, 5)).toEqual([])
})

it('every code the phone downloads leads to an item the shop can bill', async () => {
  const shop = await fullShop()
  const ptr = JSON.parse(readFileSync('public/universe/u.json', 'utf8')) as { codes: string }
  const list = Object.values(JSON.parse(readFileSync('public' + ptr.codes, 'utf8')) as CodeList)
  expect(list.length).toBeGreaterThan(10000)
  const lost = list.map((e) => (Array.isArray(e) ? e[0] : e)).filter((id) => !shop.byMatchId.has(id))
  expect(lost.slice(0, 10), `${lost.length} codes lead nowhere`).toEqual([])
}, 120000)
