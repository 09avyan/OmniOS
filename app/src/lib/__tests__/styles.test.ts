import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// 25 Dec 2026: the customer's checkout has the class "pay"; a shop icon style of the same name squashed it for a day.
it('no shop style with a bare name lands on a page of the customer', () => {
  const css = readFileSync('src/ui2/shop.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\([^()]*\)/g, '').replace(/\([^()]*\)/g, '')
  const bare = new Set([...css.matchAll(/(?:^|[},])\s*\.([\w-]+)(?=[{,])/g)].map((m) => m[1]))
  const files = ['src/screens/Store.tsx', 'src/screens/OrderStatus.tsx', ...readdirSync('src/screens/store').map((f) => 'src/screens/store/' + f)]
  const mains = files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/<main className=(?:"([^"]*)"|\{`(.*?)`\})/g)].map((m) => m[1] ?? m[2])).join(' ')
  const used = [...new Set(mains.match(/[a-z][\w-]*/g))].filter((c) => bare.has(c))
  expect(mains).toContain('pay')
  expect(used).toEqual([])
})
