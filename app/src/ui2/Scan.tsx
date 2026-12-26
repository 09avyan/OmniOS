import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useL } from '../lib/i18n'
import { codeWatcher } from '../lib/barcode'
import { Tap } from '../components/ui'

type Detector = { detect(v: HTMLVideoElement): Promise<{ rawValue: string }[]> }
type DetectorClass = { new (o: { formats: string[] }): Detector; getSupportedFormats(): Promise<string[]> }
const FORMATS = ['ean_13', 'ean_8', 'upc_a']

export const ScanIcon = ({ size = 22 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true"><path d="M3 7V4h4M17 4h4v3M21 17v3h-4M7 20H3v-3M7 8.500v7M10.300 8.500v7M13.700 8.500v7M17 8.500v7" /></svg>

/** The camera on top, the bill filling up below it. The phone itself reads the code; no picture leaves it. */
export function Scan({ onCode, onClose, children }: { onCode: (code: string) => void; onClose: () => void; children: ReactNode }) {
  const { L } = useL()
  const video = useRef<HTMLVideoElement>(null), track = useRef<MediaStreamTrack | null>(null)
  const got = useRef(onCode); got.current = onCode
  const [bad, setBad] = useState<'' | 'old' | 'denied' | 'camera'>('')
  const [torch, setTorch] = useState<boolean | null>(null) // null: this phone has no light we can switch
  useEffect(() => {
    let on = true, timer = 0
    void (async () => {
      const D = (window as unknown as { BarcodeDetector?: DetectorClass }).BarcodeDetector
      const can = D ? await D.getSupportedFormats().catch(() => [] as string[]) : []
      const formats = FORMATS.filter((f) => can.includes(f))
      if (!on) return
      if (!D || !formats.includes('ean_13') || !navigator.mediaDevices) { setBad('old'); return }
      let s: MediaStream
      try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } }) }
      catch (e) { if (on) setBad((e as Error).name === 'NotAllowedError' ? 'denied' : 'camera'); return }
      if (!on || !video.current) { s.getTracks().forEach((x) => x.stop()); return }
      const tr = s.getVideoTracks()[0], v = video.current
      track.current = tr
      if ((tr.getCapabilities?.() as { torch?: boolean } | undefined)?.torch) setTorch(false)
      v.srcObject = s; void v.play().catch(() => {})
      const det = new D({ formats }), watch = codeWatcher()
      const look = async () => {
        if (!on) return
        if (v.readyState >= 2 && !document.hidden) {
          const r = await det.detect(v).catch(() => [])
          if (!on) return
          const c = watch(r.length === 1 ? r[0].rawValue : null, Date.now()) // two packs in view: wait until it is clear which one is meant
          if (c) got.current(c)
        }
        timer = window.setTimeout(look, 120)
      }
      void look()
    })()
    return () => { on = false; clearTimeout(timer); track.current?.stop() }
  }, [])
  const light = () => { const to = !torch; track.current?.applyConstraints({ advanced: [{ torch: to } as MediaTrackConstraintSet] }).then(() => setTorch(to), () => setTorch(null)) }
  return (
    <div className="scn" role="dialog" aria-label={L('Barcode scan', 'बारकोड स्कैन', 'Scan barcode')}>
      <div className="scn-c">
        <video ref={video} muted playsInline />
        {bad ? <p className="scn-x" role="alert">{bad === 'old' ? L('Yeh phone barcode nahi padh pata. Bolkar ya likhkar jodein.', 'यह फ़ोन बारकोड नहीं पढ़ पाता। बोलकर या लिखकर जोड़ें।', 'This phone cannot read barcodes. Speak or type the item instead.')
          : bad === 'denied' ? L('Camera band hai. Phone ki settings mein camera chalu karein, phir dobara kholein.', 'कैमरा बंद है। फ़ोन की सेटिंग में कैमरा चालू करें, फिर दोबारा खोलें।', 'The camera is off. Allow it in the phone settings, then open this again.')
          : L('Camera nahi khula. Koi aur app camera use kar raha ho to use band karein.', 'कैमरा नहीं खुला। कोई और ऐप कैमरा चला रहा हो तो उसे बंद करें।', 'The camera did not open. Close any other app that is using it.')}</p>
          : <i className="scn-f" aria-hidden="true" />}
        <div className="scn-t"><Tap onClick={onClose}>{L('Band karein', 'बंद करें', 'Close')}</Tap>{torch != null && <Tap aria-pressed={torch} onClick={light}>{L('Roshni', 'रोशनी', 'Light')}</Tap>}</div>
      </div>
      <div className="scn-b">{children}</div>
    </div>
  )
}
