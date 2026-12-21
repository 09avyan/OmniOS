import { beforeEach, describe, expect, it, vi } from 'vitest'

// node has no browser: a tiny localStorage + window for the queue
const rpc = vi.hoisted(() => {
  const store = new Map<string, string>()
  ;(globalThis as Record<string, unknown>).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), clear: () => store.clear() }
  ;(globalThis as Record<string, unknown>).window = { dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {} }
  return vi.fn()
})
vi.mock('../supabase', () => ({ supabase: { rpc } }))
vi.mock('../shop', () => ({ invalidateShop: () => {} }))

import { billTotal, enqueueBill, enqueuePay, flushQueue, pendingEffects, queued } from '../offlineQueue'

const line = (item_id: string, qty: number, price: number) => ({ item_id, qty, price })
beforeEach(() => { localStorage.clear(); rpc.mockReset() })

describe('offline queue', () => {
  it('works out a bill total like the server (rounded lines, minus discount)', () => {
    expect(billTotal({ lines: [line('a', 0.25, 99), line('b', 2, 10)], discount: 5 })).toBe(25 + 20 - 5)
  })

  it('shows waiting bills and payments on screen: udhaar, stock, people added offline', () => {
    enqueueBill({ client_key: 'b1', pay: 'udhaar', customer: 'Ramesh', new_customer: true, lines: [line('atta', 2, 50)] })
    enqueueBill({ client_key: 'b2', pay: 'udhaar', customer_id: 'tmp:b1', lines: [line('atta', 1, 50)] })
    enqueuePay({ customer_id: 'tmp:b1', amount: 30, client_key: 'p1' })
    enqueuePay({ customer_id: 'c-old', amount: 20, client_key: 'p2' })
    enqueueBill({ client_key: 'b3', pay: 'cash', lines: [line('atta', 1, 50)] })
    const fx = pendingEffects()
    expect(fx.added).toEqual([{ id: 'tmp:b1', name: 'Ramesh', tag: null, phone: null, balance: 120 }])
    expect(fx.balance.get('c-old')).toBe(-20)
    expect(fx.stock.get('atta')).toBe(-4)
    expect(queued().every((x) => typeof x.payload.made_at === 'string')).toBe(true)
  })

  it('sends in order and fills in the real id of a person added offline', async () => {
    enqueueBill({ client_key: 'b1', pay: 'udhaar', customer: 'Ramesh', new_customer: true, lines: [line('atta', 1, 50)] })
    enqueuePay({ customer_id: 'tmp:b1', amount: 30, client_key: 'p1' })
    rpc.mockImplementation(async (fn: string) => (fn === 'save_bill' ? { data: { customer_id: 'real-1' }, error: null } : { data: {}, error: null }))
    expect(await flushQueue()).toBe(2)
    expect(rpc.mock.calls.map((c) => c[0])).toEqual(['save_bill', 'pay_udhaar'])
    expect(rpc.mock.calls[1][1].p).toMatchObject({ customer_id: 'real-1', amount: 30, client_key: 'p1' })
    expect(queued()).toEqual([])
  })

  it('no internet: keeps everything and stops; a server "no" is kept, marked and skipped', async () => {
    enqueueBill({ client_key: 'b1', pay: 'cash', lines: [line('a', 1, 1)] })
    enqueueBill({ client_key: 'b2', pay: 'cash', lines: [line('a', 1, 1)] })
    rpc.mockResolvedValue({ data: null, error: { message: 'Failed to fetch' } })
    expect(await flushQueue()).toBe(0)
    expect(queued().length).toBe(2)
    expect(rpc).toHaveBeenCalledTimes(1)
    rpc.mockReset()
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'bad_line' } }).mockResolvedValueOnce({ data: {}, error: null })
    expect(await flushQueue()).toBe(1)
    expect(queued()).toMatchObject([{ key: 'b1', err: 'bad_line' }])
  })

  it('never queues the same bill twice', () => {
    enqueueBill({ client_key: 'same', pay: 'cash', lines: [] })
    enqueueBill({ client_key: 'same', pay: 'cash', lines: [] })
    expect(queued().length).toBe(1)
  })
})
