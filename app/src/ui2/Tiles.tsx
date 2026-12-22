import { navigate } from '../lib/router'
import { Icon } from '../components/Icon'
import { Tap } from '../components/ui'

export type Tile = { word: string; to: string; icon: string; n?: number; locked?: boolean }

/** Version 2: labelled shortcuts, the same on Home and in Aur. Amber count = something waits there. */
export function Tiles({ list, wide, onPick }: { list: Tile[]; wide?: boolean; onPick?: (to: string) => void }) {
  return (
    <div className={`tiles ${wide ? 'wide' : ''}`}>
      {list.map((x) => (
        <Tap key={x.to} onClick={() => (onPick ?? navigate)(x.to)}>
          <i><Icon name={x.icon} size={28} />{x.n ? <em>{x.n}</em> : x.locked ? <em className="lk"><Icon name="lock" size={14} /></em> : null}</i>
          <span>{x.word}</span>
        </Tap>
      ))}
    </div>
  )
}
