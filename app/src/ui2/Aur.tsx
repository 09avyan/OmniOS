import { navigate } from '../lib/router'
import { usePlan } from '../lib/plan'
import { useT } from '../lib/i18n'
import { Icon } from '../components/Icon'
import { Tap, TopBar } from '../components/ui'
import { useL } from '../screens/plus/common'
import { useToolsToday } from '../screens/plus/HomeTools'
import { useNewOrders } from '../screens/Orders'

type Row = { word: string; to: string; icon: string; n?: number; feature?: string }

/** Version 2, third tab: every other job of the shop in one plain list. One look, one tap. */
export function Aur() {
  const { t } = useT()
  const { L } = useL()
  const { plan, has } = usePlan()
  const d = useToolsToday()
  const fresh = useNewOrders()
  const groups: [string, Row[]][] = [
    [L('Maal', 'माल', 'Stock'), [
      { word: L('Saara maal', 'सारा माल', 'All items'), to: '/maal', icon: 'search' },
      { word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock', icon: 'plus' },
      { word: L('Parchi ki photo', 'पर्ची की फ़ोटो', 'Photo of a supplier bill'), to: '/receipt', icon: 'camera' },
      { word: L('Aaj ki ginti', 'आज की गिनती', "Today's count"), to: '/check', icon: 'tick' },
      { word: L('Order list', 'ऑर्डर लिस्ट', 'Order list'), to: '/mangwana', icon: 'doc', feature: 'order_list' },
      { word: L('Mangi par nahi thi', 'माँगी पर नहीं थी', 'Asked for, not in shop'), to: '/mangi', icon: 'x', feature: 'asked_list', n: d.asked },
      { word: L('Ruka hua maal', 'रुका हुआ माल', 'Stock not selling'), to: '/ruka', icon: 'box', feature: 'dead_stock', n: d.dead },
      { word: L('Kharab maal', 'ख़राब माल', 'Damaged stock'), to: '/kharab', icon: 'alert', feature: 'damage', n: d.damage },
    ]],
    [L('Bill aur hisaab', 'बिल और हिसाब', 'Bills and accounts'), [
      { word: L('Saare bill', 'सारे बिल', 'All bills'), to: '/bill', icon: 'bill' },
      { word: L('Saaman wapas', 'सामान वापस', 'Items returned'), to: '/wapas', icon: 'undo' },
      { word: L('Hisaab', 'हिसाब', 'Sales report'), to: '/hisaab', icon: 'chart' },
      { word: L('Din band karein', 'दिन बंद करें', 'Close the day'), to: '/galla', icon: 'moon' },
      { word: L('Mahine ka khata', 'महीने का खाता', 'Monthly khata'), to: '/mahina', icon: 'book', feature: 'month_khata' },
      { word: L('Bachat gullak', 'बचत गुल्लक', 'Savings box'), to: '/gullak', icon: 'cash', feature: 'gullak' },
      { word: L('Kuch poochhein', 'कुछ पूछें', 'Ask a question'), to: '/poochho', icon: 'mic' },
    ]],
    [L('Supplier', 'सप्लायर', 'Suppliers'), [
      { word: L('Supplier ka hisaab', 'सप्लायर का हिसाब', 'What you owe suppliers'), to: '/suppliers', icon: 'truck' },
      { word: L('Rate badla', 'रेट बदला', 'Rate changed'), to: '/rate', icon: 'up', feature: 'rate_alert', n: d.rates },
    ]],
    [L('Online dukaan', 'ऑनलाइन दुकान', 'Online shop'), [
      { word: L('Online order', 'ऑनलाइन ऑर्डर', 'Online orders'), to: '/orders', icon: 'bag', n: fresh },
      { word: L('Meri dukaan ka QR', 'मेरी दुकान का QR', 'My shop link and QR'), to: '/dukaan', icon: 'qr' },
      { word: L('Thaile mangayein', 'थैले मँगाएँ', 'Order bags'), to: '/bags', icon: 'cart' },
    ]],
    [L('App', 'ऐप', 'App'), [
      { word: L('Mera plan', 'मेरा प्लान', 'My plan'), to: '/plans', icon: 'user' },
      { word: t('settings'), to: '/settings', icon: 'gear' },
    ]],
  ]
  return (
    <main className="screen v2 has-bar aur">
      <TopBar title={L('Aur', 'और', 'More')} />
      {groups.map(([h, rows]) => (
        <section key={h} aria-label={h}>
          <h2 className="pl-sec">{h}</h2>
          <div className="vc">{rows.map((r) => (
            <Tap key={r.to} className="vrow" onClick={() => navigate(r.to)}>
              <Icon name={r.icon} size={24} />
              <span className="t"><b>{r.word}</b></span>
              {r.n ? <span className="cnt">{r.n}</span> : r.feature && plan && !has(r.feature) ? <Icon name="lock" size={20} /> : null}
            </Tap>
          ))}</div>
        </section>
      ))}
    </main>
  )
}
