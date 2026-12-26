import { expect, it } from 'vitest'
import { TASKS, findTasks, linkOf } from './tasks'

it('finds a task by any of its names', () => {
  expect(findTasks('pin').map((t) => t.id)).toEqual(['pin'])
  expect(findTasks('forgot pass').map((t) => t.id)).toEqual(['pin'])
  expect(findTasks("shop's pin").map((t) => t.id)).toEqual(['pin'])
  expect(findTasks('  ')).toEqual([])
})
it('leads every task somewhere, and has no id twice', () => {
  expect(new Set(TASKS.map((t) => t.id)).size).toBe(TASKS.length)
  for (const t of TASKS) expect(linkOf(t)).toMatch(/^(pick|shops|visits|money|orders|reports)\//)
})
