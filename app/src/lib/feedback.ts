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

// Digi Dukaan notification jingle: four rising bell notes (G5 C6 E6 G6, the last one held) with a soft octave shimmer.
// Short enough not to annoy in a shop, distinct from the tap/success tones; follows the same sound on/off setting.
export function notifyFx() {
  buzz(0); try { navigator.vibrate?.([120, 60, 120, 60, 240]) } catch { /* ignore */ }
  if (!soundOn) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const t0 = ctx.currentTime
    ;[[784, 0, 0.16], [1047, 0.14, 0.16], [1319, 0.28, 0.16], [1568, 0.42, 0.7]].forEach(([f, at, len]) => {
      for (const [m, v] of [[1, 0.09], [2, 0.03]]) {
        const o = ctx!.createOscillator(), g = ctx!.createGain()
        o.type = 'sine'; o.frequency.value = f * m
        g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(v, t0 + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len)
        o.connect(g).connect(ctx!.destination); o.start(t0 + at); o.stop(t0 + at + len + 0.02)
      }
    })
  } catch { /* no audio: fine */ }
}
