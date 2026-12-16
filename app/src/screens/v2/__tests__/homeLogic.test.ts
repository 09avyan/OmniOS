import { describe, expect, it } from 'vitest'
import { dayPhase, istDay, vsYesterday, weekBars } from '../homeLogic'

// 16 Dec 2026, given in UTC; India is UTC+5:30
const utc = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 16, h, m))

describe('dayPhase (India time)', () => {
  it('is morning before 11 am IST', () => {
    expect(dayPhase(utc(1, 0))).toBe('morning') // 6:30 am IST
    expect(dayPhase(utc(5, 29))).toBe('morning') // 10:59 am IST
  })
  it('is day from 11 am to before 8 pm IST', () => {
    expect(dayPhase(utc(5, 30))).toBe('day') // 11:00 am IST
    expect(dayPhase(utc(14, 29))).toBe('day') // 7:59 pm IST
  })
  it('is evening from 8 pm IST until midnight', () => {
    expect(dayPhase(utc(14, 30))).toBe('evening') // 8:00 pm IST
    expect(dayPhase(utc(18, 29))).toBe('evening') // 11:59 pm IST
  })
  it('is morning again just after midnight IST', () => {
    expect(dayPhase(utc(18, 30))).toBe('morning') // 12:00 am IST, 17 Dec
  })
})

describe('istDay', () => {
  it('gives the India date, not the UTC date', () => {
    expect(istDay(utc(20, 0))).toBe('2026-12-17') // 1:30 am IST next day
    expect(istDay(utc(3, 0))).toBe('2026-12-16')
  })
  it('steps back whole days', () => {
    expect(istDay(utc(3, 0), -1)).toBe('2026-12-15')
    expect(istDay(new Date(Date.UTC(2026, 0, 1, 3)), -1)).toBe('2025-12-31')
  })
})

describe('vsYesterday', () => {
  it('says up or down with the gap', () => {
    expect(vsYesterday(6840, 6320)).toEqual({ dir: 'up', gap: 520 })
    expect(vsYesterday(100, 450)).toEqual({ dir: 'down', gap: 350 })
  })
  it('says same when equal, and nothing when there was no yesterday', () => {
    expect(vsYesterday(500, 500)).toEqual({ dir: 'same', gap: 0 })
    expect(vsYesterday(500, 0)).toBeNull()
    expect(vsYesterday(500, null)).toBeNull()
  })
})

describe('weekBars', () => {
  const now = new Date('2026-12-16T09:00:00Z') // 14:30 IST, 16 Dec
  it('gives 7 days ending today, oldest first, missing days as 0', () => {
    const w = weekBars([{ day: '2026-12-12', sales: 500, bills: 3 }], now, 0)
    expect(w.days.map((d) => d.day)).toEqual(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16'])
    expect(w.days.map((d) => d.sales)).toEqual([0, 0, 500, 0, 0, 0, 0])
    expect(w.days[6].today).toBe(true)
  })
  it('uses the live total for today, not the stale series row', () => {
    const w = weekBars([{ day: '2026-12-16', sales: 100, bills: 1 }], now, 750)
    expect(w.days[6].sales).toBe(750)
  })
  it('totals the week and finds the best day', () => {
    const w = weekBars([{ day: '2026-12-14', sales: 900, bills: 5 }, { day: '2026-12-15', sales: 400, bills: 2 }], now, 300)
    expect(w.total).toBe(1600)
    expect(w.best?.day).toBe('2026-12-14')
    expect(w.max).toBe(900)
  })
  it('has no best day when the week is empty', () => {
    const w = weekBars([], now, 0)
    expect(w.total).toBe(0)
    expect(w.best).toBeNull()
  })
})
