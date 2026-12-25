import { useEffect, useState } from 'react'
import { rupees, useL, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { visibleInterval } from '../lib/poll'
import { navigate } from '../lib/router'
import { stageOf } from '../lib/orders'
import { Tap, toast } from '../components/ui'
import { Icon } from '../components/Icon'
import { AcceptSheet, COLS, lname, RejectSheet, sumW, useAgo, useOrderMoves, type Order } from '../screens/Orders'
import { Pic } from './ItemArt'
import { pushOn, pushState } from '../lib/push'
import { errorFx, successFx } from '../lib/feedback'

/** Orders waiting for a yes or no, answered right on Home (loaded only when there is one). */
export function HomeOrders({ n }: { n: number }) {
  const { t } = useT()
  const { L } = useL()
  const ago = useAgo()
  const [list, setList] = useState<Order[]>([])
  const [acc, setAcc] = useState<Order | null>(null)
  const [rej, setRej] = useState<Order | null>(null)
  const load = () => { supabase.from('orders').select(COLS).eq('status', 'new').order('created_at').limit(3).then(({ data }) => { if (data) setList(data as unknown as Order[]) }) }
  useEffect(() => visibleInterval(load, 20000), [n])
  const { busy, move, accept } = useOrderMoves(load)
  return (
    <>
      {list.map((o) => { const ls = o.order_lines; return (
        <article key={o.id} className="hm-j">
          <Tap className="hm-jt" onClick={() => navigate('/orders/' + o.id)}>
            <span className="t"><b>{L(`${o.customer_name} ka order`, `${o.customer_name} का ऑर्डर`, `Order from ${o.customer_name}`)}</b><span>{ls.length === 1 ? t('itemsN1') : t('itemsN').replace('{n}', String(ls.length))}, {rupees(sumW(o))}, {ago(o.created_at)}</span></span>
            <span className="hm-ps">{ls.slice(0, 3).map((l) => <Pic key={l.id} i={{ name: lname(l, 'hinglish'), catalog_id: l.items?.catalog_id ?? null }} size={32} />)}</span>
          </Tap>
          <div className="hm-ja">
            <Tap className="btn outline" disabled={busy === o.id} onClick={() => setRej(o)}>{L('Nahi', 'नहीं', 'No')}</Tap>
            <Tap className="btn primary" disabled={busy === o.id} onClick={() => setAcc(o)}><Icon name="tick" size={22} />{L('Haan, denge', 'हाँ, देंगे', 'Yes, accept')}</Tap>
          </div>
        </article>) })}
      <AcceptSheet o={acc} onClose={() => setAcc(null)} onPick={(m) => { const o = acc!; setAcc(null); void accept(o, m) }} />
      <RejectSheet stage={rej && stageOf(rej.status)} onClose={() => setRej(null)} onConfirm={(r) => { const o = rej!; setRej(null); void move(o, 'rejected', r) }} />
    </>
  )
}

/** The online shop is on but this phone stays silent when the app is closed: one press turns the order bell on. */
export function BellAsk() {
  const { L } = useL()
  const { t, lang } = useT()
  const [st, setSt] = useState('')
  useEffect(() => { pushState().then(async (s) => { if (s === 'off' && (await supabase.from('stores').select('online_on').maybeSingle()).data?.online_on) setSt(s) }, () => {}) }, [])
  if (st !== 'off') return null
  return (
    <Tap className="vrow vc need" onClick={() => pushOn(lang).then((s) => { setSt(s); if (s === 'on') { successFx(); toast({ text: L('Ab order aate hi phone bajega', 'अब ऑर्डर आते ही फ़ोन बजेगा', 'Your phone will ring for new orders') }) } }, () => { errorFx(); toast({ text: t('saveFailed') }) })}>
      <i><Icon name="bell" size={24} /></i>
      <span className="t"><b>{L('Order ki ghanti chalu karein', 'ऑर्डर की घंटी चालू करें', 'Turn on the order bell')}</b><span>{L('App band ho tab bhi phone bajega', 'ऐप बंद हो तब भी फ़ोन बजेगा', 'Rings even when the app is closed')}</span></span><Icon name="chev" size={18} />
    </Tap>
  )
}
