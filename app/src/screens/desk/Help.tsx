import { Head, Sec } from './parts'
import { TASKS, linkOf } from './tasks'

// The guide for the team: what to do every day, how to do each thing, what the words mean. Opens at #/help, so its link can be sent to a teammate.
const DAY = [
  ['Open Today.', 'The left side says how the shops are doing. To do says who needs a call.'],
  ['Work down To do.', 'Late payments and waiting customers are on top. Tap the number to call, or WhatsApp to send the message that is already written.'],
  ['Record what came in.', 'When a shop has paid, record it the same day. Its plan goes on by itself.'],
  ['Look for shops that went quiet.', 'A shop that stops making bills usually has a problem you can fix in one call.'],
]
const WORDS: [string, string][] = [
  ['Shop ID and PIN', 'What an owner logs in with. The Shop ID says which shop and never changes. The PIN is secret and can be changed.'], ['Link for customers', 'The web page where a shop’s customers order. It has nothing to do with the login.'], ['Udhaar', 'Goods a shop gave its customers on credit. It is owed to the shop, not to us.'],
  ['Busy, slowing, quiet', 'Used in the last 2 days, 3 to 7 days ago, or longer ago than that.'], ['Pilot shop', 'One of the first shops, with its own price.'],
  ['Free week', 'Seven days of everything free, offered to a shop after 14 busy days.'], ['Late', 'The plan has ended but still works for a few days, so the owner has time to pay.'],
]
export function Help({ go }: { go: (to: string) => void }) {
  return <>
    <Head title="How to use this" say="Tap any task to go straight to it. The search box at the top finds the same tasks: type “PIN” or “payment”." />
    <div className="two">
      <Sec title="Every day, about 5 minutes"><ol className="steps">{DAY.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ol></Sec>
      <Sec title="We share one account"><ul className="plain">
        <li>Everybody sees the same shops and can change the same things. The app does not record who did it, so tell each other.</li>
        <li>Signing out only signs out the phone or computer you are holding.</li>
        <li>Buttons that delete ask you to type the Shop ID first. If you are not sure, pause the shop instead.</li>
        <li>Keep the password to yourselves. If somebody leaves the team, the owner has to change it.</li></ul></Sec>
    </div>
    {[...new Set(TASKS.map((t) => t.group))].map((g) => <Sec key={g} title={g}><table className="t tap tasks"><tbody>{TASKS.filter((t) => t.group === g).map((t) => <tr key={t.id} onClick={() => go(linkOf(t))}><td><button className="name" onClick={(e) => { e.stopPropagation(); go(linkOf(t)) }}>{t.a}</button></td><td>{t.how}</td></tr>)}</tbody></table></Sec>)}
    <Sec title="Words we use"><dl className="words">{WORDS.map(([w, m]) => <div key={w}><dt>{w}</dt><dd>{m}</dd></div>)}</dl></Sec>
  </>
}
