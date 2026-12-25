/** "2 maggi", "5kg chawal", "500 g cheeni" or "maggi 2": the item words and how many. A size inside a name ("maggi 70g") stays in the name.
 *  Grams and ml come back as a part of a kilo or litre, marked `part`: they only count for loose items. */
export function splitQty(raw: string): { text: string; qty: number | null; part: boolean } {
  const s = raw.replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d))).trim()
  const a = /^7\s?up\b/i.test(s) ? null : s.match(/^(\d+(?:\.\d+)?)\s*(?:(kgs?|kilo|किलो|gms?|gram|g|ग्राम|ml|l|ltr|litre|liter|लीटर|packets?|pkts?|pc|nag|x)(?=\s))?\s*(7\s?up.*|[^\d\s.].*)$/i)
  if (a && +a[1] > 0) { const part = /^(g|gms?|gram|ग्राम|ml)$/i.test(a[2] ?? ''); return { text: a[3].trim(), qty: part ? +a[1] / 1000 : +a[1], part } }
  const b = s.match(/^(.*[^\d\s.].*?)\s+(\d{1,3})$/)
  if (b && +b[2] > 0) return { text: b[1].trim(), qty: +b[2], part: false }
  return { text: s, qty: null, part: false }
}
