import { navigate } from '../lib/router'
import { Icon } from '../components/Icon'
import { Tap } from '../components/ui'
import { useL } from '../lib/i18n'

export type Tile = { word: string; to: string; icon: string; n?: number; note?: string; /** in the paid plan: shown with a crown */ paid?: boolean; run?: () => void }

/** The paid mark: a small crown, read out as the word "paid". */
export const Crown = () => { const { L } = useL(); return <span className="crown" role="img" aria-label={L('Paid plan mein', 'पेड प्लान में', 'In the paid plan')}><Icon name="crown" size={16} /></span> }

/** Labelled shortcuts on Home. Amber count = something waits there. */
export function Tiles({ list }: { list: Tile[] }) {
  return (
    <div className="tiles">
      {list.map((x) => (
        <Tap key={x.to} onClick={x.run ?? (() => navigate(x.to))}>
          <i><Icon name={x.icon} size={28} />{x.n ? <em>{x.n}</em> : null}</i>
          <span>{x.word}</span>
        </Tap>
      ))}
    </div>
  )
}

/** A group of jobs in one card, three to a row: picture and name, an amber number only where something waits. */
export function Jobs({ list }: { list: Tile[] }) {
  return (
    <div className="vc jobs">
      {list.map((x) => (
        <Tap key={x.to} onClick={() => navigate(x.to)}>
          <i><Icon name={x.icon} size={28} />{x.n ? <em>{x.n}</em> : null}{x.paid && <Crown />}</i>
          <span>{x.word}</span>
        </Tap>
      ))}
    </div>
  )
}

/** A group of jobs in one card, a line each: what it is on the left, what is going on there on the right. */
export function Rows({ list }: { list: Tile[] }) {
  return (
    <div className="vc rw">
      {list.map((x) => (
        <Tap key={x.to} onClick={x.run ?? (() => navigate(x.to))}>
          <i><Icon name={x.icon} size={24} /></i>
          <span className="t"><b>{x.word}{x.paid && <Crown />}</b>{x.note && <span>{x.note}</span>}</span>
          {x.n ? <em>{x.n}</em> : null}<Icon name="chev" size={18} />
        </Tap>
      ))}
    </div>
  )
}
