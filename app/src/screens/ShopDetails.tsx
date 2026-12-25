import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { useL, useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { supabase } from '../lib/supabase'
import { errorFx, successFx } from '../lib/feedback'
import { logoUrl, makeLogo } from '../lib/logo'
import { clockIn, dayName, hourText } from '../lib/custText'
import { changed, formOf, mobile, wrong, type Details, type Form } from '../lib/shopDetails'
import { LoadError, Tap, toast, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'

/** Settings, "Shop details": everything customers see about the shop, in one place. */
export function ShopDetails() {
  const { t } = useT(), { L, lang } = useL(), { store, reload } = useStore()
  const [d, setD] = useState<Details | null>(null), [f, setF] = useState<Form | null>(null), [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false), [bad, setBad] = useState<ReturnType<typeof wrong>>(null), file = useRef<HTMLInputElement>(null)
  const load = () => { setFailed(false); supabase.rpc('shop_details_get').then(({ data, error }) => { if (error || !data) { setFailed(true); return } setD(data as Details); setF(formOf(data as Details)) }, () => setFailed(true)) }
  useEffect(load, [])
  const title = L('Dukaan ki jaankari', 'दुकान की जानकारी', 'Shop details')
  if (!d || !f) return <main className="screen v2 has-bar"><TopBar back="/settings" title={title} />{failed ? <LoadError onRetry={load} /> : <i className="vsk" style={{ height: 420, borderRadius: 18 }} />}</main>

  const diff = changed(f, d), n = Object.keys(diff).length, set = (v: Partial<Form>) => { setF({ ...f, ...v }); setBad(null) }
  const send = async (p: object, done: string) => {
    setBusy(true)
    const { data, error } = await supabase.rpc('shop_details_set', { p }).then((r) => r, () => ({ data: null, error: true }))
    setBusy(false)
    if (error || !data) { errorFx(); toast({ text: t('saveFailed') }); return null }
    successFx(); toast({ text: done }); setD(data as Details); reload(); return data as Details
  }
  async function save() {
    const w = wrong(f!); setBad(w)
    if (w) { errorFx(); document.getElementById('sd-' + w)?.focus(); return }
    const v = await send({ ...diff, ...(diff.phone && { phone: mobile(diff.phone) }) }, t('saved'))
    if (v) setF(formOf(v))
  }
  // the photo is squared and shrunk on the phone, then goes to <store id>/logo.* in the public logos bucket
  async function upload(x?: File) {
    if (!x || !store) return
    setBusy(true)
    try {
      const b = await makeLogo(x), ext = b.type === 'image/png' ? 'png' : 'webp', name = `${store.id}/logo.${ext}`
      const up = await supabase.storage.from('logos').upload(name, b, { upsert: true, contentType: b.type, cacheControl: '3600' })
      if (up.error) throw up.error
      await logo(`${name}?v=${Date.now()}`)
      toast({ text: t('logoDone') })
    } catch { errorFx(); toast({ text: t('logoFail') }) } finally { setBusy(false); if (file.current) file.current.value = '' }
  }
  const logo = async (path: string | null) => {
    const { error } = await supabase.from('stores').update({ logo_path: path }).eq('id', store!.id)
    if (error) throw error
    successFx(); setD({ ...d, logo: path }); reload()
    if (!path) supabase.storage.from('logos').remove([`${store!.id}/logo.webp`, `${store!.id}/logo.png`]).then(() => {}, () => {}) // the file too; a leftover is harmless
  }
  const say = { name: L('Dukaan ka naam likhein', 'दुकान का नाम लिखें', 'Write the shop’s name'), phone: L('10 ank ka mobile number likhein', '10 अंक का मोबाइल नंबर लिखें', 'Write a 10-digit mobile number'), upi_id: L('UPI ID aisa hota hai: 98xxxxxxxx@ybl', 'UPI ID ऐसा होता है: 98xxxxxxxx@ybl', 'A UPI ID looks like 98xxxxxxxx@ybl'), open_at: L('Dono time bharein', 'दोनों समय भरें', 'Fill in both times') }
  const field = (k: 'name' | 'phone' | 'area' | 'address' | 'notice' | 'upi_id', label: string, hint: string, more: InputHTMLAttributes<HTMLInputElement>) => {
    const err = bad === k ? say[k as 'name'] : ''
    return <div className="field"><label className="vlab" htmlFor={'sd-' + k}>{label}</label>
      <input id={'sd-' + k} className="input" value={f[k]} onChange={(e) => set({ [k]: e.target.value })} aria-invalid={!!err || undefined} aria-describedby={`sd-${k}-h`} {...more} />
      {(err || hint) && <p id={`sd-${k}-h`} className={err ? 'sd-err' : 'vlab sd-hint'} role={err ? 'alert' : undefined}>{err || hint}</p>}</div>
  }
  const now = d.closed_today ? L('Grahak ko dikhta hai: aaj band hai', 'ग्राहक को दिखता है: आज बंद है', 'Customers see: closed today') : d.opens ? L(`Abhi band hai, ${clockIn(d.opens, lang)} par khulegi`, `अभी बंद है, ${clockIn(d.opens, lang)} पर खुलेगी`, `Closed now, opens ${clockIn(d.opens, lang)}`) : L(`Abhi khuli hai, ${hourText(d.close_at)} tak`, `अभी खुली है, ${hourText(d.close_at)} तक`, `Open now, until ${hourText(d.close_at)}`)
  return (
    <main className="screen v2 has-bar sd">
      <TopBar back="/settings" title={title} />
      <p className="vlab">{L('Grahak ko online dukaan, order, bill aur khate ke page par yahi dikhta hai.', 'ग्राहक को ऑनलाइन दुकान, ऑर्डर, बिल और खाते के पेज पर यही दिखता है।', 'Customers see this on the online shop, order, bill and khata pages.')}</p>
      <Tap className="vrow vc" style={{ minHeight: 72, marginTop: 12 }} role="switch" aria-checked={d.closed_today} disabled={busy} onClick={() => send({ closed_today: !d.closed_today }, d.closed_today ? L('Dukaan phir khuli', 'दुकान फिर खुली', 'Open again') : L('Aaj ke liye band', 'आज के लिए बंद', 'Closed for today'))}>
        <span className="t"><b>{L('Aaj dukaan band hai', 'आज दुकान बंद है', 'Closed today')}</b><span>{now}</span></span><span className={`pl-sw ${d.closed_today ? 'on' : ''}`} aria-hidden="true" /></Tap>

      <h2 className="pl-sec">{L('Naam aur pata', 'नाम और पता', 'Name and address')}</h2>
      <div className="vc vblock sd-f">
        {field('name', L('Dukaan ka naam', 'दुकान का नाम', 'Shop name'), '', { maxLength: 60, autoComplete: 'organization' })}
        {field('phone', L('Mobile number', 'मोबाइल नंबर', 'Mobile number'), '', { type: 'tel', inputMode: 'tel', maxLength: 16, autoComplete: 'tel' })}
        <Tap className="sd-row" role="switch" aria-checked={f.show_phone} onClick={() => set({ show_phone: !f.show_phone })}><span>{L('Number grahak ko dikhayein', 'नंबर ग्राहक को दिखाएँ', 'Show the number to customers')}</span><span className={`pl-sw ${f.show_phone ? 'on' : ''}`} aria-hidden="true" /></Tap>
        {field('area', L('Ilaka', 'इलाक़ा', 'Area'), '', { maxLength: 40, placeholder: L('Jaise: Sudama Nagar', 'जैसे: सुदामा नगर', 'Such as Sudama Nagar') })}
        {field('address', L('Poora pata', 'पूरा पता', 'Full address'), L('Grahak ko raasta isi se milta hai', 'ग्राहक को रास्ता इसी से मिलता है', 'Customers get directions from this'), { maxLength: 140, autoComplete: 'street-address', placeholder: L('Dukaan number, gali, paas mein kya hai', 'दुकान नंबर, गली, पास में क्या है', 'Shop number, street, landmark') })}
      </div>

      <h2 className="pl-sec">{L('Dukaan ka time', 'दुकान का समय', 'Shop hours')}</h2>
      <div className="vc vblock">
        <div className="od-hrs" style={{ marginTop: 0 }}>
          <label><span className="vlab">{L('Khulti hai', 'खुलती है', 'Opens')}</span><input id="sd-open_at" type="time" value={f.open_at} onChange={(e) => set({ open_at: e.target.value })} /></label>
          <label><span className="vlab">{L('Band hoti hai', 'बंद होती है', 'Closes')}</span><input type="time" value={f.close_at} onChange={(e) => set({ close_at: e.target.value })} /></label>
        </div>
        {bad === 'open_at' && <p className="sd-err" role="alert">{say.open_at}</p>}
        <label className="vlab" htmlFor="sd-off">{L('Hafte mein chhutti', 'हफ़्ते में छुट्टी', 'Weekly day off')}</label>
        <select id="sd-off" className="input" value={f.weekly_off ?? ''} onChange={(e) => set({ weekly_off: e.target.value === '' ? null : Number(e.target.value) })}>
          <option value="">{L('Koi nahi, roz khulti hai', 'कोई नहीं, रोज़ खुलती है', 'None, open every day')}</option>
          {[1, 2, 3, 4, 5, 6, 0].map((x) => <option key={x} value={x}>{dayName(x, lang === 'hi' ? 'hi' : 'en')}</option>)}
        </select>
        <p className="vlab sd-hint">{L('Band time mein bhi order aa sakta hai. Jawab ke 30 minute dukaan khulne se ginte hain.', 'बंद समय में भी ऑर्डर आ सकता है। जवाब के 30 मिनट दुकान खुलने से गिनते हैं।', 'Orders can come while you are closed. The 30 minutes to answer count from opening.')}</p>
      </div>

      <h2 className="pl-sec">{L('Grahak ke liye', 'ग्राहक के लिए', 'For customers')}</h2>
      <div className="vc vblock sd-f">
        {field('notice', L('Khaas soochna', 'ख़ास सूचना', 'Notice'), L('Online dukaan mein sabse upar dikhegi. Kaam ho jaye to hata dein', 'ऑनलाइन दुकान में सबसे ऊपर दिखेगी। काम हो जाए तो हटा दें', 'Shows at the top of the online shop. Remove it when it is over'), { maxLength: 100, placeholder: L('Jaise: Diwali par 5 baje band', 'जैसे: दिवाली पर 5 बजे बंद', 'Such as: Closing at 5 on Diwali') })}
        {field('upi_id', t('upiId'), L('Udhaar aur bill ka paisa isi par aata hai', 'उधार और बिल का पैसा इसी पर आता है', 'Udhaar and bill payments come here'), { maxLength: 60, autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false, inputMode: 'email', placeholder: '98xxxxxxxx@ybl' })}
      </div>

      <h2 className="pl-sec">{t('logoTitle')}</h2>
      <div className="vc vblock vlogo">
        <span className="vlogo-img">{logoUrl(d.logo) ? <img src={logoUrl(d.logo)} alt="" /> : <Icon name="camera" size={28} />}</span>
        <span className="t"><b>{t('logoTitle')}</b><small>{t('logoHint')}</small></span>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
        <div className="vlogo-acts">
          <Tap className="btn outline s" disabled={busy} onClick={() => file.current?.click()}><Icon name="camera" size={22} />{busy ? t('logoBusy') : d.logo ? t('logoChange') : t('logoAdd')}</Tap>
          {d.logo && !busy && <Tap className="btn outline s" onClick={() => logo(null).catch(() => { errorFx(); toast({ text: t('saveFailed') }) })}><Icon name="x" size={22} />{t('logoRemove')}</Tap>}
        </div>
      </div>
      {d.slug && !n && <a className="btn outline tap" style={{ textDecoration: 'none', marginTop: 16 }} href={'/s/' + d.slug} target="_blank" rel="noreferrer"><Icon name="eye" size={24} />{t('seeAsCust')}</a>}
      {n > 0 && <div className="sd-save"><Tap className="btn primary" disabled={busy} onClick={save}><Icon name="tick" size={24} />{L('Save karein', 'सेव करें', 'Save')}</Tap></div>}
    </main>
  )
}
