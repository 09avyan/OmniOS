import type { ReactNode } from 'react'
import { useL } from '../lib/i18n'
import { usePlan } from '../lib/plan'
import { navigate } from '../lib/router'
import { Tap } from './ui'

export const rsPaise = (p: number) => '₹' + Math.round(p / 100).toLocaleString('en-IN')
/** What the paid plan for this shop costs, from the database ("₹149"). */
export function usePlusPrice() {
  const { plan } = usePlan()
  const p = plan?.plans.find((x) => x.month > 0)
  return p ? { name: p.name, rs: rsPaise(p.month) } : null
}

/** What the free plan includes here, then the way to more. One wording everywhere; it never blocks what is already free. */
export function PlusNote({ children }: { children: ReactNode }) {
  const { L } = useL()
  const price = usePlusPrice(), { plan } = usePlan()
  const free = !!plan && !plan.features.length // a paid shop at its own limit is not told to buy what it has
  return (
    <div className="vc pt-plus" role="status">
      <p>{children}</p>
      {free && price && <p className="pt-more">{L(`Zyada chahiye to ${price.name} mein hai, ${price.rs} mahina. Baaki sab free chalta rahega.`, `ज़्यादा चाहिए तो ${price.name} में है, ${price.rs} महीना। बाकी सब फ़्री चलता रहेगा।`, `${price.name} has more, ${price.rs} a month. Everything else stays free.`)}</p>}
      <Tap className="btn outline s" onClick={() => navigate('/plans')}>{L('Plan dekhein', 'प्लान देखें', 'See the plan')}</Tap>
    </div>
  )
}
