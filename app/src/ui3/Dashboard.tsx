import { useState } from 'react'
import { rupees, useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { navigate } from '../lib/router'
import { BottomBar, Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { NetNote } from '../components/NetNote'
import { NumberSheet } from '../components/Pad'
import { CheckList } from '../screens/v2/CheckList'
import { useToolsToday } from '../screens/plus/HomeTools'
import { useL } from '../screens/plus/common'
import { dayPhase } from '../screens/v2/homeLogic'
import { useNewOrders } from '../screens/Orders'
import { useHome } from '../ui2/homeData'
import { PlanStrip } from '../ui2/PlanStrip'
import { useJobs } from '../ui2/jobs'
import { progress, readDeck, readTarget, saveTarget } from './deck'

// Version 3: a business dashboard on one screen. Today's numbers against the owner's own target, then what needs attention
// (each check always in the same place), then the four jobs the owner chose, under the thumb. See DESIGN-v3.md.
export function Dashboard() {
  const { t } = useT()
  const { L } = useL()
  const { store } = useStore()
  const { h, low, load, hide, flip } = useHome()
  const fresh = useNewOrders()
  const tools = useToolsToday()
  const jobs = useJobs().flatMap(([, rows]) => rows)
  const [deck] = useState(readDeck)
  const id = store?.id ?? ''
  const [target, setTarget] = useState(() => readTarget(id))
  const [ask, setAsk] = useState(false)

  const sales = h ? +h.sum.sales : 0, bills = h ? +h.sum.bills : 0, back = h ? +(h.sum.udhaar_collected ?? 0) : 0
  const { fill, mark } = progress(sales, target, (h?.week ?? []).slice(0, -1).map((d) => +d.sales))
  const money = (n: number) => (hide ? '₹ ••' : rupees(n))
  const gap = target ? target - sales : 0

  const debtor = h?.brief.collect.find((c) => +c.balance > 0 && (c.days ?? 0) >= 7)
  const checks: { word: string; val: string | null; to: string }[] = [
    { word: L('Naya order', 'नया ऑर्डर', 'New order'), val: fresh > 0 ? String(fresh) : null, to: '/orders' },
    { word: L('Kam maal', 'कम माल', 'Low stock'), val: low.length ? String(low.length) : null, to: low.length ? '/maal?f=low' : '/maal' },
    { word: L('Udhaar', 'उधार', 'Udhaar'), val: debtor ? L(`${debtor.days} din`, `${debtor.days} दिन`, `${debtor.days} days`) : null, to: debtor ? '/udhaar/' + debtor.id : '/udhaar' },
    { word: L('Rate badla', 'रेट बदला', 'Rates'), val: tools.rates ? String(tools.rates) : null, to: '/rate' },
    { word: L('Kharab maal', 'ख़राब माल', 'Damaged'), val: tools.damage ? String(tools.damage) : null, to: '/kharab' },
    { word: L('Din band', 'दिन बंद', 'Close day'), val: dayPhase(new Date()) === 'evening' && bills > 0 && !tools.closed ? L('Baaki', 'बाकी', 'To do') : null, to: '/galla' },
  ]
  const lit = checks.filter((x) => x.val).length

  return (
    <div className="app">
      <main className="screen v2 has-bar dash">
        <header className="vtop"><h1>{store?.name}</h1>
          <Tap className="ib" aria-pressed={hide} aria-label={hide ? L('Bikri dikhayein', 'बिक्री दिखाएँ', 'Show sales') : L('Bikri chhupayein', 'बिक्री छुपाएँ', 'Hide sales')} onClick={flip}><Icon name={hide ? 'eyeOff' : 'eye'} size={24} /></Tap>
        </header>
        {h === null
          ? <div className="db-p db-err"><p>{L('Aaj ka hisaab nahi khula.', 'आज का हिसाब नहीं खुला।', "Today's numbers did not load.")}</p><Tap className="btn outline s" onClick={load}><Icon name="undo" size={22} />{t('retry')}</Tap></div>
          : <section className="db-p" aria-label={L('Aaj ka hisaab', 'आज का हिसाब', "Today's numbers")}>
            <Tap className="db-day" onClick={() => navigate('/hisaab')} aria-busy={!h}>
              <span>{L('Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</span><span>{h && !hide && L(`${bills} bill`, `${bills} बिल`, bills === 1 ? '1 bill' : `${bills} bills`)}<Icon name="chev" size={20} /></span>
              {h ? <b>{hide ? '₹ ••••' : rupees(sales)}</b> : <i className="vsk" />}
            </Tap>
            <div className="db-bar" aria-hidden="true">{!hide && <i style={{ width: `${(fill * 100).toFixed(1)}%` }} />}{mark && !hide && <u />}</div>
            <Tap className="db-tgt" onClick={() => setAsk(true)}>
              <span>{hide ? L('Target', 'टारगेट', 'Target')
                : target ? (gap > 0 ? L(`Target ${rupees(target)}, ${rupees(gap)} baaki`, `टारगेट ${rupees(target)}, ${rupees(gap)} बाकी`, `Target ${rupees(target)}, ${rupees(gap)} to go`) : L(`Target ${rupees(target)} poora hua`, `टारगेट ${rupees(target)} पूरा हुआ`, `Target ${rupees(target)} reached`))
                : mark ? L(`Hafte ka best ${rupees(mark)}`, `हफ़्ते का सबसे अच्छा ${rupees(mark)}`, `Best this week ${rupees(mark)}`) : L('Roz ka target', 'रोज़ का टारगेट', 'Daily target')}</span>
              <u>{target ? L('Badlein', 'बदलें', 'Change') : L('Target lagayein', 'टारगेट लगाएँ', 'Set target')}</u>
            </Tap>
            <dl className="db-r3">{([[t('payCash'), h?.sum.cash], ['UPI', h?.sum.upi], [t('udhaar'), h?.sum.udhaar_given]] as const).map(([w, v]) => <div key={w}><dt>{w}</dt><dd>{h ? money(+(v ?? 0)) : '–'}</dd></div>)}</dl>
            <div className="db-r2">
              <Tap onClick={() => navigate('/udhaar')}><span>{L('Lena hai', 'लेना है', 'To collect')}</span><b>{h ? money(+(h.brief.udhaar_total ?? 0)) : '–'}</b></Tap>
              <Tap onClick={() => navigate('/suppliers')}><span>{L('Dena hai', 'देना है', 'To pay')}</span><b>{h?.dena == null ? '–' : money(h.dena)}</b></Tap>
            </div>
          </section>}
        <section className="db-p db-l" aria-label={lit ? L(`${lit} jagah dhyan dein`, `${lit} जगह ध्यान दें`, `${lit} need you`) : L('Dhyan dein', 'ध्यान दें', 'Needs you')}>
          {checks.map((x) => <Tap key={x.word} className={x.val ? 'lit' : ''} onClick={() => navigate(x.to)}><span>{x.word}</span><b>{x.val ?? '–'}</b></Tap>)}
        </section>
        <NetNote />
        <CheckList L={L} />
        <PlanStrip win={!hide && back > 0 ? { kind: 'collected', rs: back } : null} />
        <Tap className="ulink db-chg" onClick={() => navigate('/aur?deck=1')}>{L('Neeche ke button badlein', 'नीचे के बटन बदलें', 'Change the buttons below')}</Tap>
        <section className="db-deck db-keys" aria-label={L('Aapke button', 'आपके बटन', 'Your buttons')}>{deck.map((to) => { const x = jobs.find((j) => j.to === to); return x && <Tap key={to} onClick={() => navigate(to)}><Icon name={x.icon} size={26} /><span>{x.word}</span>{!!x.n && <em>{x.n}</em>}</Tap> })}</section>
      </main>
      <NumberSheet open={ask} title={L('Roz ka bikri target', 'रोज़ का बिक्री टारगेट', 'Daily sales target')} initial={target} unit="₹" decimals={false} zero onClose={() => setAsk(false)} onDone={(n) => { saveTarget(id, n || null); setTarget(n || null) }} />
      <BottomBar active="home" onMic={() => navigate('/bolo')} />
    </div>
  )
}
