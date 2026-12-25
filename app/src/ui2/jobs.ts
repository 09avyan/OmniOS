import { DELIVERY } from '../lib/delivery'
import { useT } from '../lib/i18n'
import { TOOLS, useL } from '../screens/plus/common'
import { useToolsToday } from '../screens/plus/HomeTools'
import { useNewOrders } from '../lib/orders'
import { rupees } from '../lib/i18n'
import { usePlan } from '../lib/plan'
import type { HD } from './homeData'
import type { Shop } from '../lib/shop'
import type { Tile } from './Tiles'

/** Every job of the shop in groups of 3 or 6 (full rows on the page), for the "Aur" page. What is done all day sits on Home and in the tabs instead. */
export function useJobs(h?: HD | null, low: Shop['items'] = []): [string, Tile[]][] {
  const { t } = useT()
  const { L } = useL()
  const d = useToolsToday()
  const fresh = useNewOrders()
  const { plan } = usePlan()
  const groups: [string, Tile[]][] = [
    [L('Bill aur hisaab', 'बिल और हिसाब', 'Bills and accounts'), [
      { word: L('Saare bill', 'सारे बिल', 'All bills'), to: '/bill', note: h ? L(`Aaj ${+h.sum.bills}`, `आज ${+h.sum.bills}`, `${+h.sum.bills} today`) : undefined, icon: 'bills' },
      { word: L('Galti sudhaarein', 'गलती सुधारें', 'Fix a mistake'), to: '/galti', note: L('Bill ya maal wapas lein', 'बिल या माल वापस लें', 'Undo a bill or stock'), icon: 'undo' },
      { word: L('Hisaab', 'हिसाब', 'Sales report'), to: '/hisaab', note: h ? L(`Aaj ${rupees(+h.sum.sales)}`, `आज ${rupees(+h.sum.sales)}`, `${rupees(+h.sum.sales)} today`) : undefined, icon: 'chart' },
      { word: L('Din band karein', 'दिन बंद करें', 'Close the day'), to: '/galla', note: d.closed ? L('Aaj ho gaya', 'आज हो गया', 'Done today') : L('Galla milayein', 'गल्ला मिलाएँ', 'Match the cash box'), icon: 'close' },
      { word: L('Bachat gullak', 'बचत गुल्लक', 'Savings box'), to: '/gullak', note: L('Thoda thoda bachayein', 'थोड़ा थोड़ा बचाएँ', 'Save a little daily'), icon: 'pot' },
      { word: L('Kuch poochhein', 'कुछ पूछें', 'Ask a question'), to: '/poochho', note: L('"Aaj kitna bika?"', '"आज कितना बिका?"', '"How much sold today?"'), icon: 'ask' },
    ]],
    [L('Maal', 'माल', 'Stock'), [
      { word: L('Saara maal', 'सारा माल', 'All items'), to: '/maal', note: low.length ? L(`${low.length} kam ya khatam`, `${low.length} कम या ख़त्म`, `${low.length} low or out`) : L('Stock aur daam', 'स्टॉक और दाम', 'Stock and prices'), icon: 'shelf' },
      { word: L('Maal aaya', 'माल आया', 'Stock came'), to: '/bolo?manual=stock', note: L('Bolkar ya likhkar', 'बोलकर या लिखकर', 'By voice or typing'), icon: 'stockin' },
      { word: L('Parchi ki photo', 'पर्ची की फ़ोटो', 'Bill photo'), to: '/receipt', note: L('Maal khud jud jaye', 'माल ख़ुद जुड़ जाए', 'Adds the stock for you'), icon: 'camera' },
      { word: L('Aaj ki ginti', 'आज की गिनती', "Today's count"), to: '/check', note: L('Roz thode saaman', 'रोज़ थोड़े सामान', 'A few items a day'), icon: 'count' },
      { word: L('Ruka hua maal', 'रुका हुआ माल', 'Stock not selling'), to: '/ruka', note: d.dead ? L(`${rupees(d.dead_rs ?? 0)} phansa`, `${rupees(d.dead_rs ?? 0)} फँसा`, `${rupees(d.dead_rs ?? 0)} stuck`) : L('Paisa phansa nahi', 'पैसा फँसा नहीं', 'No money stuck'), icon: 'dead', n: d.dead },
      { word: L('Kharab maal', 'ख़राब माल', 'Damaged stock'), to: '/kharab', note: L('Likhein, wapas karein', 'लिखें, वापस करें', 'Note it, return it'), icon: 'alert', n: d.damage },
    ]],
    [L('Grahak', 'ग्राहक', 'Customers'), [
      { word: L('Mahine ka khata', 'महीने का खाता', 'Monthly khata'), to: '/mahina', note: h?.owing ? L(`${h.owing} grahak`, `${h.owing} ग्राहक`, `${h.owing} customers`) : L('Grahak ko bhejein', 'ग्राहक को भेजें', 'Send to customers'), icon: 'book' },
      { word: L('Saaman wapas', 'सामान वापस', 'Items returned'), to: '/wapas', note: L('Grahak lauta raha hai', 'ग्राहक लौटा रहा है', 'A customer returns it'), icon: 'returned' },
      { word: L('Mangi par nahi thi', 'माँगी पर नहीं थी', 'Asked for'), to: '/mangi', note: d.asked ? L('Is hafte', 'इस हफ़्ते', 'This week') : L('Grahak ne maanga', 'ग्राहक ने माँगा', 'What customers wanted'), icon: 'asked', n: d.asked },
    ]],
    [L('Supplier', 'सप्लायर', 'Suppliers'), [
      { word: L('Supplier hisaab', 'सप्लायर हिसाब', 'Suppliers'), to: '/suppliers', note: h?.dena ? L(`${rupees(h.dena)} dena`, `${rupees(h.dena)} देना`, `${rupees(h.dena)} to pay`) : L('Kisko kitna dena', 'किसको कितना देना', 'Who you owe'), icon: 'truck' },
      { word: L('Order list', 'ऑर्डर लिस्ट', 'Order list'), to: '/mangwana', note: low.length ? L(`${low.length} mangwana hai`, `${low.length} मँगवाना है`, `${low.length} to order`) : L('Supplier ko bhejein', 'सप्लायर को भेजें', 'Send to the supplier'), icon: 'list', n: low.length },
      { word: L('Rate badla', 'रेट बदला', 'Rate changed'), to: '/rate', note: L('Kharid ka daam', 'ख़रीद का दाम', 'Buying prices'), icon: 'rate', n: d.rates },
    ]],
    [L('Online dukaan', 'ऑनलाइन दुकान', 'Online shop'), [
      { word: L('Online order', 'ऑनलाइन ऑर्डर', 'Online orders'), to: '/orders', note: fresh ? L('Jawab dein', 'जवाब दें', 'Answer them') : L('Naya nahi', 'नया नहीं', 'Nothing new'), icon: 'bag', n: fresh },
      { word: L('Dukaan ka QR', 'दुकान का QR', 'Shop link, QR'), to: '/dukaan', note: L('Grahak ko bhejein', 'ग्राहक को भेजें', 'Share with customers'), icon: 'qr' },
      { word: L('Thaile mangayein', 'थैले मँगाएँ', 'Order bags'), to: '/bags', note: L('Aapke naam ke', 'आपके नाम के', 'With your name'), icon: 'bags' },
      ...(DELIVERY ? [{ word: L('Ghar delivery', 'घर डिलीवरी', 'Home delivery'), to: '/delivery', note: L('Ilake, kam se kam order', 'इलाके, कम से कम ऑर्डर', 'Areas, smallest order'), icon: 'truck' }] : []),
    ]],
    [L('App', 'ऐप', 'App'), [
      { word: L('Dukaan ki jaankari', 'दुकान की जानकारी', 'Shop details'), to: '/details', note: L('Number, pata, time', 'नंबर, पता, समय', 'Number, address, hours'), icon: 'store' },
      { word: L('Mera plan', 'मेरा प्लान', 'My plan'), to: '/plans', note: plan?.name, icon: 'spark' },
      { word: t('settings'), to: '/settings', note: L('Bhasha, awaaz, phone', 'भाषा, आवाज़, फ़ोन', 'Language, sound, phones'), icon: 'gear' },
    ]],
  ]
  const paid = new Set(TOOLS.map((x) => x.path))
  return groups.map(([w, rows]) => [w, rows.map((x) => ({ ...x, paid: paid.has(x.to) || x.to === '/delivery' }))])
}
