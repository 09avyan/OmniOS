import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { FACE } from '../../ui2/Shelf'
import { CATS } from '../custText'

it('every aisle picture exists and belongs to an aisle', () => {
  for (const [c, f] of Object.entries(FACE)) { expect(CATS[c], c).toBeTruthy(); expect(existsSync(`public/packs/${f}.webp`), f).toBe(true) }
})
