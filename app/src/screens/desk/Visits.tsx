import { useEffect, useState } from 'react'
import { adb, csvCell, saveFile, useLoad, type Act, type Shop } from '../admin/core'
import { Facts, Head, Load, None, Reach, Sec, Sure, Tabs, day, many } from './parts'
import { HOW, KIND, MOOD, PART, PAY, STATUS, WEIGHT, followUps, rank, shopsIn, today, type Said, type Saying, type Topic, type Visit } from './visitLog'

// The visit log: what merchants say when we visit or call them, and what to improve because of it. Tables and rights: migration 0066.
type All = { visits: Visit[]; topics: Topic[] }
type Go = (to: string) => void
async function ok<T>(q: PromiseLike<{ data: T; error: { message: string } | null }>) {
  const { data, error } = await q
  if (error) throw new Error(/fetch|network/i.test(error.message) ? 'Could not reach the server. Check the internet.' : error.message)
  return data
}
// shortcut: the newest 1,000 visits in one go, page it when there are more
const getAll = async (): Promise<All> => {
  const [v, t] = await Promise.all([ok(adb.from('merchant_visits').select('*, merchant_sayings(*)').order('visited_on', { ascending: false }).order('created_at', { ascending: false }).order('pos', { referencedTable: 'merchant_sayings' })), ok(adb.from('merchant_topics').select('id, title, status, note').order('title'))])
  return { visits: v as Visit[], topics: t as Topic[] }
}
/** For Today: visits with something still to do whose day has come. */
export const dueVisits = async () => (await ok(adb.from('merchant_visits').select('id, store_id, shop_name, phone, next_step, next_on').eq('next_done', false).not('next_step', 'is', null).lte('next_on', today()))) as Pick<Visit, 'id' | 'store_id' | 'shop_name' | 'phone' | 'next_step' | 'next_on'>[]

const opts = (o: Record<string, string>) => Object.entries(o).map(([k, l]) => <option key={k} value={k}>{l}</option>)
const phoneOf = (v: Visit, shops: Shop[]) => shops.find((s) => s.id === v.store_id)?.phone ?? v.phone
const Titles = ({ topics }: { topics: Topic[] }) => <datalist id="topics">{topics.map((t) => <option key={t.id} value={t.title} />)}</datalist>

/** Every visit, newest first; with `store`, only that shop's (on the shop's own page). */
export function Visits({ act, go, shops, store }: { act: Act; go: Go; shops: Shop[]; store?: string }) {
  const l = useLoad<All>(getAll), [q, setQ] = useState('')
  const run = (f: () => Promise<unknown>, m: string) => act(f, m).then(l.silent)
  const csv = (d: All) => saveFile(`visits-${today()}.csv`, ['date,shop,with us,person,phone,area,how,mood,would pay,uses today,note,kind,about,their words,how much it matters,improvement,status,next step,next date,next done',
    ...d.visits.flatMap((v) => (v.merchant_sayings.length ? v.merchant_sayings : [null]).map((s) => { const t = d.topics.find((x) => x.id === s?.topic_id); return [v.visited_on, v.shop_name, v.store_id ? 'yes' : 'no', v.person, phoneOf(v, shops), v.area, HOW[v.how], v.mood && MOOD[v.mood], v.pay && PAY[v.pay], v.uses_now, v.note, s && KIND[s.kind], s && (PART[s.part] ?? s.part), s?.said, s && s.kind !== 'like' && WEIGHT[s.weight], t?.title, t && STATUS[t.status], v.next_step, v.next_on, v.next_step && (v.next_done ? 'yes' : 'no')].map((x) => csvCell(x || '')).join(',') }))].join('\n'))
  return <Load s={l} rows={7}>{(d) => {
    const mine = store ? d.visits.filter((v) => v.store_id === store) : d.visits, k = q.trim().toLowerCase(), title = (s: Saying) => d.topics.find((t) => t.id === s.topic_id)?.title
    const rows = mine.filter((v) => !k || [v.shop_name, v.person, v.area, v.note, v.uses_now, v.next_step, ...v.merchant_sayings.flatMap((s) => [s.said, KIND[s.kind], PART[s.part], title(s)])].join(' ').toLowerCase().includes(k))
    const next = followUps(mine), pay = (p: keyof typeof PAY) => shopsIn(mine.filter((v) => v.pay === p))
    const say = mine.length === 0 ? 'Write down what a merchant says while you still remember the words.' : store ? `${many(mine.length, 'visit or call', 'visits and calls')}, the last on ${day(mine[0].visited_on)}.` : `${many(mine.length, 'visit or call', 'visits and calls')} to ${many(shopsIn(mine), 'shop')}. Asked about paying: ${pay('yes')} would, ${pay('maybe')} might, ${pay('no')} would not.`
    return <>
      <Head part title="All visits" say={say}><button className="b go" onClick={() => go(`visits/new/${store ?? ''}`)}>Log a visit</button>{!store && mine.length > 0 && <button className="b" onClick={() => csv(d)}>Download</button>}</Head>
      {next.length > 0 && <Sec title="Promised, still to do"><table className="t roomy"><tbody>{next.map((v) => <tr key={v.id}>
        <td><b>{v.next_step}</b><span className={`sub ${v.next_on && v.next_on <= today() ? 'hot' : ''}`}>{v.shop_name}, {v.next_on ? day(v.next_on) : 'no day set'}</span></td>
        <td className="r"><Reach phone={phoneOf(v, shops)} name={v.shop_name} say={`Namaste ${v.shop_name} ji, Digi Udyog se.`} /> <button className="b" onClick={() => run(() => ok(adb.from('merchant_visits').update({ next_done: true }).eq('id', v.id)), 'Marked as done.')}>Done</button></td></tr>)}</tbody></table></Sec>}
      {mine.length > 0 && <Sec title="What they said">
        {mine.length > 5 && <input className="only" type="search" placeholder="Shop, person, area or any word" aria-label="Search visits" value={q} onChange={(e) => setQ(e.target.value)} />}
        {rows.length === 0 ? <None>No visit has these words.</None> : rows.map((v) => <article key={v.id} className="visit">
          <div className="sech"><h3>{v.store_id && !store ? <a href={`#/shop/${v.store_id}/visits`}>{v.shop_name}</a> : v.shop_name}</h3>
            <p>{[`${HOW[v.how]} on ${day(v.visited_on)}`, v.person, v.area, !v.store_id && 'not with us', v.mood && MOOD[v.mood], v.pay && PAY[v.pay]].filter(Boolean).join(', ')}</p></div>
          {v.merchant_sayings.map((s) => <blockquote key={s.id}>“{s.said}”<span className="sub">{[KIND[s.kind], PART[s.part] ?? s.part, s.kind !== 'like' && WEIGHT[s.weight]].filter(Boolean).join(', ')}{title(s) && <>. To improve: {title(s)}</>}</span></blockquote>)}
          {v.note && <p className="said">{v.note}</p>}
          {(v.uses_now || v.next_step) && <Facts rows={[!!v.uses_now && ['Uses today', v.uses_now], !!v.next_step && [v.next_done ? 'Promised, done' : 'Promised', v.next_step]]} />}
          <div className="acts"><button className="b" onClick={() => go(`visits/edit/${v.id}`)}>Edit</button><Sure label="Delete" ask="The visit and what was said are gone for good." yes="Delete the visit" run={() => void run(() => ok(adb.from('merchant_visits').delete().eq('id', v.id)), 'Deleted.')} /></div>
        </article>)}</Sec>}
    </> }}</Load>
}

type Line = { kind: Saying['kind']; part: string; said: string; weight: number; topic: string }
const line = (): Line => ({ kind: 'problem', part: 'bill', said: '', weight: 2, topic: '' })
const blank = (store: string) => ({ id: crypto.randomUUID() as string, store_id: store, shop_name: '', person: '', phone: '', area: '', visited_on: today(), how: 'visit', mood: '', pay: '', uses_now: '', note: '', next_step: '', next_on: '', next_done: false, sayings: [line()] })
type Draft = ReturnType<typeof blank>

/** `id` = the visit to edit; without it a new one, for `store` if given. */
export function VisitForm({ id, store = '', shops, act, go }: { id?: string; store?: string; shops: Shop[]; act: Act; go: Go }) {
  const l = useLoad<All>(getAll)
  if (!id) return <Fields first={null} store={store} topics={l.data?.topics ?? []} shops={shops} act={act} go={go} /> // the names of improvements may come later: the form also opens without internet
  return <Load s={l} rows={8}>{(d) => { const v = d.visits.find((x) => x.id === id); if (!v) return <None>This visit is gone. <a href="#/visits">All visits</a></None>
    const { merchant_sayings: s, ...rest } = v
    const first = { ...Object.fromEntries(Object.entries(rest).map(([k, x]) => [k, x ?? ''])), sayings: s.map((x) => ({ kind: x.kind, part: x.part, said: x.said, weight: x.weight, topic: d.topics.find((t) => t.id === x.topic_id)?.title ?? '' })) } as Draft
    return <Fields first={first} store="" topics={d.topics} shops={shops} act={act} go={go} /> }}</Load>
}

function Fields({ first, store, topics, shops, act, go }: { first: Draft | null; store: string; topics: Topic[]; shops: Shop[]; act: Act; go: Go }) {
  const key = 'omni-admin-visit/' + store // a new visit is kept on the phone while it is typed: a call or a dead network must not lose it
  const [f, setF] = useState<Draft>(() => { if (first) return first; try { return { ...blank(store), ...JSON.parse(localStorage.getItem(key) ?? '{}') } } catch { return blank(store) } }), [busy, setBusy] = useState(false)
  const said = f.sayings.filter((s) => s.said.trim()), touched = !!(said.length || f.note.trim() || f.shop_name.trim() || f.person.trim())
  useEffect(() => { if (!first) try { if (touched) localStorage.setItem(key, JSON.stringify(f)); else localStorage.removeItem(key) } catch { /* private mode */ } }, [f, first, key, touched])
  const set = (o: Partial<Draft>) => setF((x) => ({ ...x, ...o })), setL = (i: number, o: Partial<Line>) => setF((x) => ({ ...x, sayings: x.sayings.map((s, j) => (j === i ? { ...s, ...o } : s)) }))
  const forget = () => { try { localStorage.removeItem(key) } catch { /* private mode */ } }
  const miss = [!f.store_id && f.shop_name.trim().length < 2 && 'the shop', !f.visited_on && 'the day', f.phone && f.phone.length !== 10 && 'a phone number with 10 digits', !said.length && !f.note.trim() && 'something they said, or a note', said.some((s) => s.topic.trim().length === 1) && 'a longer name for the improvement', f.next_on && !f.next_step.trim() && 'what you promised'].filter(Boolean).join(', ')
  const save = async () => { let done = false; setBusy(true); await act(async () => { await ok(adb.rpc('save_visit', { p: { ...f, sayings: said.map((s) => (s.kind === 'like' ? { ...s, topic: '' } : s)) } })); done = true }, 'Visit saved.'); setBusy(false); if (done) { if (!first) forget(); go(store ? `shop/${store}/visits` : 'visits') } }
  return <><Head title={first ? 'Edit the visit' : 'Log a visit'} say={first ? undefined : 'Only the shop and one thing they said are needed. What you type stays on this phone until it is saved.'} />
    <Titles topics={topics} />
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (!miss && !busy) void save() }}>
      <h2 className="wide">The shop</h2>
      <label className="wide">Which shop<select value={f.store_id} onChange={(e) => set({ store_id: e.target.value })}><option value="">A shop that is not with us yet</option>{[...shops].sort((a, b) => a.name.localeCompare(b.name)).map((s) => <option key={s.id} value={s.id}>{[s.name, s.area].filter(Boolean).join(', ')}</option>)}</select></label>
      {!f.store_id && <><label className="wide">Name of the shop<input value={f.shop_name} maxLength={80} onChange={(e) => set({ shop_name: e.target.value })} /></label>
        <label>Phone number<input inputMode="tel" maxLength={10} value={f.phone} onChange={(e) => set({ phone: e.target.value.replace(/\D/g, '') })} /></label><label>Area in the city<input value={f.area} maxLength={80} onChange={(e) => set({ area: e.target.value })} /></label></>}
      <label>Who you spoke to<input value={f.person} maxLength={80} placeholder="Owner, son, helper" onChange={(e) => set({ person: e.target.value })} /></label>
      <label>What they use today<input value={f.uses_now} maxLength={200} placeholder="Paper khata, another app" onChange={(e) => set({ uses_now: e.target.value })} /></label>
      <label>Day<input type="date" max={today()} value={f.visited_on} onChange={(e) => set({ visited_on: e.target.value })} /></label>
      <label>How<select value={f.how} onChange={(e) => set({ how: e.target.value })}>{opts(HOW)}</select></label>

      <h2 className="wide">What they said</h2>
      {f.sayings.map((s, i) => <fieldset key={i} className="wide saying"><legend>{i + 1} of {f.sayings.length}</legend>
        <label className="wide">Their own words<textarea rows={3} maxLength={2000} value={s.said} placeholder="Bill banane mein time lagta hai, grahak khada rehta hai" onChange={(e) => setL(i, { said: e.target.value })} /></label>
        <label>It is<select value={s.kind} onChange={(e) => setL(i, { kind: e.target.value as Line['kind'] })}>{opts(KIND)}</select></label>
        <label>About<select value={s.part} onChange={(e) => setL(i, { part: e.target.value })}>{opts(PART)}</select></label>
        {s.kind !== 'like' && <><label>How much it matters<select value={s.weight} onChange={(e) => setL(i, { weight: Number(e.target.value) })}>{[3, 2, 1].map((w) => <option key={w} value={w}>{WEIGHT[w as 1 | 2 | 3]}</option>)}</select></label>
          <label>What to improve<input list="topics" maxLength={80} value={s.topic} placeholder="Faster bill" onChange={(e) => setL(i, { topic: e.target.value })} /></label></>}
        {f.sayings.length > 1 && <button type="button" className="link" onClick={() => set({ sayings: f.sayings.filter((_, j) => j !== i) })}>Take this one out</button>}
      </fieldset>)}
      <p className="wide dim">Use the same “What to improve” name for the same thing in every shop. That is how the list counts who wants it. You can also fill it in later.</p>
      <div className="wide"><button type="button" className="b" onClick={() => set({ sayings: [...f.sayings, line()] })}>Add another thing they said</button></div>

      <h2 className="wide">Your view</h2>
      <label>How they feel about the app<select value={f.mood} onChange={(e) => set({ mood: e.target.value })}><option value="">Not sure</option>{opts(MOOD)}</select></label>
      <label>Would they pay for it<select value={f.pay} onChange={(e) => set({ pay: e.target.value })}><option value="">Did not ask</option>{opts(PAY)}</select></label>
      <label className="wide">Your notes<textarea rows={4} maxLength={4000} value={f.note} placeholder="What you saw: how busy, who makes the bill, where they got stuck" onChange={(e) => set({ note: e.target.value })} /></label>
      <label>What you promised<input value={f.next_step} maxLength={300} placeholder="Show scanning again" onChange={(e) => set({ next_step: e.target.value, next_done: false })} /></label>
      <label>By which day<input type="date" value={f.next_on} onChange={(e) => set({ next_on: e.target.value, next_done: false })} /></label>
      <div className="end"><button className="b go" disabled={!!miss || busy}>{busy ? 'Saving…' : 'Save visit'}</button><button type="button" className="b" onClick={() => history.back()}>Back</button>
        {!first && touched && <Sure label="Start again" ask="Everything typed here is cleared." yes="Clear it" run={() => { forget(); setF(blank(store)) }} />}
        {miss && <p>Still needed: {miss}.</p>}</div>
    </form></>
}

/** What to improve, most wanted first. When something is done, the shops that asked for it are one tap away. */
export function Improve({ act, shops }: { act: Act; shops: Shop[] }) {
  const l = useLoad<All>(getAll), [show, setShow] = useState<Topic['status']>('open'), [part, setPart] = useState('')
  const run = (f: () => Promise<unknown>, m: string) => act(f, m).then(l.silent)
  const Quote = ({ s, sort, done }: { s: Said; sort?: boolean; done?: string }) => <blockquote>“{s.said}”<span className="sub">{s.v.store_id ? <a href={`#/shop/${s.v.store_id}/visits`}>{s.v.shop_name}</a> : s.v.shop_name}, {day(s.v.visited_on)}. {[KIND[s.kind], PART[s.part] ?? s.part, s.kind !== 'like' && WEIGHT[s.weight]].filter(Boolean).join(', ')}</span>
    {done && <Reach phone={phoneOf(s.v, shops)} name={s.v.shop_name} say={`Namaste ${s.v.shop_name} ji, Digi Udyog se. Aapne jo bataya tha, woh ab app mein ho gaya hai: ${done}. Ek baar dekh kar batayein.`} />}
    {sort && <Put save={(t) => run(() => ok(adb.rpc('saying_topic', { p_id: s.id, p_title: t })), t ? 'Sorted.' : 'Taken out.')} was={l.data?.topics.find((t) => t.id === s.topic_id)?.title} />}</blockquote>
  return <Load s={l} rows={7}>{(d) => {
    const r = rank(d.topics, d.visits), about = (s: Said) => !part || s.part === part, list = r.list.filter((x) => x.said.some(about)), here = list.filter((x) => x.t.status === show), loose = r.loose.filter(about), likes = r.likes.filter(about)
    const parts = Object.fromEntries(Object.entries(PART).filter(([k]) => [...r.list.flatMap((x) => x.said), ...r.loose, ...r.likes].some((s) => s.part === k)))
    if (!Object.keys(parts).length) return <><Head part title="What to improve" say="This list fills itself from the visits you log." /><a className="b go" href="#/visits/new">Log a visit</a></>
    return <>
      <Titles topics={d.topics} />
      <Head part title="What to improve" say="Most wanted first, counted by shops: one shop that says it five times counts once."><label>About<select value={part} onChange={(e) => setPart(e.target.value)}><option value="">Everything</option>{opts(parts)}</select></label></Head>
      {loose.length > 0 && <Sec title="Not sorted yet" note="Give each one a short name. The same name puts them together."><div>{loose.map((s) => <Quote key={s.id} s={s} sort />)}</div></Sec>}
      <section><Tabs label="Decision" v={show} set={setShow} opts={(Object.keys(STATUS) as Topic['status'][]).map((k) => [k, STATUS[k], list.filter((x) => x.t.status === k).length] as const)} />
        {here.length === 0 ? <None>Nothing here.</None> : here.map((x) => <article key={x.t.id} className="visit">
          <div className="sech"><h3>{x.t.title}</h3><p>{many(x.shops, 'shop')}{x.stuck > 0 && <b className="hot">, {x.stuck} cannot work without it</b>}</p></div>
          {x.said.map((s) => <Quote key={s.id} s={s} sort done={x.t.status === 'done' ? x.t.title : undefined} />)}
          <Decide key={x.t.status + x.t.note} t={x.t} save={(o) => run(() => ok(adb.from('merchant_topics').update(o).eq('id', x.t.id)), 'Saved.')} />
        </article>)}</section>
      {likes.length > 0 && <Sec title="What they like" note="Keep these as they are, and tell the next shop about them.">{likes.map((s) => <Quote key={s.id} s={s} />)}</Sec>}
    </> }}</Load>
}

function Put({ was = '', save }: { was?: string; save: (t: string) => void }) {
  const [on, setOn] = useState(!was), [t, setT] = useState(was)
  if (!on) return <button className="link" onClick={() => setOn(true)}>Move</button>
  return <form className="line" onSubmit={(e) => { e.preventDefault(); save(t.trim()); if (was) setOn(false) }}><label>What to improve<input list="topics" maxLength={80} value={t} onChange={(e) => setT(e.target.value)} /></label><button className="b" disabled={t.trim() === was || t.trim().length === 1}>{was && !t.trim() ? 'Take out' : 'Save'}</button></form>
}
function Decide({ t, save }: { t: Topic; save: (o: { status: string; note: string | null }) => void }) {
  const [f, setF] = useState({ status: t.status as string, note: t.note ?? '' })
  return <form className="line decide" onSubmit={(e) => { e.preventDefault(); save({ status: f.status, note: f.note.trim() || null }) }}>
    <label>Decision<select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{opts(STATUS)}</select></label>
    <label>Why, or how<input maxLength={500} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
    <button className="b" disabled={f.status === t.status && f.note.trim() === (t.note ?? '')}>Save</button></form>
}
