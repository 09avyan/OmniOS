import type { Lang } from './i18n'

/** Shop time the way people say it: "4:05 pm", always India time. */
export const clock = (s: string | number | Date) => new Date(s).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toLowerCase()

const ymd = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
const TODAY = { hinglish: 'Aaj', hi: 'आज', en: 'Today' }, YDAY = { hinglish: 'Kal', hi: 'कल', en: 'Yesterday' }

/** "Aaj", "Kal", then "14 Dec". */
export function dayWord(s: string, lang: Lang, now = new Date()) {
  const d = ymd(new Date(s))
  if (d === ymd(now)) return TODAY[lang]
  if (d === ymd(new Date(now.getTime() - 86400000))) return YDAY[lang]
  return new Date(s).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
}

/** "Red Label Chai 250 g": the number and its unit stay on one line. */
export const keepSize = (s: string) => s.replace(/(\d) (?=(?:g|gm|kg|ml|l|L|pc|किलो|ग्राम|लीटर|मिली)(?![\p{L}\p{M}]))/gu, '$1\u00a0')
