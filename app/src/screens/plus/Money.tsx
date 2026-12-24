import { useState } from 'react'
import { rupees } from '../../lib/i18n'
import { useStore } from '../../lib/store'
import { custLabel } from '../../lib/shop'
import { navigate } from '../../lib/router'
import { askText, Tap } from '../../components/ui'
import { NumberSheet } from '../../components/Pad'
import { Icon } from '../../components/Icon'
import { numberIn } from '../../voice/normalize'
import { rsPaise, run, saidParam, ToolPage, useL, useTool, waTo } from './common'

// Pilot Plus tools about money: the month's khata and the savings box. (Day close lives in Hisaab.tsx, on the galla screen.) Data: migration 0041.

type KRow = { id: string; name: string; tag: string | null; phone: string | null; share_token: string; opening: number; given: number; paid: number; closing: number }
const istMonth = (back: number) => { const d = new Date(Date.now() + 5.5 * 3600e3); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1)).toISOString().slice(0, 10) }
export function MonthKhata() {
  const { L, lang } = useL()
  const { store } = useStore()
  const [m, setM] = useState(() => istMonth(1))
  const data = useTool<{ month: string; rows: KRow[] }>('month_khata', 'month_khata', { p_month: m })
  const SENT = 'omni-khata-sent:' + m
  const [sent, setSent] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(SENT) ?? '[]') } catch { return [] } })
  const monthName = (x: string) => new Date(x + 'T12:00:00').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long' })
  const pickMonth = (x: string) => { setM(x); try { setSent(JSON.parse(localStorage.getItem('omni-khata-sent:' + x) ?? '[]')) } catch { setSent([]) } }
  const text = (r: KRow) => {
    const link = `${location.origin}/k/${r.share_token}`, mn = monthName(m)
    const rows: [string, number][] = [[L('Pehle ka baaki', 'पहले का बाकी', 'Balance before'), +r.opening], [L('Is mahine udhaar', 'इस महीने उधार', 'Udhaar this month'), +r.given], [L('Aapne diya', 'आपने दिया', 'You paid'), +r.paid]]
    return `${L('Namaste', 'नमस्ते', 'Namaste')} ${r.name},\n${store?.name ?? ''}, ${L(`${mn} ka khata`, `${mn} का खाता`, `khata for ${mn}`)}\n${rows.map(([a, b]) => `${a}: ${rupees(b)}`).join('\n')}\n*${L('Kul baaki', 'कुल बाकी', 'Total due')}: ${rupees(+r.closing)}*\n${link}`
  }
  return (
    <ToolPage feature="month_khata" data={data}>{({ rows }) => (
      <div className="vstack">
        <div className="vseg vseg3" role="group" style={{ gridTemplateColumns: '1fr 1fr' }}>{[istMonth(1), istMonth(0)].map((x) => <button key={x} aria-pressed={m === x} onClick={() => pickMonth(x)}>{monthName(x)}</button>)}</div>
        {!rows.length ? <div className="vempty"><h2>{L('Is mahine koi udhaar nahi', 'इस महीने कोई उधार नहीं', 'No udhaar this month')}</h2></div> : <>
          <div className="vc pt-sum"><span className="vlab">{L(`${rows.length} grahak ka khata`, `${rows.length} ग्राहक का खाता`, `Khata of ${rows.length} ${rows.length === 1 ? 'customer' : 'customers'}`)}</span><b className="vbig ud">{rupees(rows.reduce((a, r) => a + Math.max(0, +r.closing), 0))}</b><span className="vlab">{rows.some((r) => sent.includes(r.id)) ? L(`${rows.filter((r) => sent.includes(r.id)).length} ko bheja`, `${rows.filter((r) => sent.includes(r.id)).length} को भेजा`, `Sent to ${rows.filter((r) => sent.includes(r.id)).length}`) : L('Abhi kisi ko nahi bheja', 'अभी किसी को नहीं भेजा', 'Not sent to anyone yet')}</span></div>
          <section className="vc">
            {rows.map((r) => (
              <div key={r.id} className="pt-kh">
                <Tap className="pt-kh-t" onClick={() => navigate('/udhaar/' + r.id)}><b>{custLabel(r)}</b><b className="ud">{+r.closing < 0 ? `${L('Zyada diya', 'ज़्यादा दिया', 'Extra paid')} ${rupees(-r.closing)}` : rupees(+r.closing)}</b></Tap>
                <p>{L(`Liya ${rupees(+r.given)}, diya ${rupees(+r.paid)}`, `लिया ${rupees(+r.given)}, दिया ${rupees(+r.paid)}`, `Took ${rupees(+r.given)}, paid ${rupees(+r.paid)}`)}{!r.phone && <>. {L('Number nahi hai, WhatsApp mein naam chunein', 'नंबर नहीं है, WhatsApp में नाम चुनें', 'No number, pick the name in WhatsApp')}</>}</p>
                <a className="btn outline s tap" href={waTo(r.phone, text(r))} target="_blank" rel="noreferrer" onClick={() => { const x = [...new Set([...sent, r.id])]; setSent(x); try { localStorage.setItem(SENT, JSON.stringify(x)) } catch { /* full */ } }}><Icon name={sent.includes(r.id) ? 'tick' : 'wa'} size={22} />{sent.includes(r.id) ? L('Bheja', 'भेजा', 'Sent') : L('Bhejein', 'भेजें', 'Send')}</a>
              </div>
            ))}
          </section>
        </>}
      </div>
    )}</ToolPage>
  )
}

// ---------- savings box ----------
export type GBox = { id: string; name: string; goal_paise: number; target_on: string; today: string; saved_paise: number; today_paise: number; moves: { id: string; amount_paise: number; at: string }[] }
/** Paise to put aside each day so the goal is reached on time; whole ₹10 steps, never more than what is left. */
export function perDay(g: Pick<GBox, 'goal_paise' | 'saved_paise' | 'today_paise' | 'target_on' | 'today'>): number {
  const left = g.goal_paise - (g.saved_paise - g.today_paise) // what was left this morning
  if (left <= 0) return 0
  const days = Math.max(1, Math.round((Date.parse(g.target_on) - Date.parse(g.today)) / 86400e3))
  return Math.min(left, Math.ceil(left / days / 1000) * 1000)
}
export function Gullak() {
  const { L, lang } = useL()
  const data = useTool<GBox | null>('gullak', 'gullak')
  const [form, setForm] = useState<{ name: string; goal: number | null; months: number } | null>(null)
  const [pad, setPad] = useState<'goal' | 'in' | 'out' | null>(() => (numberIn(saidParam() ?? '') ? 'in' : null))
  const put = async (rs: number) => { const { ok, data: d } = await run<GBox>('gullak_put', { p_paise: Math.round(rs * 100) }, L); if (ok) data.set(d) }
  const day = (x: string) => new Date(x).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' })
  const words: [string, string, string][] = [['Naya fridge', 'नया फ़्रिज', 'New fridge'], ['Diwali ka maal', 'दिवाली का माल', 'Diwali stock'], ['Bachchon ki fees', 'बच्चों की फ़ीस', 'School fees'], ['Mushkil waqt', 'मुश्किल वक़्त', 'Hard times']]
  const save = async () => {
    const f = form!, d = new Date(Date.now() + 5.5 * 3600e3); d.setUTCMonth(d.getUTCMonth() + f.months)
    const { ok, data: g } = await run<GBox>('gullak_set', { p_name: f.name, p_goal_paise: Math.round(f.goal! * 100), p_target: d.toISOString().slice(0, 10) }, L)
    if (ok) { data.set(g); setForm(null) }
  }
  return (
    <ToolPage feature="gullak" data={data}>{(g) => {
      if (!g || form) {
        const f = form ?? { name: '', goal: null, months: 3 }
        const each = f.goal ? Math.ceil(f.goal / (f.months * 30) / 10) * 10 : 0
        return (
          <div className="vstack">
            <section className="vc hs-q">
              <p>{L('Kis kaam ke liye bachana hai?', 'किस काम के लिए बचाना है?', 'What are you saving for?')}</p>
              <div className="pt-hints">{words.map((w) => { const x = lang === 'en' ? w[2] : lang === 'hi' ? w[1] : w[0]; return <Tap key={x} className="hs-ch" aria-pressed={f.name === x} onClick={() => setForm({ ...f, name: x })}>{x}</Tap> })}
                <Tap className="hs-ch" aria-pressed={!!f.name && !words.some((w) => w.includes(f.name))} onClick={async () => { const v = await askText({ title: L('Kis kaam ke liye?', 'किस काम के लिए?', 'What for?') }); if (v) setForm({ ...f, name: v.slice(0, 60) }) }}>{f.name && !words.some((w) => w.includes(f.name)) ? f.name : L('Kuch aur', 'कुछ और', 'Something else')}</Tap></div>
            </section>
            <section className="vc hs-q"><p>{L('Kitna chahiye?', 'कितना चाहिए?', 'How much do you need?')}</p><Tap className={`hs-count ${f.goal ? 'has' : ''}`} onClick={() => { setForm(f); setPad('goal') }}><span>{L('Bolo ya likhein', 'बोलो या लिखें', 'Say or type')}</span><b className="n">{f.goal ? rupees(f.goal) : '₹ –'}</b></Tap></section>
            <section className="vc hs-q"><p>{L('Kab tak?', 'कब तक?', 'By when?')}</p><div className="pt-hints">{[1, 3, 6, 12].map((k) => <Tap key={k} className="hs-ch" aria-pressed={f.months === k} onClick={() => setForm({ ...f, months: k })}>{L(k === 1 ? '1 mahina' : `${k} mahine`, k === 1 ? '1 महीना' : `${k} महीने`, k === 1 ? '1 month' : `${k} months`)}</Tap>)}</div></section>
            {each > 0 && <div className="vc pt-sum"><span className="vlab">{L('Roz lagbhag', 'रोज़ लगभग', 'About, every day')}</span><b className="vbig">{rupees(each)}</b></div>}
            <Tap className="btn primary" disabled={!f.name || !f.goal} onClick={save}><Icon name="tick" size={22} stroke={2.6} />{L('Gullak shuru karein', 'गुल्लक शुरू करें', 'Start the box')}</Tap>
            {form && g && <Tap className="btn quiet" onClick={() => setForm(null)}>{L('Rehne do', 'रहने दो', 'Cancel')}</Tap>}
            <NumberSheet open={pad === 'goal'} title={L('Kitna chahiye?', 'कितना चाहिए?', 'How much do you need?')} unit="₹" decimals={false} initial={f.goal} onClose={() => setPad(null)} onDone={(n) => setForm({ ...f, goal: n })} />
          </div>
        )
      }
      const pct = Math.min(100, Math.round((g.saved_paise / g.goal_paise) * 100)), each = perDay(g), left = Math.max(0, each - g.today_paise), done = g.saved_paise >= g.goal_paise
      return (
        <div className="vstack">
          <section className="vc pt-gul">
            <span className="vlab">{g.name}</span>
            <b className="vbig">{rsPaise(g.saved_paise)}</b>
            <div className="pt-bar" role="img" aria-label={`${pct}%`}><i style={{ width: `${pct}%` }} /></div>
            <span className="vlab">{L(`${rsPaise(g.goal_paise)} mein se, ${day(g.target_on)} tak`, `${rsPaise(g.goal_paise)} में से, ${day(g.target_on)} तक`, `of ${rsPaise(g.goal_paise)}, by ${day(g.target_on)}`)}</span>
          </section>
          {done ? <div className="vbanner"><Icon name="tick" size={26} stroke={3} /><b>{L('Poora ho gaya. Shabaash!', 'पूरा हो गया। शाबाश!', 'Goal reached. Well done!')}</b></div>
            : left > 0 ? <Tap className="btn primary" onClick={() => put(left / 100)}><Icon name="plus" size={24} stroke={2.6} />{L(`Aaj ke ${rsPaise(left)} rakh diye`, `आज के ${rsPaise(left)} रख दिए`, `Put aside today's ${rsPaise(left)}`)}</Tap>
            : <div className="vbanner"><Icon name="tick" size={26} stroke={3} /><b>{L('Aaj ka ho gaya', 'आज का हो गया', "Today's is done")}</b></div>}
          <div className="vgrid2"><Tap className="btn outline s" onClick={() => setPad('in')}>{L('Doosri rakam', 'दूसरी रकम', 'Other amount')}</Tap><Tap className="btn outline s" disabled={g.saved_paise <= 0} onClick={() => setPad('out')}>{L('Nikaala', 'निकाला', 'Took out')}</Tap></div>
          <p className="hs-hint">{L('Paisa aapke paas hi rehta hai. App sirf hisaab rakhta hai.', 'पैसा आपके पास ही रहता है। ऐप सिर्फ़ हिसाब रखता है।', 'The money stays with you. The app only keeps count.')}</p>
          {g.moves.length > 0 && <section className="vc">{g.moves.map((x) => <div key={x.id} className="vrow" style={{ minHeight: 56 }}><span className="t"><b>{day(x.at)}</b></span><span className="a">{x.amount_paise > 0 ? '+' : '−'}{rsPaise(Math.abs(x.amount_paise))}</span></div>)}</section>}
          <Tap className="btn quiet" onClick={async () => { if (done) { const { ok } = await run('gullak_finish', {}, L); if (ok) data.set(null) } else setForm({ name: g.name, goal: g.goal_paise / 100, months: 3 }) }}>{done ? L('Naya gullak', 'नया गुल्लक', 'New box') : L('Goal badlein', 'लक्ष्य बदलें', 'Change the goal')}</Tap>
          <NumberSheet open={pad === 'in' || pad === 'out'} title={pad === 'out' ? L('Kitna nikaala?', 'कितना निकाला?', 'How much did you take out?') : L('Kitna rakha?', 'कितना रखा?', 'How much did you put in?')} unit="₹" decimals={false} initial={pad === 'in' ? numberIn(saidParam() ?? '') : null} onClose={() => setPad(null)}
            onDone={(n) => put(pad === 'out' ? -Math.min(n, g.saved_paise / 100) : n)} />
        </div>
      )
    }}</ToolPage>
  )
}
