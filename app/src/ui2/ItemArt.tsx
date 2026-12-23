import { useState } from 'react'
import { CATALOG } from '../voice/catalog'
import { PACKS } from './packs'

// Version 2: a drawn picture for each kind of item (sack, bottle, packet...). We have no product photos,
// so this shows the kind of thing, never a brand's own pack. Colours: the app's blue and amber, plus leaf, grain and brick.
const D = '#17305C', T = '#1F5FD0', L = '#9DBCF0', A = '#F5B02E', B = '#C98A1B', C = '#FFF3D6', R = '#D66B4B', W = '#fff'
type Ink = [body: string, dark: string, mark: string]
const INKS: Ink[] = [[T, D, A], [A, B, D], [R, '#A94A30', C], [L, T, W], [D, '#0C1B36', A], ['#2E8B57', '#1D6540', C]]
const shine = '<path d="M20 20v24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>'

const DRAW: Record<string, (i: Ink) => string> = {
  sack: ([b, d, m]) => `<path d="M17 20c-5 9-7 32 0 37h30c7-5 5-28 0-37z" fill="${b}"/><path d="M15 8l5 12h24l5-12-6 3-5-4-6 4-6-4-5 4z" fill="${d}"/><rect x="17" y="18" width="30" height="4" rx="2" fill="${m}"/><ellipse cx="32" cy="40" rx="10" ry="9" fill="${C}"/><path d="M32 46V35m0 4c-3 0-4-2-4-4 3 0 4 2 4 4zm0 0c3 0 4-2 4-4-3 0-4 2-4 4zm0 5c-3 0-4-2-4-4 3 0 4 2 4 4zm0 0c3 0 4-2 4-4-3 0-4 2-4 4z" fill="${B}" stroke="${B}"/>`,
  bowl: ([b, d, m]) => `<path d="M12 31c4-13 12-18 20-18s16 5 20 18z" fill="${m}"/><g fill="${d}" opacity=".35"><circle cx="25" cy="24" r="1.8"/><circle cx="33" cy="19" r="1.8"/><circle cx="39" cy="25" r="1.8"/><circle cx="31" cy="27" r="1.8"/><circle cx="19" cy="28" r="1.8"/><circle cx="45" cy="29" r="1.8"/></g><path d="M7 30h50c0 14-9 23-17 25H24C16 53 7 44 7 30z" fill="${b}"/><path d="M7 30h50l-.6 5H7.600z" fill="${d}"/>`,
  oil: ([, , m]) => `<rect x="25" y="5" width="14" height="8" rx="2" fill="${D}"/><path d="M26 13h12v5c0 4 8 6 8 14v22a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V32c0-8 8-10 8-14z" fill="${A}"/><path d="M18 34h28v15H18z" fill="${T}"/><path d="M32 36c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7z" fill="${m === W ? A : C}"/><path d="M23 26v5" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  tin: ([b, d, m]) => `<rect x="13" y="16" width="38" height="42" rx="5" fill="${b}"/><ellipse cx="32" cy="16" rx="19" ry="6" fill="${d}"/><ellipse cx="32" cy="15" rx="14" ry="3.500" fill="${C}" opacity=".5"/><rect x="13" y="28" width="38" height="18" fill="${C}"/><circle cx="32" cy="37" r="6" fill="${m}"/>`,
  pouch: ([b, d, m]) => `<path d="M15 10h34l2 46H13z" fill="${b}"/><path d="M15 8h34v7H15z" fill="${d}"/><path d="M13.700 50h36.600l.4 7H13.300z" fill="${d}"/><circle cx="32" cy="32" r="10" fill="${C}"/><path d="M27 34c0-5 4-7 10-7 0 6-3 10-8 10" fill="${m}"/>${shine}`,
  powder: ([b, d, m]) => `<path d="M14 12l4-4h28l4 4v44a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" fill="${b}"/><path d="M14 40c10-8 24 6 36-4v20a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" fill="${d}"/><circle cx="27" cy="26" r="6" fill="${W}" opacity=".9"/><circle cx="38" cy="21" r="4" fill="${W}" opacity=".7"/><circle cx="37" cy="31" r="3" fill="${m}"/>`,
  tea: ([b, d, m]) => `<path d="M12 18l8-9h32v40l-8 9H12z" fill="${d}"/><rect x="12" y="18" width="32" height="40" rx="2" fill="${b}"/><path d="M12 18l8-9h32l-8 9z" fill="${m}"/><path d="M18 32h16v6a8 8 0 0 1-16 0z" fill="${C}"/><path d="M34 34h2a3 3 0 0 1 0 6h-2" fill="none" stroke="${C}" stroke-width="2.500"/><path d="M23 29c0-2 2-2 2-4m4 4c0-2 2-2 2-4" stroke="${C}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  jar: ([b, d, m]) => `<rect x="19" y="7" width="26" height="9" rx="3" fill="${d}"/><path d="M19 16h26c5 3 6 6 6 11v24a7 7 0 0 1-7 7H20a7 7 0 0 1-7-7V27c0-5 1-8 6-11z" fill="${m}"/><rect x="13" y="30" width="38" height="17" fill="${b}"/><path d="M22 38h20" stroke="${C}" stroke-width="3" stroke-linecap="round"/><path d="M20 22v4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  biscuit: ([b, d, m]) => `<path d="M6 25l5-4h34v22H11l-5-4z" fill="${b}"/><path d="M11 21v22" stroke="${d}" stroke-width="3"/><path d="M18 32h16" stroke="${m}" stroke-width="5" stroke-linecap="round"/><circle cx="45" cy="42" r="14" fill="${B}"/><circle cx="45" cy="42" r="11" fill="${A}"/><g fill="${B}"><circle cx="41" cy="38" r="1.700"/><circle cx="48" cy="37" r="1.700"/><circle cx="50" cy="44" r="1.700"/><circle cx="43" cy="46" r="1.700"/></g>`,
  chips: ([b, d, m]) => `<path d="M15 8c10 3 24 3 34 0-3 16-3 32 0 48-10-3-24-3-34 0 3-16 3-32 0-48z" fill="${b}"/><path d="M15 8c10 3 24 3 34 0l-1 6c-10 3-22 3-32 0zM15 56c10-3 24-3 34 0l-1-6c-10-3-22-3-32 0z" fill="${d}"/><ellipse cx="31" cy="33" rx="11" ry="8" fill="${m}" transform="rotate(-18 31 33)"/><path d="M24 35c4-1 9-3 13-6" stroke="${d}" stroke-width="2" stroke-linecap="round" opacity=".5"/>`,
  noodles: ([b, d, m]) => `<rect x="8" y="13" width="48" height="38" rx="4" fill="${b}"/><path d="M8 17a4 4 0 0 1 4-4h2v38h-2a4 4 0 0 1-4-4zM50 13h2a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4h-2z" fill="${d}"/><path d="M19 34h26a13 11 0 0 1-26 0z" fill="${C}"/><path d="M21 33c1-6 4-6 5 0 1-8 4-8 5 0 1-8 4-8 5 0 1-6 4-6 6 0" fill="none" stroke="${m}" stroke-width="3" stroke-linecap="round"/>`,
  milk: ([b, d]) => `<path d="M14 11c12 3 24 3 36 0l2 42c-13 5-27 5-40 0z" fill="${W}"/><path d="M14 11c12 3 24 3 36 0l.3 7c-12 3-24.600 3-36.600 0z" fill="${b}"/><path d="M12.600 41c10-7 20 5 38.900-2l.5 14c-13 5-27 5-40 0z" fill="${b}"/><path d="M31 23c4 5 5 6 5 9a5 5 0 0 1-10 0c0-3 1-4 5-9z" fill="${d}"/>`,
  curd: ([b, d]) => `<path d="M12 22h40l-5 32a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3z" fill="${W}"/><path d="M14 33h36l-2 13H16z" fill="${b}"/><rect x="9" y="15" width="46" height="8" rx="4" fill="${d}"/><path d="M24 40h16" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`,
  bread: () => `<path d="M11 20c0-8 9-11 21-11s21 3 21 11c0 5-3 6-3 8v24a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V28c0-2-3-3-3-8z" fill="${B}"/><path d="M16 21c0-5 7-7 16-7s16 2 16 7c0 3-3 4-3 6v22a2 2 0 0 1-2 2H21a2 2 0 0 1-2-2V27c0-2-3-3-3-6z" fill="${C}"/><path d="M27 26v6m9-2v7m-9 4v4" stroke="${A}" stroke-width="3" stroke-linecap="round"/>`,
  butter: ([b, d]) => `<path d="M7 27l12-9h38l-9 9z" fill="${C}"/><path d="M7 27h41v20H7z" fill="${A}"/><path d="M48 27l9-9v20l-9 9z" fill="${B}"/><path d="M7 27h25v20H7z" fill="${b}"/><path d="M13 37h12" stroke="${C}" stroke-width="3.500" stroke-linecap="round"/><path d="M7 27l12-9h23l-10 9z" fill="${d}"/>`,
  eggs: () => `<g fill="${C}"><path d="M10 38c0-9 4-16 8-16s8 7 8 16zM24 36c0-10 4-18 8-18s8 8 8 18zM38 38c0-9 4-16 8-16s8 7 8 16z"/></g><path d="M5 36h54l-5 16a4 4 0 0 1-4 3H14a4 4 0 0 1-4-3z" fill="${T}"/><path d="M5 36h54l-1.500 5h-51z" fill="${D}"/>`,
  soda: ([b, d, m]) => `<rect x="27" y="4" width="10" height="7" rx="2" fill="${m}"/><path d="M28 11h8v7c0 5 7 7 7 15v21a6 6 0 0 1-6 6H27a6 6 0 0 1-6-6V33c0-8 7-10 7-15z" fill="${d}"/><path d="M21 33h22v15H21z" fill="${b}"/><path d="M21 43c8-8 14 4 22-5v10H21z" fill="${m}"/><path d="M26 27v3" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  juice: ([b, d, m]) => `<path d="M35 4l8-1" stroke="${d}" stroke-width="3" stroke-linecap="round"/><path d="M35 4v12" stroke="${d}" stroke-width="3"/><path d="M15 18l5-6h24l5 6v38a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" fill="${b}"/><path d="M15 18l5-6h24l5 6z" fill="${d}"/><ellipse cx="32" cy="38" rx="10" ry="12" fill="${m}"/><path d="M32 26c0-4 3-6 7-6 0 4-3 6-7 6z" fill="${L}"/>`,
  water: () => `<rect x="25" y="4" width="14" height="7" rx="2" fill="${T}"/><path d="M26 11h12v5c0 4 6 5 6 12v26a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V28c0-7 6-8 6-12z" fill="${L}"/><path d="M20 32h24v13H20z" fill="${T}"/><path d="M25 38c3-3 5 3 8 0s4 1 6 0" stroke="${W}" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M26 24v4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  soap: ([b, d, m]) => `<rect x="5" y="26" width="46" height="28" rx="6" fill="${b}"/><path d="M5 32a6 6 0 0 1 6-6h4v28h-4a6 6 0 0 1-6-6z" fill="${d}"/><ellipse cx="33" cy="40" rx="11" ry="8" fill="${m}"/><circle cx="50" cy="16" r="6" fill="${L}"/><circle cx="39" cy="12" r="4" fill="${L}" opacity=".7"/><circle cx="57" cy="27" r="3" fill="${L}" opacity=".7"/>`,
  bottle: ([b, d, m]) => `<path d="M27 4h12v5H27zM30 9h6v7h-6z" fill="${d}"/><path d="M22 16h20a6 6 0 0 1 6 6v32a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5V22a6 6 0 0 1 6-6z" fill="${b}"/><rect x="16" y="29" width="32" height="18" fill="${C}"/><circle cx="32" cy="38" r="5" fill="${m}"/><path d="M22 21v4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  tube: ([b, d, m]) => `<g transform="rotate(-32 32 32)"><path d="M6 21h36l6 6v10l-6 6H6z" fill="${b}"/><path d="M6 21h5v22H6z" fill="${d}"/><path d="M16 32c6-6 12 5 21-1v8H16z" fill="${m}"/><rect x="48" y="26" width="10" height="12" rx="2" fill="${d}"/></g>`,
  brush: ([b, d]) => `<g transform="rotate(-40 32 32)"><rect x="3" y="30" width="58" height="6" rx="3" fill="${b}"/><rect x="42" y="19" width="16" height="11" rx="2" fill="${L}"/><path d="M46 19v11m4-11v11m4-11v11" stroke="${d}" stroke-width="1.500"/></g>`,
  spray: ([b, d, m]) => `<path d="M22 6h18l6 6v3H34v6h-8v-6h-4z" fill="${d}"/><path d="M34 15c0 4 2 6 5 7" stroke="${d}" stroke-width="3" fill="none"/><path d="M24 21h12c7 4 9 9 9 16v17a5 5 0 0 1-5 5H20a5 5 0 0 1-5-5V37c0-7 2-12 9-16z" fill="${b}"/><rect x="15" y="37" width="30" height="13" fill="${C}"/><circle cx="30" cy="43.500" r="4" fill="${m}"/><g fill="${L}"><circle cx="53" cy="10" r="2.500"/><circle cx="58" cy="15" r="2"/><circle cx="53" cy="19" r="2"/></g>`,
  broom: () => `<path d="M45 5L31 31" stroke="${B}" stroke-width="5" stroke-linecap="round"/><path d="M25 27l14 8c-1 10-7 19-16 24L7 50c6-6 12-14 18-23z" fill="${A}"/><path d="M25 27l14 8-2 5-15-9z" fill="${T}"/><path d="M22 37L13 53m16-12l-9 16" stroke="${B}" stroke-width="2"/>`,
  sticks: ([b, d]) => `<path d="M20 30L14 6m11 24L23 4m8 26l2-25m4 25l8-22" stroke="${B}" stroke-width="2.500" stroke-linecap="round"/><circle cx="14" cy="6" r="2" fill="${R}"/><circle cx="33" cy="5" r="2" fill="${R}"/><path d="M14 28h30l-3 31H17z" fill="${b}"/><path d="M14 28h30l-.6 6H14.600z" fill="${d}"/><circle cx="29" cy="46" r="6" fill="${A}"/>`,
  match: ([b, d]) => `<path d="M9 26l9-8h37v26l-9 8z" fill="${d}"/><rect x="9" y="26" width="37" height="26" rx="2" fill="${b}"/><circle cx="27" cy="39" r="8" fill="${C}"/><path d="M27 33c4 4 4 5 4 7a4 4 0 0 1-8 0c0-2 2-3 4-7z" fill="${R}"/>`,
  bulb: () => `<path d="M32 6a18 18 0 0 0-10 33c2 2 3 4 3 7h14c0-3 1-5 3-7A18 18 0 0 0 32 6z" fill="${A}"/><path d="M27 46V33l5 4 5-4v13" fill="none" stroke="${B}" stroke-width="2.500"/><rect x="25" y="46" width="14" height="10" rx="3" fill="${D}"/><path d="M22 22a10 10 0 0 1 7-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`,
  diaper: ([b, d, m]) => `<rect x="9" y="15" width="46" height="42" rx="6" fill="${b}"/><path d="M22 15c0-9 20-9 20 0" fill="none" stroke="${d}" stroke-width="4"/><path d="M17 30h30v5c-7 0-9 5-9 11H26c0-6-2-11-9-11z" fill="${W}"/><circle cx="21" cy="33" r="1.800" fill="${m}"/><circle cx="43" cy="33" r="1.800" fill="${m}"/>`,
  choc: ([b, d, m]) => `<g transform="rotate(-18 32 32)"><rect x="6" y="20" width="26" height="24" rx="2" fill="#6B3F22"/><path d="M15 20v24M24 20v24M6 32h26" stroke="#4C2A14" stroke-width="2"/><path d="M27 17h29a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H27l3-5-3-5 3-5-3-5 3-5z" fill="${b}"/><path d="M38 32h12" stroke="${m}" stroke-width="5" stroke-linecap="round"/><path d="M55 17h1a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3h-1z" fill="${d}"/></g>`,
  candy: ([b, , m]) => `<path d="M32 34v26" stroke="${B}" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="22" r="17" fill="${b}"/><path d="M32 22c0-5 8-4 8 1 0 8-14 9-16 0-1-10 12-15 20-7" fill="none" stroke="${m}" stroke-width="4" stroke-linecap="round"/>`,
  ice: ([b, , m]) => `<path d="M20 30h24L32 60z" fill="${B}"/><path d="M24 34l14 10m2-10L27 46" stroke="${A}" stroke-width="2"/><circle cx="24" cy="24" r="10" fill="${b}"/><circle cx="40" cy="24" r="10" fill="${m}"/><circle cx="32" cy="15" r="10" fill="${C}"/><rect x="16" y="28" width="32" height="6" rx="3" fill="${A}"/>`,
  veg: () => `<path d="M29 22C18 24 14 38 9 57c18-6 32-11 33-22z" fill="${R}"/><path d="M22 36l5 4m-10 5l5 4m5-19l5 4" stroke="#A94A30" stroke-width="2.500" stroke-linecap="round"/><path d="M34 27c-4-8-2-15 3-20 4 4 4 9 3 14 4-4 9-6 16-5-1 7-7 13-17 14z" fill="${T}"/>`,
  box: ([b, d, m]) => `<path d="M8 20l24-11 24 11v26L32 57 8 46z" fill="${b}"/><path d="M32 31v26l24-11V20z" fill="${d}"/><path d="M8 20l24-11 24 11-24 11z" fill="${m}"/><path d="M20 14.500l24 11v8l-5 2v-8l-24-11z" fill="${C}"/>`,
}

// first match wins; checked before the category
const WORDS: [RegExp, string][] = [
  [/chocolate|kitkat|dairy milk|5 star|perk|bournville|snickers|चॉकलेट/, 'choc'], [/lollipop|candy|toffee|alpenliebe|eclair|chewing|center fresh|mentos|pulse/, 'candy'],
  [/toothpaste|colgate|pepsodent|close-?up|vicco|face cream|fevicol|manjan/, 'tube'], [/toothbrush|\bbrush\b|razor/, 'brush'],
  [/hair oil|coconut oil|baby oil|shampoo|conditioner|lotion|liquid|cleaner|harpic|lizol|colin|phenyl|dettol antiseptic|perfume|handwash|cif /, 'bottle'], [/spray|\bhit\b|insect|freshener|deo/, 'spray'],
  [/\bbar\b|soap|sabun|saabun|lux|lifebuoy|santoor|cinthol/, 'soap'], [/washing|detergent|surf|ghadi|nirma|wheel|tide|ariel|bleach|talc|powder 100/, 'powder'],
  [/agarbatti|incense|dhoop|candle|mombatti/, 'sticks'], [/match|lighter|maachis/, 'match'], [/bulb|battery|led/, 'bulb'], [/broom|jhaad|scrub|mop|poch/, 'broom'],
  [/diaper|wipes|pampers|huggies|\bpads?\b|sanitary|whisper|stayfree/, 'diaper'], [/ice cream|kulfi/, 'ice'], [/\bpeas\b|vegetable|aloo|pyaaz|tamatar|sabzi/, 'veg'],
  [/\beggs?\b|\band[ae]\b/, 'eggs'], [/bread|pav\b|bun|toast|rusk|paratha/, 'bread'], [/butter(?!milk)|cheese|paneer|khoya|mawa/, 'butter'], [/milk|doodh|buttermilk|chaach|\blassi\b/, 'milk'], [/curd|dahi|cream/, 'curd'],
  [/water|bisleri|kinley|paani/, 'water'], [/frooti|maaza|juice|slice|\breal\b/, 'juice'],
  [/noodle|maggi|yippee|ramen|pasta|macaroni/, 'noodles'], [/chips|lays|kurkure|bingo|wafer|uncle|balaji/, 'chips'], [/biscuit|parle|marie|bourbon|good day|cookie|oreo|krack|monaco|hide|bikis|rusk/, 'biscuit'],
  [/coffee|honey|jam|pickle|achaar|chyawan|petroleum|vaseline|sauce|lactogen|cerelac/, 'jar'], [/tea|chai|patti|label/, 'tea'], [/ghee|vanaspati|dalda/, 'tin'], [/\boil\b|\btel\b/, 'oil'],
  [/\batta\b|flour.*\d ?kg|rice.*\d ?kg|chawal.*\d ?kg/, 'sack'],
]
const BY_CAT: Record<string, string> = { 'atta-rice-dal': 'bowl', 'oil-ghee': 'oil', spices: 'pouch', 'sugar-salt': 'bowl', 'tea-coffee': 'tea', 'snacks-biscuits': 'chips', 'noodles-pasta': 'noodles', 'dairy-bread': 'milk', beverages: 'soda', 'personal-care': 'bottle', cleaning: 'spray', household: 'box', baby: 'diaper', 'frozen-misc': 'box' }
// one picture that stands for the whole aisle
const AISLE: Record<string, [string, number]> = { 'atta-rice-dal': ['sack', 1], 'oil-ghee': ['oil', 0], spices: ['pouch', 2], 'sugar-salt': ['bowl', 0], 'tea-coffee': ['tea', 0], 'snacks-biscuits': ['chips', 1], 'noodles-pasta': ['noodles', 1], 'dairy-bread': ['milk', 0], beverages: ['soda', 2], 'personal-care': ['soap', 0], cleaning: ['spray', 0], household: ['bulb', 0], baby: ['diaper', 3], 'frozen-misc': ['box', 1] }
// aisles where only some pictures make sense, so "Classic Salted" chips never show a milk pouch
const ONLY: Record<string, string[]> = { 'snacks-biscuits': ['biscuit', 'choc', 'candy', 'chips', 'jar'], spices: ['pouch'], 'atta-rice-dal': ['sack', 'bowl'], 'sugar-salt': ['bowl', 'jar'], 'noodles-pasta': ['noodles'], 'tea-coffee': ['tea', 'jar'], 'oil-ghee': ['oil', 'tin'], household: ['sticks', 'match', 'bulb', 'spray', 'bottle', 'tube', 'jar', 'box'] }
const GRAIN: [RegExp, string][] = [[/toor|arhar|chana|moong|besan|gram flour|haldi|turmeric/, A], [/masoor|red lentil|mirch|chilli|rajma/, R], [/urad|black|kali|mustard|rai\b/, '#4A5468'], [/jaggery|gud|khand|cumin|jeera/, B]]

export function artOf(name: string, cat?: string | null, seed = name): [string, Ink] {
  const n = name.toLowerCase()
  const only = ONLY[cat ?? '']
  let kind = WORDS.find(([r, k]) => (!only || only.includes(k)) && r.test(n))?.[1] ?? BY_CAT[cat ?? ''] ?? 'box'
  if (kind === 'bowl' && /salt|namak|poha|suji|maida|besan|sugar|oats|flour/.test(n) && /\d ?k?g/.test(n)) kind = 'pouch'
  let h = 0; for (const c of seed.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const ink = INKS[h % INKS.length]
  return [kind, kind === 'bowl' ? [T, D, GRAIN.find(([r]) => r.test(n))?.[1] ?? W] : ink]
}
const Art = ({ kind, ink, size }: { kind: string; ink: Ink; size: number }) => <svg className="art" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DRAW[kind](ink) }} />
const ItemArt = ({ name, cat, seed, size = 40 }: { name: string; cat?: string | null; seed?: string; size?: number }) => { const [kind, ink] = artOf(name, cat, seed); return <Art kind={kind} ink={ink} size={size} /> }
const CAT = new Map(CATALOG.map((c) => [c.id, c as { en?: string; hinglish?: string; category?: string }]))
const KIND_CAT: Record<string, string> = { choc: 'snacks-biscuits', candy: 'snacks-biscuits', biscuit: 'snacks-biscuits', chips: 'snacks-biscuits', tube: 'personal-care', brush: 'personal-care', soap: 'personal-care', bottle: 'personal-care', spray: 'household', powder: 'cleaning', broom: 'cleaning', sticks: 'household', match: 'household', bulb: 'household', diaper: 'baby', ice: 'dairy-bread', butter: 'dairy-bread', curd: 'dairy-bread', milk: 'dairy-bread', bread: 'dairy-bread', eggs: 'dairy-bread', water: 'beverages', juice: 'beverages', noodles: 'noodles-pasta', tea: 'tea-coffee', tin: 'oil-ghee', oil: 'oil-ghee', sack: 'atta-rice-dal' }
const NAME_CAT: [RegExp, string][] = [[/toilet|cleaner|harpic|lizol|colin|phenyl|dish|vim\b/, 'cleaning'], [/cola|pepsi|sprite|thums|limca|fanta|soda|energy|drink|sharbat|squash|sting|7 ?up/, 'beverages'], [/coffee|nescafe|\bbru\b/, 'tea-coffee'], [/namkeen|bhujia|\bsev\b|mixture|cake|cooki/, 'snacks-biscuits'],
  [/masala|mirch|haldi|jeera|dhania|hing|elaichi|laung|pepper/, 'spices'], [/\bdal\b|rice|chawal|atta|besan|maida|suji|poha|rajma|chana|oats/, 'atta-rice-dal'], [/sugar|cheeni|salt|namak|\bgud\b|jaggery/, 'sugar-salt'], [/shampoo|cream|deo|talc|perfume|\bpads?\b|razor/, 'personal-care']]
/** the aisle for an item that is not in the small catalogue (own names, the big item list) */
export function guessCat(name: string): string {
  const n = name.toLowerCase()
  return NAME_CAT.find(([r]) => r.test(n))?.[1] ?? KIND_CAT[artOf(name)[0]] ?? 'frozen-misc'
}
/** the kind of thing it is: soap, tea, oil... */
export const kindOf = (i: { name: string; catalog_id: string | null }) => { const c = i.catalog_id ? CAT.get(i.catalog_id) : undefined; return artOf(`${c?.hinglish ?? ''} ${c?.en ?? ''} ${i.name}`, c?.category ?? guessCat(i.name))[0] }
/** The picture for one shop item, in its own soft square: the real pack when we have a clean photo, else the drawing. */
export const Pic = ({ i, size }: { i: { name: string; catalog_id: string | null }; size: number }) => {
  const c = i.catalog_id ? CAT.get(i.catalog_id) : undefined
  const [bad, setBad] = useState(false)
  const photo = i.catalog_id && PACKS.get(i.catalog_id)
  if (photo && !bad) return <span className="pic photo" aria-hidden="true"><img src={`/packs/${photo}.webp`} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setBad(true)} /></span>
  return <span className="pic" aria-hidden="true"><ItemArt name={`${c?.hinglish ?? ''} ${c?.en ?? ''} ${i.name}`} cat={c?.category ?? guessCat(i.name)} seed={c?.hinglish} size={size} /></span>
}
export const AisleArt = ({ cat, size = 52 }: { cat: string; size?: number }) => { const [k, i] = AISLE[cat] ?? AISLE['frozen-misc']; return <Art kind={k} ink={k === 'bowl' ? [T, D, W] : INKS[i]} size={size} /> }
