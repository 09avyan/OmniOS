// Server functions run next to the database (Singapore): about 5x faster than letting them run near the caller.
import { supabase } from './supabase'

// Login goes through the server "login" function: it checks the PIN, locks the shop code
// for 10 minutes after 5 wrong PINs, and registers this phone in the logged-in phones list.
export type LoginResult = { kind: 'ok' } | { kind: 'wrong'; left?: number } | { kind: 'locked'; until: string } | { kind: 'phones'; limit: number } | { kind: 'offline' }

/** Stable id for this browser, so a refresh or re-login is the same phone, not a new one. */
export function deviceKey() {
  try {
    let k = localStorage.getItem('omni-dev')
    if (!k) { k = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('omni-dev', k) }
    return k
  } catch { return null }
}

export function deviceLabel() {
  const ua = navigator.userAgent
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iPhone' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'Mac' : 'Phone'
  const model = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/)?.[1]?.trim()
  const br = /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : ''
  return [model && model !== 'K' ? model : os, br].filter(Boolean).join(' · ')
}

// replace = true: the plan's phone limit is full, so log out the oldest phone and open here.
export async function storeLogin(code: string, pin: string, replace = false): Promise<LoginResult> {
  if (!navigator.onLine) return { kind: 'offline' }
  const { data, error } = await supabase.functions.invoke('login?forceFunctionRegion=ap-southeast-1', { body: { code: code.trim().toUpperCase(), pin, label: deviceLabel(), key: deviceKey(), replace } })
  if (error || !data) return { kind: 'offline' }
  if (data.result === 'ok') {
    // the server sends the shop row with the tokens, so Home paints without another round trip
    if (data.store) try { localStorage.setItem('omni-store', JSON.stringify(data.staff?.can?.includes('deliver') ? { ...data.store, rider: data.staff.name } : data.store)); sessionStorage.setItem('omni-store-at', String(Date.now())) } catch { /* ignore */ }
    const { error: e } = await supabase.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token })
    return e ? { kind: 'offline' } : { kind: 'ok' }
  }
  if (data.result === 'locked') return { kind: 'locked', until: data.until }
  if (data.result === 'phones') return { kind: 'phones', limit: Number(data.limit) || 0 }
  if (data.result === 'wrong') return { kind: 'wrong', left: data.left }
  return { kind: 'offline' }
}
