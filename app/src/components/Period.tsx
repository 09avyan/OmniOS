import { useState } from 'react'
import { useT } from '../lib/i18n'
import { navigate, UI2 } from '../lib/router'
import { historyFrom, usePlan } from '../lib/plan'
import { Icon } from './Icon'
import { Tap } from './ui'

export type PeriodKey = 'today' | 'yday' | 'week' | 'month' | 'all' | 'custom'
export type Period = { key: PeriodKey; from: string; to: string }
// India's calendar date, n days back (the database counts days in IST)
const back = (n: number) => new Date(Date.now() + 5.5 * 3600e3 - n * 86400e3).toISOString().slice(0, 10)
export function periodOf(key: PeriodKey, custom?: { from: string; to: string }): Period {
  switch (key) {
    case 'today': return { key, from: back(0), to: back(0) }
    case 'yday': return { key, from: back(1), to: back(1) }
    case 'week': return { key, from: back(6), to: back(0) }
    case 'month': return { key, from: back(29), to: back(0) }
    case 'all': return { key, from: '2020-01-01', to: back(0) }
    default: return { key, from: custom?.from ?? back(0), to: custom?.to ?? back(0) }
  }
}
/** Start of `from` and start of the day after `to` (local time) as ISO instants, for created_at ranges. */
export function rangeInstants(p: Period) {
  const a = new Date(p.from + 'T00:00:00+05:30'), z = new Date(new Date(p.to + 'T00:00:00+05:30').getTime() + 86400e3)
  return { gte: a.toISOString(), lt: z.toISOString() }
}

/** Any period, any time: Aaj · Kal · 7 din · 30 din · Pura (all time) · own dates. */
export function PeriodBar({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const { lang } = useT()
  const L = (hi: string, hl: string, en: string) => (lang === 'hi' ? hi : lang === 'en' ? en : hl)
  const [open, setOpen] = useState(value.key === 'custom')
  // the free plan shows a set number of days; older bills are kept and come back with a paid plan
  const { plan } = usePlan()
  const min = historyFrom(plan), days = plan?.limits.history_days
  const [locked, setLocked] = useState(false)
  const chips: [PeriodKey, string][] = [['today', L('आज', 'Aaj', 'Today')], ['yday', L('कल', 'Kal', 'Yesterday')], ['week', L('7 दिन', '7 din', '7 days')], ['month', min ? L(`${days} दिन`, `${days} din`, `${days} days`) : L('30 दिन', '30 din', '30 days')], ['all', L('पूरा', 'Pura', 'All time')], ['custom', L('तारीख़ चुनें', 'Date chunein', 'Pick dates')]]
  const today = back(0)
  // version 2: one row; the three rarer choices open under "Aur"
  const [all, setAll] = useState(!UI2 || ['month', 'all', 'custom'].includes(value.key))
  const seen = all ? chips : chips.slice(0, 3)
  return (
    <div style={{ marginBottom: 12 }}>
      <div className={`vseg vseg3 ${all ? '' : 'one'}`} role="group">
        {seen.map(([k, label]) => <button key={k} aria-pressed={value.key === k} onClick={() => { if (min && k === 'all') { setLocked(true); return } setLocked(false); if (min && k === 'month') { setOpen(false); onChange({ key: 'month', from: min, to: today }); return } if (k === 'custom') { setOpen(true); onChange(periodOf('custom', value)) } else { setOpen(false); onChange(periodOf(k)) } }}>{min && k === 'all' && <Icon name="lock" size={18} />}{label}</button>)}
        {!all && <button onClick={() => setAll(true)}>{L('और', 'Aur', 'More')}<Icon name="more" size={20} stroke={3} /></button>}
      </div>
      {locked && <div className="vc pt-plus" role="status" style={{ marginTop: 12 }}><p>{L(`आपके प्लान में ${days} दिन का हिसाब दिखता है। पुराना सब सुरक्षित है, Plus में पूरा दिखेगा।`, `Aapke plan mein ${days} din ka hisaab dikhta hai. Purana sab safe hai, Plus mein pura dikhega.`, `Your plan shows ${days} days. Everything older is safe, and Plus shows all of it.`)}</p><Tap className="btn outline s" onClick={() => navigate('/plans')}><Icon name="spark" size={22} />{L('प्लान देखें', 'Plan dekhein', 'See the plan')}</Tap></div>}
      {open && value.key === 'custom' && (
        <div className="vgrid2" style={{ marginTop: 12 }}>
          <label className="vlab">{L('से', 'Se', 'From')}<input className="input" type="date" min={min ?? undefined} max={value.to || today} value={value.from} onChange={(e) => e.target.value && onChange({ key: 'custom', from: e.target.value, to: value.to < e.target.value ? e.target.value : value.to })} /></label>
          <label className="vlab">{L('तक', 'Tak', 'To')}<input className="input" type="date" min={value.from} max={today} value={value.to} onChange={(e) => e.target.value && onChange({ key: 'custom', from: value.from, to: e.target.value })} /></label>
        </div>
      )}
    </div>
  )
}
