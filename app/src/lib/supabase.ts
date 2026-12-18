import { createClient } from '@supabase/supabase-js'
import { SUPABASE_KEY, SUPABASE_URL } from './config'
import { markDirty } from './swr'

// Read-only server functions. Any other write (save bill, payment, stock, insert/update/delete) marks screen
// caches stale so the next open fetches fresh numbers; reads never do, so screens can skip repeat fetches.
const READS = /\/rpc\/(home_data|shop_bootstrap|today_summary|day_summary|briefing|day_series|ask_low_stock|device_ping|recent_login_alerts|order_status|store_public|public_bill|customer_khata|ask_[a-z_]+)(\?|$)/
const watched: typeof fetch = (input, init) => {
  const m = (init?.method ?? 'GET').toUpperCase()
  if (m !== 'GET' && m !== 'HEAD') {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (url.includes('/rest/v1/') && !READS.test(url) && !url.includes('/usage_events')) markDirty()
  }
  return fetch(input, init)
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'omni-session' },
  global: { fetch: watched },
})
