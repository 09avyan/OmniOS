import { useT } from '../lib/i18n'
import { retryStuck, useOnline, useQueued } from '../lib/offlineQueue'
import { readCache } from '../lib/swr'
import { offlineOk } from '../lib/plan'
import { Icon } from './Icon'
import { Tap } from './ui'

// One line about the net: shown only when it is down, something waits to sync, or the server refused something.
export function NetNote() {
  const { lang } = useT()
  const L = (hg: string, hi: string, en: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg)
  const online = useOnline()
  const q = useQueued()
  const stuck = q.filter((x) => x.err).length, wait = q.length - stuck
  const at = readCache<{ at: number }>('shop:boot')?.at
  const old = !online && at != null && Date.now() - at > 24 * 3600_000
  if (online && !q.length) return null
  return (
    <div className="nh-note net-note" role="status">
      <Icon name="cloudOff" size={26} />
      <span>
        {!online && !offlineOk() && L('Net nahi. Dekh sakte hain, save net aane par hoga.', 'नेट नहीं। देख सकते हैं, सेव नेट आने पर होगा।', 'No internet. You can look things up; saving works when it is back.')}
        {!online && offlineOk() && L('Net nahi. Bill aur udhaar chalu hain, net aate hi jud jayenge.', 'नेट नहीं। बिल और उधार चालू हैं, नेट आते ही जुड़ जाएँगे।', 'No internet. Bills and udhaar still work and sync when it is back.')}
        {wait > 0 && <b>{' '}{L(`${wait} judna baaki.`, `${wait} जुड़ने बाकी।`, `${wait} waiting to sync.`)}</b>}
        {old && <>{' '}{L('Daam 1 din se purane ho sakte hain.', 'दाम 1 दिन से पुराने हो सकते हैं।', 'Prices may be over a day old.')}</>}
        {stuck > 0 && <Tap className="net-retry" onClick={() => void retryStuck()}>{L(`${stuck} nahi jude — dobara bhejein`, `${stuck} नहीं जुड़े — दोबारा भेजें`, `${stuck} did not sync — send again`)}</Tap>}
      </span>
    </div>
  )
}

/** Shown instead of a screen that needs the server (stock-in, returns, galla, orders, plans…) while offline. */
export function NeedsNet() {
  const { t } = useT()
  return (
    <main className="screen v2 has-bar">
      <div className="vempty" style={{ paddingTop: 72 }}>
        <Icon name="cloudOff" size={48} />
        <h2>{t('needNetT')}</h2>
        <p>{t('needNetS')}</p>
      </div>
    </main>
  )
}
