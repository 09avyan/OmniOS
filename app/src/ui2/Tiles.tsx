import { navigate } from '../lib/router'
import { Icon } from '../components/Icon'
import { Duo } from './Duo'
import { Tap } from '../components/ui'

export type Tile = { word: string; to: string; icon: string; n?: number; locked?: boolean }

/** Version 2: labelled shortcuts, the same on Home and in Aur. Amber count = something waits there. */
export function Tiles({ list, wide }: { list: Tile[]; wide?: boolean }) {
  return (
    <div className={`tiles ${wide ? 'wide' : ''}`}>
      {list.map((x) => (
        <Tap key={x.to} onClick={() => navigate(x.to)}>
          <i><Duo name={x.icon} size={32} />{x.n ? <em>{x.n}</em> : x.locked ? <em className="lk"><Icon name="lock" size={14} /></em> : null}</i>
          <span>{x.word}</span>
        </Tap>
      ))}
    </div>
  )
}
