import { useState } from 'react'
import { UI3 } from '../lib/router'
import { Tap, TopBar } from '../components/ui'
import { Icon } from '../components/Icon'
import { useL } from '../screens/plus/common'
import { Tiles } from './Tiles'
import { useJobs } from './jobs'
import { place, readDeck, saveDeck } from '../ui3/deck'

/** Every job of the shop as labelled shortcuts, in groups. In /v3 the owner also chooses here which four sit on the first screen. */
export function Aur() {
  const { L } = useL()
  const groups = useJobs()
  const [deck, setDeck] = useState(readDeck)
  const [slot, setSlot] = useState<number | null>(() => (UI3 && location.search.includes('deck') ? 0 : null))
  const all = groups.flatMap(([, rows]) => rows)
  const pick = (to: string) => { const d = place(deck, slot!, to); setDeck(d); saveDeck(d); setSlot(null) }
  return (
    <main className="screen v2 has-bar aur">
      <TopBar title={UI3 ? L('Sab kaam', 'सब काम', 'All jobs') : L('Aur', 'और', 'More')} />
      {UI3 && <section className="db-set" aria-label={L('Aapke 4 button', 'आपके 4 बटन', 'Your 4 buttons')}>
        <h2>{L('Aapke 4 button', 'आपके 4 बटन', 'Your 4 buttons')}</h2>
        <div className="db-keys">{deck.map((to, i) => { const x = all.find((j) => j.to === to); return x && <Tap key={to} aria-pressed={slot === i} onClick={() => setSlot(slot === i ? null : i)}><Icon name={x.icon} size={26} /><span>{x.word}</span></Tap> })}</div>
        <p role="status">{slot == null ? L('Badalne ke liye button dabayein.', 'बदलने के लिए बटन दबाएँ।', 'Press a button to change it.') : L('Ab neeche se kaam chunein, woh yahan aa jayega.', 'अब नीचे से काम चुनें, वह यहाँ आ जाएगा।', 'Now choose a job below to put it here.')}</p>
      </section>}
      {groups.map(([h, rows]) => (
        <section key={h} aria-label={h}>
          <h2 className="pl-sec">{h}</h2>
          <Tiles wide list={rows} onPick={slot == null ? undefined : pick} />
        </section>
      ))}
    </main>
  )
}
