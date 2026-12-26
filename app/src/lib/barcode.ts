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
/** Can this phone read barcodes by itself? (Chrome on Android; not iPhones.) Without it the Scan button is not shown. */
export const canScan = () => 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia
/** Our own barcode list: code -> matcher id, or [id, printed price]. Fetched on the first scan, then kept by the service worker (works offline). */
export type CodeList = Record<string, string | [string, number]>
let list: Promise<CodeList> | null = null
export function loadCodes(): Promise<CodeList> {
  return (list ??= fetch('/universe/u.json').then((r) => r.json()).then((p) => fetch(p.codes)).then((r) => r.json() as Promise<CodeList>)
    .catch(() => { list = null; return {} })) // no net yet: try again at the next scan
}
