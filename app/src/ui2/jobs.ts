import { usePlan } from '../lib/plan'
import { useT } from '../lib/i18n'
import { UI3 } from '../lib/router'
import { useL } from '../screens/plus/common'
import { useToolsToday } from '../screens/plus/HomeTools'
import { useNewOrders } from '../screens/Orders'
import type { Tile } from './Tiles'

type Row = Tile & { feature?: string }

/** Every job of the shop in groups: the "Aur" page of /v2, "Sab kaam" of /v3, and what the owner can put on the /v3 buttons. */
export function useJobs(): [string, Tile[]][] {
  const { t } = useT()
  const { L } = useL()
  const { plan, has } = usePlan()
  const d = useToolsToday()
  const fresh = useNewOrders()
  const groups: [string, Row[]][] = [
    ...(UI3 ? [[L('Roz ka kaam', 'रोज़ का काम', 'Every day'), [ // /v2 has these on Home and in its tabs
      { word: L('Bill likhein', 'बिल लिखें', 'New bill'), to: '/bolo?manual=1', icon: 'bill' },
      { word: L('Paisa mila', 'पैसा मिला', 'Got paid'), to: '/udhaar?pay=1', icon: 'cash' },
      { word: L('Udhaar khata', 'उधार खाता', 'Udhaar khata'), to: '/udhaar', icon: 'user' },
    ]] as [string, Row[]]] : []),
    [L('Maal', 'माल', 'Stock'), [
      { word: L('Saara maal', 'सारा माल', 'All items'), to: '/maal', icon: 'shelf' },
      { word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock', icon: 'stockin' },
      { word: L('Parchi ki photo', 'पर्ची की फ़ोटो', 'Bill photo'), to: '/receipt', icon: 'camera' },
      { word: L('Aaj ki ginti', 'आज की गिनती', "Today's count"), to: '/check', icon: 'count' },
      { word: L('Order list', 'ऑर्डर लिस्ट', 'Order list'), to: '/mangwana', icon: 'list', feature: 'order_list' },
      { word: L('Mangi par nahi thi', 'माँगी पर नहीं थी', 'Asked for'), to: '/mangi', icon: 'asked', feature: 'asked_list', n: d.asked },
      { word: L('Ruka hua maal', 'रुका हुआ माल', 'Stock not selling'), to: '/ruka', icon: 'dead', feature: 'dead_stock', n: d.dead },
      { word: L('Kharab maal', 'ख़राब माल', 'Damaged stock'), to: '/kharab', icon: 'alert', feature: 'damage', n: d.damage },
    ]],
    [L('Bill aur hisaab', 'बिल और हिसाब', 'Bills and accounts'), [
      { word: L('Saare bill', 'सारे बिल', 'All bills'), to: '/bill', icon: 'bills' },
      { word: L('Saaman wapas', 'सामान वापस', 'Items returned'), to: '/wapas', icon: 'undo' },
      { word: L('Hisaab', 'हिसाब', 'Sales report'), to: '/hisaab', icon: 'chart' },
      { word: L('Din band karein', 'दिन बंद करें', 'Close the day'), to: '/galla', icon: 'close' },
      { word: L('Mahine ka khata', 'महीने का खाता', 'Monthly khata'), to: '/mahina', icon: 'book', feature: 'month_khata' },
      { word: L('Bachat gullak', 'बचत गुल्लक', 'Savings box'), to: '/gullak', icon: 'pot', feature: 'gullak' },
      { word: L('Kuch poochhein', 'कुछ पूछें', 'Ask a question'), to: '/poochho', icon: 'ask' },
    ]],
    [L('Supplier', 'सप्लायर', 'Suppliers'), [
      { word: L('Supplier hisaab', 'सप्लायर हिसाब', 'Suppliers'), to: '/suppliers', icon: 'truck' },
      { word: L('Rate badla', 'रेट बदला', 'Rate changed'), to: '/rate', icon: 'rate', feature: 'rate_alert', n: d.rates },
    ]],
    [L('Online dukaan', 'ऑनलाइन दुकान', 'Online shop'), [
      { word: L('Online order', 'ऑनलाइन ऑर्डर', 'Online orders'), to: '/orders', icon: 'bag', n: fresh },
      { word: L('Dukaan ka QR', 'दुकान का QR', 'Shop link, QR'), to: '/dukaan', icon: 'qr' },
      { word: L('Thaile mangayein', 'थैले मँगाएँ', 'Order bags'), to: '/bags', icon: 'bags' },
    ]],
    [L('App', 'ऐप', 'App'), [
      { word: L('Mera plan', 'मेरा प्लान', 'My plan'), to: '/plans', icon: 'spark' },
      { word: t('settings'), to: '/settings', icon: 'gear' },
    ]],
  ]
  return groups.map(([h, rows]) => [h, rows.map((r) => ({ ...r, locked: !!r.feature && !!plan && !has(r.feature) }))])
}
