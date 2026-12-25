import { useState } from 'react'
import { rupees, useL } from '../lib/i18n'
import { useStore } from '../lib/store'
import { supabase } from '../lib/supabase'
import { errorFx, successFx } from '../lib/feedback'
import { setDelivery, useDelivery, type DState, type Staff } from '../lib/delivery'
import { askPick, askText, LoadError, Sheet, Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { usePlan } from '../lib/plan'
import { navigate } from '../lib/router'
import { dayWord } from '../lib/when'

const waShare = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`

/** Home delivery: who delivers, the cash they carry, and the shop's rules. Admin turns the feature on for a shop. */
export function Delivery() {
  const { L, lang } = useL()
  const { store } = useStore()
  const { plan } = usePlan()
  const { state: d, staff, failed, load } = useDelivery()
  const [form, setForm] = useState<{ id?: string; name: string; pin: string; done?: boolean } | null>(null)
  const [one, setOne] = useState<Staff | null>(null)
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const title = L('Ghar delivery', 'घर डिलीवरी', 'Home delivery')
  if (!d || !staff) return <main className="screen v2 has-bar"><TopBar back="/" title={title} />{failed ? <LoadError onRetry={load} /> : <><i className="vsk" style={{ height: 88, borderRadius: 18 }} /><i className="vsk" style={{ height: 260, borderRadius: 18, marginTop: 12 }} /></>}</main>

  async function set(p: Partial<Pick<DState, 'on' | 'min' | 'areas' | 'later'>>) {
    const { data, error } = await supabase.rpc('delivery_set', { p })
    if (error) { errorFx(); toast({ text: L('Save nahi hua, dobara karein', 'सेव नहीं हुआ, दोबारा करें', 'Not saved, try again') }); return }
    successFx(); setDelivery(data as DState)
  }
  async function saveStaff() {
    if (!form || busy) return
    setBusy(true); setErr('')
    const { data, error } = await supabase.functions.invoke('login?forceFunctionRegion=ap-southeast-1', { body: form.id ? { staff: 'pin', id: form.id, pin: form.pin } : { staff: 'add', name: form.name.trim(), pin: form.pin, can: ['deliver'] } })
    setBusy(false)
    const r = error ? 'offline' : (data as { result: string }).result
    if (r === 'ok') { successFx(); setForm({ ...form, done: true }); load(); return }
    errorFx()
    setErr(r === 'same_pin' ? L('Yeh PIN aapka ya kisi aur staff ka hai. Doosra PIN rakhein.', 'यह PIN आपका या किसी और स्टाफ़ का है। दूसरा PIN रखें।', 'This PIN is yours or another person’s. Choose a different one.')
      : r === 'full' ? L(`Aapke plan mein ${d!.staff_max} staff account hain, sab bhar gaye.`, `आपके प्लान में ${d!.staff_max} स्टाफ़ अकाउंट हैं, सब भर गए।`, `Your plan has ${d!.staff_max} staff accounts and all are used.`)
      : L('Nahi hua. Internet dekh kar dobara karein.', 'नहीं हुआ। इंटरनेट देखकर दोबारा करें।', 'That did not work. Check the internet and try again.'))
  }
  async function cashIn(s: Staff) {
    const yes = await askPick({ title: L(`${s.name} se ${rupees(s.cash)} mil gaye?`, `${s.name} से ${rupees(s.cash)} मिल गए?`, `Got ${rupees(s.cash)} from ${s.name}?`), text: L('Gin kar dabayein.', 'गिनकर दबाएँ।', 'Count it first.'), pick: [L('Haan, poora mila', 'हाँ, पूरा मिला', 'Yes, all of it'), L('Abhi nahi', 'अभी नहीं', 'Not yet')] })
    if (yes !== 0) return
    const { error } = await supabase.rpc('staff_cash_in', { p_id: s.id, p_amount: s.cash })
    load(); setOne(null)
    if (error) { errorFx(); toast({ text: /changed/.test(error.message) ? L('Abhi ek aur delivery hui, rakam badal gayi. Dobara dekhein.', 'अभी एक और डिलीवरी हुई, रकम बदल गई। दोबारा देखें।', 'Another delivery just finished and the amount changed. Look again.') : L('Save nahi hua, dobara karein', 'सेव नहीं हुआ, दोबारा करें', 'Not saved, try again') }); return }
    successFx()
  }
  async function remove(s: Staff) {
    const yes = await askPick({ title: L(`${s.name} ko hatayein?`, `${s.name} को हटाएँ?`, `Remove ${s.name}?`), text: L('Unka phone turant band ho jayega.', 'उनका फ़ोन तुरंत बंद हो जाएगा।', 'Their phone stops working at once.'), pick: [L('Nahi, rehne dein', 'नहीं, रहने दें', 'No, keep'), L('Haan, hatayein', 'हाँ, हटाएँ', 'Yes, remove')] })
    if (yes !== 1) return
    const { error } = await supabase.rpc('staff_set', { p_id: s.id, p_name: null, p_can: null, p_active: false })
    setOne(null); load()
    if (error) { errorFx(); toast({ text: /staff_open/.test(error.message) ? L('Pehle unka cash le lein aur bahar gaya order wapas ya poora karein.', 'पहले उनका कैश ले लें और बाहर गया ऑर्डर वापस या पूरा करें।', 'First take their cash and finish or bring back the order they carry.') : L('Nahi hua, dobara karein', 'नहीं हुआ, दोबारा करें', 'That did not work, try again') }) } else successFx()
  }
  async function askMin() {
    const v = await askText({ title: L('Ghar bhejne ke liye kam se kam kitne ka order?', 'घर भेजने के लिए कम से कम कितने का ऑर्डर?', 'Smallest order for home delivery?'), text: L('0 likhein to koi limit nahi.', '0 लिखें तो कोई लिमिट नहीं।', 'Write 0 for no limit.'), initial: String(d!.min), mode: 'tel' })
    const n = v === null ? NaN : Number(v.replace(/[^\d]/g, ''))
    if (!Number.isNaN(n)) void set({ min: Math.min(n, 5000) })
  }
  async function askArea() {
    const v = await askText({ title: L('Kis ilake mein bhejte hain?', 'किस इलाके में भेजते हैं?', 'Which area do you deliver to?'), placeholder: L('Jaise: Sudama Nagar', 'जैसे: सुदामा नगर', 'Like: Sudama Nagar') })
    if (v?.trim()) void set({ areas: [...d!.areas, v.trim()] })
  }

  // not switched on by Admin yet: what it is, what is still missing, whom to ask
  if (!d.ok) {
    const need: [boolean, string, string][] = [
      [d.plan, L('Pilot Plus plan', 'पायलट प्लस प्लान', 'Pilot Plus plan'), '/plans'],
      [d.online, L('Online order chalu', 'ऑनलाइन ऑर्डर चालू', 'Online orders are on'), '/dukaan'],
      [d.link && d.phone, L('Dukaan ka link aur phone number', 'दुकान का लिंक और फ़ोन नंबर', 'Shop link and phone number'), '/dukaan'],
    ]
    return <main className="screen v2 has-bar">
      <TopBar back="/" title={title} />
      <section className="vc" style={{ padding: 16 }}>
        <h2 className="h2">{L('Order grahak ke ghar tak', 'ऑर्डर ग्राहक के घर तक', 'Orders to the customer’s door')}</h2>
        <p className="vlab" style={{ marginTop: 8 }}>{L('Grahak ghar ka pata likhta hai, dukaan saaman pahunchati hai. Pata aur bill dono app mein.', 'ग्राहक घर का पता लिखता है, दुकान सामान पहुँचाती है। पता और बिल दोनों ऐप में।', 'The customer writes the address, the shop delivers. Address and bill are both in the app.')}</p>
      </section>
      <h2 className="pl-sec">{L('Shuru karne ke liye', 'शुरू करने के लिए', 'What it needs')}</h2>
      <div className="vc">{need.map(([ok, w, to]) => <Tap key={w} className="vrow" disabled={ok} onClick={() => navigate(to)}><Icon name={ok ? 'tick' : 'x'} size={24} /><span className="t"><b>{w}</b><span>{ok ? L('Ho gaya', 'हो गया', 'Done') : L('Baaki hai', 'बाकी है', 'Still needed')}</span></span>{!ok && <Icon name="chev" size={20} />}</Tap>)}</div>
      <p className="vlab" style={{ margin: '16px 0' }}>{L('Phir humein call karein, hum ise aapki dukaan ke liye chalu karenge.', 'फिर हमें कॉल करें, हम इसे आपकी दुकान के लिए चालू करेंगे।', 'Then call us and we switch it on for your shop.')}</p>
      {plan?.contact?.phone && <a className="btn primary tap" style={{ textDecoration: 'none' }} href={`tel:${plan.contact.phone}`}><Icon name="phone" size={24} />{L('Humein call karein', 'हमें कॉल करें', 'Call us')}</a>}
    </main>
  }

  const status = d.live ? L('Grahak ghar mangwa sakte hain', 'ग्राहक घर मँगवा सकते हैं', 'Customers can order to their home') : !d.plan ? L('Plan khatam, isliye band hai', 'प्लान ख़त्म, इसलिए बंद है', 'Off, because the plan has ended') : !d.on ? L('Aapne roka hai', 'आपने रोका है', 'Paused by you') : L('Online order band hain', 'ऑनलाइन ऑर्डर बंद हैं', 'Online orders are off')
  const pinText = form && `${store?.name}\n${L('App kholein', 'ऐप खोलें', 'Open the app')}: ${location.origin}\n${L('Dukaan ka code', 'दुकान का कोड', 'Shop code')}: ${store?.code}`
  return (
    <main className="screen v2 has-bar dl">
      <TopBar back="/" title={title} />
      <div className="vc"><Tap className="vrow" role="switch" aria-checked={d.on} onClick={() => set({ on: !d.on })}><Icon name="truck" size={24} /><span className="t"><b>{L('Ghar delivery', 'घर डिलीवरी', 'Home delivery')}</b><span className="wrap">{status}</span></span><span className={`pl-sw ${d.on ? 'on' : ''}`}>{d.on ? L('Chalu', 'चालू', 'On') : L('Band', 'बंद', 'Off')}</span></Tap></div>

      {d.staff_max > 0 && <><h2 className="pl-sec">{L(`Delivery staff, ${staff.length}/${d.staff_max}`, `डिलीवरी स्टाफ़, ${staff.length}/${d.staff_max}`, `Delivery staff, ${staff.length}/${d.staff_max}`)}</h2>
      <div className="vc">
        {staff.map((s) => <Tap key={s.id} className="vrow" onClick={() => setOne(s)}><i className="vav" aria-hidden>{(Array.from(s.name)[0] ?? '?').toUpperCase()}</i>
          <span className="t"><b>{s.name}</b><span className="wrap">{s.out ? L(`${s.out} order raste mein`, `${s.out} ऑर्डर रास्ते में`, `${s.out} on the way`) : s.today ? L(`Aaj ${s.today} pahunchaye`, `आज ${s.today} पहुँचाए`, `${s.today} delivered today`) : s.seen ? L('Dukaan par', 'दुकान पर', 'At the shop') : L('Abhi login nahi kiya', 'अभी लॉगिन नहीं किया', 'Not signed in yet')}</span></span>
          {s.cash > 0 && <span className="a">{rupees(s.cash)}</span>}<Icon name="chev" size={20} /></Tap>)}
        {staff.length < d.staff_max && <Tap className="vrow" onClick={() => { setErr(''); setForm({ name: '', pin: '' }) }}><Icon name="plus" size={24} /><span className="t"><b>{L('Staff jodein', 'स्टाफ़ जोड़ें', 'Add staff')}</b><span className="wrap">{L('Naam aur unka apna PIN', 'नाम और उनका अपना PIN', 'A name and their own PIN')}</span></span></Tap>}
      </div>
      {staff.some((s) => s.cash > 0) && <p className="vlab" style={{ margin: '10px 0 0' }}>{L('Rakam = woh cash jo unke paas hai. Naam dabakar cash lein.', 'रकम = वह कैश जो उनके पास है। नाम दबाकर कैश लें।', 'The amount is cash they still carry. Tap the name to take it.')}</p>}</>}

      <h2 className="pl-sec">{L('Aapke niyam', 'आपके नियम', 'Your rules')}</h2>
      <div className="vc">
        <Tap className="vrow" onClick={askMin}><Icon name="cash" size={24} /><span className="t"><b>{L('Kam se kam order', 'कम से कम ऑर्डर', 'Smallest order')}</b></span><span className="a">{Number(d.min) ? rupees(Number(d.min)) : L('Koi nahi', 'कोई नहीं', 'None')}</span><Icon name="chev" size={20} /></Tap>
        {d.staff_max > 0 && <Tap className="vrow" role="switch" aria-checked={d.later} onClick={() => set({ later: !d.later })}><Icon name="book" size={24} /><span className="t"><b>{L('Paise baad mein', 'पैसे बाद में', 'Pay later')}</b><span className="wrap">{L('Staff saaman dekar aa sakta hai, udhaar aap likhenge', 'स्टाफ़ सामान देकर आ सकता है, उधार आप लिखेंगे', 'Staff may hand over unpaid, you write the udhaar')}</span></span><span className={`pl-sw ${d.later ? 'on' : ''}`}>{d.later ? L('Chalu', 'चालू', 'On') : L('Band', 'बंद', 'Off')}</span></Tap>}
      </div>

      <h2 className="pl-sec">{L('Kahan bhejte hain', 'कहाँ भेजते हैं', 'Where you deliver')}</h2>
      <div className="vc">
        {d.areas.length === 0 && <p className="vlab" style={{ padding: '16px 0' }}>{L('Abhi koi bhi pata chalega. Door ke order na aayein, isliye apne ilake jodein.', 'अभी कोई भी पता चलेगा। दूर के ऑर्डर न आएँ, इसलिए अपने इलाके जोड़ें।', 'Any address is accepted now. Add your areas to keep far orders away.')}</p>}
        {d.areas.map((a) => <div key={a} className="vrow"><Icon name="home" size={24} /><span className="t"><b className="wrap">{a}</b></span><Tap className="ib" aria-label={L(`${a} hatayein`, `${a} हटाएँ`, `Remove ${a}`)} onClick={() => set({ areas: d.areas.filter((x) => x !== a) })}><Icon name="x" size={22} /></Tap></div>)}
        {d.areas.length < 20 && <Tap className="vrow" onClick={askArea}><Icon name="plus" size={24} /><span className="t"><b>{L('Ilaka jodein', 'इलाका जोड़ें', 'Add an area')}</b></span></Tap>}
      </div>
      {!d.staff_max && <><h2 className="pl-sec">{L('Jaldi aayega', 'जल्द आएगा', 'Coming soon')}</h2>
        <div className="vc"><div className="vrow"><Icon name="lock" size={24} /><span className="t"><b>{L('Staff ke account', 'स्टाफ़ के अकाउंट', 'Staff accounts')}</b><span className="wrap">{L('3 staff, har ek ka apna PIN. Kaun kya dekhe, aap tay karenge.', '3 स्टाफ़, हर एक का अपना PIN। कौन क्या देखे, आप तय करेंगे।', '3 staff, each with their own PIN. You decide who sees what.')}</span></span></div></div></>}

      <Sheet open={!!one} onClose={() => setOne(null)}>{one && <>
        <h2 className="h2">{one.name}</h2>
        <p className="vlab">{one.seen ? L(`Aakhri baar: ${dayWord(one.seen, lang)}`, `आख़िरी बार: ${dayWord(one.seen, lang)}`, `Last seen: ${dayWord(one.seen, lang)}`) : L('Abhi login nahi kiya', 'अभी लॉगिन नहीं किया', 'Not signed in yet')}</p><div className="gap16" />
        {one.cash > 0 && <><Tap className="btn primary" onClick={() => cashIn(one)}><Icon name="cash" size={24} />{L(`${rupees(one.cash)} cash mil gaya`, `${rupees(one.cash)} कैश मिल गया`, `Took ${rupees(one.cash)} cash`)}</Tap><div className="gap8" /></>}
        <Tap className="btn outline" onClick={() => { setErr(''); setForm({ id: one.id, name: one.name, pin: '' }); setOne(null) }}><Icon name="lock" size={22} />{L('Naya PIN', 'नया PIN', 'New PIN')}</Tap><div className="gap8" />
        <Tap className="btn outline" onClick={() => remove(one)}><Icon name="x" size={22} />{L('Staff hatayein', 'स्टाफ़ हटाएँ', 'Remove staff')}</Tap><div className="gap8" />
        <Tap className="btn quiet" onClick={() => setOne(null)}>{L('Wapas', 'वापस', 'Back')}</Tap>
      </>}</Sheet>

      <Sheet open={!!form} onClose={() => setForm(null)}>{form && (form.done ? <>
        <h2 className="h2">{L(`${form.name} ke liye`, `${form.name} के लिए`, `For ${form.name}`)}</h2>
        <p className="vlab" style={{ marginTop: 6 }}>{L('Yeh unhe batayein. PIN dobara nahi dikhega.', 'यह उन्हें बताएँ। PIN दोबारा नहीं दिखेगा।', 'Tell them this. The PIN is not shown again.')}</p>
        <dl className="vc dl-pin"><div><dt>{L('Dukaan ka code', 'दुकान का कोड', 'Shop code')}</dt><dd>{store?.code}</dd></div><div><dt>PIN</dt><dd>{form.pin}</dd></div></dl>
        <a className="btn primary tap" style={{ textDecoration: 'none' }} href={waShare(`${pinText}\nPIN: ${form.pin}`)} target="_blank" rel="noreferrer"><Icon name="wa" size={24} />{L('WhatsApp par bhejein', 'WhatsApp पर भेजें', 'Send on WhatsApp')}</a><div className="gap8" />
        <Tap className="btn quiet" onClick={() => setForm(null)}>{L('Ho gaya', 'हो गया', 'Done')}</Tap>
      </> : <form onSubmit={(e) => { e.preventDefault(); void saveStaff() }}>
        <h2 className="h2">{form.id ? L(`${form.name} ka naya PIN`, `${form.name} का नया PIN`, `New PIN for ${form.name}`) : L('Naya delivery staff', 'नया डिलीवरी स्टाफ़', 'New delivery staff')}</h2>
        <p className="vlab" style={{ marginTop: 6 }}>{L('Unhe sirf apni delivery dikhegi. Bikri, udhaar, stock nahi.', 'उन्हें सिर्फ़ अपनी डिलीवरी दिखेगी। बिक्री, उधार, स्टॉक नहीं।', 'They see only their own deliveries. Not sales, udhaar or stock.')}</p><div className="gap16" />
        {!form.id && <><label className="vlab" htmlFor="dl-n">{L('Naam', 'नाम', 'Name')}</label><input id="dl-n" className="input" maxLength={40} autoComplete="off" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><div className="gap8" /></>}
        <label className="vlab" htmlFor="dl-p">{L('PIN, 6 ank', 'PIN, 6 अंक', 'PIN, 6 numbers')}</label><input id="dl-p" className="input" inputMode="numeric" autoComplete="off" maxLength={6} value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '') })} />
        {err && <p className="err" role="alert" style={{ marginTop: 12 }}>{err}</p>}<div className="gap16" />
        <button type="submit" className="btn primary tap" disabled={busy || form.pin.length !== 6 || !form.name.trim()}>{busy ? '…' : L('Save karein', 'सेव करें', 'Save')}</button><div className="gap8" />
        <Tap className="btn quiet" onClick={() => setForm(null)}>{L('Wapas', 'वापस', 'Back')}</Tap>
      </form>)}</Sheet>
    </main>
  )
}
