import { useEffect, useState } from 'react'
import { Icon, Logo } from '../../components/Icon'
import './mockups.css'

// /v2 design review: two STATIC Home mockups (sample numbers) for the owner to choose between.
// Not linked from the app. Once a look is chosen, the real v2 screens replace this file.

type Lang = 'hg' | 'hi' | 'en'
type Pick = 'a' | 'b'
const L = (lang: Lang, hg: string, hi: string, en: string) => (lang === 'en' ? en : lang === 'hi' ? hi : hg)

// sample numbers for a mid-size Indore kirana (shown with a "Namuna" label, never saved anywhere)
const S = { shop: 'Gupta General Store', sales: 6840, bills: 31, cash: 3910, upi: 2150, udhaar: 780, vsYday: 520, owe: 14260, oweN: 18, orders: 2 }
const PEOPLE = [{ n: 'Verma ji', a: 2400, d: 22 }, { n: 'Sharma ji', a: 1150, d: 9 }]
const BILLS = [
  { n: 'Sharma ji', items: 4, time: '7:42', pay: 'udhaar' as const, a: 312 },
  { n: '', items: 2, time: '7:31', pay: 'upi' as const, a: 96 },
  { n: 'Pinky', items: 7, time: '7:20', pay: 'cash' as const, a: 540 },
]
const rs = (n: number) => '₹' + n.toLocaleString('en-IN')

export function Mockups() {
  const [pick, setPick] = useState<Pick>(() => (location.hash === '#b' ? 'b' : 'a'))
  const [lang, setLang] = useState<Lang>('hg')
  const [note, setNote] = useState(false)
  useEffect(() => { history.replaceState(history.state, '', '#' + pick); window.scrollTo(0, 0) }, [pick])
  useEffect(() => {
    // Anek (Ek Type, made for Indian scripts) is only for mockup B; loaded here so the live app never downloads it
    if (document.getElementById('mk-anek')) return
    const l = document.createElement('link')
    l.id = 'mk-anek'; l.rel = 'stylesheet'
    l.href = 'https://fonts.googleapis.com/css2?family=Anek+Devanagari:wdth,wght@75..100,500..800&family=Anek+Latin:wdth,wght@75..100,500..800&display=swap'
    document.head.appendChild(l)
  }, [])
  useEffect(() => { if (!note) return; const id = setTimeout(() => setNote(false), 2200); return () => clearTimeout(id) }, [note])
  const tap = () => setNote(true)

  return (
    <div className={'mk mk-' + pick} lang={lang === 'hi' ? 'hi' : 'en'} onClickCapture={(e) => { if ((e.target as HTMLElement).closest('.mk-phone button')) tap() }}>
      <div className="mk-pick" role="group" aria-label="Mockup">
        <div className="mk-seg">
          <button className={pick === 'a' ? 'on' : ''} onClick={() => setPick('a')}>A {L(lang, 'Purana, behtar', 'पुराना, बेहतर', 'Current, improved')}</button>
          <button className={pick === 'b' ? 'on' : ''} onClick={() => setPick('b')}>B {L(lang, 'Naya look', 'नया लुक', 'New look')}</button>
        </div>
        <div className="mk-seg mk-lang">
          {(['hg', 'hi', 'en'] as Lang[]).map((k) => <button key={k} className={lang === k ? 'on' : ''} onClick={() => setLang(k)}>{k === 'hg' ? 'Hinglish' : k === 'hi' ? 'हिंदी' : 'English'}</button>)}
        </div>
        <p>{L(lang, 'Namuna: number sirf misaal hain, buttons abhi kaam nahi karte.', 'नमूना: नंबर सिर्फ़ मिसाल हैं, बटन अभी काम नहीं करते।', 'Mockup: sample numbers, buttons do not work yet.')}</p>
      </div>
      <div className="mk-phone">{pick === 'a' ? <HomeA lang={lang} /> : <HomeB lang={lang} />}</div>
      {note && <div className="mk-toast" role="status">{L(lang, 'Yeh namuna hai. Look pasand aaye to asli bana denge.', 'यह नमूना है। लुक पसंद आए तो असली बना देंगे।', 'This is a mockup. Pick a look and it gets built for real.')}</div>}
    </div>
  )
}

const payWord = (lang: Lang, p: 'cash' | 'upi' | 'udhaar') => (p === 'udhaar' ? L(lang, 'Udhaar', 'उधार', 'Udhaar') : p === 'upi' ? 'UPI' : 'Cash')
const walkIn = (lang: Lang) => L(lang, 'Bina naam', 'बिना नाम', 'Walk-in')
const tabs = (lang: Lang) => [
  { i: 'home', w: L(lang, 'Ghar', 'घर', 'Home') },
  { i: 'bill', w: 'Bill' },
  { i: 'box', w: L(lang, 'Maal', 'माल', 'Stock') },
  { i: 'book', w: L(lang, 'Udhaar', 'उधार', 'Udhaar') },
]

/* ---------- A: today's look (ink, teal voice, amber udhaar), cleaner order ---------- */
function HomeA({ lang }: { lang: Lang }) {
  const total = S.cash + S.upi + S.udhaar
  const seg = [
    { k: 'cash', w: 'Cash', v: S.cash },
    { k: 'upi', w: 'UPI', v: S.upi },
    { k: 'ud', w: payWord(lang, 'udhaar'), v: S.udhaar },
  ]
  return (
    <main className="a-screen">
      <header className="a-top">
        <Logo size={40} />
        <h1>{S.shop}</h1>
        <button className="a-hb"><Icon name="qr" size={22} />QR</button>
        <button className="a-hb"><Icon name="sliders" size={22} />{L(lang, 'Setting', 'सेटिंग', 'Settings')}</button>
      </header>

      <button className="a-today">
        <span className="a-row"><span className="a-lab">{L(lang, 'Aaj ki bikri', 'आज की बिक्री', "Today's sales")}</span><span className="a-chip">{S.bills} bill</span></span>
        <span className="a-big">{rs(S.sales)}</span>
        <span className="a-bar" aria-hidden="true">{seg.map((s) => <i key={s.k} className={'a-' + s.k} style={{ flexGrow: s.v / total }} />)}</span>
        <span className="a-split">{seg.map((s) => <span key={s.k}><span className={'a-dot a-' + s.k} />{s.w}<b className={s.k === 'ud' ? 'ud' : ''}>{rs(s.v)}</b></span>)}</span>
        <span className="a-more">{L(lang, 'Poora hisaab', 'पूरा हिसाब', 'Full hisaab')}<Icon name="chev" size={20} /></span>
      </button>

      <section className="a-card">
        <button className="a-line a-head">
          <Icon name="book" size={24} />
          <span className="t"><b>{L(lang, 'Udhaar lena baaki', 'उधार लेना बाकी', 'Udhaar to collect')}</b><span>{S.oweN} {L(lang, 'log', 'लोग', 'people')}</span></span>
          <b className="ud a-fig">{rs(S.owe)}</b><Icon name="chev" size={22} />
        </button>
        {PEOPLE.map((p) => (
          <button key={p.n} className="a-line">
            <span className="t"><b>{p.n}</b><span>{L(lang, `${p.d} din se`, `${p.d} दिन से`, `for ${p.d} days`)}</span></span>
            <b className="ud">{rs(p.a)}</b>
          </button>
        ))}
      </section>

      <div className="a-quick">
        <button className="a-btn fill"><Icon name="receipt" size={26} />Bill</button>
        <button className="a-btn"><Icon name="box" size={26} />{L(lang, 'Maal aaya', 'माल आया', 'Stock in')}</button>
        <button className="a-btn"><span className="teal"><Icon name="mic" size={26} /></span>{L(lang, 'Poochho', 'पूछो', 'Ask')}</button>
      </div>

      <button className="a-card a-line a-solo">
        <Icon name="bag" size={24} /><span className="t"><b>{L(lang, 'Online order', 'ऑनलाइन ऑर्डर', 'Online orders')}</b></span>
        <span className="a-new">{L(lang, `${S.orders} naye`, `${S.orders} नए`, `${S.orders} new`)}</span>
      </button>

      <section className="a-card">
        <div className="a-line a-head static">
          <span className="t"><b>{L(lang, 'Aaj ke bill', 'आज के बिल', "Today's bills")}</b></span>
          <button className="a-link">{L(lang, 'Sab dekho', 'सब देखो', 'See all')}</button>
        </div>
        {BILLS.map((b, i) => (
          <button key={i} className="a-line">
            <span className="t"><b>{b.n || walkIn(lang)}</b><span>{L(lang, `${b.items} saaman, ${b.time} baje, ${payWord(lang, b.pay)}`, `${b.items} सामान, ${b.time} बजे, ${payWord(lang, b.pay)}`, `${b.items} items, ${b.time} pm, ${payWord(lang, b.pay)}`)}</span></span>
            <b className={b.pay === 'udhaar' ? 'ud' : ''}>{rs(b.a)}</b>
          </button>
        ))}
      </section>

      <button className="a-bolo"><b>{L(lang, 'Bolo', 'बोलो', 'Speak')}</b><span>{L(lang, 'Sharma ji, 2 kilo cheeni…', 'शर्मा जी, 2 किलो चीनी…', 'Sharma ji, 2 kilo sugar…')}</span><i><Icon name="mic" size={28} stroke={2.2} /></i></button>
      <nav className="a-tabs">{tabs(lang).map((t, i) => <button key={t.i} className={i === 0 ? 'on' : ''}><Icon name={t.i} size={26} />{t.w}</button>)}</nav>
    </main>
  )
}

/* ---------- B: "Ballpoint" (khata ink blue on paper), voice in the middle of the dock, today as a to-do list ---------- */
function HomeB({ lang }: { lang: Lang }) {
  const day = L(lang, 'Budhvaar, 16 December', 'बुधवार, 16 दिसंबर', 'Wednesday, 16 December')
  return (
    <main className="b-screen">
      <header className="b-top">
        <Logo size={36} />
        <div className="b-name"><h1>{S.shop}</h1><span>{day}</span></div>
        <button className="b-hb"><Icon name="qr" size={22} />QR</button>
        <button className="b-hb"><Icon name="sliders" size={22} />{L(lang, 'Setting', 'सेटिंग', 'Settings')}</button>
      </header>

      <button className="b-today">
        <span className="b-say">{L(lang, 'Aaj', 'आज', 'Today')} <span className="b-num">{rs(S.sales)}</span> <span className="b-tail">{L(lang, 'ki bikri, 31 bill', 'की बिक्री, 31 बिल', 'from 31 bills')}</span></span>
        <span className="b-vs">{L(lang, `Kal se ${rs(S.vsYday)} zyada`, `कल से ${rs(S.vsYday)} ज़्यादा`, `${rs(S.vsYday)} more than yesterday`)}</span>
        <span className="b-cols">
          <span>Cash<b>{rs(S.cash)}</b></span>
          <span>UPI<b>{rs(S.upi)}</b></span>
          <span>{payWord(lang, 'udhaar')}<b className="ud">{rs(S.udhaar)}</b></span>
        </span>
        <span className="b-more">{L(lang, 'Poora hisaab dekho', 'पूरा हिसाब देखो', 'See full hisaab')}<Icon name="chev" size={20} /></span>
      </button>

      <h2 className="b-h">{L(lang, 'Abhi ke kaam', 'अभी के काम', 'To do now')}</h2>
      <section className="b-list">
        <div className="b-task new">
          <Icon name="bag" size={26} />
          <span className="t"><b>{L(lang, `${S.orders} naye online order`, `${S.orders} नए ऑनलाइन ऑर्डर`, `${S.orders} new online orders`)}</b><span>{L(lang, 'Pack karke ready karo', 'पैक करके रेडी करो', 'Pack them and mark ready')}</span></span>
          <button className="b-act">{L(lang, 'Kholo', 'खोलो', 'Open')}</button>
        </div>
        <div className="b-task">
          <Icon name="book" size={26} />
          <span className="t"><b>{L(lang, `Verma ji se ${rs(2400)} lena hai`, `वर्मा जी से ${rs(2400)} लेना है`, `Collect ${rs(2400)} from Verma ji`)}</b><span>{L(lang, '22 din se baaki', '22 दिन से बाकी', 'Due for 22 days')}</span></span>
          <button className="b-act wa"><Icon name="wa" size={22} />{L(lang, 'Yaad dilao', 'याद दिलाओ', 'Remind')}</button>
        </div>
        <div className="b-task">
          <Icon name="box" size={26} />
          <span className="t"><b>{L(lang, '3 saaman gino', '3 सामान गिनो', 'Count 3 items')}</b><span>{L(lang, 'Cheeni, toor dal, Parle-G', 'चीनी, तूर दाल, पारले-जी', 'Sugar, toor dal, Parle-G')}</span></span>
          <button className="b-act">{L(lang, 'Gino', 'गिनो', 'Count')}</button>
        </div>
        <button className="b-task link">
          <span className="t"><b>{L(lang, `Udhaar: ${S.oweN} log, kul ${rs(S.owe)}`, `उधार: ${S.oweN} लोग, कुल ${rs(S.owe)}`, `Udhaar: ${S.oweN} people, ${rs(S.owe)} in all`)}</b></span>
          <Icon name="chev" size={22} />
        </button>
      </section>

      <div className="b-hrow"><h2 className="b-h">{L(lang, 'Pichhle bill', 'पिछले बिल', 'Latest bills')}</h2><button className="b-link">{L(lang, 'Sab bill', 'सब बिल', 'All bills')}</button></div>
      <section className="b-list">
        {BILLS.map((b, i) => (
          <button key={i} className="b-bill">
            <span className="b-time">{b.time}</span>
            <span className="t"><b>{b.n || walkIn(lang)}</b><span>{L(lang, `${b.items} saaman`, `${b.items} सामान`, `${b.items} items`)}, {payWord(lang, b.pay)}</span></span>
            <b className={'b-amt' + (b.pay === 'udhaar' ? ' ud' : '')}>{rs(b.a)}</b>
          </button>
        ))}
      </section>

      <nav className="b-dock">
        {tabs(lang).slice(0, 2).map((t, i) => <button key={t.i} className={i === 0 ? 'on' : ''}><Icon name={t.i} size={26} />{t.w}</button>)}
        <button className="b-mic"><i><Icon name="mic" size={34} stroke={2.2} /></i>{L(lang, 'Bolo', 'बोलो', 'Speak')}</button>
        {tabs(lang).slice(2).map((t) => <button key={t.i}><Icon name={t.i} size={26} />{t.w}</button>)}
      </nav>
    </main>
  )
}
