import { useEffect, useRef, useState } from 'react'
import { useL, useT, rupees } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { readCache, swr, useSynced } from '../lib/swr'
import { billTotal, enqueuePay, isOffline, isTmp, newClientKey, pendingEffects, useQueued, type Queued } from '../lib/offlineQueue'
import { offlineOk } from '../lib/plan'
import { useStore } from '../lib/store'
import { navigate, UI2 } from '../lib/router'
import { custLabel, invalidateShop, loadShop } from '../lib/shop'
import { errorFx, successFx } from '../lib/feedback'
import { LoadError, NotFound, Sheet, Tap, toast, TopBar } from '../components/ui'
import { NumberSheet } from '../components/Pad'
import { Icon } from '../components/Icon'
import { clock, dayWord } from '../lib/when'
import { remindUrl, reminded } from '../lib/remind'
import { nameHit } from '../lib/find'
import { askTwin } from '../lib/twice'
import { markedAt } from '../lib/marks'
import { Chips, SortBy } from '../components/Filters'

type Flt = 'all' | 'old' | 'unasked' | 'adv'
type Sort = 'most' | 'old' | 'name' | 'new'

type Cust = { id: string; name: string; tag: string | null; phone: string | null; share_token: string; balance: number; last_at: string | null }
type Entry = { id: number; amount: number; kind: string; created_at: string; bill_id: string | null }
/** Balances as they will be once this phone's waiting bills/payments are through; people added offline come first. */
function withPending(list: Cust[], q: Queued[]): Cust[] {
  if (!q.length) return list
  const fx = pendingEffects(q)
  return [...fx.added.map((c) => ({ ...c, share_token: '', last_at: null })), ...list.map((c) => ({ ...c, balance: c.balance + (fx.balance.get(c.id) ?? 0) }))]
}
/** one letter, like the order cards ("Pandey ji" and "Pappu" both used to read "PA") */
const initials = (n: string) => (Array.from(n.trim())[0] ?? '•').toUpperCase()
const RowSk = () => <div className="vc">{[0, 1, 2, 3].map((k) => <div key={k} className="vrow"><i className="vsk" style={{ width: 44, height: 44, borderRadius: 22 }} /><span className="t"><i className="vsk" style={{ width: 140, height: 20 }} /><i className="vsk" style={{ width: 90, height: 18, marginTop: 6 }} /></span><i className="vsk" style={{ width: 56, height: 20 }} /></div>)}</div>

// Udhaar tab: who owes how much, biggest first.
export function UdhaarList() {
  const { t, lang } = useT()
  const [raw, setList] = useState<Cust[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [find, setQ] = useState('')
  const { L } = useL()
  const [adding, setAdding] = useState(false)
  const [flt, setFlt] = useState<Flt>('all')
  const [sort, setSort] = useState<Sort>('most')
  const [since, setSince] = useState<Map<string, number>>(new Map()) // owes since, in days
  useEffect(() => { loadShop().then((s) => setSince(new Map(s.customers.filter((c) => c.since).map((c) => [c.id, Math.floor((Date.now() - +new Date(c.since!)) / 864e5)]))), () => {}) }, [])
  const load = () => {
    setFailed(false)
    swr('udhaar:list', async () => { const { data, error } = await supabase.from('customer_balances').select('id,name,tag,phone,share_token,balance,last_at').order('balance', { ascending: false }); if (error) throw error; return ((data ?? []) as Cust[]).map((c) => ({ ...c, balance: Number(c.balance) })) }, setList).catch(() => setFailed(true))
  }
  useEffect(load, [])
  useSynced(load)
  const q = useQueued()
  const list = raw && withPending(raw, q)
  const owing = (list ?? []).filter((c) => c.balance > 0)
  const total = owing.reduce((s, c) => s + c.balance, 0)
  const [, redraw] = useState(0)
  const { store } = useStore()
  const paying = new URLSearchParams(location.search).has('pay') // opened from "Paisa mila": tap the person, the amount pad opens
  const days = (c: Cust) => since.get(c.id) ?? 0
  const inFlt: Record<Flt, (c: Cust) => boolean> = { all: () => true, old: (c) => c.balance > 0 && days(c) >= 30, unasked: (c) => c.balance > 0 && !(markedAt('remind', c.id) > Date.now() - 7 * 864e5), adv: (c) => c.balance < 0 }
  const by: Record<Sort, (a: Cust, b: Cust) => number> = { most: (a, b) => b.balance - a.balance, old: (a, b) => days(b) - days(a) || b.balance - a.balance, name: (a, b) => a.name.localeCompare(b.name), new: (a, b) => +new Date(b.last_at ?? 0) - +new Date(a.last_at ?? 0) }
  const cnt = (f: Flt) => (list ?? []).filter((c) => c.balance !== 0).filter(inFlt[f]).length
  const shown = (list ?? []).filter((c) => (find.trim() ? nameHit(custLabel(c), find) || (c.phone ?? '').includes(find.trim()) : paying ? c.balance > 0 : c.balance !== 0)).filter(inFlt[flt]).sort(by[sort])
  return (
    <main className="screen v2 has-bar">
      <TopBar title={paying ? t('whoPaid') : t('tabUdhaar')} back={paying ? '/' : undefined} right={!paying && <Tap className="pl-topbtn" aria-label={t('addPerson')} onClick={() => setAdding(true)}><Icon name="plus" size={22} />{t('plNew')}</Tap>} />
      {failed ? <LoadError onRetry={load} /> : <>
        {!paying && <div className="pl-hero">
          <div className="vlab">{t('udhaarOut')}{list ? `, ${owing.length} ${t('peopleOwe')}` : ''}</div>
          {list ? <div className="vbig ud">{rupees(total)}</div> : <i className="vsk" style={{ height: 48, width: 200, marginTop: 8 }} />}
        </div>}
        <div className="vstick"><div className="pl-find"><label className="pl-search"><Icon name="search" size={22} /><input type="search" enterKeyHint="search" placeholder={t('searchName')} aria-label={t('searchName')} value={find} onChange={(e) => setQ(e.target.value)} />{find && <Tap className="od-clr" aria-label={t('back')} onClick={() => setQ('')}><Icon name="x" size={22} /></Tap>}</label>
          <SortBy value={sort} onChange={setSort} label={L('Kram', 'क्रम', 'Sort')} list={[['most', L('Sabse zyada udhaar', 'सबसे ज़्यादा उधार', 'Owes most')], ['old', L('Sabse purana', 'सबसे पुराना', 'Oldest first')], ['new', L('Abhi ka len-den', 'अभी का लेन-देन', 'Latest activity')], ['name', L('Naam se', 'नाम से', 'By name')]]} /></div>
          {!paying && <Chips value={flt} onChange={setFlt} list={[['all', L('Sab', 'सब', 'All'), cnt('all')], ['old', L('30+ din', '30+ दिन', '30+ days'), cnt('old')], ['unasked', L('Yaad nahi dilaya', 'याद नहीं दिलाया', 'Not reminded'), cnt('unasked')], ['adv', t('advance'), cnt('adv')]]} />}</div>
        {!list ? <RowSk />
          : shown.length === 0 ? <div className="vempty"><h2>{find ? t('noMatch') : t('noUdhaar')}</h2>{!find && <Tap className="btn outline pl-one" onClick={() => setAdding(true)}><Icon name="plus" size={22} />{t('addPerson')}</Tap>}</div>
          : <div className="vc">{shown.map((c) => {
            const sent = markedAt('remind', c.id) > Date.now() - 7 * 864e5, ask = UI2 && !paying && c.balance > 0 && !!c.share_token
            const row = <Tap key={c.id} className="vrow" onClick={() => navigate('/udhaar/' + c.id + (paying ? '?pay=1' : ''), paying)}>
              {!ask && <span className="vav">{initials(c.name)}</span>}
              <span className="t"><b>{custLabel(c)}</b>{(c.last_at || days(c) > 0) && <span>{c.balance > 0 && days(c) > 0 ? L(`${days(c)} din se baaki`, `${days(c)} दिन से बाकी`, `Due for ${days(c)} ${days(c) === 1 ? 'day' : 'days'}`) : dayWord(c.last_at!, lang)}</span>}</span>
              {c.balance > 0 ? <span className="a ud">{rupees(c.balance)}</span>
                : <span className="a adv">{rupees(-c.balance)}<small>{t('advance')}</small></span>}
            </Tap>
            return ask ? <div key={c.id} className="hm-act ud-r">{row}
              <a className={`btn s small ${sent ? 'quiet' : 'vo'}`} href={remindUrl(c, store?.name ?? '', lang)} target="_blank" rel="noreferrer" onClick={() => { reminded(c.id); redraw((n) => n + 1) }}><Icon name={sent ? 'tick' : 'wa'} size={20} />{sent ? L('Bheja', 'भेजा', 'Sent') : L('Yaad', 'याद', 'Remind')}</a></div> : row })}</div>}
      </>}
      <AddPerson open={adding} onClose={() => setAdding(false)} />
    </main>
  )
}

// One customer's khata: balance, collect payment, WhatsApp reminder, history.
export function UdhaarCustomer({ id }: { id: string }) {
  const { L } = useL()
  const { t, lang } = useT()
  const { store } = useStore()
  const [c, setC] = useState<Cust | null | undefined>(undefined)
  const [entries, setEntries] = useState<Entry[]>([])
  const [failed, setFailed] = useState(false)
  const [pay, setPay] = useState(() => new URLSearchParams(location.search).has('pay'))
  const [phoneOpen, setPhoneOpen] = useState(false)
  const payKey = useRef<{ amount: number; key: string } | null>(null)
  const load = () => {
    setFailed(false)
    // kept on this phone too, so the khata opens offline; without a copy, the Udhaar list's row is used
    const fromList = () => readCache<Cust[]>('udhaar:list')?.find((x) => x.id === id) ?? null
    if (isTmp(id)) { setC(null); return } // added offline: shown from the waiting list below
    swr(`udhaar:c:${id}`, async () => {
      const [a, b] = await Promise.all([
        supabase.from('customer_balances').select('id,name,tag,phone,share_token,balance,last_at').eq('id', id).maybeSingle(),
        supabase.from('udhaar_entries').select('id,amount,kind,created_at,bill_id').eq('customer_id', id).order('created_at', { ascending: false }).limit(50)])
      if (a.error && a.error.code !== '22P02') throw a.error
      return { c: a.data ? { ...(a.data as Cust), balance: Number((a.data as Cust).balance) } : null, e: (b.data ?? []) as Entry[] }
    }, (v) => { setC(v.c); setEntries(v.e) }).catch(() => { const r = fromList(); if (r) setC((v) => v ?? r); else setC((v) => { if (v === undefined) setFailed(true); return v }) })
  }
  useEffect(load, [id])
  useSynced(load)
  const q = useQueued()
  const added = pendingEffects(q).added.find((x) => x.id === id)
  const base = c ?? (added ? { ...added, share_token: '', last_at: null } : c)
  const waiting = q.filter((x) => (x.kind === 'pay' ? x.payload.customer_id === id : x.payload.pay === 'udhaar' && (x.payload.customer_id === id || 'tmp:' + x.key === id)))
  if (failed && !base) return <main className="screen v2 has-bar"><TopBar back="/udhaar" /><LoadError onRetry={() => { setC(undefined); load() }} /></main>
  if (base === undefined) return <main className="screen v2 has-bar"><TopBar back="/udhaar" /><div className="pl-hero"><i className="vsk" style={{ height: 20, width: 120 }} /><i className="vsk" style={{ height: 48, width: 200, marginTop: 8 }} /></div><RowSk /></main>
  if (!base) return <NotFound back="/udhaar" title={t('tabUdhaar')} text={L('Yeh grahak nahi mila', 'यह ग्राहक नहीं मिला', 'This customer was not found')} all={L('Sabhi grahak dekhein', 'सभी ग्राहक देखें', 'See all customers')} />
  const cu = added ? base : withPending([base], q)[0]

  const phone = (cu.phone ?? '').replace(/\D/g, '')
  const wa = remindUrl(cu, store?.name ?? '', lang)

  async function collect(amount: number) {
    // the same amount tried again after a lost reply keeps its key, so it can never count twice
    if (payKey.current?.amount !== amount) payKey.current = { amount, key: newClientKey() }
    const p = { customer_id: id, amount, client_key: payKey.current.key }
    // no internet (or a person added offline, not on the server yet): the payment waits on this phone and goes later
    const later = () => { if (!offlineOk() && !isTmp(id)) { errorFx(); toast({ text: t('noNetKeep') }); return } payKey.current = null; enqueuePay(p); successFx(); invalidateShop(); toast({ text: `${t('paySaved')}, ${rupees(amount)}, ${t('syncLater')}` }) }
    if (isTmp(id) || navigator.onLine === false) return later()
    let { data, error } = await supabase.rpc('pay_udhaar', { p: { ...p, ask: true } })
    const twin = await askTwin(error, lang, cu.name) // another phone wrote the same amount minutes ago
    if (twin?.say === 'fresh') ({ data, error } = await supabase.rpc('pay_udhaar', { p: { ...p, same_ok: true } }))
    else if (twin) { payKey.current = null; load(); return }
    if (error) { if (isOffline(error)) return later(); errorFx(); toast({ text: t('saveFailed') }); return }
    payKey.current = null; successFx(); invalidateShop(); toast({ text: `${t('paySaved')}, ${rupees(amount)}`, action: { label: L('Wapas lein', 'वापस लें', 'Undo'), run: async () => { const r = await supabase.rpc('undo_action', { p_kind: 'pay', p_ref: String((data as { entry_id: number }).entry_id) }); if (r.error) { errorFx(); toast({ text: t('saveFailed') }) } else { invalidateShop(); toast({ text: L('Wapas le liya', 'वापस ले लिया', 'Undone') }) } load() } } }); load()
  }
  async function savePhone(n: number) {
    const p = String(Math.round(n))
    const { error } = await supabase.from('customers').update({ phone: p }).eq('id', id)
    if (error) { errorFx(); toast({ text: t('saveFailed') }); return }
    successFx(); load()
  }
  const label: Record<string, string> = { bill: t('udhaarGiven'), payment: t('paySaved'), undo: t('removedWord'), return: t('plWapasWord') }
  const day = (x: string) => dayWord(x, lang)
  const groups: { d: string; list: Entry[] }[] = []
  if (UI2 && entries.length) groups.push({ d: '', list: entries }) // one ruled khata page; each row carries its own date
  else for (const e of entries) { const d = day(e.created_at); const g = groups[groups.length - 1]; if (g && g.d === d) g.list.push(e); else groups.push({ d, list: [e] }) }
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/udhaar" title={cu.name} />
      <div className="pl-hero">
        <div className="vlab">{cu.balance > 0 ? t('balanceNow') : cu.balance < 0 ? t('advance') : L('Kuch baaki nahi', 'कुछ बाकी नहीं', 'Nothing due')}{cu.tag ? `, ${cu.tag}` : ''}</div>
        <div className={`vbig ${cu.balance > 0 ? 'ud' : ''}`}>{rupees(Math.abs(cu.balance))}</div>
      </div>
      <div className={cu.balance > 0 ? 'pl-acts2' : 'pl-acts'}>
        <Tap className="btn primary" onClick={() => setPay(true)}><Icon name="cash" size={24} />{t('collect')}</Tap>
        {cu.balance > 0 && cu.share_token && <a className="btn wa tap" style={{ textDecoration: 'none' }} href={wa} target="_blank" rel="noreferrer" onClick={() => reminded(cu.id)}><Icon name="wa" size={24} />{t('plRemind')}</a>}
      </div>
      <div className="pl-callrow">
        <Tap className="vrow vc pl-phone" onClick={() => setPhoneOpen(true)}>
          {!cu.phone && <Icon name="plus" size={22} />}<span className="t"><b>{cu.phone ?? t('addPhone')}</b></span><Icon name="chev" size={22} />
        </Tap>
        {cu.phone && <a className="btn outline pl-call" href={`tel:${phone}`}><Icon name="phone" size={22} />{t('plCall')}</a>}
      </div>
      {waiting.length > 0 && <section>
        <div className="pl-grp">{t('syncLater')}</div>
        <div className="vc">{waiting.map((x) => {
          const amt = x.kind === 'pay' ? -Number(x.payload.amount) : billTotal(x.payload)
          return <div key={x.key} className="vrow"><span className="t"><b>{x.kind === 'pay' ? t('paySaved') : t('udhaarGiven')}</b><span>{clock(x.at)}</span></span><span className={`a ${amt > 0 ? 'ud' : ''}`}>{amt > 0 ? '+' : '−'}{rupees(Math.abs(amt))}</span></div>
        })}</div>
      </section>}
      {entries.length === 0 && !waiting.length ? <div className="vempty" style={{ paddingTop: 16 }}><p>{t('noUdhaar')}</p></div> : groups.map((g) => (
        <section key={g.d}>
          {g.d && <div className="pl-grp">{g.d}</div>}
          <div className="vc">{g.list.map((e) => {
            const given = Number(e.amount) > 0
            const inner = <><span className="t"><b>{label[e.kind] ?? e.kind}</b><span>{UI2 && day(e.created_at) + ', '}{clock(e.created_at)}</span></span><span className={`a ${given ? 'ud' : ''}`}>{given ? '+' : '−'}{rupees(Math.abs(Number(e.amount)))}</span></>
            return e.bill_id ? <Tap key={e.id} className="vrow" onClick={() => navigate('/bill/' + e.bill_id)}>{inner}</Tap> : <div key={e.id} className="vrow">{inner}</div>
          })}</div>
        </section>))}
      {entries.length > 0 && <Tap className="btn quiet" onClick={() => navigate('/galti')}><Icon name="undo" size={22} />{L('Galat likha gaya? Wapas lein', 'गलत लिखा गया? वापस लें', 'Wrong entry? Undo it')}</Tap>}
      <NumberSheet open={pay} title={t('gaveHow').replace('{x}', cu.name)} initial={null} unit="₹" onClose={() => { setPay(false); if (location.search) navigate('/udhaar/' + id, true) }} onDone={collect} />
      <NumberSheet open={phoneOpen} title={t('addPhone')} initial={cu.phone ? Number(cu.phone) : null} decimals={false} onClose={() => setPhoneOpen(false)} onDone={savePhone} />
    </main>
  )
}

// Add a person: name, phone, old udhaar from the paper khata; asks a pehchaan (tag) if the name already exists.
function AddPerson({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT()
  const [f, setF] = useState({ name: '', phone: '', tag: '', old: '' })
  const [needTag, setNeedTag] = useState(false)
  async function save() {
    const { data, error } = await supabase.rpc('add_customer', { p_name: f.name, p_phone: f.phone, p_tag: f.tag, p_opening: Number(f.old) || 0 })
    if (error) { errorFx(); if (error.message.includes('same_name')) { setNeedTag(true); toast({ text: t('sameNameExists') }) } else toast({ text: t('saveFailed') }); return }
    successFx(); invalidateShop(); onClose(); setF({ name: '', phone: '', tag: '', old: '' }); setNeedTag(false); navigate('/udhaar/' + data)
  }
  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="vfig">{t('addPerson')}</h2>
      <div className="vstack" style={{ marginTop: 16 }}>
        {/* labels stay visible above each box: a placeholder vanishes as soon as the owner starts typing */}
        <label className="vlab">{t('nameWord')}<input className="vin" autoComplete="off" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        {needTag && <label className="vlab">{t('tagAsk')}<input className="vin" autoComplete="off" value={f.tag} onChange={(e) => setF({ ...f, tag: e.target.value })} /></label>}
        <label className="vlab">{t('phoneOpt')}<input className="vin" inputMode="tel" autoComplete="off" placeholder="98xxxxxxxx" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/[^\d+]/g, '') })} /></label>
        <label className="vlab">{t('oldUdhaar')}<input className="vin" inputMode="decimal" autoComplete="off" value={f.old} onChange={(e) => setF({ ...f, old: e.target.value.replace(/[^\d.]/g, '') })} /></label>
        <Tap className="btn primary" disabled={f.name.trim().length < 2 || (needTag && !f.tag.trim())} onClick={save}><Icon name="tick" size={22} stroke={3} />{t('ok')}</Tap>
      </div>
    </Sheet>
  )
}
