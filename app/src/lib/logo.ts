import { SUPABASE_URL } from './config'

// Shop logo: <store_id>/logo.webp|png in the public `logos` bucket (see migration 0030).
const OK = /^[0-9a-f-]{36}\/logo\.(webp|png)(\?v=\d{1,15})?$/
export const logoUrl = (path?: string | null) => (path && OK.test(path) ? `${SUPABASE_URL}/storage/v1/object/public/logos/${path}` : '')

/** Square it, keep it small: fit inside 512 px on a transparent square, webp where the phone can make it, else png. */
export async function makeLogo(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)
  const S = 512, k = Math.min(S / img.width, S / img.height, 1)
  const w = Math.round(img.width * k), h = Math.round(img.height * k)
  const c = document.createElement('canvas'); c.width = S; c.height = S
  c.getContext('2d')!.drawImage(img, (S - w) / 2, (S - h) / 2, w, h)
  const out = (type: string, q?: number) => new Promise<Blob | null>((r) => c.toBlob(r, type, q))
  const webp = await out('image/webp', 0.86)
  const b = webp && webp.type === 'image/webp' ? webp : await out('image/png')
  if (!b || b.size > 512 * 1024) throw new Error('too_big')
  return b
}
