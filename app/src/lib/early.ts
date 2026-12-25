import { pub } from './supabase'

// The answer a customer page needs is asked for while the page's code is still on its way, instead of after it (about half a second on a slow phone).
type Res = { data: unknown; error: unknown }
const send = (fn: string, args: Record<string, string>): Promise<Res> => Promise.resolve(pub.rpc(fn, args)).then((r) => r as Res, () => ({ data: null, error: true }))
const WHAT: Record<string, [string, string]> = { s: ['store_public', 'p_slug'], o: ['order_status', 'p_token'], b: ['public_bill', 'p_token'], k: ['public_balance', 'p_token'] }
let first: { id: string; r: Promise<Res> } | null = null
/** called once, at the very start */
export function askEarly(path: string) {
  const m = /^\/([sobk])\/(?:%20)*([\w-]+)/.exec(path)
  if (!m) return
  const [fn, k] = WHAT[m[1]], v = m[1] === 's' ? m[2].toLowerCase() : m[2]
  first = { id: fn + v, r: send(fn, { [k]: v }) }
}
/** the early answer, once, if it is the one that was asked for; else a new question */
export function ask(fn: string, args: Record<string, string>): Promise<Res> {
  const f = first
  if (f && f.id === fn + Object.values(args)[0]) { first = null; return f.r }
  return send(fn, args)
}
