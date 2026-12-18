import type { ReactNode } from 'react'
import { Logo } from '../components/Icon'
import './v2/home.css'

/** Shared look for language and login: the same green header and bone page as Home. */
export function Onboard({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children: ReactNode }) {
  return (
    <div className="nh ob">
      <header className="ob-head"><Logo size={56} /><h1>{title}</h1>{sub && <p>{sub}</p>}</header>
      <main className="ob-body">{children}</main>
    </div>
  )
}
