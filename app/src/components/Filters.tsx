import { Icon } from './Icon'

/** Filter chips with their counts, one row that scrolls sideways. */
export function Chips<K extends string>({ value, onChange, list }: { value: K; onChange: (k: K) => void; list: (readonly [K, string, number | null])[] }) {
  return <div className="pl-chips" role="group">{list.map(([k, w, n]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>{w}{n != null && <b>{n}</b>}</button>)}</div>
}
/** The order of a list: a button that opens the phone's own picker. Coloured when it is not the usual order. */
export function SortBy<K extends string>({ value, onChange, list, label }: { value: K; onChange: (k: K) => void; list: (readonly [K, string])[]; label: string }) {
  return <label className={`pl-sort ${value !== list[0][0] ? 'on' : ''}`}><Icon name="sort" size={24} /><select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as K)}>{list.map(([k, w]) => <option key={k} value={k}>{w}</option>)}</select></label>
}
