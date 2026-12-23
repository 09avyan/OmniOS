import { useEffect, useState } from 'react'

const M = '(min-width: 900px)'
/** true on a laptop or a tablet held sideways */
export function useWide() {
  const [w, setW] = useState(() => matchMedia(M).matches)
  useEffect(() => { const m = matchMedia(M), f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return w
}
