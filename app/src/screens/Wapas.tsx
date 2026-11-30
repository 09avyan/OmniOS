import { useEffect, useState } from 'react'
import { rupees, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { loadShop, invalidateShop } from '../lib/shop'
import { parse } from '../voice/parse'
import { fold } from '../voice/normalize'
import { errorFx, successFx } from '../lib/feedback'
import { HomeBtn, LoadError, Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'

type BLine = { id: string; name: string; variant: string | null; qty: number; returned_qty: number; unit: string | null; amount: number; price: number }
type RBill = { id: string; total: number; pay: string; created_at: string; customers: { name: string } | null; bill_lines: BLine[] }
const WAPAS = /\b(wapas|vapas|wapis|return|returns|लौटा|लौटाया|वापस)\b/gi

/** Returns ("wapas"): pick the bill, choose how much came back, one tap. Stock, bill total and udhaar follow (database function return_items). */
export function Wapas() {
  const { lang } = useT()
  const L = (hi: string, hl: string, en: string) => (lang === 'hi' ? hi : lang === 'en' ? en : hl)
  const qs = new URLSearchParams(location.search)
  const billId = qs.get('bill'), said = qs.get('q') ?? ''
  const [bills, setBills] = useState<RBill[] | null>(null)
  const [hint, setHint] = useState<{ customer: string | null; names: string[][]; qtys: (number | null)[] }>({ customer: null, names: [], qtys: [] })
  const [failed, setFailed] = useState(false)
  const [sel, setSel] = useState<RBill | null>(null)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ refund: number; pay: string; balance: number | null } | null>(null)

  const load = async () => {
    setFailed(false)
    try {
      let q = supabase.from('bills').select('id,total,pay,created_at,customers(name),bill_lines(id,name,variant,qty,returned_qty,unit,amount,price)').eq('status', 'saved').order('created_at', { ascending: false })
      q = billId ? q.eq('id', billId) : q.limit(60)
      const { data, error } = await q
      if (error) throw error
      const list = ((data ?? []) as unknown as RBill[]).map((b) => ({ ...b, total: +b.total, bill_lines: b.bill_lines.map((l) => ({ ...l, qty: +l.qty, returned_qty: +l.returned_qty, amount: +l.amount, price: +l.price })) }))
      let h = { customer: null as string | null, names: [] as string[][], qtys: [] as (number | null)[] }
      if (said && !billId) {
        const shop = await loadShop()
        const p = parse(said.replace(WAPAS, ' '), shop.index, shop.customers.map((c) => c.name))
        h = { customer: p.customer, names: p.items.map((i) => i.candidates.slice(0, 2).flatMap((c) => [c.item.hinglish, c.item.en, (c.item as { shop?: { name?: string } }).shop?.name].filter(Boolean) as string[])), qtys: p.items.map((i) => i.qty) }
      }
      setHint(h); setBills(list)
      if (billId && list[0]) pick(list[0], h)
      else if (said) { const best = rank(list, h)[0]; if (best && best.score > 0) pick(best.b, h) }
    } catch { setFailed(true) }
  }
  useEffect(() => { load() }, [])

  const lineHit = (l: BLine, names: string[]) => names.some((n) => { const a = fold(l.name + ' ' + (l.variant ?? '')), b = fold(n); return b.length >= 3 && (a.includes(b) || b.includes(fold(l.name))) })
  function rank(list: RBill[], h: typeof hint) {
    return list.map((b) => ({ b, score: (h.customer && b.customers && fold(b.customers.name).includes(fold(h.customer)) ? 3 : 0) + h.names.filter((ns) => b.bill_lines.some((l) => l.qty - l.returned_qty > 0 && lineHit(l, ns))).length * 2 })).sort((x, y) => y.score - x.score)
  }
  function pick(b: RBill, h = hint) {
    const init: Record<string, number> = {}
    for (const l of b.bill_lines) {
      const left = l.qty - l.returned_qty
      const i = h.names.findIndex((ns) => lineHit(l, ns))
      init[l.id] = left > 0 && i >= 0 ? Math.min(left, h.qtys[i] ?? left) : 0
    }
    setQty(init); setSel(b)
  }
  const step = (l: BLine) => (l.unit === 'kg' || l.unit === 'l' ? 0.25 : 1)
  const refund = sel ? sel.bill_lines.reduce((a, l) => a + (qty[l.id] ?? 0) * (l.qty > 0 ? l.amount / l.qty : 0), 0) : 0

  async function save() {
    if (!sel || busy || refund <= 0) return
    setBusy(true)
    const lines = sel.bill_lines.filter((l) => (qty[l.id] ?? 0) > 0).map((l) => ({ line_id: l.id, qty: qty[l.id] }))
    const { data, error } = await supabase.rpc('return_items', { p: { bill_id: sel.id, lines } })
    setBusy(false)
    if (error) { errorFx(); toast({ text: L('सेव नहीं हुआ, फिर कोशिश करें', 'Save nahi hua, dobara try karo', 'Could not save, try again') }); return }
    successFx(); invalidateShop()
    const r = data as { refund: number; pay: string; balance: number | null }
    setDone({ refund: +r.refund, pay: r.pay, balance: r.balance == null ? null : +r.balance })
  }

  if (done) return (
    <main className="screen v2 has-foot">
      <TopBar title={L('वापसी हो गई', 'Wapas ho gaya', 'Return saved')} />
      <div className="vempty"><Icon name="tick" size={56} stroke={2.6} /><h2>{rupees(done.refund)}</h2>
        <p>{done.pay === 'udhaar' ? L(`उधार ₹${Math.round(done.refund)} कम हुआ${done.balance != null ? ` · बाकी ${rupees(done.balance)}` : ''}`, `Udhaar ₹${Math.round(done.refund)} kam hua${done.balance != null ? ` · baaki ${rupees(done.balance)}` : ''}`, `Udhaar reduced by ₹${Math.round(done.refund)}${done.balance != null ? ` · due ${rupees(done.balance)}` : ''}`)
          : L('ग्राहक को यह रकम वापस दें', 'Grahak ko yeh paisa wapas do', 'Hand this amount back to the customer')}</p></div>
      <div className="vfoot"><HomeBtn className="primary" /></div>
    </main>
  )
  return (
    <main className="screen v2 has-foot">
      <TopBar back="/bill" title={L('वापसी', 'Wapas', 'Return')} />
      {failed ? <LoadError onRetry={() => { setBills(null); load() }} /> : !bills ? <div className="vc">{[0, 1, 2].map((k) => <div key={k} className="vrow"><i className="vsk" style={{ width: 150, height: 22 }} /></div>)}</div>
        : !sel ? (
          <>
            <p className="vlab" style={{ margin: '0 4px 12px' }}>{L('कौन सा बिल?', 'Kaunsa bill?', 'Which bill?')}</p>
            <div className="vc">{rank(bills, hint).slice(0, 15).map(({ b }) => (
              <Tap key={b.id} className="vrow" onClick={() => pick(b)}>
                <span className="t"><b>{b.customers?.name ?? 'Walk-in'}</b><span>{new Date(b.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} · {b.bill_lines.map((l) => l.name).slice(0, 2).join(', ')}</span></span>
                <span className="a">{rupees(b.total)}</span>
              </Tap>))}</div>
          </>
        ) : (
          <>
            <p className="vlab" style={{ margin: '0 4px 12px' }}>{sel.customers?.name ?? 'Walk-in'} · {rupees(sel.total)} · {sel.pay === 'udhaar' ? L('उधार', 'Udhaar', 'Udhaar') : sel.pay === 'upi' ? 'UPI' : 'Cash'}</p>
            <div className="vc">{sel.bill_lines.map((l) => {
              const left = l.qty - l.returned_qty, v = qty[l.id] ?? 0, st = step(l)
              return (
                <div key={l.id} className="vrow" style={{ minHeight: 72, opacity: left <= 0 ? 0.5 : 1 }}>
                  <span className="t"><b>{l.name}{l.variant ? ` ${l.variant}` : ''}</b><span>{left > 0 ? `${+left.toFixed(3)} ${l.unit ?? ''} ${L('बाकी', 'bacha', 'left')}` : L('पूरा वापस', 'Poora wapas', 'Fully returned')}</span></span>
                  {left > 0 && <div className="vqty">
                    <Tap aria-label="minus" onClick={() => setQty({ ...qty, [l.id]: Math.max(0, +(v - st).toFixed(3)) })}><Icon name="minus" size={22} /></Tap>
                    <span className="qv" style={{ minWidth: 56, textAlign: 'center', font: '700 20px/1 var(--font)' }}>{+v.toFixed(3)}</span>
                    <Tap aria-label="plus" onClick={() => setQty({ ...qty, [l.id]: Math.min(left, +(v + st).toFixed(3)) })}><Icon name="plus" size={22} /></Tap>
                  </div>}
                </div>)
            })}</div>
            {!billId && <Tap className="ulink" style={{ marginTop: 12 }} onClick={() => setSel(null)}>{L('दूसरा बिल चुनें', 'Doosra bill chuno', 'Choose another bill')}</Tap>}
          </>
        )}
      {sel && <div className="vfoot"><div className="vgrid2 w"><HomeBtn />
        <Tap className="btn primary" disabled={refund <= 0 || busy} onClick={save}><Icon name="tick" size={22} stroke={2.6} />{refund > 0 ? `${L('वापस', 'Wapas', 'Return')} ${rupees(refund)}` : L('कितना वापस?', 'Kitna wapas?', 'How much?')}</Tap></div></div>}
    </main>
  )
}
