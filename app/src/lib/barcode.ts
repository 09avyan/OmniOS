/** The number on a pack as 13 (or 8) digits, or null when it is not a product barcode or was misread (the last digit checks the rest). */
export function packCode(raw: string): string | null {
  const c = raw.trim(), d = c.length === 12 ? '0' + c : c // UPC-A is an EAN-13 without its leading 0
  if (!/^(\d{8}|\d{13})$/.test(d) || /^0+$/.test(d)) return null
  const sum = [...d].reverse().reduce((a, x, i) => a + +x * (i % 2 ? 3 : 1), 0)
  return sum % 10 ? null : d
}
/** Fed with every camera look. Gives a code once: after the same code was read twice in a row, and again only when it has been out of sight for `gone` ms. */
export function codeWatcher(gone = 1200) {
  let last: string | null = null, held: string | null = null, seen = 0
  return (raw: string | null, now: number): string | null => {
    const c = raw ? packCode(raw) : null
    if (held && now - seen > gone) held = null
    if (!c) return null
    if (c === held) { seen = now; last = c; return null }
    if (c !== last) { last = c; return null }
    held = c; seen = now
    return c
  }
}
// The new bill page, tried by the owner first: open /bolo?manual=1&naya=1 once on a phone to turn it on there, naya=0 to turn it off.
const KEY = 'omni-naya-bill'
export function newBillOn(): boolean {
  try {
    const q = new URLSearchParams(location.search).get('naya')
    if (q === '1') localStorage.setItem(KEY, '1'); else if (q === '0') localStorage.removeItem(KEY)
    return localStorage.getItem(KEY) === '1'
  } catch { return false }
}
