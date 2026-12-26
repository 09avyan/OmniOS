import { lazy, type ReactNode } from 'react'
import type { Act, } from './core'
import type { Shop } from './Parts'

// The admin is a list of MODULES. To add a screen (now or in a later phase): write the component, add one entry here. Nothing else changes.
// `phase` 1 = live product, 2 / 3 = planned (shown as a "Planned" card with its demand until the module exists).
export type Ctx = { shops: Shop[]; rev: number; act: Act; open: (id: string) => void; go: (id: string) => void; q: string; setQ: (s: string) => void; sh: ReturnType<typeof import('./core').useLoad<Shop[]>> }
export type Module = { id: string; label: string; icon: string; group: string; phase: 1 | 2 | 3; render?: (c: Ctx) => ReactNode; planned?: { vote: string; blurb: string; needs: string }; hidden?: boolean }

const Overview = lazy(() => import('./Parts').then((m) => ({ default: m.Overview })))
const Shops = lazy(() => import('./Parts').then((m) => ({ default: m.Shops })))
const Analytics = lazy(() => import('./Analytics').then((m) => ({ default: m.Analytics })))
const Logs = lazy(() => import('./Logs').then((m) => ({ default: m.Logs })))
const Online = lazy(() => import('./Online').then((m) => ({ default: m.Online })))
const Data = lazy(() => import('./Data').then((m) => ({ default: m.Data })))
const Bags = lazy(() => import('./More').then((m) => ({ default: m.Bags })))
const Demand = lazy(() => import('./More').then((m) => ({ default: m.Demand })))
const Export = lazy(() => import('./More').then((m) => ({ default: m.Export })))
const Billing = lazy(() => import('./Money').then((m) => ({ default: m.Billing })))
const Revenue = lazy(() => import('./Money').then((m) => ({ default: m.Revenue })))
const PlansAdmin = lazy(() => import('./Money').then((m) => ({ default: m.Plans })))
const Pilot = lazy(() => import('./Money').then((m) => ({ default: m.Pilot })))
const Sponsored = lazy(() => import('./Sponsored').then((m) => ({ default: m.Sponsored })))
const CreateStore = lazy(() => import('./More').then((m) => ({ default: m.CreateStore })))

export const GROUPS = ['Business', 'Money', 'Insights', 'Operations', 'Phase 2 (planned)', 'Phase 3 (planned)'] as const

export const MODULES: Module[] = [
  // Business
  { id: 'overview', label: 'Overview', icon: 'chart', group: 'Business', phase: 1, render: (c) => <Overview key={c.rev} open={c.open} go={c.go} sh={c.sh} /> },
  { id: 'shops', label: 'Shops', icon: 'home', group: 'Business', phase: 1, render: (c) => <Shops open={c.open} q={c.q} setQ={c.setQ} create={() => c.go('create')} sh={c.sh} /> },
  { id: 'online', label: 'Online orders', icon: 'globe', group: 'Business', phase: 1, render: (c) => <Online key={c.rev} open={c.open} /> },
  { id: 'demand', label: 'Demand', icon: 'cart', group: 'Business', phase: 1, render: (c) => <Demand key={c.rev} act={c.act} /> },
  { id: 'bags', label: 'Bags', icon: 'bag', group: 'Business', phase: 1, render: (c) => <Bags key={c.rev} act={c.act} /> },
  { id: 'visits', label: 'Visits', icon: 'book', group: 'Business', phase: 1, render: () => <p>The visit log is in the new admin: <a href="/v2/admin#/visits">open Visits</a>. The same login works.</p> },
  // Money (migrations 0032-0034)
  { id: 'billing', label: 'Collections', icon: 'cash', group: 'Money', phase: 1, render: (c) => <Billing key={c.rev} act={c.act} /> },
  { id: 'revenue', label: 'Revenue', icon: 'receipt', group: 'Money', phase: 1, render: (c) => <Revenue key={c.rev} act={c.act} /> },
  { id: 'plans', label: 'Plans & prices', icon: 'doc', group: 'Money', phase: 1, render: (c) => <PlansAdmin key={c.rev} act={c.act} /> },
  { id: 'pilot', label: 'Pilot', icon: 'spark', group: 'Money', phase: 1, render: () => <Pilot /> },
  { id: 'sponsored', label: 'Sponsored', icon: 'eye', group: 'Money', phase: 1, render: (c) => <Sponsored key={c.rev} act={c.act} /> },
  // Insights
  { id: 'analytics', label: 'Analytics', icon: 'sliders', group: 'Insights', phase: 1, render: (c) => <Analytics key={c.rev} /> },
  { id: 'logs', label: 'Logs', icon: 'book', group: 'Insights', phase: 1, render: (c) => <Logs shops={c.shops} bump={c.rev} /> },
  { id: 'data', label: 'Data', icon: 'box', group: 'Insights', phase: 1, render: (c) => <Data shops={c.shops} bump={c.rev} /> },
  // Operations
  { id: 'export', label: 'Export', icon: 'out', group: 'Operations', phase: 1, render: (c) => <Export act={c.act} /> },
  { id: 'create', label: 'New shop', icon: 'plus', group: 'Operations', phase: 1, hidden: true, render: (c) => <CreateStore act={c.act} onDone={() => c.go('shops')} /> },
  // Phase 2: planned (vote ids match the shop app's "Mujhe chahiye" buttons)
  { id: 'agents', label: 'AI agents', icon: 'mic', group: 'Phase 2 (planned)', phase: 2, planned: { vote: 'ai-udhaar', blurb: 'Udhaar collection and customer-order agents that follow each owner\'s rules, autopilot or approve-first.', needs: 'agent_tasks + agent_runs tables, a worker (edge function / queue), per-shop rules, approval inbox here.' } },
  { id: 'khata', label: 'Khata import', icon: 'book', group: 'Phase 2 (planned)', phase: 2, planned: { vote: 'khata-photo', blurb: 'Photo of the paper ledger becomes customers and opening balances.', needs: 'import_jobs table, OCR via edge function, review queue here.' } },
  { id: 'profit', label: 'Profit & insights', icon: 'chart', group: 'Phase 2 (planned)', phase: 2, planned: { vote: 'profit', blurb: 'Buying prices, margins, dead stock and best sellers per shop.', needs: 'items.cost column, margin RPCs, per-shop insight cards here.' } },
  { id: 'loans', label: 'Loans', icon: 'cash', group: 'Phase 2 (planned)', phase: 2, planned: { vote: 'loan', blurb: 'Referral to licensed partners using the shop\'s ledger as proof.', needs: 'partner_leads table, consent log, referral status board here.' } },
  // Phase 3
  { id: 'network', label: 'Network & delivery', icon: 'globe', group: 'Phase 3 (planned)', phase: 3, planned: { vote: 'delivery', blurb: 'Consumer app, nearest-store matching, delivery partners.', needs: 'consumer + delivery tables, geo index, order routing board here.' } },
  { id: 'credit', label: 'Customer credit', icon: 'book', group: 'Phase 3 (planned)', phase: 3, planned: { vote: 'cust-credit', blurb: 'Credit lines from a customer\'s own kirana.', needs: 'credit_limits table, risk rules, exposure dashboard here.' } },
  { id: 'trends', label: 'Nearby trends', icon: 'chart', group: 'Phase 3 (planned)', phase: 3, planned: { vote: 'trends', blurb: 'Anonymous nearby-store trends and brand offers.', needs: 'aggregate views (no shop-level data), brand campaigns table.' } },
]

export const byId = (id: string) => MODULES.find((m) => m.id === id)
