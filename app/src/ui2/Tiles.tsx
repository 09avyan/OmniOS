import { navigate } from '../lib/router'
import { Icon } from '../components/Icon'
import { Tap } from '../components/ui'

export type Tile = { word: string; to: string; icon: string; n?: number; run?: () => void }

/** Version 2: labelled shortcuts, the same on Home and in Aur. Amber count = something waits there. */
export function Tiles({ list, wide }: { list: Tile[]; wide?: boolean }) {
  return (
    <div className={`tiles ${wide ? 'wide' : ''}`}>
      {list.map((x) => (
        <Tap key={x.to} onClick={x.run ?? (() => navigate(x.to))}>
          <i><Icon name={x.icon} size={28} />{x.n ? <em>{x.n}</em> : null}</i>
          <span>{x.word}</span>
        </Tap>
      ))}
    </div>
  )
}
