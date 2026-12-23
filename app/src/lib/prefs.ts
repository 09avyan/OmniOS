// Per-phone preferences.
const get = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const set = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }

// Look of the app: light unless the owner picks Dark or Phone in Settings (index.html sets the same before the first paint).
// Pages a customer opens are always light.
export type Theme = 'auto' | 'light' | 'dark'
export const theme = (): Theme => (/^\/(s|o|b|k)\//.test(location.pathname) ? 'light' : get('omni-theme', 'light')) as Theme
export const applyTheme = (t: Theme = theme()) => {
  const dark = t === 'dark' || (t === 'auto' && typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', document.documentElement.dataset.ui === '2' ? (dark ? '#0B1220' : '#11254A') : dark ? '#0E0F0F' : '#F6F6F3')
}
export const setTheme = (t: Theme) => { set('omni-theme', t); applyTheme(t) }

// A bill can be taken back ("Wapas lo") only for 24 hours after it is saved.
export const UNDO_MS = 24 * 3600 * 1000
export const canUndo = (savedAt: string | number | Date) => Date.now() - new Date(savedAt).getTime() <= UNDO_MS
