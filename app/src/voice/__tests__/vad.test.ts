import { describe, expect, it } from 'vitest'
import { hasSubstance, makeVad } from '../vad'
import { worthPaying } from '../route'
import { likelyNames, needsAi } from '../ai'
import type { Parsed } from '../parse'

/** loudness every 50 ms: [ms, level] steps */
const play = (steps: [number, number][]) => { const v = makeVad(); let now = 1000; const on: boolean[] = []; for (const [ms, lv] of steps) for (let k = 0; k < ms; k += 50) { now += 50; on.push(v.push(lv, now)) } return { v, on, sec: on.filter(Boolean).length / 20 } }

describe('voice detector: only speech is kept', () => {
  it('a quiet room: nothing is recorded', () => { const r = play([[12_000, 0.003]]); expect(r.sec).toBe(0); expect(r.v.voicedMs()).toBe(0) })
  it('a loud fan becomes the background', () => { const r = play([[3000, 0.03], [20_000, 0.03]]); expect(r.on.slice(-200).some(Boolean)).toBe(false) })
  it('2 s of words inside 10 s of silence: about 2.7 s kept', () => { const r = play([[4000, 0.004], [2000, 0.12], [4000, 0.004]]); expect(r.sec).toBeGreaterThan(2.2); expect(r.sec).toBeLessThan(3) })
  it('a gap between two words is not cut', () => { const r = play([[1000, 0.004], [600, 0.1], [400, 0.004], [600, 0.1]]); expect(r.on.slice(22, 52).every(Boolean)).toBe(true) })
  it('one click of the scale is no voice', () => expect(play([[2000, 0.004], [50, 0.3], [2000, 0.004]]).sec).toBe(0))
  it('words over a noisy street are still heard', () => { const r = play([[8000, 0.03], [1500, 0.16], [2000, 0.03]]); expect(r.on.slice(162, 188).every(Boolean)).toBe(true) })
})

describe('what is worth paying for', () => {
  it('small talk is not', () => { for (const s of ['haan bhai kya haal hai', 'हाँ ठीक है', 'ek minute ruko', 'ok 2']) expect(hasSubstance(s), s).toBe(false) })
  it('orders, names and questions are', () => { for (const s of ['do kilo cheeni', 'sharma ji ka hisaab', 'चीनी दो किलो', 'maggi']) expect(hasSubstance(s), s).toBe(true) })
  it('no voice, a cough, or plain talk: Sarvam is not called', () => { expect(worthPaying([], 0)).toBe(false); expect(worthPaying([], 600)).toBe(false); expect(worthPaying(['do kilo xyz'], 200)).toBe(false); expect(worthPaying(['haan bhai'], 3000)).toBe(false) })
  it('unclear words or an unheard voice: it is', () => { expect(worthPaying(['do kilo xyz'], 1500)).toBe(true); expect(worthPaying([], 2000)).toBe(true); expect(worthPaying([], null)).toBe(true) })
  it('Gemini is not asked about small talk', () => expect(needsAi({ intent: 'unknown', text: 'haan bhai kya haal hai', items: [], customer: null } as unknown as Parsed)).toBe(false))
  it('only names that could have been said go to Gemini', () => expect(likelyNames('sharma ji ne paisa diya', ['Sharma ji', 'Gupta ji', 'Verma', 'Sharda'])).toEqual(expect.arrayContaining(['Sharma ji'])))
  it('the name list stays short', () => expect(likelyNames('sharma', Array.from({ length: 200 }, (_, i) => 'Sharma ' + i)).length).toBe(25))
})
