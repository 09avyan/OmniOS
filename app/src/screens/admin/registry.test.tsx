import { describe, expect, it } from 'vitest'
import { GROUPS, MODULES, byId } from './registry'

describe('admin registry', () => {
  it('has unique ids, known groups, and every module is either built or planned', () => {
    expect(new Set(MODULES.map((m) => m.id)).size).toBe(MODULES.length)
    for (const m of MODULES) {
      expect((GROUPS as readonly string[]).includes(m.group), m.id).toBe(true)
      expect(!!m.render !== !!m.planned, `${m.id}: exactly one of render / planned`).toBe(true)
      if (m.phase > 1) expect(m.planned, m.id).toBeTruthy()
    }
    expect(byId('logs')?.phase).toBe(1)
  })
})
