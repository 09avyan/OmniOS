import { setMark } from '../../lib/marks'
import { useMemo, useState } from 'react'
import { rupees } from '../../lib/i18n'
import { useStore } from '../../lib/store'
import { supabase } from '../../lib/supabase'
import { invalidateShop } from '../../lib/shop'
import { navigate } from '../../lib/router'
import { errorFx, successFx } from '../../lib/feedback'
import { askText, Tap, toast } from '../../components/ui'
import { NumberSheet } from '../../components/Pad'
import { Icon } from '../../components/Icon'
import { daysSince, ItemCatcher, payloadOf, qtyText, rsPaise, run, saidParam, ToolPage, useL, useTool, waTo, type Caught, type Say } from './common'

// Pilot Plus tools about goods: order list, asked-for list, expired/damaged goods, stock not selling, rate changes. Data: migration 0041.

type Sup = { id: string; name: string; phone: string | null } | null
const nameIn = (x: { name: string; name_hi?: string | null }, lang: string) => (lang === 'hi' && x.name_hi) || x.name
/** Group rows by supplier, the ones without a supplier last. */
function bySupplier<R extends { supplier: Sup }>(rows: R[]): { sup: Sup; rows: R[] }[] {
  const m = new Map<string, { sup: Sup; rows: R[] }>()
  for (const r of rows) { const k = r.supplier?.id ?? ''; const g = m.get(k); if (g) g.rows.push(r); else m.set(k, { sup: r.supplier ?? null, rows: [r] }) }
  return [...m.values()].sort((a, b) => Number(!a.sup) - Number(!b.sup))
}
/** Ask once for a supplier's WhatsApp number; it is kept for next time. */
async function phoneFor(sup: Sup, L: Say): Promise<string | null> {
  if (!sup || sup.phone) return sup?.phone ?? null
  const v = await askText({ title: L(`${sup.name} ka WhatsApp number`, `${sup.name} का WhatsApp नंबर`, `WhatsApp number of ${sup.name}`), mode: 'tel', placeholder: '98xxxxxxxx' })
  if (!v) return null
  const { ok } = await run('supplier_phone', { p_supplier: sup.id, p_phone: v }, L)
  return ok ? v : null
}

// ---------- order list ----------
type Ord = { id: string | null; name: string; name_hi: string | null; unit: string; stock: number | null; qty: number; asked: boolean; n: number; supplier: Sup }
type Edits = { day: string; qty: Record<string, number>; gone: string[]; add: Caught[]; sent: string[] }
const EDITS = 'omni-order-edits'
const todayKey = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10)
const readEdits = (): Edits => { try { const e = JSON.parse(localStorage.getItem(EDITS) ?? 'null') as Edits | null; if (e?.day === todayKey()) return e } catch { /* start clean */ } return { day: todayKey(), qty: {}, gone: [], add: [], sent: [] } }

/** What was sent to a supplier leaves Home's "to do" list for four days. */
const sentOff = (rows: Ord[]) => rows.forEach((r) => { if (r.id) setMark('ordered', r.id) })

export function OrderList() {
  const { L, lang } = useL()
  const { store } = useStore()
  const data = useTool<Ord[]>('order_list', 'order_list')
  // changes stay for the day on this phone: opening WhatsApp and coming back must not lose them
  const [ed, setEd] = useState(readEdits)
  const [pad, setPad] = useState<Ord | null>(null)
  const edit = (p: Partial<Edits>) => setEd((e) => { const x = { ...e, ...p }; try { localStorage.setItem(EDITS, JSON.stringify(x)) } catch { /* full */ } return x })
  const key = (r: Ord) => r.id ?? r.name.toLowerCase()
  return (
    <ToolPage feature="order_list" data={data}>{(rows) => {
      const extra: Ord[] = ed.add.map((c) => ({ id: c.item_id, name: c.name, name_hi: c.name_hi, unit: c.unit, stock: null, qty: c.qty, asked: false, n: 0, supplier: null }))
      const all = [...rows, ...extra.filter((x) => !rows.some((r) => key(r) === key(x)))].filter((r) => !ed.gone.includes(key(r))).map((r) => ({ ...r, qty: ed.qty[key(r)] ?? +r.qty }))
      const groups = bySupplier(all)
      const text = (g: { rows: Ord[] }) => `${store?.name ?? ''}\n${L('Yeh saaman bhej dijiye:', 'यह सामान भेज दीजिए:', 'Please send:')}\n${g.rows.map((r, i) => `${i + 1}. ${nameIn(r, lang)} - ${qtyText(r.qty, r.unit === 'pc' ? null : r.unit)}`).join('\n')}`
      return (
        <div className="vstack">
          {!all.length && <div className="vempty"><Icon name="tick" size={48} stroke={2.4} /><h2>{L('Abhi kuch mangwana nahi', 'अभी कुछ मँगवाना नहीं', 'Nothing to order now')}</h2><p>{L('Jo khatam hone lagega, yahan khud aa jayega.', 'जो ख़त्म होने लगेगा, यहाँ ख़ुद आ जाएगा।', 'Items show up here on their own as they run out.')}</p></div>}
          {groups.map((g) => {
            const gk = g.sup?.id ?? 'none', sent = ed.sent.includes(gk)
            return (
              <section key={gk} className="vc">
                <div className="pt-gh"><Icon name="truck" size={24} /><h2>{g.sup?.name ?? L('Supplier abhi pata nahi', 'सप्लायर अभी पता नहीं', 'Supplier not known yet')}</h2>{sent && <span className="vchip ok"><Icon name="tick" size={20} stroke={3} />{L('Bheja', 'भेजा', 'Sent')}</span>}</div>
                {g.rows.map((r) => (
                  <div key={key(r)} className="pt-row">
                    <span className="t"><b>{nameIn(r, lang)}</b><span>{r.asked ? L(`${r.n} baar maanga gaya`, `${r.n} बार माँगा गया`, `Asked for ${r.n} ${r.n === 1 ? 'time' : 'times'}`) : r.stock == null ? L('Aapne joda', 'आपने जोड़ा', 'You added this') : r.stock <= 0 ? L('Khatam', 'ख़त्म', 'Out of stock') : L(`${qtyText(r.stock, r.unit)} bacha`, `${qtyText(r.stock, r.unit)} बचा`, `${qtyText(r.stock, r.unit)} left`)}</span></span>
                    <Tap className="btn outline s" onClick={() => setPad(r)}>{qtyText(r.qty, r.unit) + (r.unit === 'pc' ? L(' nag', ' नग', ' pc') : '')}</Tap>
                    <Tap className="ib" aria-label={L('Hatayein', 'हटाएँ', 'Remove')} onClick={() => edit({ gone: [...ed.gone, key(r)] })}><Icon name="x" size={22} /></Tap>
                  </div>
                ))}
                <div className="pt-act"><Tap className="btn wa" onClick={async () => {
                  // the tab opens inside the tap itself when the number is known, or the phone blocks it
                  if (g.sup && !g.sup.phone) { const ph = await phoneFor(g.sup, L); if (ph) { sentOff(g.rows); edit({ sent: [...ed.sent, gk] }); data.load(); location.href = waTo(ph, text(g)) } return }
                  sentOff(g.rows); edit({ sent: [...ed.sent, gk] }); window.open(waTo(g.sup?.phone, text(g)), '_blank', 'noreferrer')
                }}><Icon name="wa" size={24} />{sent ? L('Dobara bhejein', 'दोबारा भेजें', 'Send again') : L('WhatsApp par bhejein', 'WhatsApp पर भेजें', 'Send on WhatsApp')}</Tap></div>
              </section>
            )
          })}
          <h2 className="pl-sec">{L('Aur kuch jodna hai?', 'और कुछ जोड़ना है?', 'Add something else?')}</h2>
          <ItemCatcher withQty first={saidParam()} eg={L('Jaise: “10 Parle-G, 5 kilo besan”', 'जैसे: “10 पारले-जी, 5 किलो बेसन”', 'Like: “10 Parle-G, 5 kilo besan”')} saveLabel={(k) => L(`List mein jodein, ${k}`, `लिस्ट में जोड़ें, ${k}`, `Add to the list, ${k}`)}
            onSave={async (c) => { edit({ add: [...ed.add, ...c], gone: ed.gone.filter((g) => !c.some((x) => (x.item_id ?? x.name.toLowerCase()) === g)) }); successFx(); return true }} />
          {ed.gone.length > 0 && <Tap className="btn quiet" onClick={() => edit({ gone: [], qty: {} })}><Icon name="undo" size={22} />{L('Hataya hua wapas layein', 'हटाया हुआ वापस लाएँ', 'Bring back removed items')}</Tap>}
          <NumberSheet open={!!pad} title={pad ? nameIn(pad, lang) : ''} initial={pad?.qty ?? null} unit={pad && pad.unit !== 'pc' ? pad.unit : undefined} onClose={() => setPad(null)} onDone={(q) => edit({ qty: { ...ed.qty, [key(pad!)]: q } })} />
        </div>
      )
    }}</ToolPage>
  )
}

// ---------- asked for, but not in the shop ----------
type Ask = { name: string; name_hi: string | null; n: number; week: number; last_at: string }
export function AskedList() {
  const { L, lang } = useL()
  const data = useTool<Ask[]>('asked_list', 'asked_list')
  return (
    <ToolPage feature="asked_list" data={data}>{(rows) => {
      const week = rows.filter((r) => r.week > 0)
      return (
        <div className="vstack">
          <ItemCatcher first={saidParam()} eg={L('Jaise: “Oreo manga tha, nahi tha”', 'जैसे: “ओरियो माँगा था, नहीं था”', 'Like: “Oreo manga tha, nahi tha”')} saveLabel={(k) => L(`Likh lo, ${k}`, `लिख लो, ${k}`, `Note it down, ${k}`)}
            onSave={async (c) => { const { ok } = await run('asked_add', { p: payloadOf(c) }, L); if (ok) data.load(); return ok }} />
          {rows.length > 0 && <>
            <div className="vc pt-sum"><span className="vlab">{L('Is hafte', 'इस हफ़्ते', 'This week')}</span><b className="vmid">{L(`${week.length} ${week.length === 1 ? 'cheez' : 'cheezein'} maangi gayi`, week.length === 1 ? '1 चीज़ माँगी गई' : `${week.length} चीज़ें माँगी गईं`, `${week.length} ${week.length === 1 ? 'thing' : 'things'} asked for`)}</b>{week[0] && <span className="vlab">{L(`Sabse zyada: ${week.reduce((a, b) => (b.week > a.week ? b : a)).name}`, `सबसे ज़्यादा: ${nameIn(week.reduce((a, b) => (b.week > a.week ? b : a)), lang)}`, `Most asked: ${week.reduce((a, b) => (b.week > a.week ? b : a)).name}`)}</span>}</div>
            <section className="vc">
              {rows.map((r) => (
                <div key={r.name} className="pt-row">
                  <span className="t"><b>{nameIn(r, lang)}</b><span>{L(`${r.n} baar`, `${r.n} बार`, `${r.n} ${r.n === 1 ? 'time' : 'times'}`)}</span></span>
                  <Tap className="btn outline s" onClick={async () => { const { ok } = await run('asked_done', { p_name: r.name }, L); if (ok) data.set(rows.filter((x) => x.name !== r.name)) }}><Icon name="tick" size={22} stroke={2.6} />{L('Mangwa liya', 'मँगवा लिया', 'Got it in')}</Tap>
                </div>
              ))}
            </section>
            <Tap className="btn outline" onClick={() => navigate('/mangwana')}><Icon name="cart" size={24} />{L('Order list kholein', 'ऑर्डर लिस्ट खोलें', 'Open the order list')}</Tap>
          </>}
        </div>
      )
    }}</ToolPage>
  )
}

// ---------- expired / damaged ----------
type Dmg = { id: string; name: string; name_hi: string | null; unit: string; qty: number; why: 'expiry' | 'damage'; value_paise: number | null; status: 'open' | 'sent' | 'got' | 'lost'; at: string; supplier: Sup }
export function Damage() {
  const { L, lang } = useL()
  const { store } = useStore()
  const data = useTool<Dmg[]>('damage', 'damage_list')
  const said = saidParam()
  const [why, setWhy] = useState<'expiry' | 'damage'>(said && !/expir|eksp|एक्सप/i.test(said) ? 'damage' : 'expiry')
  const whyWord = (w: Dmg['why']) => (w === 'expiry' ? L('Expiry', 'एक्सपायरी', 'Expired') : L('Toota / kharab', 'टूटा / ख़राब', 'Damaged'))
  const set = async (rows: Dmg[], status: string) => { const { ok } = await run('damage_set', { p_ids: rows.map((r) => r.id), p_status: status }, L); if (ok) { if (status === 'remove') invalidateShop(); data.load() } }
  return (
    <ToolPage feature="damage" data={data}>{(rows) => {
      const live = rows.filter((r) => r.status === 'open' || r.status === 'sent')
      const stuck = live.reduce((a, r) => a + (r.value_paise ?? 0), 0), noRate = live.filter((r) => r.value_paise == null).length
      return (
        <div className="vstack">
          <div className="vgrid2" role="group" aria-label={L('Kya hua', 'क्या हुआ', 'What happened')}>
            {(['expiry', 'damage'] as const).map((w) => <Tap key={w} className="hs-ch" aria-pressed={why === w} onClick={() => setWhy(w)}>{whyWord(w)}</Tap>)}
          </div>
          <ItemCatcher withQty first={said} eg={L('Jaise: “5 Maggi expire ho gayi”', 'जैसे: “5 मैगी एक्सपायर हो गई”', 'Like: “5 Maggi expire ho gayi”')} saveLabel={(k) => L(`List mein daalein, ${k}`, `लिस्ट में डालें, ${k}`, `Put on the list, ${k}`)}
            onSave={async (c) => { const { ok } = await run('damage_add', { p: { why, lines: payloadOf(c) } }, L); if (ok) { invalidateShop(); data.load() } return ok }} />
          <p className="hs-hint">{L('Yeh maal stock se bhi kam ho jayega.', 'यह माल स्टॉक से भी कम हो जाएगा।', 'These also come off your stock.')}</p>
          {live.length > 0 && <div className="vc pt-sum"><span className="vlab">{L('Supplier se lena hai', 'सप्लायर से लेना है', 'To claim from suppliers')}</span><b className="vbig">{rsPaise(stuck)}</b>{noRate > 0 && <span className="vlab">{L(`${noRate} ka kharid rate nahi pata`, `${noRate} का ख़रीद रेट नहीं पता`, `Buying price not known for ${noRate}`)}</span>}</div>}
          {bySupplier(live).map((g) => {
            const open = g.rows.filter((r) => r.status === 'open'), sent = g.rows.filter((r) => r.status === 'sent')
            const text = `${store?.name ?? ''}\n${L('Yeh maal kharab / expiry nikla, badal dijiye ya paisa wapas kijiye:', 'यह माल ख़राब / एक्सपायरी निकला, बदल दीजिए या पैसा वापस कीजिए:', 'These were expired or damaged. Please replace or refund:')}\n${open.map((r, i) => `${i + 1}. ${nameIn(r, lang)} - ${qtyText(r.qty, r.unit === 'pc' ? null : r.unit)} (${whyWord(r.why)})${r.value_paise ? ' ' + rsPaise(r.value_paise) : ''}`).join('\n')}`
            return (
              <section key={g.sup?.id ?? 'none'} className="vc">
                <div className="pt-gh"><Icon name="truck" size={24} /><h2>{g.sup?.name ?? L('Supplier pata nahi', 'सप्लायर पता नहीं', 'Supplier not known')}</h2></div>
                {g.rows.map((r) => (
                  <div key={r.id} className="pt-row">
                    <span className="t"><b>{nameIn(r, lang)}, {qtyText(r.qty, r.unit)}</b><span>{whyWord(r.why)}{r.value_paise != null ? `, ${rsPaise(r.value_paise)}` : ''}{r.status === 'sent' ? `, ${L('bata diya', 'बता दिया', 'told')}` : ''}</span></span>
                    {r.status === 'open' && <Tap className="ib" aria-label={L('Galti se likha, hatayein', 'ग़लती से लिखा, हटाएँ', 'Entered by mistake, remove')} onClick={() => set([r], 'remove')}><Icon name="x" size={22} /></Tap>}
                  </div>
                ))}
                <div className="pt-act">
                  {open.length > 0 && <Tap className="btn wa" onClick={async () => {
                    if (g.sup && !g.sup.phone) { const ph = await phoneFor(g.sup, L); if (ph) { await set(open, 'sent'); location.href = waTo(ph, text) } return }
                    window.open(waTo(g.sup?.phone, text), '_blank', 'noreferrer'); void set(open, 'sent')
                  }}><Icon name="wa" size={24} />{L('Supplier ko bhejein', 'सप्लायर को भेजें', 'Send to the supplier')}</Tap>}
                  {sent.length > 0 && <div className="vgrid2"><Tap className="btn outline s" onClick={() => set(sent, 'got')}><Icon name="tick" size={22} stroke={2.6} />{L('Mil gaya', 'मिल गया', 'Got it back')}</Tap><Tap className="btn outline s" onClick={() => set(sent, 'lost')}>{L('Nahi mila', 'नहीं मिला', 'Not given')}</Tap></div>}
                </div>
              </section>
            )
          })}
        </div>
      )
    }}</ToolPage>
  )
}

// ---------- stock not selling ----------
type Dead = { id: string; name: string; name_hi: string | null; unit: string; stock: number; at_cost: boolean; stuck: number | null; last_sold: string | null }
export function DeadStock() {
  const { L, lang } = useL()
  const data = useTool<Dead[]>('dead_stock', 'dead_stock')
  const [pad, setPad] = useState<Dead | null>(null)
  return (
    <ToolPage feature="dead_stock" data={data}>{(rows) => !rows.length
      ? <div className="vempty"><Icon name="tick" size={48} stroke={2.4} /><h2>{L('Koi maal nahi ruka', 'कोई माल नहीं रुका', 'Nothing is stuck')}</h2><p>{L('30 din tak na bike to yahan dikhega.', '30 दिन तक न बिके तो यहाँ दिखेगा।', 'Items show here after 30 days without a sale.')}</p></div>
      : (
        <div className="vstack">
          <div className="vc pt-sum"><span className="vlab">{L('Itna paisa phansa hai', 'इतना पैसा फँसा है', 'Money stuck')}</span><b className="vbig">{rupees(rows.reduce((a, r) => a + +(r.stuck ?? 0), 0))}</b><span className="vlab">{L(`${rows.length} saaman 30 din se nahi bike`, `${rows.length} सामान 30 दिन से नहीं बिके`, `${rows.length} ${rows.length === 1 ? 'item has' : 'items have'} not sold in 30 days`)}</span></div>
          <section className="vc">
            {rows.map((r) => (
              <div key={r.id} className="pt-row">
                <span className="t"><b>{nameIn(r, lang)}</b><span>{L(`${qtyText(r.stock, r.unit)} pada hai`, `${qtyText(r.stock, r.unit)} पड़ा है`, `${qtyText(r.stock, r.unit)} in stock`)}{r.last_sold ? L(`, ${daysSince(r.last_sold)} din pehle bika`, `, ${daysSince(r.last_sold)} दिन पहले बिका`, `, last sold ${daysSince(r.last_sold)} days ago`) : L(', kabhi nahi bika', ', कभी नहीं बिका', ', never sold')}{r.stuck != null && !r.at_cost ? L(' (bechne ke daam par)', ' (बेचने के दाम पर)', ' (at selling price)') : ''}</span></span>
                <span className="pt-amt"><b>{r.stuck != null ? rupees(+r.stuck) : '–'}</b><Tap className="btn outline s" onClick={() => setPad(r)}>{L('Daam ghatayein', 'दाम घटाएँ', 'Lower price')}</Tap></span>
              </div>
            ))}
          </section>
          <NumberSheet open={!!pad} title={pad ? L(`${pad.name}: naya daam`, `${nameIn(pad, lang)}: नया दाम`, `${pad.name}: new price`) : ''} unit="₹" initial={null} onClose={() => setPad(null)} onDone={async (n) => {
            const { error } = await supabase.from('items').update({ price: n }).eq('id', pad!.id)
            if (error) { errorFx(); toast({ text: L('Save nahi hua', 'सेव नहीं हुआ', 'Not saved') }) } else { successFx(); invalidateShop(); toast({ text: L(`Naya daam ${rupees(n)}`, `नया दाम ${rupees(n)}`, `New price ${rupees(n)}`) }) }
          }} />
        </div>
      )}</ToolPage>
  )
}

// ---------- buying price went up ----------
type Rate = { id: string; name: string; name_hi: string | null; unit: string; loose: boolean; old_paise: number; new_paise: number; price: number | null; suggest: number | null }
const money = (n: number) => '₹' + (+n.toFixed(2)).toLocaleString('en-IN')
export function RateAlerts() {
  const { L, lang } = useL()
  const data = useTool<Rate[]>('rate_alert', 'rate_alerts_open')
  const [pad, setPad] = useState<Rate | null>(null)
  const anyPack = useMemo(() => data.v?.some((r) => !r.loose), [data.v])
  const close = async (r: Rate, price: number | null) => { const { ok } = await run('rate_alert_close', { p_id: r.id, p_price: price }, L); if (ok) { invalidateShop(); data.set((data.v ?? []).filter((x) => x.id !== r.id)) } }
  return (
    <ToolPage feature="rate_alert" data={data}>{(rows) => !rows.length
      ? <div className="vempty"><Icon name="tick" size={48} stroke={2.4} /><h2>{L('Koi rate nahi badla', 'कोई रेट नहीं बदला', 'No rate has changed')}</h2><p>{L('Parchi save karte waqt rate likhein. Badhega to yahan bata denge.', 'पर्ची सेव करते वक़्त रेट लिखें। बढ़ेगा तो यहाँ बता देंगे।', 'Enter the rate when you save a supplier bill. We tell you here when it goes up.')}</p><Tap className="btn outline pl-one" onClick={() => navigate('/receipt')}><Icon name="camera" size={24} />{L('Parchi ki photo', 'पर्ची की फ़ोटो', 'Photo of a bill')}</Tap></div>
      : (
        <div className="vstack">
          {rows.map((r) => (
            <section key={r.id} className="vc pt-rate">
              <h2>{nameIn(r, lang)}</h2>
              <p>{L('Kharid', 'ख़रीद', 'Buying')} {money(r.old_paise / 100)} → <b>{money(r.new_paise / 100)}</b>{r.price != null && <>. {L('Aap bechte hain', 'आप बेचते हैं', 'You sell at')} <b>{money(+r.price)}</b></>}</p>
              {r.suggest != null && r.price != null && +r.suggest > +r.price && <Tap className="btn primary" onClick={() => close(r, +r.suggest!)}><Icon name="tick" size={22} stroke={2.6} />{L(`Naya daam ${money(+r.suggest)} karein`, `नया दाम ${money(+r.suggest)} करें`, `Change price to ${money(+r.suggest)}`)}</Tap>}
              <div className="vgrid2"><Tap className="btn outline s" onClick={() => setPad(r)}>{L('Doosra daam', 'दूसरा दाम', 'Other price')}</Tap><Tap className="btn outline s" onClick={() => close(r, null)}>{L('Rehne do', 'रहने दो', 'Leave it')}</Tap></div>
            </section>
          ))}
          {anyPack && <p className="hs-hint">{L('Packet wale saaman par chhapi MRP se zyada daam na rakhein.', 'पैकेट वाले सामान पर छपी MRP से ज़्यादा दाम न रखें।', 'For packed goods, never go above the printed MRP.')}</p>}
          <NumberSheet open={!!pad} title={pad ? nameIn(pad, lang) : ''} unit="₹" initial={null} onClose={() => setPad(null)} onDone={(n) => { const r = pad!; void close(r, n) }} />
        </div>
      )}</ToolPage>
  )
}
