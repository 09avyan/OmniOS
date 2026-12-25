// Tap feedback: a tiny vibration + a soft click. Cheap on low-end phones (one shared AudioContext, 30ms tones).
let ctx: AudioContext | null = null
let soundOn = true
try { soundOn = localStorage.getItem('omni-sound') !== 'off' } catch { /* private mode */ }

export function setSound(on: boolean) {
  soundOn = on
  try { localStorage.setItem('omni-sound', on ? 'on' : 'off') } catch { /* ignore */ }
}
export const soundEnabled = () => soundOn

function tone(freq: number, ms: number, vol = 0.04) {
  if (!soundOn) return
  try {
    ctx ??= new AudioContext()
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.value = freq; o.type = 'sine'
    g.gain.setValueAtTime(vol, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000)
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000)
  } catch { /* no audio: fine */ }
}
const buzz = (ms: number) => { try { navigator.vibrate?.(ms) } catch { /* ignore */ } }

export const tapFx = () => { buzz(10); tone(880, 30, 0.03) }
export const successFx = () => { buzz(30); tone(660, 90); setTimeout(() => tone(990, 120), 90) }
export const errorFx = () => { buzz(40); tone(220, 140, 0.05) }

// The shop's bell. Loud on purpose: a kirana counter is noisy and small phone speakers carry 1 to 3 kHz best. Each note is a struck metal bar
// (a hard click, then partials at 1, 2.76 and 5.4 that die at their own speed) with a short room echo; a limiter keeps it near full level without crackling.
// An order is a rising four-note call, played twice; a message is two soft falling notes. They must never be mistaken for each other.
const BAR: [number, number, number][] = [[1, 0.6, 0.9], [2, 0.18, 0.5], [2.76, 0.2, 0.28], [5.4, 0.09, 0.1]]
const CALL: [number, number][] = [[1047, 0], [1319, 0.13], [1568, 0.26], [2093, 0.39]]
const TUNE: Record<'order' | 'message', [number, number][]> = { order: [...CALL, ...CALL.map(([f, t]): [number, number] => [f, t + 1.15])], message: [[1568, 0], [1175, 0.17]] }
export function ring(c: BaseAudioContext, kind: keyof typeof TUNE) {
  const t0 = c.currentTime + 0.02, inn = c.createGain(), comp = c.createDynamicsCompressor(), out = c.createGain(), echo = c.createDelay(0.3), back = c.createGain(), soft = c.createBiquadFilter()
  comp.threshold.value = -16; comp.ratio.value = 12; comp.attack.value = 0.001; comp.release.value = 0.1; out.gain.value = kind === 'order' ? 0.76 : 0.72
  echo.delayTime.value = 0.085; back.gain.value = 0.22; soft.type = 'lowpass'; soft.frequency.value = 3200
  inn.connect(comp); inn.connect(echo); echo.connect(soft).connect(back).connect(comp); back.connect(echo); comp.connect(out).connect(c.destination)
  for (const [f, at] of TUNE[kind]) for (const [mul, vol, len] of BAR) for (const cents of mul === 1 ? [-4, 4] : [0]) {
    const o = c.createOscillator(), g = c.createGain(), t = t0 + at
    o.frequency.value = f * mul; o.detune.value = cents; if (mul === 1) o.type = 'triangle'
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g).connect(inn); o.start(t); o.stop(t + len + 0.02)
  }
}
export function notifyFx(kind: keyof typeof TUNE = 'order') {
  try { navigator.vibrate?.(kind === 'order' ? [250, 120, 250, 120, 400] : [200, 100, 200]) } catch { /* ignore */ }
  if (!soundOn) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'running') return ring(ctx, kind)
    // the browser keeps a page silent until it is touched: ring then, if the touch comes soon
    const c = ctx, at = Date.now()
    void c.resume().catch(() => {})
    const play = () => { c.removeEventListener('statechange', play); if (c.state === 'running' && Date.now() - at < 15000) ring(c, kind) }
    c.addEventListener('statechange', play)
    window.addEventListener('pointerdown', () => { void c.resume().catch(() => {}) }, { once: true })
  } catch { /* no audio: fine */ }
}
