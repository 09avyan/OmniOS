import { Done } from '../components/Done'
import { useEffect, useState } from 'react'
import { rupees, useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { loadShop, invalidateShop } from '../lib/shop'
import { parse } from '../voice/parse'
import { fold } from '../voice/normalize'
import { errorFx, successFx } from '../lib/feedback'
import { HomeBtn, LoadError, Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { itemName } from '../components/BillCard'
import { clock, dayWord } from '../lib/when'
import { navigate } from '../lib/router'

type BLine = { id: string; name: string; variant: string | null; qty: number; returned_qty: number; unit: string | null; amount: number; price: number; items?: { catalog_id: string | null; name_hi: string | null } | null }
type RBill = { id: string; total: number; pay: string; created_at: string; customers: { name: string } | null; bill_lines: BLine[] }
const WAPAS = /\b(wapas|vapas|wapis|return|returns|लौटा|लौटाया|वापस)\b/gi

/** Returns ("wapas"): pick the bill, choose how much came back, one tap. Stock, bill total and udhaar follow (database function return_items). */
export function Wapas() {
  const { t, lang } = useT()
  const L = (hi: string, hl: string, en: string) => (lang === 'hi' ? hi : lang === 'en' ? en : hl)
  const nm = (l: BLine) => itemName({ ...l, unit: l.unit ?? '', catalog_id: l.items?.catalog_id, name_hi: l.items?.name_hi }, lang)
  const qs = new URLSearchParams(location.search)
  const billId = qs.get('bill'), said = qs.get('q') ?? ''
  const [bills, setBills] = useState<RBill[] | null>(null)
  const [hint, setHint] = useState<{ customer: string | null; names: string[][]; qtys: (number | null)[] }>({ customer: null, names: [], qtys: [] })
  const [failed, setFailed] = useState(false)
  const [sel, setSel] = useState<RBill | null>(null)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [find, setFind] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ refund: number; pay: string; balance: number | null } | null>(null)

  const load = async () => {
    setFailed(false)
    try {
      let q = supabase.from('bills').select('id,total,pay,created_at,customers(name),bill_lines(id,name,variant,qty,returned_qty,unit,amount,price,items(catalog_id,name_hi))').eq('status', 'saved').order('created_at', { ascending: false })
      q = billId ? q.eq('id', billId) : q.limit(60)
      const { data, error } = await q
      if (error) throw error
      const list = ((data ?? []) as unknown as RBill[]).map((b) => ({ ...b, total: +b.total, bill_lines: b.bill_lines.map((l) => ({ ...l, qty: +l.qty, returned_qty: +l.returned_qty, amount: +l.amount, price: +l.price })) }))
      let h = { customer: null as string | null, names: [] as string[][], qtys: [] as (number | null)[] }
      if (said && !billId) {
        const shop = await loadShop()
        await shop.uniReady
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
  const want = fold(find), num = find.replace(/[^\d]/g, '')
  const shown = !bills ? [] : !find.trim() ? rank(bills, hint).slice(0, 15).map((x) => x.b)
    : bills.filter((b) => (want && fold(b.customers?.name ?? '').includes(want)) || (want.length >= 2 && b.bill_lines.some((l) => fold(l.name + ' ' + nm(l)).includes(want))) || (num && num === find.trim().replace(/^₹\s*/, '') && String(Math.round(b.total)).startsWith(num)))
  const step = (l: BLine) => (l.unit === 'kg' || l.unit === 'l' ? 0.25 : 1)
  const refund = sel ? sel.bill_lines.reduce((a, l) => a + Math.round((qty[l.id] ?? 0) * (l.qty > 0 ? l.amount / l.qty : 0)), 0) : 0

  async function save() {
    if (!sel || busy || refund <= 0) return
    setBusy(true)
    const lines = sel.bill_lines.filter((l) => (qty[l.id] ?? 0) > 0).map((l) => ({ line_id: l.id, qty: qty[l.id] }))
    const { data, error } = await supabase.rpc('return_items', { p: { bill_id: sel.id, lines } })
    setBusy(false)
    if (error) { errorFx(); toast({ text: L('सेव नहीं हुआ, फिर कोशिश करें', 'Save nahi hua, dobara try karein', 'Could not save, try again') }); return }
    successFx(); invalidateShop()
    const r = data as { refund: number; pay: string; balance: number | null }
    setDone({ refund: +r.refund, pay: r.pay, balance: r.balance == null ? null : +r.balance })
  }

  if (done) return (
    <main className="screen v2 has-foot">
      <TopBar title={L('वापसी हो गई', 'Wapas ho gaya', 'Return saved')} />
      <Done title={L('वापसी हो गई', 'Wapas ho gaya', 'Return saved')} big={rupees(done.refund)}
        sub={done.pay === 'udhaar' ? L(`उधार ₹${Math.round(done.refund)} कम हुआ${done.balance != null ? `, बाकी ${rupees(done.balance)}` : ''}`, `Udhaar ₹${Math.round(done.refund)} kam hua${done.balance != null ? `, baaki ${rupees(done.balance)}` : ''}`, `Udhaar reduced by ₹${Math.round(done.refund)}${done.balance != null ? `, due ${rupees(done.balance)}` : ''}`)
          : L('ग्राहक को यह रकम वापस दें', 'Grahak ko yeh paisa wapas dein', 'Hand this amount back to the customer')}
        rows={(sel?.bill_lines ?? []).filter((l) => (qty[l.id] ?? 0) > 0).map((l) => [l.name, `${qty[l.id]}`])} />
      <div className="vfoot"><HomeBtn className="primary" /></div>
    </main>
  )
  return (
    <main className="screen v2 has-foot">
      <TopBar back="/bill" title={L('वापसी', 'Wapas', 'Return')} />
      {failed ? <LoadError onRetry={() => { setBills(null); load() }} /> : !bills ? <div className="vc">{[0, 1, 2, 3].map((k) => <div key={k} className="vrow"><span className="t"><i className="vsk" style={{ width: 150, height: 20 }} /><i className="vsk" style={{ width: 220, height: 18, marginTop: 6 }} /></span><i className="vsk" style={{ width: 56, height: 20 }} /></div>)}</div>
        : !sel && !bills.length ? <div className="vempty"><h2>{L('अभी कोई बिल नहीं', 'Abhi koi bill nahi', 'No bills yet')}</h2><p>{L('बिल बनने के बाद सामान यहाँ से वापस लें।', 'Bill banne ke baad saaman yahan se wapas lein.', 'Once a bill is made, take items back from here.')}</p></div>
        : !sel ? (
          <>
            <p className="vlab" style={{ margin: '0 4px 12px' }}>{L('कौन सा बिल?', 'Kaunsa bill?', 'Which bill?')}</p>
            <div className="pl-find"><label className="pl-search"><Icon name="search" size={22} /><input type="search" enterKeyHint="search" placeholder={L('नाम, सामान या बिल की रकम', 'Naam, saaman ya bill ki rakam', 'Name, item or bill amount')} aria-label={L('बिल ढूँढें', 'Bill dhoondhein', 'Find a bill')} value={find} onChange={(e) => setFind(e.target.value)} /></label></div>
            {shown.length === 0 && <div className="vempty"><h2>{t('noMatch')}</h2><p>{L('यहाँ पिछले 60 बिल दिखते हैं। पुराना बिल हो तो बिल की लिस्ट से खोलें।', 'Yahan pichhle 60 bill dikhte hain. Purana bill ho to bill ki list se kholein.', 'Only the last 60 bills are here. Open an older one from the bills list.')}</p><Tap className="btn outline pl-one" onClick={() => navigate('/bill')}><Icon name="bill" size={22} />{L('सभी बिल देखें', 'Sabhi bill dekhein', 'See all bills')}</Tap></div>}
            <div className="vc">{shown.map((b) => (
              <Tap key={b.id} className="vrow" onClick={() => pick(b)}>
                <span className="t"><b>{b.customers?.name ?? t('walkInShort')}</b><span>{dayWord(b.created_at, lang)}, {clock(b.created_at)}, {b.bill_lines.slice(0, 2).map(nm).join(', ')}</span></span>
                <span className="a">{rupees(b.total)}</span>
              </Tap>))}</div>
          </>
        ) : (
          <>
            <div className="pl-hero">
              <div className="vlab">{sel.customers?.name ?? t('walkInShort')}, {dayWord(sel.created_at, lang)}, {clock(sel.created_at)}, {sel.pay === 'udhaar' ? L('उधार', 'Udhaar', 'Udhaar') : sel.pay === 'upi' ? 'UPI' : t('payCash')}, {rupees(sel.total)}</div>
              <div className="vbig">{rupees(refund)}</div>
              <div className="vlab">{sel.pay === 'udhaar' ? L('उधार इतना कम होगा', 'Udhaar itna kam hoga', 'The udhaar balance will drop by this') : L('ग्राहक को यह रकम वापस दें', 'Grahak ko yeh paisa wapas dein', 'Hand this amount back to the customer')}</div>
            </div>
            <p className="vlab" style={{ margin: '0 4px 8px' }}>{L('जो सामान वापस आया, उसके आगे गिनती चुनें:', 'Jo saaman wapas aaya, uske aage kitna wapas, chunein:', 'For each item that came back, choose how much:')}</p>
            <div className="vstack">{sel.bill_lines.map((l) => {
              const left = l.qty - l.returned_qty, v = qty[l.id] ?? 0, st = step(l), per = l.qty > 0 ? l.amount / l.qty : 0
              return (
                <div key={l.id} className="vc" style={{ padding: 16, opacity: left <= 0 ? 0.55 : 1, boxShadow: v > 0 ? 'inset 0 0 0 2px var(--ink)' : undefined }}>
                  <b style={{ font: '700 20px/28px var(--font)' }}>{nm(l)}</b>
                  <div className="vlab">{L('बिल में', 'Bill mein', 'On the bill')}: {+l.qty.toFixed(3)} {l.unit ?? ''}, {rupees(per)} {L('प्रति', 'per', 'per')} {l.unit ?? L('पीस', 'piece', 'piece')}{l.returned_qty > 0 ? `, ${L('पहले वापस', 'pehle wapas', 'already returned')}: ${+l.returned_qty.toFixed(3)}` : ''}</div>
                  {left > 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
                      <span className="vlab" style={{ flex: 1, minWidth: 90 }}>{L('अब वापस', 'Ab wapas', 'Returning now')}</span>
                      <div className="vqty">
                        <Tap aria-label="minus" onClick={() => setQty({ ...qty, [l.id]: Math.max(0, +(v - st).toFixed(3)) })}><Icon name="minus" size={22} /></Tap>
                        <span className="qv" style={{ minWidth: 64, textAlign: 'center', font: '700 22px/1 var(--font)' }}>{+v.toFixed(3)}<small style={{ font: '500 14px/1 var(--font)', marginLeft: 4 }}>{l.unit ?? ''}</small></span>
                        <Tap aria-label="plus" onClick={() => setQty({ ...qty, [l.id]: Math.min(left, +(v + st).toFixed(3)) })}><Icon name="plus" size={22} /></Tap>
                      </div>
                      <Tap className="btn outline s" style={{ width: 'auto', padding: '0 14px' }} onClick={() => setQty({ ...qty, [l.id]: left })}>{L('सब', 'Sab', 'All')}</Tap>
                    </div>
                  ) : <p className="vlab" style={{ marginTop: 8 }}>{L('यह पूरा वापस हो चुका', 'Yeh poora wapas ho chuka', 'Already fully returned')}</p>}
                  {v > 0 && <p style={{ marginTop: 8, font: '700 18px/24px var(--font)' }}>{+v.toFixed(3)} × {rupees(per)} = {rupees(Math.round(v * per))}</p>}
                </div>)
            })}</div>
            {!billId && <Tap className="ulink" style={{ marginTop: 12 }} onClick={() => setSel(null)}>{L('दूसरा बिल चुनें', 'Doosra bill chunein', 'Choose another bill')}</Tap>}
          </>
        )}
      {sel && <div className="vfoot"><div className="vgrid2 w"><HomeBtn />
        <Tap className="btn primary" disabled={refund <= 0 || busy} onClick={save}><Icon name="tick" size={22} stroke={2.6} />{refund > 0 ? L('वापस करें', 'Wapas karein', 'Return') : L('कितना वापस?', 'Kitna wapas?', 'How much?')}</Tap></div></div>}
    </main>
  )
}
