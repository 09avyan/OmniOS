import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { safePath, worth } from '../crash'

test('only real faults of the app are reported', () => {
  expect(worth("Cannot read properties of undefined (reading 'name')")).toBe(true)
  for (const m of ['', 'Failed to fetch', 'promise: Load failed', 'Script error.', 'ResizeObserver loop limit exceeded']) expect(worth(m)).toBe(false)
})
test('private links lose their token, other pages stay readable', () => {
  expect(safePath('/o/3f9a1c22b7d0')).toBe('/o/…')
  expect(safePath('/k/3f9a1c22b7d0')).toBe('/k/…')
  expect(safePath('/s/sharma-kirana')).toBe('/s/sharma-kirana')
  expect(safePath('/orders')).toBe('/orders')
})
test('the security header allows exactly the script inside index.html', () => {
  // Changed that script? Put the new hash in vercel.json, or the browser refuses to run it and the page may flash or stay blank.
  const js = /<script>([\s\S]*?)<\/script>/.exec(readFileSync('index.html', 'utf8'))![1]
  expect(readFileSync('vercel.json', 'utf8')).toContain(`'sha256-${createHash('sha256').update(js).digest('base64')}'`)
})
