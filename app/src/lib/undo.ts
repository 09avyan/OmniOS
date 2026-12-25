import { supabase } from './supabase'
import { canUndo } from './prefs'
import { errorFx } from './feedback'
import { invalidateShop } from './shop'
import { toast } from '../components/ui'
import type { useT } from './i18n'

/** The bill saved on this phone a moment ago. Home offers to take it back for one minute. */
export type Just = { id: string; total: number; pay: string; at: number; fromOrder?: boolean }
export const JUST_MS = 60_000
let just: Just | null = null
export const setJust = (b: Just | null) => { just = b }
export const justSaved = (now = Date.now()) => (just && now - just.at < JUST_MS ? just : null)

/** Takes a saved bill back and says how it went. False when it is too late or did not go through. */
export async function undoBill(b: Pick<Just, 'id' | 'at' | 'fromOrder'>, t: ReturnType<typeof useT>['t']) {
  if (!canUndo(b.at)) { toast({ text: t('undoGone') }); return false }
  const { error } = await supabase.rpc('undo_bill', { p_bill: b.id })
  if (error) { errorFx(); toast({ text: t('saveFailed') }); return false }
  setJust(null); invalidateShop(); toast({ text: b.fromOrder ? t('orderBackReady') : t('billRemoved') })
  return true
}
