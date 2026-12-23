import { phonKey } from '../voice/normalize'

/** A name matches however it is spelled or in whichever script: "gupta", "गुप्ता", "gupt". */
export function nameHit(name: string, q: string): boolean {
  const a = q.trim().toLowerCase(), n = name.toLowerCase(), k = phonKey(a)
  if (a.length < 3) return n.split(/[\s,(]+/).some((w) => w.startsWith(a) || (k.length > 1 && phonKey(w).startsWith(k))) // two letters: only the start of a word
  return n.includes(a) || (k.length > 1 && phonKey(name).includes(k))
}
