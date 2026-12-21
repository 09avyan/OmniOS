import { useEffect, useState } from 'react'
import { clearPlanCache } from '../lib/plan'
import { LANGS, useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { flushQueue, queuedCount } from '../lib/offlineQueue'
import { supabase } from '../lib/supabase'
import { notifyFx, setSound, soundEnabled } from '../lib/feedback'
import { askText, Sheet, Tap, toast, TopBar } from '../components/ui'
import { Icon, Logo } from '../components/Icon'
import { navigate } from '../lib/router'
import { setSpeakOn, setTheme, speakOn, theme, type Theme } from '../lib/prefs'

export function Settings() {
  const { t, lang, setLang } = useT()
  const { store, reload } = useStore()
  const [snd, setSnd] = useState(soundEnabled())
  const [askOut, setAskOut] = useState(false)
  const [phonesOpen, setPhonesOpen] = useState(false)
  const [look, setLook] = useState<Theme>(theme())
  const [spk, setSpk] = useState(speakOn())
  // wrong-PIN lockouts on this shop in the last 7 days (migration 0016): the owner should hear about guessing attempts
  const [alerts, setAlerts] = useState<{ device: string | null; fails: number; at: string }[]>([])
  // sponsored items on this shop's customer page (migration 0036): what shows now + one switch
  const [spon, setSpon] = useState<{ on: boolean; by_admin: boolean; items: { name: string; brand: string; offer: string | null }[] } | null>(null)
  useEffect(() => { supabase.rpc('my_sponsored').then(({ data }) => { if (data) setSpon(data as NonNullable<typeof spon>) }, () => {}) }, [])
  const flipSpon = async () => {
    if (!spon || spon.by_admin) return
    const { data, error } = await supabase.rpc('sponsor_optout', { p_on: !spon.on })
    if (error) { toast({ text: t('offline') }); return }
    setSpon(data as NonNullable<typeof spon>)
  }
  useEffect(() => { supabase.rpc('recent_login_alerts').then(({ data }) => { const w = Date.now() - 7 * 864e5; setAlerts(((data ?? []) as { device: string | null; fails: number; at: string }[]).filter((a) => +new Date(a.at) > w)) }) }, [])

  function pickLang(l: typeof lang) {
    setLang(l)
    if (store) supabase.from('stores').update({ language: l }).eq('id', store.id).then(() => {})
  }
  const R = ({ icon, label, val, onClick }: { icon: string; label: string; val?: string; onClick: () => void }) => (
    <Tap className="vrow" onClick={onClick}><Icon name={icon} size={24} /><span className="t"><b>{label}</b></span>{val && <span className="val">{val}</span>}<Icon name="chev" size={22} /></Tap>
  )
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/" title={t('settings')} />
      {alerts.length > 0 && (
        <p className="vnote" role="alert" style={{ marginBottom: 12 }}><b>{lang === 'en' ? `${alerts.length} wrong-PIN lockout(s) this week. Last: ${alerts[0].device ?? 'unknown phone'}. Change your PIN if it was not you.` : lang === 'hi' ? `इस हफ़्ते ${alerts.length} बार गलत PIN से लॉक हुआ। आख़िरी: ${alerts[0].device ?? 'अज्ञात फ़ोन'}। आप नहीं थे तो PIN बदलवाएँ।` : `Is hafte ${alerts.length} baar galat PIN se lock hua. Aakhri: ${alerts[0].device ?? 'anjaan phone'}. Aap nahi the to PIN badalwayein.`}</b></p>
      )}
      <div className="vset pl-set">
        <div className="vc"><div className="vrow" style={{ minHeight: 80 }}><Logo size={48} /><span className="t"><b>{store?.name}</b><span>{store?.code}</span></span></div></div>

        <h2 className="pl-sec">{t('plSecShop')}</h2>
        <div className="vc">
          <R icon="store" label={t('myStore')} onClick={() => navigate('/dukaan')} />
          <R icon="qr" label={t('upiId')} val={store?.upi_id ?? t('upiNotSet')} onClick={async () => { const v = (await askText({ title: t('upiAsk'), initial: store?.upi_id ?? '' }) ?? '').trim(); if (!v) return; const { error } = await supabase.from('stores').update({ upi_id: v }).eq('id', store!.id); if (error) { toast({ text: t('upiBad') }); return } toast({ text: t('saved') }); reload() }} />
          {spon && <Tap className="vrow" role="switch" aria-checked={spon.on} aria-disabled={spon.by_admin} onClick={flipSpon}><Icon name="spark" size={24} />
            <span className="t"><b>{t('sponTitle')}</b><span>{spon.by_admin ? t('sponAdmin') : spon.items.length ? spon.items.map((i) => `${i.brand}: ${i.name}`).join(', ') : t('sponNone')}</span></span>
            <span className={`pl-sw ${spon.on ? 'on' : ''}`}>{spon.on ? t('on') : t('off')}</span></Tap>}
        </div>
        {spon && <p className="lab" style={{ margin: '8px 4px 0' }}>{t('sponNote')}</p>}

        <h2 className="pl-sec">{t('language')}</h2>
        <div className="vseg vseg3" role="group" aria-label={t('language')}>
          {LANGS.map((l) => <button key={l.id} aria-pressed={lang === l.id} onClick={() => pickLang(l.id)}>{l.label}</button>)}
        </div>
        <h2 className="pl-sec">{t('themeTitle')}</h2>
        <div className="vseg vseg3" role="group" aria-label={t('themeTitle')}>
          {([['light', t('themeLight')], ['dark', t('themeDark')], ['auto', t('themeAuto')]] as [Theme, string][]).map(([k, l]) => <button key={k} aria-pressed={look === k} onClick={() => { setTheme(k); setLook(k) }}>{l}</button>)}
        </div>

        <h2 className="pl-sec">{t('plSecVoice')}</h2>
        <div className="vc">
          <Tap className="vrow" role="switch" aria-checked={spk} onClick={() => { setSpeakOn(!spk); setSpk(!spk) }}><Icon name="vol" size={24} /><span className="t"><b>{t('speakAns')}</b></span><span className={`pl-sw ${spk ? 'on' : ''}`}>{spk ? t('on') : t('off')}</span></Tap>
          <Tap className="vrow" role="switch" aria-checked={snd} onClick={() => { setSound(!snd); setSnd(!snd) }}><Icon name="sound" size={24} /><span className="t"><b>{t('sound')}</b></span><span className={`pl-sw ${snd ? 'on' : ''}`}>{snd ? t('on') : t('off')}</span></Tap>
          <R icon="sound" label={t('testSound')} onClick={notifyFx} />
        </div>

        <h2 className="pl-sec">{t('plSecPhones')}</h2>
        <div className="vc"><R icon="lock" label={t('phones')} onClick={() => setPhonesOpen(true)} /></div>

        <h2 className="pl-sec">{t('plSecOrders')}</h2>
        <div className="vc">
          <R icon="doc" label={t('rowReceipts')} onClick={() => navigate('/receipts')} />
          <R icon="bag" label={t('rowBags')} onClick={() => navigate('/bags')} />
        </div>

        <h2 className="pl-sec">{t('plSecHelp')}</h2>
        <div className="vc">
          <R icon="tools" label={t('rowSoon')} onClick={() => navigate('/soon')} />
          <R icon="doc" label={t('terms')} onClick={() => navigate('/terms')} />
        </div>
        <Tap className="btn outline" style={{ marginTop: 24 }} onClick={() => setAskOut(true)}><Icon name="out" size={22} />{t('logout')}</Tap>
      </div>
      <Sheet open={phonesOpen} onClose={() => setPhonesOpen(false)}>
        <h2 className="h2">{t('phones')}</h2><div className="gap8" />
        <p className="lab">{t('phonesBody')}</p><div className="gap16" />
        {phonesOpen && <Phones />}
        <div className="gap16" />
        <Tap className="btn quiet" onClick={() => setPhonesOpen(false)}>{t('ok')}</Tap>
      </Sheet>
      <Sheet open={askOut} onClose={() => setAskOut(false)}>
        <h2 className="h2">{t('logoutAsk')}</h2><div className="gap8" />
        <p style={{ color: 'var(--ink)' }}>{t('logoutAskBody')}</p><div className="gap24" />
        <div className="stack">
          <Tap className="btn primary" onClick={() => setAskOut(false)}>{t('logoutNo')}</Tap>
          <Tap className="btn outline" onClick={async () => { const n = queuedCount(); if (n) { void flushQueue(); toast({ text: t('logoutWait').replace('{n}', String(n)) }); return } /* waiting bills would be lost */ await supabase.auth.signOut(); clearPlanCache(); navigate('/', true); toast({ text: t('loggedOut') }) }}>{t('logoutYes')}</Tap>
        </div>
      </Sheet>
    </main>
  )
}

type Device = { id: string; session_id: string; label: string; last_seen: string }
const sessionIdOf = (jwt?: string) => { try { return JSON.parse(atob((jwt ?? '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).session_id as string } catch { return '' } }

function Phones() {
  const { t, lang } = useT()
  const { session } = useStore()
  const [list, setList] = useState<Device[] | null>(null)
  const mine = sessionIdOf(session?.access_token)
  const load = () => supabase.from('store_devices').select('id,session_id,label,last_seen').eq('revoked', false).order('last_seen', { ascending: false })
    .then(({ data }) => setList((data as Device[]) ?? []))
  useEffect(() => { load() }, [])
  const when = (iso: string) => new Date(iso).toLocaleString(lang === 'en' ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  if (!list) return <div className="skel" style={{ height: 72 }} />
  return (
    <div className="stack">
      {list.map((d) => (
        <div key={d.id} className="rowb" style={{ cursor: 'default' }}>
          <span className="grow">{d.label}<span className="lab" style={{ display: 'block', fontSize: 17, fontWeight: 500, lineHeight: '20px' }}>
            {d.session_id === mine ? t('thisPhone') : `${t('lastSeen')}: ${when(d.last_seen)}`}</span></span>
          {d.session_id !== mine && <Tap className="btn outline small" onClick={async () => {
            const { error } = await supabase.rpc('device_revoke', { p_id: d.id })
            toast({ text: error ? t('offline') : t('phoneRemoved') }); if (!error) load()
          }}>{t('removePhone')}</Tap>}
        </div>
      ))}
    </div>
  )
}
