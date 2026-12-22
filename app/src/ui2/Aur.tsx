import { TopBar } from '../components/ui'
import { useL } from '../screens/plus/common'
import { Tiles } from './Tiles'
import { useJobs } from './jobs'

/** Every job of the shop as labelled shortcuts, in groups. */
export function Aur() {
  const { L } = useL()
  return (
    <main className="screen v2 has-bar aur">
      <TopBar title={L('Aur', 'और', 'More')} />
      {useJobs().map(([h, rows]) => (
        <section key={h} aria-label={h}>
          <h2 className="pl-sec">{h}</h2>
          <Tiles wide list={rows} />
        </section>
      ))}
    </main>
  )
}
