import { norm } from '../lib/assistant'

// Things the owner can ask for by mic that are not a bill, a payment or a question: open the right tool with what was said.
// Rules only, no AI. Checked before billing, so each rule needs words that never appear in a normal bill.

/** One spelling for Hindi script and every way of typing Hinglish: "maanga tha" / "मांगा था" -> "manga ta", "kharab" / "ख़राब" -> "karab". */
const flat = (s: string) => norm(s).replace(/aa+/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/chh/g, 'ch').replace(/ph/g, 'f').replace(/([kgtdb])h/g, '$1').replace(/\bband\b/g, 'bnd').replace(/\brate\b/g, 'ret').replace(/\b(?:ordar|ardar)\b/g, 'order').replace(/\bhai(n?)\b/g, 'he$1')

type Rule = [RegExp, string, boolean?] // words, screen, carry what was said
const RULES: Rule[] = [
  // "oreo manga tha, nahi tha" / "grahak ne besan maanga par nahi thi"
  [/\b(?:manga|mangi|mange|magi|mang|pucha|puchi|puche|chahie|chahiye) ?(?:ta|ti|te|raha|rahe|rahi|gaya|gayi)?\b.*\b(?:nahi|nahin|nhi|na) (?:ta|ti|te|he|hen|mila|mili|mile)\b/, '/mangi', true],
  // "5 maggi expire ho gayi" / "do kilo aata kharab ho gaya"
  [/\b(?:expired?|expiry|eksapayar|eksapayri|ekspayar|karab|damaged?|demej)\b|\b(?:tut|sad|fat) ga(?:ya|yi|ye|i|e)\b/, '/kharab', true],
  // "order bana do" / "maal ki list banao" (an online order is a question)
  [/^(?!.*\b(?:online|onlain)\b).*(?:\border (?:list|bana|banao|banado|tayar|taiyar)\b|\b(?:mal|saman|mangvane|mangwane) (?:ki|ka) (?:list|order)\b|\blist bana)/, '/mangwana', true],
  [/\bmahine (?:ka|ke|ki) (?:kata|kate|hisab|bill|bil) (?:bej|bana|nikal|tay|taiy)|\bmahine ka kat[ae]\b/, '/mahina'],
  [/\b(?:din|dukan) bnd\b|\bday close\b/, '/galla'],
  [/\bgull?[au]k\b/, '/gullak', true],
  [/\bde(?:a|)d (?:stock|stok)\b|\b(?:ruka|ruke|fansa|pansa|pasa|fasa)\b.*\b(?:mal|saman|stock|stok)\b|\b(?:mal|saman|stock|stok)\b.*\b(?:ruka|fansa|pansa|pasa|fasa)\b/, '/ruka'],
  [/\b(?:ret|bav|dam) (?:badla|badle|bada|bade|badaya)\b/, '/rate'],
]
/** Path of the tool the owner asked for, or null. */
export function command(said: string): string | null {
  const q = flat(said), r = RULES.find(([re]) => re.test(q))
  return r ? r[1] + (r[2] ? `?say=${encodeURIComponent(said)}` : '') : null
}

export const isReturn = (said: string) => /\b(wapas|vapas|wapis|return)\b|वापस|लौटा/i.test(said)
/** Something the mic inside a bill leaves alone (a payment, stock, a question, a tool): only Bolo does those. */
export const notForBill = (said: string, intent: string) => ['payment', 'galla', 'query', 'stock_in'].includes(intent) || isReturn(said) || command(said) !== null

const DROP = new Set(('ek grahak grahakon ne koi kisi kuch log aj kal abi mujse mere hamare hamari pas dukan men mein me manga mangi mange magi mang rahe raha rahi pucha puchi puche chahie chahiye '
  + 'ta ti te gaya gayi gaye gai gae ho hua hui hue nahi nahin nhi na he hen mila mili mile par pr lekin to lik lo liko likna '
  + 'expire expired expiry eksapayar eksapayri ekspayar karab damage damaged demej tut sad fat nikla nikli nikle order list bana banao banado do dijiye mal ki ka ke saman').split(' '))
/** What is left after the command words: the items, in the owner's own script. "ek"/"do" before an item stays a quantity when qty matters. */
export function itemsSaid(said: string, qty: boolean): string {
  const w = said.toLowerCase().replace(/[।!?“”"]/g, ' ').replace(/,/g, ' , ').split(/\s+/).filter(Boolean)
  const isDrop = (x: string) => DROP.has(flat(x))
  const keepNum = (x: string, i: number) => qty && ['ek', 'do'].includes(flat(x)) && i + 1 < w.length && !isDrop(w[i + 1])
  return w.filter((x, i) => x === ',' || keepNum(x, i) || !isDrop(x)).join(' ').replace(/^[ ,]+|[ ,]+$/g, '').replace(/( ,)+/g, ' ,')
}
