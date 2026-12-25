import { useEffect, useState } from 'react'
import { Bar, CxNote, readLang, saveLang } from '../components/Cx'
import { Icon } from '../components/Icon'
import type { L3 as Lang } from '../components/BillCard'
import { pub } from '../lib/supabase'
import { navigate } from '../lib/router'
import { myShops, useCustPage, type MyShop } from '../lib/cust'
import { phonKey, devToLatin } from '../voice/normalize'

// A customer without the QR or the link: /s. They type the name on the shop's board or its phone number.
// There is no list of shops to browse, on purpose: one shop never leads its customers to another.
const F: Record<Lang, { title: string; bad: string; hint: string; mine: string; how: string; none: string; noneP: string; err: string; owner: string }> = {
  hinglish: { title: 'Apni dukaan kholein', bad: 'Yeh dukaan nahi mili. Naam se dhoondhein.', hint: 'Dukaan ka naam ya phone number', mine: 'Meri dukaanein', how: 'Naam waise likhein jaise dukaan ke board par hai. Dukaan ka poora phone number bhi chalega.', none: 'Is naam ki dukaan nahi mili', noneP: 'Dukaan ka phone number likhkar dekhein, ya dukaandaar se WhatsApp par link maangein.', err: 'Internet nahi chal raha. Phir se koshish karein.', owner: 'Dukaandaar hain? Yahan login karein' },
  hi: { title: 'अपनी दुकान खोलें', bad: 'यह दुकान नहीं मिली। नाम से ढूँढें।', hint: 'दुकान का नाम या फ़ोन नंबर', mine: 'मेरी दुकानें', how: 'नाम वैसे लिखें जैसे दुकान के बोर्ड पर है। दुकान का पूरा फ़ोन नंबर भी चलेगा।', none: 'इस नाम की दुकान नहीं मिली', noneP: 'दुकान का फ़ोन नंबर लिखकर देखें, या दुकानदार से WhatsApp पर लिंक माँगें।', err: 'इंटरनेट नहीं चल रहा। फिर से कोशिश करें।', owner: 'दुकानदार हैं? यहाँ लॉगिन करें' },
  en: { title: 'Open your shop', bad: 'This shop was not found. Search by name.', hint: 'Shop name or phone number', mine: 'My shops', how: 'Write the name as it is on the shop’s board. The shop’s full phone number works too.', none: 'No shop with this name', noneP: 'Try the shop’s phone number, or ask the shopkeeper for the link on WhatsApp.', err: 'No internet. Try again.', owner: 'Are you a shopkeeper? Log in here' },
}
const Row = ({ s }: { s: MyShop }) => <li><button onClick={() => navigate('/s/' + s.slug)}><span><b>{s.name}</b>{s.area}</span><Icon name="chev" size={22} /></button></li>

export function FindShop({ bad }: { bad?: boolean }) {
  const [lang, setLang] = useState<Lang>(() => readLang('en')), L = F[lang]
  const [q, setQ] = useState(''), [got, setGot] = useState<{ q: string; list: MyShop[] | null } | null>(null)
  const [mine] = useState(myShops)
  useCustPage(L.title)
  // opened from the icon on the phone's home screen: straight to the last shop
  useEffect(() => { if (/[?&]go=1/.test(location.search) && mine[0]) navigate('/s/' + mine[0].slug, true) }, [mine])
  const digits = q.replace(/\D/g, ''), num = /^[\d\s+-]+$/.test(q.trim()), ask = num ? digits.length >= 10 : q.trim().length >= 3
  useEffect(() => {
    if (!ask) return
    let on = true
    const id = setTimeout(() => {
      pub.rpc('shop_find', { p_q: q, p_q2: /[\u0900-\u097f]/.test(q) ? q.trim().split(/\s+/).map(devToLatin).join(' ') : null })
        .then(({ data, error }) => { if (on) setGot({ q, list: error ? null : best(data as MyShop[], q) }) }, () => { if (on) setGot({ q, list: null }) })
    }, 350)
    return () => { on = false; clearTimeout(id) }
  }, [q, ask])
  const res = ask && got?.q === q ? got : null
  return (
    <main className="c fs">
      <Bar lang={lang} onLang={(l) => { setLang(l); saveLang(l) }} title={L.title} />
      <form className="c-find" role="search" onSubmit={(e) => { e.preventDefault(); if (res?.list?.length === 1) navigate('/s/' + res.list[0].slug) }}><div>
        <span className="c-fb" aria-hidden="true"><Icon name="search" size={22} /></span>
        <input type="search" enterKeyHint="search" autoComplete="off" maxLength={40} aria-label={L.hint} placeholder={L.hint} value={q} onChange={(e) => setQ(e.target.value)} />
      </div></form>
      <div className="c-body" aria-live="polite">
        {bad && !q && <p className="c-tell">{L.bad}</p>}
        {res ? res.list === null ? <p className="c-tell">{L.err}</p> : res.list.length ? <ul className="c-mine">{res.list.map((s) => <Row key={s.slug} s={s} />)}</ul> : <CxNote title={L.none} text={L.noneP} />
          : <>{mine.length > 0 && !q && <section className="c-box"><header><h2>{L.mine}</h2></header><ul className="c-mine">{mine.map((s) => <Row key={s.slug} s={s} />)}</ul></section>}<p className="fs-how">{L.how}</p></>}
        <button className="c-link fs-own" onClick={() => navigate('/')}>{L.owner}</button>
      </div>
    </main>
  )
}
/** the same sound first, so "sarma" still puts Sharma on top */
const best = (l: MyShop[] | null, q: string) => { const k = phonKey(q); return [...(l ?? [])].sort((a, b) => +phonKey(b.name).includes(k) - +phonKey(a.name).includes(k)) }
