import { LANGS, useT, type Lang } from '../lib/i18n'
import { Tap } from '../components/ui'
import { Icon } from '../components/Icon'
import { navigate, UI2 } from '../lib/router'
import { Onboard } from './Onboard'

// First launch: shown before login. Title in all three languages, since we don't know theirs yet.
export function Language({ onDone, current }: { onDone: (l: Lang) => void; current?: Lang }) {
  const { setLang } = useT()
  return (
    <Onboard title="भाषा चुनें" sub="Bhasha chuno / Choose language">
      <div className="vc">
        {LANGS.map((l) => (
          <Tap key={l.id} className="vrow" style={{ minHeight: 80 }} onClick={() => { setLang(l.id); onDone(l.id) }}>
            <span className="t"><b style={{ font: '800 24px/32px var(--font)' }}>{l.label}</b><span>{l.sub}</span></span>
            {current === l.id ? <Icon name="tick" size={26} stroke={2.6} /> : <Icon name="chev" size={22} />}
          </Tap>
        ))}
      </div>
      {UI2 && !current && <Tap className="ob-cust" onClick={() => navigate('/s')}>ग्राहक हैं? अपनी दुकान खोलें / Customer? Open your shop</Tap>}
    </Onboard>
  )
}
