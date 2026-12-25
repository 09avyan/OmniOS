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

// The shop's bell. Loud on purpose: a kirana counter is noisy and small phone speakers carry 1 to 3 kHz best, so each note is a struck bell
// (partials at 1, 2, 2.76, 4.07) and a compressor lets it play near full level without crackling. An order rings twice; a message once, lower.
const BELL: [number, number, number][] = [[1, 0.5, 1], [2, 0.32, 0.7], [2.76, 0.22, 0.45], [4.07, 0.1, 0.25]]
const TUNE = { order: [[1175, 0], [1568, 0.16], [2093, 0.32], [1175, 1], [1568, 1.16], [2093, 1.32]], message: [[1318, 0], [1047, 0.2]] }
export function ring(c: BaseAudioContext, kind: keyof typeof TUNE) {
  const t0 = c.currentTime + 0.02, comp = c.createDynamicsCompressor(), out = c.createGain()
  comp.threshold.value = -14; comp.ratio.value = 8; comp.attack.value = 0.002; comp.release.value = 0.12; out.gain.value = 0.9
  comp.connect(out).connect(c.destination)
  for (const [f, at] of TUNE[kind]) for (const [mul, vol, len] of BELL) {
    const o = c.createOscillator(), g = c.createGain(), t = t0 + at
    o.frequency.value = f * mul
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g).connect(comp); o.start(t); o.stop(t + len + 0.02)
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
