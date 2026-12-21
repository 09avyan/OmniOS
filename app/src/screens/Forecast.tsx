import { useT } from '../lib/i18n'
import { Icon } from '../components/Icon'

// Maal tab card. Forecast is not offered yet (owner, 20 Dec): only a nudge that accurate bills and stock make it better.
// The forecast() RPC stays in the database for later.
export function ForecastCard() {
  const { t } = useT()
  return (
    <section className="vc vblock" style={{ marginTop: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <span aria-hidden="true" style={{ flexShrink: 0, display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 20, background: 'var(--oksoft)', color: 'var(--ok)' }}><Icon name="spark" size={24} /></span>
      <div>
        <b>{t('fcComing')}</b>
        <p style={{ color: 'var(--ink2)', marginTop: 4, marginBottom: 0 }}>{t('fcNudge')}</p>
      </div>
    </section>
  )
}
