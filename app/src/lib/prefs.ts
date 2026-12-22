// Per-phone preferences.
const get = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const set = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }

// Look of the app: follows the phone unless the owner picks Light or Dark in Settings.
export type Theme = 'auto' | 'light' | 'dark'
export const theme = (): Theme => get('omni-theme', 'auto') as Theme
export const applyTheme = (t: Theme = theme()) => {
  const dark = t === 'dark' || (t === 'auto' && typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', document.documentElement.dataset.ui === '3' ? (dark ? '#161D20' : '#FFFFFF') : document.documentElement.dataset.ui === '2' ? (dark ? '#0B1220' : '#11254A') : dark ? '#0E0F0F' : '#F6F6F3')
}
export const setTheme = (t: Theme) => { set('omni-theme', t); applyTheme(t) }

// A bill can be taken back ("Wapas lo") only for 30 minutes after it is saved.
export const UNDO_MS = 30 * 60 * 1000
export const canUndo = (savedAt: string | number | Date) => Date.now() - new Date(savedAt).getTime() <= UNDO_MS
