import { describe, expect, it } from 'vitest'
import { correctionRest, isConfirm, removeRest } from '../correction'
describe('spoken corrections', () => {
  it('nahi X', () => { expect(correctionRest('nahi cheeni')).toBe('cheeni'); expect(correctionRest('nahi nahi maggi masala')).toBe('maggi masala'); expect(correctionRest('wo nahi atta')).toBe('atta') })
  it('X nahi Y', () => expect(correctionRest('atta nahi maida')).toBe('maida'))
  it('hindi', () => expect(correctionRest('नहीं चीनी')).toBe('chini'.length ? 'चीनी' : ''))
  it('bare negation', () => expect(correctionRest('nahi')).toBe(''))
  it('not a correction', () => { expect(correctionRest('do kilo cheeni')).toBeNull(); expect(correctionRest('cheeni nahi')).toBeNull() })
  it.each([['parle g hatao', 'parle g'], ['maggi hata do', 'maggi'], ['maggi nikal do', 'maggi'], ['cheeni nahi chahiye', 'cheeni'], ['maggi nahi', 'maggi'], ['bill se maggi hatao', 'maggi'], ['चीनी हटाओ', 'चीनी'], ['मैगी नहीं चाहिए', 'मैगी'], ['maggi cancel', 'maggi']])('take off: %s', (s, r) => expect(removeRest(s)).toBe(r))
  it.each(['2 maggi nikalo', 'nahi cheeni', 'atta nahi maida', 'do kilo cheeni', 'nahi', 'hatao'])('not a take off: %s', (s) => expect(removeRest(s)).toBeNull())
  it('confirm', () => { expect(isConfirm('haan')).toBe(true); expect(isConfirm('sahi hai')).toBe(true); expect(isConfirm('haan do kilo cheeni')).toBe(false) })
})
