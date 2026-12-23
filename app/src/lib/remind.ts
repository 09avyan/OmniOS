import { rupees, type Lang } from './i18n'
import { supabase } from './supabase'
import { setMark } from './marks'

export type Owes = { id: string; name: string; balance: number; phone: string | null; share_token?: string | null }
/** The WhatsApp reminder for an old udhaar: the amount and a link to the customer's own khata. */
export function remindUrl(c: Owes, shop: string, lang: Lang) {
  const link = c.share_token ? `${location.origin}/k/${c.share_token}` : ''
  const msg = lang === 'en'
    ? `Namaste ${c.name}, your pending amount at ${shop} is ${rupees(c.balance)}.${link && ` Details: ${link}`}`
    : `Namaste ${c.name}, ${shop} par aapka ${rupees(c.balance)} udhaar baaki hai.${link && ` Poora hisaab: ${link}`}`
  const p = (c.phone ?? '').replace(/\D/g, '')
  return `https://wa.me/${p ? (p.length === 10 ? '91' + p : p) : ''}?text=${encodeURIComponent(msg)}`
}
export const reminded = (id: string) => setMark('remind', id)
/** Phone and khata link of a few customers (Home's own data has only name and balance). */
export async function contacts(ids: string[]) {
  const { data } = await supabase.from('customer_balances').select('id,phone,share_token').in('id', ids)
  return new Map(((data ?? []) as { id: string; phone: string | null; share_token: string }[]).map((c) => [c.id, c]))
}
