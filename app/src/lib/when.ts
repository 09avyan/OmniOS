import type { Lang } from './i18n'

/** Shop time the way people say it: "4:05 pm", always India time. */
export const clock = (s: string | number | Date) => new Date(s).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toLowerCase().replace(' ', '\u00a0') // never "4:05" on one line and "pm" on the next

const ymd = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
const TODAY = { hinglish: 'Aaj', hi: 'आज', en: 'Today' }, YDAY = { hinglish: 'Kal', hi: 'कल', en: 'Yesterday' }

/** "Aaj", "Kal", then "14 Dec", with the year once it is another one. */
export function dayWord(s: string, lang: Lang, now = new Date()) {
  const d = ymd(new Date(s))
  if (d === ymd(now)) return TODAY[lang]
  if (d === ymd(new Date(now.getTime() - 86400000))) return YDAY[lang]
  // another year is always named: "31 Dec 2027"
  return new Date(s).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: d.slice(0, 4) === ymd(now).slice(0, 4) ? undefined : 'numeric', timeZone: 'Asia/Kolkata' })
}

const TMRW = { hinglish: 'kal', hi: 'कल', en: 'tomorrow' }
/** A time ahead: "4:05 pm" today, else with its day: "tomorrow, 10:30 am", "24 Dec, 10:30 am". */
export function whenBy(s: string, lang: Lang, now = new Date()) {
  const d = ymd(new Date(s))
  return d === ymd(now) ? clock(s) : `${d === ymd(new Date(now.getTime() + 86400000)) ? TMRW[lang] : dayWord(s, lang, now)}, ${clock(s)}`
}

/** "Red Label Chai 250 g": the number and its unit stay on one line. */
export const keepSize = (s: string) => s.replace(/(\d) (?=(?:g|gm|kg|ml|l|L|pc|किलो|ग्राम|लीटर|मिली)(?![\p{L}\p{M}]))/gu, '$1\u00a0')
