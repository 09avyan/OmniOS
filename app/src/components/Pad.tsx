import { Icon } from './Icon'
import { useEffect, useRef, useState } from 'react'
import { Sheet, Tap } from './ui'
import { useT } from '../lib/i18n'
import { listen, speechSupported } from '../lib/speech'
import { numberIn } from '../voice/normalize'

/** Big rupee figure: the ₹ small and raised, digits in proportional-nums (use inside .hm-big / .pg-tot) */
export const ru = (n: number) => <><span className="rs">₹</span>{Math.round(n).toLocaleString('en-IN')}</>

// Big number keypad in a sheet, for quantity / price / amount: tap the keys or say the number ("paintalis rupaye").
export function NumberSheet({ open, title, initial, unit, decimals = true, zero = false, onClose, onDone }: {
  open: boolean; title: string; initial: number | null; unit?: string; decimals?: boolean; zero?: boolean; onClose: () => void; onDone: (n: number) => void
}) {
  const { t, lang } = useT()
  const [v, setV] = useState('')
  const [live, setLive] = useState(false)
  const [miss, setMiss] = useState(false)
  const stop = useRef<{ stop(): void } | null>(null)
  useEffect(() => { if (!open) { stop.current?.stop(); stop.current = null; setLive(false); setMiss(false) } }, [open])
  useEffect(() => () => stop.current?.stop(), [])
  const say = () => {
    if (live) { stop.current?.stop(); return }
    setLive(true); setMiss(false)
    const mine = { stop() {} }
    stop.current = mine
    const end = (n: number | null) => { if (stop.current !== mine) return; setLive(false); if (n == null) setMiss(true); else setV(String(decimals ? n : Math.round(n)).slice(0, 8)) }
    Object.assign(mine, listen({ lang: lang === 'en' ? 'en-IN' : 'hi-IN', silenceMs: 1500, onWords: (w) => { const n = numberIn(w); if (n != null && stop.current === mine) setV(String(decimals ? n : Math.round(n)).slice(0, 8)) }, onDone: (w) => end(numberIn(w)), onError: () => end(null) }))
  }
  const [seeded, setSeeded] = useState(false)
  const [old, setOld] = useState(false) // still the number it opened with: the first digit replaces it (62 then 5 0 0 is 500, not 62,500)
  if (open && !seeded) { setV(initial != null ? String(initial) : ''); setOld(true); setSeeded(true) }
  if (!open && seeded) setSeeded(false)
  const press = (k: string) => {
    setOld(false)
    if (old && k !== '⌫' && k !== '.') return setV(k)
    if (k === '⌫') return setV(v.slice(0, -1))
    if (k === '.' && (v.includes('.') || !decimals)) return
    if (v.length >= 8) return
    setV(v === '0' && k !== '.' ? k : v + k)
  }
  const n = parseFloat(v)
  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="h2 padt">{title}</h2>
      <div className="padv" aria-live="polite">{unit === '₹' ? <span className="rs">₹</span> : null}{unit === '₹' ? v.replace(/^\d+/, (d) => Number(d).toLocaleString('en-IN')) || '0' : v || '0'}{unit && unit !== '₹' ? <span className="u">{unit}</span> : null}</div>
      <div className="vk">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', decimals ? '.' : '', '0', '⌫'].map((k, i) =>
          k ? <Tap key={i} className={k === '.' ? 'q' : ''} onClick={() => press(k)} aria-label={k === '⌫' ? 'delete' : k}>{k === '⌫' ? <Icon name="bksp" size={26} /> : k}</Tap> : <div key={i} />)}
      </div>
      {speechSupported() && <Tap className="btn outline s padm" aria-pressed={live} onClick={say}><Icon name="mic" size={22} />{live ? t('hsGListen') : t('hsGSay')}</Tap>}
      {miss && <p className="hs-hint" role="status">{t('hsGMicFail')}</p>}
      <div className="gap16" />
      <Tap className="btn primary" disabled={!(n > 0 || (zero && n === 0))} onClick={() => { onDone(n); onClose() }}><Icon name="tick" size={22} stroke={3} />{t('ok')}</Tap>
    </Sheet>
  )
}
