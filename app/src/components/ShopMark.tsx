import type { Store } from '../lib/store'
import { logoUrl } from '../lib/logo'

/** The shop's own picture, or the first letter of its name: the same mark wherever the shop is named. */
export function ShopMark({ store }: { store: Store | null | undefined }) {
  return store?.logo_path ? <img className="smk" src={logoUrl(store.logo_path)} alt="" width={48} height={48} /> : <i className="smk" aria-hidden="true">{(Array.from(store?.name?.trim() ?? '')[0] ?? '').toUpperCase()}</i>
}
