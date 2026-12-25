// The two small things customer pages share with the shop's app. Kept out of i18n.tsx: that file carries all the shop's words (30 kB).
import type { Lang } from './i18n'

export const LANG_KEY = 'omni-lang'
export function savedLang(): Lang | null {
  try { const v = localStorage.getItem(LANG_KEY); return v === 'hi' || v === 'hinglish' || v === 'en' ? v : null } catch { return null }
}
export const rupees = (n: number) => { const r = Math.round(+n.toFixed(6)); return (r < 0 ? '−₹' : '₹') + Math.abs(r).toLocaleString('en-IN') }
