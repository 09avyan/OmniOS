import { useMemo, useState } from 'react'
import { useL } from '../lib/i18n'
import type { Shop, ShopMatchable } from '../lib/shop'
import { splitSize } from '../lib/aisle'
import { CATS, catOf } from '../lib/custText'
import { Icon } from '../components/Icon'
import { Tap } from '../components/ui'
import { AisleArt, Pic } from './ItemArt'
import { packOf } from './packs'

const MOST = 40 // tiles in one aisle; the search box finds the rest
/** The pack that stands for an aisle (a file in public/packs); an aisle without one keeps its drawing. */
export const FACE: Record<string, string> = { 'atta-rice-dal': 'fortune-chana-dal', spices: 'mdh-deggi-mirch', 'sugar-salt': 'tata-salt-1kg', 'tea-coffee': 'red-label-off', 'snacks-biscuits': 'haldiram-aloo-bhujia-200g', 'noodles-pasta': 'maggi-special-off', beverages: 'sprite-off', 'dry-fruit': 'almonds-california-nutraj', sauces: 'del-monte-classic-blend-tomato-ketchup', frozen: 'amul-icecream', 'personal-care': 'dettol-handwash-200ml', pooja: 'cycle-agarbatti-mogra', 'dairy-bread': 'amul-buttermilk-off' }
const asItem = (m: ShopMatchable) => ({ name: m.hinglish, catalog_id: m.id })

/** Aisles down the left, big packs on the right, one press each. The shop's own goods come first, then well-known ones that have a photo. */
export function Shelf({ shop, usual, counts, label, onAdd, onLess }: { shop: Shop; usual: ShopMatchable[]; counts: Map<string, number>; label: (m: ShopMatchable) => string; onAdd: (m: ShopMatchable) => void; onLess: (m: ShopMatchable) => void }) {
  const { L } = useL()
  const [cat, setCat] = useState(usual.length ? '' : 'snacks-biscuits')
  const own = useMemo(() => {
    const by = new Map<string, ShopMatchable[]>()
    for (const m of shop.byMatchId.values()) if (m.shop) { const c = catOf(asItem(m)); by.set(c, [...(by.get(c) ?? []), m]) }
    return by
  }, [shop])
  const cats = useMemo(() => Object.keys(CATS).sort((a, b) => (own.get(b)?.length ?? 0) - (own.get(a)?.length ?? 0)), [own])
  const list = useMemo(() => {
    if (!cat) return usual
    const out = (own.get(cat) ?? []).slice(0, MOST)
    for (const m of shop.byMatchId.values()) { if (out.length >= MOST) break; if (!m.shop && packOf(m.id) && catOf(asItem(m)) === cat) out.push(m) }
    return out
  }, [cat, own, usual, shop])
  return (
    <div className="shf">
      <nav className="shf-r" aria-label={L('Saaman ki kism', 'सामान की क़िस्म', 'Kinds of items')}>
        {usual.length > 0 && <button type="button" aria-pressed={!cat} onClick={() => setCat('')}><Pic i={asItem(usual[0])} size={44} />{L('Roz ka', 'रोज़ का', 'Everyday')}</button>}
        {cats.map((c) => <button type="button" key={c} aria-pressed={cat === c} onClick={() => setCat(c)}>{FACE[c] ? <img src={`/packs/${FACE[c]}.webp`} alt="" width={44} height={44} loading="lazy" decoding="async" /> : <AisleArt cat={c} size={44} />}{L(...CATS[c])}</button>)}
      </nav>
      <div className="shf-g" key={cat}>
        {list.map((m) => {
          const n = counts.get(m.id) ?? 0, pr = m.shop?.price ?? m.shop?.learned_price ?? m.lastPrice ?? null, nm = label(m), [base, size] = splitSize(nm)
          return (
            <div key={m.id} className="shf-p">
              <Tap className="shf-f" onClick={() => onAdd(m)} aria-label={`${nm}, ${L('jodein', 'जोड़ें', 'add')}`}><Pic i={asItem(m)} size={84} /></Tap>
              {n > 0
                ? <div className="shf-n"><Tap aria-label={`${nm}, ${L('kam karein', 'कम करें', 'less')}`} onClick={() => onLess(m)}><Icon name="minus" size={20} /></Tap><b>{+n.toFixed(3)}</b><Tap aria-label={`${nm}, ${L('aur', 'और', 'more')}`} onClick={() => onAdd(m)}><Icon name="plus" size={20} /></Tap></div>
                : <span className="shf-a" aria-hidden="true"><Icon name="plus" size={22} /></span>}
              {pr != null && <strong>₹{+pr.toFixed(2)}</strong>}
              <span>{base}</span>{size && <small>{size}</small>}
            </div>
          )
        })}
        {!list.length && <p>{L('Upar likhkar dhoondhein.', 'ऊपर लिखकर ढूँढें।', 'Search for it above.')}</p>}
      </div>
    </div>
  )
}
