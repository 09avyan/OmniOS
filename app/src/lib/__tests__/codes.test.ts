import { expect, it } from 'vitest'
import codes from '../../../../supabase/seed/codes.json'
import universe from '../../../../supabase/seed/universe.json'
import { packCode } from '../barcode'

it('every barcode is a real number and points at a real item and size', () => {
  const items = new Map((universe as { items: { id: string; variants?: { id: string }[] }[] }).items.map((i) => [i.id, new Set((i.variants ?? []).map((v) => v.id))]))
  const rows = Object.entries((codes as unknown as { codes: Record<string, [string, string | null]> }).codes)
  expect(rows.length).toBeGreaterThan(10000)
  const bad = rows.filter(([c, [item, v]]) => packCode(c) !== c || !items.has(item) || (v !== null && !items.get(item)!.has(v)))
  expect(bad.slice(0, 5)).toEqual([])
})
