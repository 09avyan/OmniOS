import { lazy, Suspense, useState } from 'react'
import { Icon } from '../components/Icon'
import { ShopMark } from '../components/ShopMark'
import { Tap, TopBar } from '../components/ui'
import { trialLeft, usePlan } from '../lib/plan'
import { navigate } from '../lib/router'
import { useStore } from '../lib/store'
import { useL } from '../screens/plus/common'
import { useHome } from './homeData'
import { useJobs } from './jobs'
import { PlanStrip } from './PlanStrip'
import { Rows } from './Tiles'

const UpiSheet = lazy(() => import('../components/UpiSheet').then((m) => ({ default: m.UpiSheet })))

/** Every job of the shop, a card for each group and a line for each job with what is going on there today; the shop, its QR and help on top. */
export function Aur() {
  const { L } = useL()
  const { store } = useStore()
  const { plan: p } = usePlan()
  const { h, low } = useHome()
  const [qr, setQr] = useState(false)
  const left = trialLeft(p)
  return (
    <main className="screen v2 has-bar aur">
      <TopBar title={L('Aur', 'और', 'More')} />
      <section className="au-shop">
        <Tap className="au-id" onClick={() => navigate('/settings')}><ShopMark store={store} /><span className="t"><b>{store?.name}</b><span>{[store?.owner_name, p && (left != null ? L(`Free hafta, ${left} din`, `फ़्री हफ़्ता, ${left} दिन`, `Free week, ${left} days`) : `${p.name} plan`)].filter(Boolean).join(', ')}</span></span><Icon name="gear" size={26} /></Tap>
        <div>
          <Tap onClick={() => setQr(true)}><Icon name="qr" size={24} />{L('Mera QR', 'मेरा QR', 'My QR')}</Tap>
          <Tap onClick={() => navigate('/khabar')}><Icon name="bell" size={24} />{L('Khabar', 'ख़बर', 'Alerts')}</Tap>
          {p?.contact?.phone && <a href={`tel:${p.contact.phone}`}><Icon name="phone" size={24} />{L('Madad', 'मदद', 'Help')}</a>}
        </div>
      </section>
      {useJobs(h, low).map(([w, rows], i) => (
        <section key={w} aria-label={w}>
          {i === 1 && <PlanStrip />}
          <h2 className="pl-sec">{w}</h2>
          <Rows list={rows} />
        </section>
      ))}
      {qr && <Suspense fallback={null}><UpiSheet upi={store?.upi_id ?? null} name={store?.name ?? ''} onClose={() => setQr(false)} /></Suspense>}
    </main>
  )
}
