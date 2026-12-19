// Better hearing with Sarvam (server function `hear`). Records the owner while the phone's own recogniser runs; the clip is
// read by Sarvam and its reading is tried first. Off by itself when: no key on the server, the phone can't record, the two
// recorders fight over the mic, or Sarvam fails. Then the phone's own words are used, exactly as before.
import { supabase } from './supabase'

const OFF = 'omni-hear-off'          // server said "no key" / credits gone: skip for 6 hours
const CLASH = 'omni-hear-clash'      // this phone can't record and recognise at once: skip for good on this phone

const offUntil = () => Number(localStorage.getItem(OFF) ?? 0)
export const hearOn = () =>
  typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && !localStorage.getItem(CLASH) && Date.now() > offUntil()

export const markClash = () => localStorage.setItem(CLASH, '1')

export type Clip = { stop(): Promise<{ blob: Blob; secs: number } | null>; cancel(): void }

export function record(maxMs = 29_000): Clip {
  let rec: MediaRecorder | null = null, stream: MediaStream | null = null, cancelled = false, began = 0, ended = 0
  const chunks: Blob[] = []
  let done: (b: { blob: Blob; secs: number } | null) => void = () => {}
  const result = new Promise<{ blob: Blob; secs: number } | null>((r) => { done = r })
  const release = () => stream?.getTracks().forEach((t) => t.stop())
  navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, echoCancellation: true } }).then((s) => {
    stream = s
    if (cancelled) { release(); done(null); return }
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported?.(t))
    rec = new MediaRecorder(s, type ? { mimeType: type, audioBitsPerSecond: 24_000 } : undefined)
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
    rec.onstop = () => { ended = Date.now(); release(); done(cancelled || !chunks.length ? null : { blob: new Blob(chunks, { type: rec?.mimeType || 'audio/webm' }), secs: (ended - began) / 1000 }) }
    rec.start(); began = Date.now()
    setTimeout(() => { if (rec?.state === 'recording') rec.stop() }, maxMs)
  }, () => done(null))
  return {
    stop() { if (rec?.state === 'recording') rec.stop(); else if (!rec) { cancelled = true; setTimeout(() => done(null), 0) } return result },
    cancel() { cancelled = true; if (rec?.state === 'recording') rec.stop(); else release() },
  }
}

/** Sarvam's reading of the clip, or null (no key, limit, slow, error). Never throws. */
export async function hear(clip: Blob, lang: 'hi-IN' | 'en-IN', keyterms: string[], secs: number, timeoutMs = 6_000): Promise<string | null> {
  try {
    const f = new FormData()
    f.append('file', clip, clip.type.includes('mp4') ? 'clip.m4a' : clip.type.includes('ogg') ? 'clip.ogg' : 'clip.webm')
    f.append('lang', lang)
    f.append('keyterms', JSON.stringify(keyterms.slice(0, 50)))
    f.append('secs', String(Math.ceil(secs)))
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
