// Turn spoken Hindi / Hinglish / English number words into numbers.
// Handles digits (2, 2.5, ४), words (do, teen, दो, two), fractions (aadha, dedh, dhai, sawa, paune),
// tens/hundreds/thousands (pachas, sau, do sau, hazaar, 4,200), and "rupaye"-style amounts.

const DEV_DIGITS: Record<string, string> = { '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9' }
export const devToAscii = (s: string) => s.replace(/[०-९]/g, (d) => DEV_DIGITS[d])

const UNITS: Record<string, number> = {
  zero: 0, shunya: 0, 'शून्य': 0,
  ek: 1, ik: 1, aik: 1, one: 1, 'एक': 1,
  do: 2, doo: 2, two: 2, 'दो': 2,
  teen: 3, tin: 3, tinn: 3, three: 3, 'तीन': 3,
  char: 4, chaar: 4, four: 4, 'चार': 4,
  paanch: 5, panch: 5, paach: 5, pach: 5, five: 5, 'पांच': 5, 'पाँच': 5,
  chhe: 6, che: 6, chah: 6, chheh: 6, six: 6, 'छह': 6, 'छः': 6, 'छे': 6,
  saat: 7, sat: 7, seven: 7, 'सात': 7,
  aath: 8, ath: 8, eight: 8, 'आठ': 8,
  nau: 9, no: 9, nine: 9, 'नौ': 9,
  das: 10, dus: 10, ten: 10, 'दस': 10,
  gyarah: 11, gyara: 11, eleven: 11, 'ग्यारह': 11,
  barah: 12, bara: 12, twelve: 12, 'बारह': 12,
  terah: 13, thirteen: 13, 'तेरह': 13,
  chaudah: 14, chauda: 14, fourteen: 14, 'चौदह': 14,
  pandrah: 15, pandra: 15, fifteen: 15, 'पंद्रह': 15,
  solah: 16, sola: 16, sixteen: 16, 'सोलह': 16,
  satrah: 17, satra: 17, seventeen: 17, 'सत्रह': 17,
  atharah: 18, athara: 18, eighteen: 18, 'अठारह': 18,
  unnis: 19, nineteen: 19, 'उन्नीस': 19,
  bees: 20, bis: 20, twenty: 20, 'बीस': 20,
  pachchees: 25, pachis: 25, pachees: 25, 'पच्चीस': 25,
  tees: 30, tis: 30, thirty: 30, 'तीस': 30,
  chalis: 40, chaalees: 40, chalees: 40, forty: 40, 'चालीस': 40,
  pachas: 50, pachaas: 50, fifty: 50, 'पचास': 50,
  saath: 60, sixty: 60, 'साठ': 60,
  sattar: 70, seventy: 70, 'सत्तर': 70,
  assi: 80, eighty: 80, 'अस्सी': 80,
  nabbe: 90, nabbey: 90, ninety: 90, 'नब्बे': 90,
}
// 21..99: every number has its own word in Hindi, and prices need them all ("paintalis rupaye kilo" = 45). Sarvam writes numbers as words.
const TENS = '21 ikkis ikis इक्कीस|22 bais bayis बाईस|23 teis tevis तेईस|24 chaubis चौबीस|26 chabbis छब्बीस|27 sattais satais सत्ताईस|28 atthais अट्ठाईस|29 untis unattis unatis उनतीस|31 ikattis iktis इकतीस|32 battis बत्तीस|33 taintis tetis taitis तैंतीस|34 chautis chauntis चौंतीस|35 paintis पैंतीस|36 chattis छत्तीस|37 saintis सैंतीस|38 adtis artis अड़तीस|39 untalis unchalis उनतालीस|41 iktalis इकतालीस|42 bayalis byalis बयालीस|43 taintalis taitalis तैंतालीस|44 chauvalis chavalis चौवालीस चवालीस|45 paintalis paitalis पैंतालीस|46 chiyalis chialis छियालीस|47 saintalis saitalis सैंतालीस|48 adtalis artalis अड़तालीस|49 unchas उनचास|51 ikyavan इक्यावन|52 bavan बावन|53 tirpan tarepan तिरपन|54 chauvan chavan चौवन|55 pachpan पचपन|56 chappan छप्पन|57 sattavan सत्तावन|58 atthavan अट्ठावन|59 unsath उनसठ|61 iksath इकसठ|62 basath बासठ|63 tirsath tiresath तिरसठ|64 chausath चौंसठ|65 painsath paisath पैंसठ|66 chiyasath छियासठ|67 sadsath sarsath सड़सठ|68 adsath arsath अड़सठ|69 unhattar उनहत्तर|71 ikhattar इकहत्तर|72 bahattar बहत्तर|73 tihattar तिहत्तर|74 chauhattar चौहत्तर|75 pachhattar pichattar पचहत्तर|76 chihattar छिहत्तर|77 satattar sathattar सतहत्तर|78 athhattar अठहत्तर|79 unasi unyasi उनासी उन्यासी|81 ikyasi इक्यासी|82 bayasi बयासी|83 tirasi तिरासी|84 chaurasi चौरासी|85 pachasi पचासी|86 chiyasi छियासी|87 sattasi सत्तासी|88 atthasi अट्ठासी|89 navasi नवासी|91 ikyanve इक्यानवे|92 banve bayanve बानवे|93 tiranve तिरानवे|94 chauranve चौरानवे|95 pachanve पचानवे|96 chiyanve छियानवे|97 sattanve सत्तानवे|98 atthanve अट्ठानवे|99 ninyanve निन्यानवे'
// one key for all the ways a word is spelt: ee = i, aa = a, th = t, chh = ch, double letters, w = v; in Hindi script: no nukta or bindu, ii = i
const numKey = (w: string) => /[a-z]/.test(w)
  ? w.replace(/ee|ii|ea/g, 'i').replace(/aa/g, 'a').replace(/w/g, 'v').replace(/([cdt])h+/g, '$1').replace(/([a-z])\1+/g, '$1').replace(/v(e|ey|ay)$/, 've')
  : w.normalize('NFD').replace(/[\u093c\u0901\u0902]/g, '').replace(/\u0940/g, '\u093f').replace(/\u0908/g, '\u0907').replace(/ठ/g, 'ट').replace(/(.)\u094d\1/g, '$1')
const TENS_KEY = new Map(TENS.split('|').flatMap((g) => { const [n, ...ws] = g.split(' '); return ws.map((w) => [numKey(w), Number(n)] as const) }))
const seen = new Map<string, number | undefined>()
/** 0..99 as one word, else undefined */
function small(w: string): number | undefined {
  if (w in UNITS) return UNITS[w]
  if (w === undefined || w.length < 4) return undefined
  if (!seen.has(w)) { if (seen.size > 2000) seen.clear(); seen.set(w, TENS_KEY.get(numKey(w))) }
  return seen.get(w)
}
const MULT: Record<string, number> = {
  sau: 100, so: 100, hundred: 100, 'सौ': 100,
  hazaar: 1000, hazar: 1000, hajar: 1000, thousand: 1000, 'हज़ार': 1000, 'हजार': 1000,
  lakh: 100000, lac: 100000, 'लाख': 100000,
}
// Whole-word fractions (quantities): "aadha kilo" = 0.5, "dedh" = 1.5, "dhai" = 2.5, "pav" = 0.25.
const FRACTION: Record<string, number> = {
  aadha: 0.5, adha: 0.5, half: 0.5, 'आधा': 0.5, 'आधी': 0.5,
  dedh: 1.5, derh: 1.5, deodh: 1.5, dedha: 1.5, 'डेढ़': 1.5, 'डेढ': 1.5,
  dhai: 2.5, dhaai: 2.5, dhayi: 2.5, dhaayi: 2.5, dhaee: 2.5, 'ढाई': 2.5, 'ढ़ाई': 2.5,
  pav: 0.25, paav: 0.25, pao: 0.25, pau: 0.25, paw: 0.25, quarter: 0.25, 'पाव': 0.25, 'पाओ': 0.25, 'क्वार्टर': 0.25,
  adhaa: 0.5, aadhaa: 0.5, adhi: 0.5, aadhi: 0.5, 'आधे': 0.5,
  dhedh: 1.5, 'डेड': 1.5, dhaii: 2.5,
}
// Prefixes that modify the next number: "sawa do" = 2.25, "saade teen" = 3.5, "paune do" = 1.75.
const PREFIX: Record<string, (n: number) => number> = {
  sawa: (n) => n + 0.25, sava: (n) => n + 0.25, savaa: (n) => n + 0.25, 'सवा': (n) => n + 0.25, 'सावा': (n) => n + 0.25,
  saade: (n) => n + 0.5, sade: (n) => n + 0.5, saadhe: (n) => n + 0.5, sadhe: (n) => n + 0.5, 'साढ़े': (n) => n + 0.5, 'साढे': (n) => n + 0.5, 'साड़े': (n) => n + 0.5, 'सादे': (n) => n + 0.5,
  paune: (n) => n - 0.25, pone: (n) => n - 0.25, poune: (n) => n - 0.25, 'पौने': (n) => n - 0.25, 'पोने': (n) => n - 0.25,
}

const ENG_TENS = new Set(['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'])
const ENG_ONES = new Set(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'])
export const isNumberWord = (w: string) => small(w) !== undefined || w in MULT || w in FRACTION || w in PREFIX || /^\d+(\.\d+)?$/.test(w)

/**
 * Read a number starting at tokens[i]. Returns the value and how many tokens it used, or null.
 * "do sau pachas" -> 250 (3 tokens); "4200" -> 4200; "dedh" -> 1.5; "sawa do" -> 2.25.
 */
export function readNumber(tokens: string[], i: number): { value: number; used: number } | null {
  let j = i
  let mod: ((n: number) => number) | null = null
  if (tokens[j] in PREFIX) { mod = PREFIX[tokens[j]]; j++ }
  const w = tokens[j]
  // "sawa kilo" = 1.25, "paune kilo" = 0.75 (the prefix alone means one and a quarter / three quarters)
  if (mod && (w === undefined || !(/^\d/.test(w) || small(w) !== undefined || w in MULT))) {
    const first = tokens[i]
    return first === 'sawa' || first === 'sava' || first === 'सवा' || first === 'paune' || first === 'pone' || first === 'पौने' ? { value: mod(1), used: 1 } : null
  }
  if (w === undefined) return null
  // fractions before a multiplier are compound numbers: "dhai sau" = 250, "dedh hazaar" = 1500, "sawa sau" = 125
  if (w in FRACTION && !mod) {
    const m = MULT[tokens[j + 1]]
    if (m) return { value: FRACTION[w] * m, used: j - i + 2 }
    return { value: FRACTION[w], used: j - i + 1 }
  }
  if (mod && w in MULT) { // "sawa sau" = 125, "sawa hazaar" = 1250
    const m = MULT[w], one = mod(1)
    return { value: one * m, used: j - i + 1 }
  }

  let total = 0, current = 0, any = false
  while (j < tokens.length) {
    const t = tokens[j]
    if (/^\d+(\.\d+)?$/.test(t)) {
      if (any && current !== 0) break // "2 3" are two numbers
      current += parseFloat(t); any = true; j++
    } else if (small(t) !== undefined) {
      if (any && current % 100 !== 0 && current !== 0 && !(ENG_TENS.has(tokens[j - 1]) && ENG_ONES.has(t))) break   // "twenty five" is one number, "do teen" is two
      current += small(t)!; any = true; j++
    } else if (t in MULT && (any || t !== 'so')) { // a bare "sau gram" is 100; a bare "so" is only a word
      const m = MULT[t]; any = true
      // "saade teen sau" = 350: the prefix belongs to the number before the multiplier
      if (mod && current < 100) { current = mod(current); mod = null }
      if (m >= 1000) { total += (current || 1) * m; current = 0 } else { current = (current || 1) * m }
      j++
    } else break
  }
  if (!any) return null
  let value = total + current
  if (mod) value = mod(value)
  return { value, used: j - i }
}
