import { useT } from '../lib/i18n'
import { Icon } from '../components/Icon'

// Maal tab card. Forecast is not offered yet (owner, 20 Dec): only a nudge that accurate bills and stock make it better.
// The forecast() RPC stays in the database for later.
export function ForecastCard() {
  const { t } = useT()
  return (
    <section className="vc vblock" style={{ marginTop: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <Icon name="spark" size={24} />
      <div>
        <b>{t('fcComing')}</b>
        <p style={{ color: 'var(--ink2)', marginTop: 4 }}>{t('fcNudge')}</p>
      </div>
    </section>
  )
}
