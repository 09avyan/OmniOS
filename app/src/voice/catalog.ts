import raw from '../../../supabase/seed/catalog.json'
import { buildIndex, type Matchable, type MatchIndex } from './match'

export const CATALOG = raw as Matchable[]
// Built only when asked (tests, tools). The app builds its own per-shop index in lib/shop.ts, so nothing is indexed at start-up:
// on an old phone that index alone cost about 4 seconds of every app open.
let idx: MatchIndex | null = null
export const catalogIndex = (): MatchIndex => (idx ??= buildIndex(CATALOG))
