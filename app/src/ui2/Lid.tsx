import type { ReactNode } from 'react'
import { navigate, UI2 } from '../lib/router'
import { usePlan } from '../lib/plan'
import { Icon } from '../components/Icon'
import { Tap } from '../components/ui'
import { useL } from '../screens/plus/common'
import { useToolsToday } from '../screens/plus/HomeTools'

type Btn = { icon: string; word: string; to?: string; n?: number; feature?: string }
type Props = { place: 'bill' | 'udhaar' | 'maal' | 'supplier' | 'online' | 'hisaab'; label?: ReactNode; /** undefined = still loading */ value?: ReactNode; sub?: ReactNode; /** the screen's own "new" button, when it is not a page */ add?: () => void }

/** Version 2: the coloured lid of a place. One number that matters, then its jobs as round buttons. The first look shows nothing here. */
export function Lid(p: Props) { return UI2 ? <Inner {...p} /> : null }

function Inner({ place, label, value, sub, add }: Props) {
  const { L } = useL()
  const { plan, has } = usePlan()
  const d = useToolsToday()
  const ask: Btn = { icon: 'search', word: L('Kuch poochhein', 'कुछ पूछें', 'Ask'), to: '/poochho' }
  // the first one is the main job of the place
  const jobs: Record<string, Btn[]> = {
    bill: [{ icon: 'plus', word: L('Naya bill', 'नया बिल', 'New bill'), to: '/bolo?manual=1' }, { icon: 'undo', word: L('Saaman wapas', 'सामान वापस', 'Item returned'), to: '/wapas' }, ask],
    udhaar: [{ icon: 'plus', word: L('Naya naam', 'नया नाम', 'New name') }, { icon: 'book', word: L('Mahine ka khata', 'महीने का खाता', 'Monthly khata'), to: '/mahina', feature: 'month_khata' }, ask],
    maal: [
      { icon: 'plus', word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock' }, { icon: 'tick', word: L('Aaj ki ginti', 'आज की गिनती', "Today's count"), to: '/check' },
      { icon: 'bag', word: L('Mangi, nahi thi', 'माँगी, नहीं थी', 'Asked, not kept'), to: '/mangi', feature: 'asked_list', n: d.asked }, { icon: 'tools', word: L('Ruka hua maal', 'रुका हुआ माल', 'Not selling'), to: '/ruka', feature: 'dead_stock', n: d.dead },
    ],
    supplier: [
      { icon: 'camera', word: L('Parchi ki photo', 'पर्ची की फ़ोटो', 'Photo of a parchi'), to: '/receipt' }, { icon: 'cart', word: L('Order list', 'ऑर्डर लिस्ट', 'Order list'), to: '/mangwana', feature: 'order_list' },
      { icon: 'chart', word: L('Rate badla', 'रेट बदला', 'Rate changed'), to: '/rate', feature: 'rate_alert', n: d.rates }, { icon: 'alert', word: L('Kharab maal', 'ख़राब माल', 'Damaged'), to: '/kharab', feature: 'damage', n: d.damage },
    ],
    online: [{ icon: 'qr', word: L('Meri dukaan, QR', 'मेरी दुकान, QR', 'My shop, QR'), to: '/dukaan' }, { icon: 'bag', word: L('Thaile mangayein', 'थैले मँगाएँ', 'Order bags'), to: '/bags' }],
    hisaab: [{ icon: 'lock', word: L('Din band karein', 'दिन बंद करें', 'Close the day'), to: '/galla' }, { icon: 'cash', word: L('Gullak', 'गुल्लक', 'Savings box'), to: '/gullak', feature: 'gullak' }, ask],
  }
  const list = jobs[place]
  return (
    <div className="lid">
      {label && <div className="lab2">{label}</div>}
      {value === undefined ? <i className="vsk" style={{ height: 50, width: 190, marginTop: 4 }} /> : <div className="num2">{value}</div>}
      {sub && <div className="lab2">{sub}</div>}
      <div className={`pts c${list.length}`} role="group">
        {list.map((b, i) => (
          <Tap key={b.word} className={i ? '' : 'main'} onClick={b.to ? () => navigate(b.to!) : add}>
            <i><Icon name={b.icon} size={30} stroke={2} />
              {b.n ? <span className="n">{b.n}</span> : b.feature && plan && !has(b.feature) ? <span className="n lk"><Icon name="lock" size={16} stroke={2.2} /></span> : null}</i>{b.word}
          </Tap>
        ))}
      </div>
    </div>
  )
}
