import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Sheet, Tap } from './ui'
import { useT } from '../lib/i18n'
import { navigate } from '../lib/router'

/** The QR itself: big and white. With an amount it is already filled in; without one the customer types it. Any UPI app can scan it. */
export function UpiQr({ upi, name, amount }: { upi: string; name: string; amount?: number }) {
  const [img, setImg] = useState('')
  useEffect(() => {
    const uri = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(name)}${amount ? `&am=${amount.toFixed(2)}` : ''}&cu=INR&tn=${encodeURIComponent('Bill ' + name)}`
    QRCode.toDataURL(uri, { width: 640, margin: 1 }).then(setImg)
  }, [upi, name, amount])
  return <div className="vqr">{img && <img src={img} alt="UPI QR" />}</div>
}

/** Home's "Mera QR": the shop's own payment QR without an amount. */
export function UpiSheet({ upi, name, onClose }: { upi: string | null; name: string; onClose: () => void }) {
  const { t } = useT()
  return (
    <Sheet open onClose={onClose}>
      {upi
        ? <div className="center"><h2 className="h2">{name}</h2><UpiQr upi={upi} name={name} /><p className="lab">{t('upiScan')}</p></div>
        : <><h2 className="h2">{t('upiMissing')}</h2><p className="lab">{t('upiMissingBody')}</p><Tap className="btn outline" onClick={() => navigate('/settings')}>{t('settings')}</Tap></>}
      <div className="gap16" />
      <Tap className="btn primary" onClick={onClose}>{t('flBand')}</Tap>
    </Sheet>
  )
}
