import { ICONS } from '../ui2/icons'
import { UI2 } from '../lib/router'

// The first look's line-icon set, 24px grid, 2px stroke. Same icons everywhere.
const P: Record<string, string> = {
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10.3 21a2 2 0 0 0 3.4 0"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  stockin: '<path d="M4 12v8h16v-8M12 3v11M8 10l4 4 4-4"/>',
  bills: '<path d="M9 3h10v15"/><path d="M5 7h10v14l-2.500-2-2.500 2-2.500-2L5 21zM8.500 11.500h3"/>',
  shelf: '<path d="M4 3v18M20 3v18M4 10h16M4 18h16M8 10V6h4v4M12 18v-4h4v4"/>',
  count: '<path d="M9 4H5v17h14V4h-4"/><rect x="9" y="2.500" width="6" height="4" rx="1"/><path d="M8.500 13.500l2.500 2.500 4.500-5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',
  asked: '<path d="M4 4h16v13h-8l-5 4v-4H4z"/><path d="M10 8.500a2 2 0 1 1 2.800 1.800c-.5.300-.8.600-.8 1.200M12 14.200h.01"/>',
  dead: '<path d="M20 9.500V7l-8-4-8 4v10l6.500 3.300M4 7l8 4 8-4M12 11v1.500"/><circle cx="17" cy="17" r="4.500"/><path d="M17 15v2.200l1.500.8"/>',
  pot: '<path d="M8 8h8c3.300 2 4.700 5 4.200 8.200C19.800 19.300 18 21 15 21H9c-3 0-4.800-1.700-5.200-4.800C3.300 13 4.700 10 8 8zM8 4h8v4H8zM10.500 12.500h3"/>',
  ask: '<circle cx="12" cy="12" r="9"/><path d="M9.700 9.500a2.400 2.400 0 1 1 3.300 2.200c-.6.300-1 .7-1 1.500M12 16.500h.01"/>',
  rate: '<path d="M4 4h8l9 9-8 8-9-9zM8.500 8.500h.01"/>',
  close: '<path d="M4 4h16v17H4zM4 8h16M4 12h16M10 16.500h4"/>',
  bags: '<path d="M4 9h11l-.8 12H4.800zM7 9a2.500 2.500 0 0 1 5 0M11 4.500h9l-.8 12h-1.700"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  cart: '<path d="M3 4h2l2 12h11l2-8H7"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>',
  cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  tick: '<path d="M5 12l5 5 9-10"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  out: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v1M14 20h1M17 17h4v4h-4"/>',
  print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4"/>',
  cloudOff: '<path d="M3 3l18 18M9.5 5.4A6 6 0 0 1 17.7 9.2 4.5 4.5 0 0 1 20.5 17M16 19H7a5 5 0 0 1-2.9-9.1"/>',
  spark: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
  store: '<path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>',
  bksp: '<path d="M21 5H9l-6 7 6 7h12zM12 9l6 6M18 9l-6 6"/>',
  vol: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>',
  alert: '<path d="M12 3l10 18H2zM12 10v4M12 17h.01"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 3.900M6.5 6.8A16.500 16.500 0 0 0 2 12s3.6 7 10 7a9.500 9.500 0 0 0 4.6-1.2M9.900 9.900a3 3 0 0 0 4.200 4.200"/>',
  tools: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
}
export function Icon({ name, size = 24, stroke = 1.8, color }: { name: keyof typeof P | string; size?: number; stroke?: number; color?: string }) {
  if (UI2 && ICONS[name]) return <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" style={color ? { color, flexShrink: 0 } : { flexShrink: 0 }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" style={color ? { color, flexShrink: 0 } : { flexShrink: 0 }} aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: P[name] ?? '' }} />
  )
}

/** The DigiDukaan mark (shop awning + D). Same picture as the favicon. */
export function Logo({ size = 36 }: { size?: number }) {
  return <img src="/icon-192.png" width={size} height={size} alt="" aria-hidden="true" style={{ flex: 'none', borderRadius: size * 0.22, display: 'block' }} />
}
