import { lazy, Suspense, useEffect, useState } from 'react'
import { I18nProvider, savedLang, useT } from './lib/i18n'
import { StoreProvider, useStore } from './lib/store'
import { DESK, linkId, navigate, UI2, usePath } from './lib/router'
import { AskHost, BottomBar, Tap, ToastHost } from './components/ui'
import { Language } from './screens/Language'
import { Login } from './screens/Login'
import { NeedsNet, NetNote } from './components/NetNote'
import { useOnline } from './lib/offlineQueue'
import { pushRefresh } from './lib/push'
import { DELIVERY } from './lib/delivery'
import { refreshOrders, useOrderCounts } from './lib/orders'
import { Banner } from './components/Banner'
const Home = lazy(() => import('./screens/Home').then((m) => ({ default: m.Home })))
const Settings = lazy(() => import('./screens/Settings').then((m) => ({ default: m.Settings })))
const Admin = lazy(() => import('./screens/Admin').then((m) => ({ default: m.Admin })))
const Desk = lazy(() => import('./screens/desk/Desk').then((m) => ({ default: m.Desk })))
const BalancePage = lazy(() => import('./screens/Balance').then((m) => ({ default: m.BalancePage })))
const StorePage = lazy(() => import('./screens/Store').then((m) => ({ default: m.StorePage })))
const FindShop = lazy(() => import('./screens/FindShop').then((m) => ({ default: m.FindShop })))
const OrderPage = lazy(() => import('./screens/OrderStatus').then((m) => ({ default: m.OrderPage })))
const BillPage = lazy(() => import('./screens/BillPage').then((m) => ({ default: m.BillPage })))
import { supabase } from './lib/supabase'

const Voice = lazy(() => import('./screens/Voice').then((m) => ({ default: m.Voice })))
const Bills = lazy(() => import('./screens/Bills').then((m) => ({ default: m.Bills })))
const BillDetail = lazy(() => import('./screens/Bills').then((m) => ({ default: m.BillDetail })))
const UdhaarList = lazy(() => import('./screens/Udhaar').then((m) => ({ default: m.UdhaarList })))
const UdhaarCustomer = lazy(() => import('./screens/Udhaar').then((m) => ({ default: m.UdhaarCustomer })))
const Maal = lazy(() => import('./screens/Maal').then((m) => ({ default: m.Maal })))
const Orders = lazy(() => import('./screens/Orders').then((m) => ({ default: m.Orders })))
const OrderDetail = lazy(() => import('./screens/Orders').then((m) => ({ default: m.OrderDetail })))
const MyStore = lazy(() => import('./screens/Orders').then((m) => ({ default: m.MyStore })))
const Hisaab = lazy(() => import('./screens/Hisaab').then((m) => ({ default: m.Hisaab })))
const Galla = lazy(() => import('./screens/Hisaab').then((m) => ({ default: m.Galla })))
const Bags = lazy(() => import('./screens/Extras').then((m) => ({ default: m.Bags })))
const Terms = lazy(() => import('./screens/Extras').then((m) => ({ default: m.Terms })))
const Soon = lazy(() => import('./screens/Extras').then((m) => ({ default: m.Soon })))
const Plans = lazy(() => UI2 ? import('./ui2/Plans').then((m) => ({ default: m.Plans2 })) : import('./screens/Plans').then((m) => ({ default: m.Plans })))
const Wapas = lazy(() => import('./screens/Wapas').then((m) => ({ default: m.Wapas })))
const Poochho = lazy(() => import('./screens/Poochho').then((m) => ({ default: m.Poochho })))
const Receipt = lazy(() => import('./screens/Receipt').then((m) => ({ default: m.Receipt })))
const Suppliers = lazy(() => import('./screens/Receipt').then((m) => ({ default: m.Suppliers })))
const AllReceipts = lazy(() => import('./screens/Receipt').then((m) => ({ default: m.AllReceipts })))
const StockCheck = lazy(() => import('./screens/Briefing').then((m) => ({ default: m.StockCheck })))
const OrderList = lazy(() => import('./screens/plus/Stock').then((m) => ({ default: m.OrderList })))
const AskedList = lazy(() => import('./screens/plus/Stock').then((m) => ({ default: m.AskedList })))
const Damage = lazy(() => import('./screens/plus/Stock').then((m) => ({ default: m.Damage })))
const UndoList = lazy(() => import('./screens/Undo').then((m) => ({ default: m.UndoList })))
const DeadStock = lazy(() => import('./screens/plus/Stock').then((m) => ({ default: m.DeadStock })))
const RateAlerts = lazy(() => import('./screens/plus/Stock').then((m) => ({ default: m.RateAlerts })))
const MonthKhata = lazy(() => import('./screens/plus/Money').then((m) => ({ default: m.MonthKhata })))
const Gullak = lazy(() => import('./screens/plus/Money').then((m) => ({ default: m.Gullak })))
const HomeV2 = lazy(() => UI2 ? import('./ui2/Home').then((m) => ({ default: m.Home2 })) : import('./screens/v2/Home').then((m) => ({ default: m.HomeV2 })))
const Search = lazy(() => import('./ui2/Search').then((m) => ({ default: m.Search })))
const Delivery = lazy(() => import('./screens/Delivery').then((m) => ({ default: m.Delivery })))
const Rider = lazy(() => import('./screens/Rider').then((m) => ({ default: m.Rider })))
const Khabar = lazy(() => import('./ui2/Khabar').then((m) => ({ default: m.Khabar })))
const Aur = lazy(() => import('./ui2/Aur').then((m) => ({ default: m.Aur })))

export default function App() {
  const path = usePath()
  const wait = <main className="screen" />
  if (path.startsWith('/admin')) return DESK ? <Suspense fallback={null}><Desk /></Suspense> : <Suspense fallback={wait}><Admin /><ToastHost /></Suspense>
  if (path.startsWith('/b/')) return <Suspense fallback={wait}><BillPage token={linkId(path)} /></Suspense>
  if (path.startsWith('/k/')) return <Suspense fallback={wait}><BalancePage token={linkId(path)} /></Suspense>
  if (path === '/s' || (path.startsWith('/s/') && !linkId(path))) return <Suspense fallback={wait}><FindShop /></Suspense>
  if (path.startsWith('/s/')) return <Suspense fallback={wait}><StorePage key={path} slug={linkId(path).toLowerCase()} /></Suspense>
  if (path.startsWith('/o/')) return <Suspense fallback={wait}><OrderPage key={path} token={linkId(path)} /></Suspense>
  return <I18nProvider><StoreProvider><Owner path={path} /><ToastHost /><AskHost /></StoreProvider></I18nProvider>
}

const NEEDS_NET = new Set(['/khabar', '/receipt', '/wapas', '/poochho', '/galla', '/orders', '/dukaan', '/plans', '/receipts', '/suppliers', '/check', '/bags', '/hisaab', '/mangwana', '/mangi', '/kharab', '/ruka', '/rate', '/mahina', '/gullak', '/galti', '/delivery'])

function Owner({ path }: { path: string }) {
  const { t } = useT()
  const { session, store, ready, storeMissing } = useStore()
  const [langChosen, setLangChosen] = useState(!!savedLang())
  const online = useOnline()
  // warm the billing screen while the owner looks at Home, so the Bolo tap opens instantly
  useEffect(() => { if (session && !store?.rider) { const f = () => { void import('./screens/Voice'); void import('./lib/shop').then((m) => m.loadShop()).catch(() => {}) }; const g = () => { if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return; void import('./screens/Bills'); void import('./screens/Hisaab'); void import('./screens/Maal'); void import('./screens/Orders'); void import('./screens/Poochho') }
    const id = setTimeout(() => { f(); void import('./screens/Udhaar') }, 1500), id2 = setTimeout(g, 5000); return () => { clearTimeout(id); clearTimeout(id2) } } }, [!!session, !!store?.rider])

  if (!langChosen) return <Language onDone={() => setLangChosen(true)} />
  if (!ready) return <main className="screen"><div style={{ height: 80 }} /><div className="skel" style={{ width: '60%' }} /><div className="gap16" /><div className="skel" style={{ height: 160 }} /></main>
  if (!session) return <Login />
  if (storeMissing || !store) return (
    <main className="screen"><div style={{ height: 60 }} /><div className="err">{t('pausedStore')}</div><div className="gap24" />
      <Tap className="btn quiet" onClick={() => supabase.auth.signOut()}>{t('logout')}</Tap></main>
  )

  // a delivery person's phone: their own deliveries, whatever address was opened
  if (store.rider) return <div className="app"><Suspense fallback={<main className="screen v2" />}><Rider /></Suspense></div>
  return <><OrderBell /><Screens path={path} online={online} /></>
}

/** New orders and messages: the bell and the banner, on whichever screen is open. */
function OrderBell() {
  const { lang } = useT()
  useEffect(() => { pushRefresh(lang).catch(() => {}) }, [lang])
  useOrderCounts() // keeps the count fresh on every screen
  // a push reached this phone while the app is open: look now, not at the next half minute
  useEffect(() => {
    const f = (e: MessageEvent) => { if (e.data?.push) refreshOrders() }
    navigator.serviceWorker?.addEventListener('message', f)
    return () => navigator.serviceWorker?.removeEventListener('message', f)
  }, [])
  return <Banner />
}

function Screens({ path, online }: { path: string; online: boolean }) {
  const wait = <main className="screen v2" />
  // offline: bills and udhaar work; screens that need the server say so instead of failing
  if (!online && (NEEDS_NET.has(path) || path.startsWith('/orders/') || (path === '/bolo' && location.search.includes('manual=stock')))) return <div className="app"><NeedsNet /><BottomBar onMic={() => navigate('/bolo')} /></div>
  if (path === '/') return <Suspense fallback={wait}><HomeV2 /></Suspense>
  if (path === '/bolo') return <Suspense fallback={wait}><Voice key={location.search} /></Suspense>
  if (path === '/receipt') return <Suspense fallback={wait}><Receipt /></Suspense>
  if (path === '/wapas') return <Suspense fallback={wait}><Wapas /></Suspense>
  if (path === '/poochho') return <Suspense fallback={wait}><Poochho /></Suspense>
  const tab = path === '/v1' ? 'home' : path.startsWith('/bill') ? 'bill' : path.startsWith('/maal') ? 'maal' : path.startsWith('/udhaar') ? 'udhaar' : undefined
  const bar = UI2 && tab !== 'udhaar' && tab !== 'maal' ? 'more' : tab
  let screen
  switch (path) {
    case '/v1': screen = <Home />; break // the previous Home, kept but no longer the default
    case '/dhoondo': screen = <Search />; break
    case '/khabar': screen = <Khabar />; break
    case '/aur': screen = <Aur />; break
    case '/settings': screen = <Settings />; break
    case '/bill': screen = <Bills />; break
    case '/maal': screen = <Maal />; break
    case '/udhaar': screen = <UdhaarList />; break
    case '/hisaab': screen = <Hisaab />; break
    case '/galla': screen = <Galla />; break
    case '/orders': screen = <Orders />; break
    case '/dukaan': screen = <MyStore />; break
    case '/delivery': screen = DELIVERY ? <Delivery /> : <HomeV2 />; break
    case '/bags': screen = <Bags />; break
    case '/plans': screen = <Plans />; break
    case '/soon': screen = <Soon />; break
    case '/receipts': screen = <AllReceipts />; break
    case '/suppliers': screen = <Suppliers />; break
    case '/check': screen = <StockCheck />; break
    case '/mangwana': screen = <OrderList />; break
    case '/mangi': screen = <AskedList />; break
    case '/kharab': screen = <Damage />; break
    case '/galti': screen = <UndoList />; break
    case '/ruka': screen = <DeadStock />; break
    case '/rate': screen = <RateAlerts />; break
    case '/mahina': screen = <MonthKhata />; break
    case '/gullak': screen = <Gullak />; break
    case '/terms': screen = <Terms />; break
    default:
      if (path.startsWith('/bill/')) { screen = <BillDetail id={path.slice(6)} />; break }
      if (path.startsWith('/orders/')) { screen = <OrderDetail id={path.slice(8)} />; break }
      if (path.startsWith('/udhaar/')) { screen = <UdhaarCustomer id={path.slice(8)} />; break }
      navigate('/', true); return null
  }
  return (
    <div className="app bar" key={path}>
      {tab !== 'home' && <NetNote />}
      <Suspense fallback={<main className="screen v2" />}>{screen}</Suspense>
      <BottomBar active={bar} onMic={() => navigate('/bolo')} />
    </div>
  )
}
