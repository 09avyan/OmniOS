import { existsSync, statSync } from 'node:fs'
import { expect, it } from 'vitest'
import catalog from '../../../../supabase/seed/catalog.json'
import universe from '../../../../supabase/seed/universe.json'
import { packOf, PACKS } from '../../ui2/packs'

it('every pack photo exists, is tiny, and points at a real item', () => {
  const ids = new Set([...(catalog as { id: string }[]).map((c) => c.id), ...(universe as { items: { id: string; variants?: { id: string }[] }[] }).items.flatMap((i) => [`u:${i.id}`, ...(i.variants ?? []).map((v) => `u:${i.id}:${v.id}`)])])
  for (const [id, f] of PACKS) { expect(ids.has(id), id).toBe(true); if (f === null) continue; const p = `public/packs/${f}.webp`; expect(existsSync(p), p).toBe(true); expect(statSync(p).size, p).toBeLessThan(16_000) }
})

it('a size uses its item photo, but another flavour does not', () => {
  const other = [...PACKS].find(([, f]) => f === null)![0], item = other.split(':').slice(0, 2).join(':')
  expect(packOf(item)).toBeTruthy(); expect(packOf(`${item}:any-size`)).toBe(PACKS.get(item)); expect(packOf(other)).toBeNull(); expect(packOf('u:not-an-item')).toBeUndefined()
})
