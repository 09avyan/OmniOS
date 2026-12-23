import { useEffect, useState } from 'react'
import { rupees, useL, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { visibleInterval } from '../lib/poll'
import { navigate } from '../lib/router'
import { orderCode, stageOf } from '../lib/orders'
import { Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { AcceptSheet, COLS, lname, RejectSheet, sumW, useAgo, useOrderMoves, type Order } from '../screens/Orders'

/** Orders waiting for a yes or no, answered right on Home (loaded only when there is one). */
export function HomeOrders({ n }: { n: number }) {
  const { t, lang } = useT()
  const { L } = useL()
  const ago = useAgo()
  const [list, setList] = useState<Order[]>([])
  const [acc, setAcc] = useState<Order | null>(null)
  const [rej, setRej] = useState<Order | null>(null)
  const load = () => { supabase.from('orders').select(COLS).eq('status', 'new').order('created_at').limit(3).then(({ data }) => { if (data) setList(data as unknown as Order[]) }) }
  useEffect(() => visibleInterval(load, 20000), [n])
  const { busy, move, accept } = useOrderMoves(load)
  if (!list.length) return null
  return (
    <section>
      <header className="hm-h"><h2>{L('Naye order', 'नए ऑर्डर', 'New orders')}</h2><Tap onClick={() => navigate('/orders')}>{L('Sab', 'सब', 'All')}<Icon name="chev" size={18} /></Tap></header>
      <div className="od-list">{list.map((o) => { const ls = o.order_lines; return (
        <article key={o.id} className="od-card hm-o">
          <Tap className="od-main" onClick={() => navigate('/orders/' + o.id)}>
            <span className="od-who"><b>{o.customer_name}</b><span>{ago(o.created_at)}</span></span>
            <span className="od-items">#{orderCode(o.token)}: {ls.slice(0, 2).map((l) => lname(l, lang)).join(', ')}{ls.length > 2 ? ` +${ls.length - 2}` : ''}</span>
            <span className="od-ft"><span className="od-amt">{rupees(sumW(o))}</span></span>
          </Tap>
          <div className="od-acts">
            <Tap className="btn outline s" disabled={busy === o.id} onClick={() => setRej(o)}>{t('reject')}</Tap>
            <Tap className="btn primary s" disabled={busy === o.id} onClick={() => setAcc(o)}><Icon name="tick" size={22} />{t('accept')}</Tap>
          </div>
        </article>) })}</div>
      <AcceptSheet o={acc} onClose={() => setAcc(null)} onPick={(m) => { const o = acc!; setAcc(null); void accept(o, m) }} />
      <RejectSheet stage={rej && stageOf(rej.status)} onClose={() => setRej(null)} onConfirm={(r) => { const o = rej!; setRej(null); void move(o, 'rejected', r) }} />
    </section>
  )
}
