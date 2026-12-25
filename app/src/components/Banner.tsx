import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useL } from '../lib/i18n'
import { navigate } from '../lib/router'
import { useNewOrders, useOrderAlert, type Alert } from '../lib/orders'
import { Icon } from './Icon'
import { Tap } from './ui'

const STAY = 5000
/** New orders and messages, on top of whichever screen is open, for 5 seconds. Also once when the app opens and something waits. */
export function Banner() {
  const { L } = useL()
  const [a, setA] = useState<Alert | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useOrderAlert(useCallback((x: Alert) => { clearTimeout(timer.current); setA(x); timer.current = setTimeout(() => setA(null), STAY) }, []))
  useEffect(() => () => clearTimeout(timer.current), [])
  const open = useNewOrders()
  if (!a || (a.orders > 0 && !open && !a.messages)) return null // answered meanwhile
  const o = a.orders, m = a.messages
  const head = o ? (o > 1 ? L(`${o} naye order`, `${o} नए ऑर्डर`, `${o} new orders`) : L('Naya order', 'नया ऑर्डर', 'New order')) : m > 1 ? L(`${m} naye sandesh`, `${m} नए संदेश`, `${m} new messages`) : L('Naya sandesh', 'नया संदेश', 'New message')
  const sub = o && m ? L(`aur ${m} sandesh`, `और ${m} संदेश`, `and ${m} ${m > 1 ? 'messages' : 'message'}`) : o ? L('Grahak jawab ka intezaar kar raha hai', 'ग्राहक जवाब का इंतज़ार कर रहा है', 'The customer is waiting for your answer') : L('Digi Udyog se', 'डिजी उद्योग से', 'From Digi Udyog')
  // while a bill is being made there is no button, so a tap cannot lose the bill
  const go = /\/bolo$/.test(location.pathname) ? null : () => { setA(null); navigate(o ? '/orders' : '/khabar') }
  return createPortal(
    <div className="bn" role="alert" key={`${o}-${m}-${a.at}`}>
      <Icon name={o ? 'bag' : 'bell'} size={28} />
      <span className="t"><b>{head}</b><span>{sub}</span></span>
      {go && <Tap className="btn s" onClick={go}>{L('Dekhein', 'देखें', 'See')}</Tap>}
      <Tap className="ib" aria-label={L('Band', 'बंद', 'Close')} onClick={() => setA(null)}><Icon name="x" size={22} /></Tap>
      <i aria-hidden="true" />
    </div>, document.body)
}
