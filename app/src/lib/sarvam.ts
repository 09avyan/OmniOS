// Better hearing (server function `hear`: Google's free speech service first, Sarvam second). Records the owner while the phone's own
// recogniser runs; the clip is read there and that reading is tried first. Off by itself when: no key on the server, the phone can't record, the two
// recorders fight over the mic, or both services fail. Then the phone's own words are used, exactly as before.
import { supabase } from './supabase'
import { makeVad, type Vad } from '../voice/vad'

const OFF = 'omni-hear-off'          // server said "no key" / credits gone: skip for 6 hours
const CLASH = 'omni-hear-clash'      // this phone can't record and recognise at once: skip for good on this phone

const offUntil = () => Number(localStorage.getItem(OFF) ?? 0)
export const hearOn = () =>
  typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && !localStorage.getItem(CLASH) && Date.now() > offUntil()

export const markClash = () => localStorage.setItem(CLASH, '1')

export type Clip = {
  stop(): Promise<{ blob: Blob; secs: number; voicedMs: number | null } | null>; cancel(): void
  /** ms of voice so far; null while the phone cannot tell */
  voicedMs(): number | null
}

/** Records only while somebody speaks: Sarvam is paid per second, and silence costs the same as words. The sound passes through a short
 *  delay before it is recorded, so when a voice starts, its first syllable is still on the way and is not lost. */
export function record(maxMs = 29_000): Clip {
  type Out = { blob: Blob; secs: number; voicedMs: number | null } | null
  let rec: MediaRecorder | null = null, stream: MediaStream | null = null, ctx: AudioContext | null = null, cancelled = false
  let tick: ReturnType<typeof setInterval> | undefined, vad: Vad | null = null, kept = 0, since = 0 // ms in the clip so far; since = running now
  const chunks: Blob[] = [], LEAD = 0.3
  let done: (b: Out) => void = () => {}
  const result = new Promise<Out>((r) => { done = r })
  const release = () => { clearInterval(tick); stream?.getTracks().forEach((t) => t.stop()); void ctx?.close().catch(() => {}); ctx = null }
  const length = () => kept + (since ? Date.now() - since : 0)
  const hold = () => { if (rec?.state === 'recording') { rec.pause(); kept = length(); since = 0 } }
  const go = () => { if (rec?.state === 'paused') { rec.resume(); since = Date.now() } }
  /** the mic through the delay, and a meter on it; null = this phone can't, record everything as before */
  const gated = async (s: MediaStream): Promise<MediaStream | null> => {
    try {
      ctx = new AudioContext()
      if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 400))])
      if (ctx.state !== 'running') { void ctx.close(); ctx = null; return null }
      const src = ctx.createMediaStreamSource(s), late = ctx.createDelay(1), out = ctx.createMediaStreamDestination(), band = ctx.createBiquadFilter(), meter = ctx.createAnalyser()
      late.delayTime.value = LEAD; src.connect(late).connect(out)
      band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = 0.5; meter.fftSize = 1024; src.connect(band).connect(meter)
      const buf = new Float32Array(meter.fftSize), v = (vad = makeVad())
      tick = setInterval(() => {
        meter.getFloatTimeDomainData(buf)
        let sum = 0; for (const x of buf) sum += x * x
        if (v.push(Math.sqrt(sum / buf.length), Date.now())) go(); else hold()
        if (length() > maxMs) { clearInterval(tick); if (rec && rec.state !== 'inactive') rec.stop() }
      }, 50)
      return out.stream
    } catch { ctx = null; vad = null; return null }
  }
  navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, echoCancellation: true, autoGainControl: true } }).then(async (s) => {
    stream = s
    if (cancelled) { release(); done(null); return }
    const only = await gated(s)
    if (cancelled) { release(); done(null); return }
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported?.(t))
    rec = new MediaRecorder(only ?? s, type ? { mimeType: type, audioBitsPerSecond: 24_000 } : undefined)
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
    rec.onstop = () => { kept = length(); since = 0; const v = vad?.voicedMs() ?? null; release(); done(cancelled || !chunks.length ? null : { blob: new Blob(chunks, { type: rec?.mimeType || 'audio/webm' }), secs: kept / 1000, voicedMs: v }) }
    rec.start(); since = Date.now()
    if (only) hold()
    else setTimeout(() => { if (rec?.state === 'recording') rec.stop() }, maxMs)
  }).catch(() => { release(); done(null) })
  return {
    // the last words are still in the delay: let them arrive before closing
    stop() { if (!rec) { cancelled = true; setTimeout(() => done(null), 0) } else if (rec.state !== 'inactive') setTimeout(() => { if (rec && rec.state !== 'inactive') rec.stop() }, vad && since ? LEAD * 1000 : 0); return result },
    cancel() { cancelled = true; if (rec && rec.state !== 'inactive') rec.stop(); else release() },
    voicedMs: () => vad?.voicedMs() ?? null,
  }
}

/** The server's reading of the clip, or null (no key, limit, slow, error). Never throws. */
export async function hear(clip: Blob, lang: 'hi-IN' | 'en-IN', keyterms: string[], secs: number, voicedMs: number | null = null, timeoutMs = 6_000): Promise<string | null> {
  try {
    const f = new FormData()
    f.append('file', clip, clip.type.includes('mp4') ? 'clip.m4a' : clip.type.includes('ogg') ? 'clip.ogg' : 'clip.webm')
    f.append('lang', lang)
    f.append('keyterms', JSON.stringify(keyterms.slice(0, 200)))
    f.append('secs', String(Math.ceil(secs)))
    if (voicedMs != null) f.append('voiced', String(voicedMs))
    const call = supabase.functions.invoke('hear?forceFunctionRegion=ap-southeast-1', { body: f })
    const r = await Promise.race([call, new Promise<null>((res) => setTimeout(() => res(null), timeoutMs))])
    if (!r) return null
    const d = r.data as { text?: string; off?: boolean } | null
    // no key / credit used up: rest (the server re-checks; a top-up turns it back on within hours)
    if (d?.off) { localStorage.setItem(OFF, String(Date.now() + 3 * 3600_000)); return null }
    if (r.error) {
      const st = (r.error as { context?: { status?: number } }).context?.status
      if (st === 502 || st === 429) localStorage.setItem(OFF, String(Date.now() + 3600_000)) // credits / limit: rest an hour
      return null
    }
    return d?.text?.trim() || null
  } catch { return null }
}
