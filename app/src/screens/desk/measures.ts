// The numbers on the first screen: five measures, for a stretch of days or one day. Each shop brings 60 days, today last (migration 0047).
// shortcut: every shop's 60 days are sent to the browser, so each tap is instant; past about 500 shops, let the database add them up.
export type Trend = { bills: number[]; sales: number[]; orders: number[]; paid: number[] }
export type M = 'shops' | keyof Trend
export type Span = 1 | 7 | 30
export const MEASURES: [M, string][] = [['shops', 'Shops billing'], ['bills', 'Bills'], ['sales', 'Sales'], ['orders', 'Online orders'], ['paid', 'Paid by shops']]

const add = (a: number[]) => a.reduce((t, x) => t + Number(x), 0)
const list = (t: Trend, m: M) => t[m === 'shops' ? 'bills' : m]
/** First and last day of what is chosen, as places in the 60 days. */
export const range = (span: Span, day: number | null): [number, number] => (day == null ? [60 - span, 59] : [day, day])
/** One number for these days. "Shops billing" counts a shop once, however many days it billed. */
export const total = (all: Trend[], m: M, [a, b]: [number, number]) => {
  const each = all.map((t) => add(list(t, m).slice(Math.max(0, a), b + 1)))
  return m === 'shops' ? each.filter((n) => n > 0).length : add(each)
}
/** The same number of days just before. */
export const before = ([a, b]: [number, number]): [number, number] => [a - (b - a + 1), a - 1]
export const daily = (all: Trend[], m: M) => Array.from({ length: 60 }, (_, i) => total(all, m, [i, i]))
export const active = (t: Trend) => (['bills', 'orders', 'paid'] as const).some((m) => add(t[m]) > 0)

const n = (x: number) => Math.round(x).toLocaleString('en-IN')
export const show = (m: M, x: number) => (m === 'sales' || m === 'paid' ? '₹' : '') + n(x)
/** Fits a register box: 950, 1.2k, 24k, 1.4L. */
export const short = (x: number) => (x === 0 ? '' : x < 1000 ? String(Math.round(x)) : x < 9950 ? `${(x / 1000).toFixed(1).replace('.0', '')}k` : x < 99500 ? `${Math.round(x / 1000)}k` : `${(x / 1e5).toFixed(1).replace('.0', '')}L`)
/** Under each number: what it was before. Today is not over yet, so it is set beside yesterday without a verdict. */
export function versus(m: M, now: number, was: number, span: Span, day: number | null): string {
  if (day != null || span === 1) return `${was ? show(m, was) : 'None'} ${day != null ? 'the day before' : 'yesterday'}`
  return !was ? `None in the ${span} days before` : now === was ? `Same as the ${span} days before` : `${now > was ? 'Up' : 'Down'} from ${show(m, was)}`
}
/** One day in words, for the line above the chart. */
export function tell(all: Trend[], m: M, i: number): string {
  const x = total(all, m, [i, i]), k = all.filter((t) => Number(list(t, m)[i]) > 0).length, from = `${k} ${k === 1 ? 'shop' : 'shops'}`
  const none: Record<M, string> = { shops: 'no shop made a bill', bills: 'no bills', sales: 'no sales', orders: 'no online orders', paid: 'nothing paid' }
  return !x ? none[m] : m === 'shops' ? `${from} made bills` : m === 'bills' ? `${n(x)} ${x === 1 ? 'bill' : 'bills'} from ${from}` : m === 'orders' ? `${n(x)} online ${x === 1 ? 'order' : 'orders'} for ${from}` : `${show(m, x)} from ${from}`
}
/** A round number at or above the tallest bar whose half is whole too. */
export function top(max: number): number {
  if (max <= 2) return 2
  const p = 10 ** Math.floor(Math.log10(max))
  return [1, 2, 4, 6, 8, 10].map((k) => k * p).find((x) => x >= max && x % 2 === 0)!
}
