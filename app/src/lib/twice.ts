import type { Lang } from './i18n'
import { rupees } from './i18n'
import { askPick } from '../components/ui'

// Several phones in one shop (migration 0053): the server found the same entry made a moment ago, saved nothing and says which one.
type Kind = 'same_bill' | 'same_pay' | 'same_receipt' | 'same_stock'
export type Twin = { bill_id?: string | null; total?: number | null; secs?: number; by?: string | null; order?: boolean }
type Err = { message?: string; details?: string | null } | null | undefined

export function twinOf(e: Err): { kind: Kind; twin: Twin } | null {
  if (!e || !/^same_(bill|pay|receipt|stock)$/.test(e.message ?? '')) return null
  let twin: Twin = {}
  try { twin = JSON.parse(e.details ?? '{}') as Twin } catch { /* the question works without the details */ }
  return { kind: e.message as Kind, twin }
}

/** "2 minute pehle" */
export function agoWord(secs: number, lang: Lang) {
  const n = secs < 60 ? 0 : secs < 3600 ? Math.round(secs / 60) : secs < 86400 ? Math.round(secs / 3600) : Math.round(secs / 86400)
  if (!n) return { hinglish: 'abhi', hi: 'अभी', en: 'just now' }[lang]
  const u = secs < 3600 ? { hinglish: 'minute', hi: 'मिनट', en: n === 1 ? 'minute' : 'minutes' } : secs < 86400 ? { hinglish: 'ghante', hi: 'घंटे', en: n === 1 ? 'hour' : 'hours' } : { hinglish: 'din', hi: 'दिन', en: n === 1 ? 'day' : 'days' }
  return `${n} ${u[lang]} ${{ hinglish: 'pehle', hi: 'पहले', en: 'ago' }[lang]}`
}

export function twinText(kind: Kind, w: Twin, lang: Lang, name = ''): { title: string; text: string; same: string; fresh: string } {
  const L = (hg: string, hi: string, en: string) => ({ hinglish: hg, hi, en })[lang]
  const ago = agoWord(w.secs ?? 0, lang), sum = w.total == null ? '' : rupees(Number(w.total))
  const by = w.by ? L(`${w.by} ne banaya`, `${w.by} ने बनाया`, `made by ${w.by}`) : ''
  if (kind === 'same_bill') return {
    title: w.order ? L(`Is order ka bill ${ago} ban chuka hai`, `इस ऑर्डर का बिल ${ago} बन चुका है`, `This order was already billed ${ago}`) : L(`Yahi bill ${ago} ban chuka hai`, `यही बिल ${ago} बन चुका है`, `The same bill was made ${ago}`),
    text: [name, sum, by].filter(Boolean).join(', '),
    same: L('Wahi bill hai, kholein', 'वही बिल है, खोलें', 'Same bill, open it'), fresh: L('Naya bill hai, save karein', 'नया बिल है, सेव करें', 'New bill, save it'),
  }
  if (kind === 'same_pay') return {
    title: L(`${sum} ${ago} likhe ja chuke hain`, `${sum} ${ago} लिखे जा चुके हैं`, `${sum} was already written ${ago}`), text: name,
    same: L('Wahi paise hain', 'वही पैसे हैं', 'Same money'), fresh: L(`Phir se ${sum} mile, likhein`, `फिर से ${sum} मिले, लिखें`, `Got ${sum} again, write it`),
  }
  if (kind === 'same_receipt') return {
    title: L(`Yeh bill ${ago} save ho chuka hai`, `यह बिल ${ago} सेव हो चुका है`, `This bill was already saved ${ago}`), text: [name, sum].filter(Boolean).join(', '),
    same: L('Wahi bill hai', 'वही बिल है', 'Same bill'), fresh: L('Naya bill hai, save karein', 'नया बिल है, सेव करें', 'New bill, save it'),
  }
  return {
    title: L(`Yahi maal ${ago} joda ja chuka hai`, `यही माल ${ago} जोड़ा जा चुका है`, `The same stock was added ${ago}`), text: '',
    same: L('Wahi maal hai', 'वही माल है', 'Same stock'), fresh: L('Aur maal aaya, jodein', 'और माल आया, जोड़ें', 'More came, add it'),
  }
}

/** Asks the owner. null = the error was something else; 'back' = closed without an answer, nothing is saved. */
export async function askTwin(e: Err, lang: Lang, name = ''): Promise<{ say: 'same' | 'fresh' | 'back'; twin: Twin } | null> {
  const f = twinOf(e)
  if (!f) return null
  const x = twinText(f.kind, f.twin, lang, name)
  const v = await askPick({ title: x.title, text: x.text, pick: [x.same, x.fresh] })
  return { say: v === 0 ? 'same' : v === 1 ? 'fresh' : 'back', twin: f.twin }
}
