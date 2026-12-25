import { lazy, Suspense } from 'react'
import { DESK, linkId, usePath } from './lib/router'
const Admin = lazy(() => import('./screens/Admin').then((m) => ({ default: m.Admin })))
const Desk = lazy(() => import('./screens/desk/Desk').then((m) => ({ default: m.Desk })))
const BalancePage = lazy(() => import('./screens/Balance').then((m) => ({ default: m.BalancePage })))
const StorePage = lazy(() => import('./screens/Store').then((m) => ({ default: m.StorePage })))
const FindShop = lazy(() => import('./screens/FindShop').then((m) => ({ default: m.FindShop })))
const OrderPage = lazy(() => import('./screens/OrderStatus').then((m) => ({ default: m.OrderPage })))
const BillPage = lazy(() => import('./screens/BillPage').then((m) => ({ default: m.BillPage })))
const Toasts = lazy(() => import('./components/ui').then((m) => ({ default: m.ToastHost })))
const OwnerApp = lazy(() => import('./OwnerApp'))

export default function App() {
  const path = usePath()
  const wait = <main className="screen" />
  if (path.startsWith('/admin')) return DESK ? <Suspense fallback={null}><Desk /></Suspense> : <Suspense fallback={wait}><Admin /><Toasts /></Suspense>
  if (path.startsWith('/b/')) return <Suspense fallback={wait}><BillPage token={linkId(path)} /></Suspense>
  if (path.startsWith('/k/')) return <Suspense fallback={wait}><BalancePage token={linkId(path)} /></Suspense>
  if (path === '/s' || (path.startsWith('/s/') && !linkId(path))) return <Suspense fallback={wait}><FindShop /></Suspense>
  if (path.startsWith('/s/')) return <Suspense fallback={wait}><StorePage key={path} slug={linkId(path).toLowerCase()} /></Suspense>
  if (path.startsWith('/o/')) return <Suspense fallback={wait}><OrderPage key={path} token={linkId(path)} /></Suspense>
  return <Suspense fallback={wait}><OwnerApp path={path} /></Suspense>
}
