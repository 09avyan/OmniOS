import { beforeEach, describe, expect, it, vi } from 'vitest'
import { agoWord, twinOf, twinText } from '../twice'

const rpc = vi.fn()
vi.mock('../supabase', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }))

describe('the same entry from two phones', () => {
  it('knows the server’s question from any other error', () => {
    expect(twinOf(null)).toBeNull()
    expect(twinOf({ message: 'no_lines' })).toBeNull()
    expect(twinOf({ message: 'same_bill', details: '{"bill_id":"b1","total":430,"secs":120,"by":"Ramu"}' })).toEqual({ kind: 'same_bill', twin: { bill_id: 'b1', total: 430, secs: 120, by: 'Ramu' } })
    expect(twinOf({ message: 'same_pay', details: 'not json' })?.kind).toBe('same_pay')
  })
  it('says when, in words', () => {
    expect(agoWord(20, 'hinglish')).toBe('abhi')
    expect(agoWord(125, 'hinglish')).toBe('2 minute pehle')
    expect(agoWord(60, 'en')).toBe('1 minute ago')
    expect(agoWord(7300, 'hi')).toBe('2 घंटे पहले')
    expect(agoWord(200000, 'en')).toBe('2 days ago')
  })
  it('names the person, the amount and who made it, in every language', () => {
    const w = { bill_id: 'b', total: 430, secs: 125, by: 'Ramu' }
    expect(twinText('same_bill', w, 'hinglish', 'Sharma ji')).toMatchObject({ title: 'Yahi bill 2 minute pehle ban chuka hai', text: 'Sharma ji, ₹430, Ramu ne banaya' })
    expect(twinText('same_bill', { ...w, order: true }, 'en').title).toBe('This order was already billed 2 minutes ago')
    for (const k of ['same_bill', 'same_pay', 'same_receipt', 'same_stock'] as const) for (const l of ['hinglish', 'hi', 'en'] as const) {
      const x = twinText(k, w, l)
      expect(x.same).not.toBe(x.fresh); expect(JSON.stringify(x)).not.toMatch(/undefined|null|NaN/)
    }
  })
})

describe('another phone changed something', () => {
  beforeEach(() => { vi.resetModules(); rpc.mockReset() })
  it('tells open screens once per change, never on the first look', async () => {
    const heard = vi.fn()
    vi.stubGlobal('window', new EventTarget())
    window.addEventListener('omni-synced', heard)
    const answer = (rev: number) => rpc.mockReturnValue(Promise.resolve({ data: { rev, orders: [] }, error: null }))
    const { refreshOrders } = await import('../orders')
    const look = async () => { refreshOrders(); await Promise.resolve(); await Promise.resolve() }
    answer(4); await look(); expect(heard).toHaveBeenCalledTimes(0)
    await look(); expect(heard).toHaveBeenCalledTimes(0)
    answer(6); await look(); expect(heard).toHaveBeenCalledTimes(1)
    await look(); expect(heard).toHaveBeenCalledTimes(1)
    vi.unstubAllGlobals()
  })
})
