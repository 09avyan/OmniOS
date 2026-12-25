/** The shop's own details, as the shopkeeper writes them (migration 0064). All of it shows on the customer's pages. */
export type Details = { name: string; phone: string | null; area: string | null; address: string | null; notice: string | null; weekly_off: number | null; show_phone: boolean; upi_id: string | null; logo: string | null; online_on: boolean; open_at: string; close_at: string; closed_today: boolean; slug: string | null; opens: string | null }
export type Form = { name: string; phone: string; area: string; address: string; notice: string; upi_id: string; weekly_off: number | null; show_phone: boolean; open_at: string; close_at: string }
export const formOf = (d: Details): Form => ({ name: d.name, phone: d.phone ?? '', area: d.area ?? '', address: d.address ?? '', notice: d.notice ?? '', upi_id: d.upi_id ?? '', weekly_off: d.weekly_off, show_phone: d.show_phone, open_at: d.open_at, close_at: d.close_at })
/** only what was changed is sent, so two phones do not undo each other's work */
export const changed = (f: Form, d: Details): Partial<Form> => { const was = formOf(d); return Object.fromEntries((Object.keys(f) as (keyof Form)[]).filter((k) => (typeof f[k] === 'string' ? (f[k] as string).trim() : f[k]) !== was[k]).map((k) => [k, typeof f[k] === 'string' ? (f[k] as string).trim() : f[k]])) }
/** the ten numbers of an Indian mobile, whatever was typed around them; '' when it is not one */
export const mobile = (s: string) => /^(?:\+?91|0)?([6-9]\d{9})$/.exec(s.replace(/[\s()-]/g, ''))?.[1] ?? ''
/** the first field that is wrong */
export const wrong = (f: Form): 'name' | 'phone' | 'upi_id' | 'open_at' | null =>
  f.name.trim().length < 2 ? 'name' : f.phone.trim() && !mobile(f.phone) ? 'phone' : f.upi_id.trim() && !/^[\w.-]{2,}@[A-Za-z][A-Za-z0-9.-]+$/.test(f.upi_id.trim()) ? 'upi_id' : !f.open_at || !f.close_at ? 'open_at' : null
