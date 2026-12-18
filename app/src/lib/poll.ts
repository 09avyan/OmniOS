/** Run `fn` every `ms` only while the page is visible; runs once at start and again when the owner comes back. */
export function visibleInterval(fn: () => void, ms: number) {
  let t: ReturnType<typeof setInterval> | undefined
  const start = () => { if (t === undefined) t = setInterval(fn, ms) }
  const stop = () => { if (t !== undefined) { clearInterval(t); t = undefined } }
  const vis = () => { if (document.hidden) stop(); else { fn(); start() } }
  fn(); if (!document.hidden) start()
  document.addEventListener('visibilitychange', vis)
  return () => { stop(); document.removeEventListener('visibilitychange', vis) }
}
