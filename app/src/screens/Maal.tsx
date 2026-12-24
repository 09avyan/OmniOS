import { byName } from '../lib/aisle'
import { useEffect, useState } from 'react'
import { useL, useT, rupees } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { markDirty, swr, useSynced } from '../lib/swr'
import { navigate, UI2 } from '../lib/router'
import { invalidateShop, type ShopItem, isLow } from '../lib/shop'
import { CATALOG } from '../voice/catalog'
import { Pic } from '../ui2/ItemArt'
import { errorFx, successFx } from '../lib/feedback'
import { EmptyText, LoadError, Sheet, Tap, toast, TopBar } from '../components/ui'
import { NumberSheet } from '../components/Pad'
import { Icon } from '../components/Icon'
import { ForecastCard } from './Forecast'
import { usePlan } from '../lib/plan'
import { nameHit } from '../lib/find'
import { markedAt } from '../lib/marks'
import { Chips, SortBy } from '../components/Filters'

const CAT = new Map(CATALOG.map((c) => [c.id, c]))
const units: Record<string, string> = { kg: 'kg', g: 'g', l: 'L', ml: 'ml', pc: '', pack: 'pkt' }
const fmt = (n: number) => +n.toFixed(3)

type Flt = 'all' | 'low' | 'out' | 'price' | 'dead'
type Sort = 'low' | 'name' | 'dear' | 'cheap' | 'most'
// Maal tab: every item the shop has, what is running low first.
export function Maal() {
  const { t, lang } = useT()
  const [items, setItems] = useState<ShopItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const { L } = useL()
  const { has } = usePlan()
  const [q, setQ] = useState(() => new URLSearchParams(location.search).get('q') ?? '')
  const [flt, setFlt] = useState<Flt>(() => (new URLSearchParams(location.search).get('f') === 'low' ? 'low' : 'all'))
  const [sort, setSort] = useState<Sort>('low')
  const [dead, setDead] = useState<Set<string> | null>(null) // items that have not sold in 30 days
  const pickFlt = (f: Flt) => {
    if (f === 'dead' && !has('dead_stock')) { navigate('/ruka'); return } // its own page says what the plan needs
    if (f === 'dead' && !dead) supabase.rpc('dead_stock', { p_days: 30 }).then(({ data }) => setDead(new Set(((data ?? []) as { id: string }[]).map((x) => x.id))), () => setDead(new Set()))
    setFlt(f)
  }
  const [open, setOpen] = useState<ShopItem | null>(null)
  const [priceOpen, setPriceOpen] = useState(false)
  const [countOpen, setCountOpen] = useState(false)
  const load = () => swr('maal:items', async () => { const { data, error } = await supabase.from('items').select('id,catalog_id,name,name_hi,unit,loose,price,learned_price,stock,stock_known,hidden_online').order('name'); if (error) throw error; return ((data ?? []) as ShopItem[]).map((i) => ({ ...i, stock: Number(i.stock), price: i.price == null ? null : Number(i.price), learned_price: i.learned_price == null ? null : Number(i.learned_price) })) }, (v) => { setFailed(false); setItems(v) }).catch(() => setFailed(true))
  useEffect(() => { load() }, [])
  useSynced(load)
  const nameOf = (i: ShopItem) => { const c = i.catalog_id ? CAT.get(i.catalog_id) : undefined; return lang === 'hi' ? c?.hi ?? i.name_hi ?? i.name : lang === 'en' ? c?.en ?? i.name : i.name }
  const price = (i: ShopItem) => i.price ?? i.learned_price
  const inFlt: Record<Flt, (i: ShopItem) => boolean> = { all: () => true, low: isLow, out: (i) => i.stock_known && i.stock <= 0, price: (i) => price(i) == null, dead: (i) => !!dead?.has(i.id) }
  const by: Record<Sort, (a: ShopItem, b: ShopItem) => number> = {
    low: (a, b) => Number(isLow(b)) - Number(isLow(a)) || by.name(a, b), name: (a, b) => byName(nameOf(a), nameOf(b), lang === 'hi' ? 'hi' : 'en'),
    dear: (a, b) => (price(b) ?? -1) - (price(a) ?? -1), cheap: (a, b) => (price(a) ?? 1e9) - (price(b) ?? 1e9), most: (a, b) => (b.stock_known ? b.stock : -1) - (a.stock_known ? a.stock : -1),
  }
  const shown = (items ?? []).filter(inFlt[flt]).filter((i) => !q.trim() || nameHit(nameOf(i), q) || nameHit(i.name, q)).sort(by[sort])
  const n = (f: Flt) => (items ?? []).filter(inFlt[f]).length
  const lowCount = (items ?? []).filter(isLow).length

  async function update(patch: Partial<ShopItem>) {
    if (!open) return
    // a price is changed only if it is still the one on screen: another phone may have set a new one meanwhile
    const ask = supabase.from('items').update(patch).eq('id', open.id)
    const { data, error } = await (!('price' in patch) ? ask : open.price == null ? ask.is('price', null) : ask.eq('price', open.price)).select('id')
    if (error) { errorFx(); toast({ text: t('saveFailed') }); return }
    if (!data?.length) { errorFx(); markDirty(); setOpen(null); load(); toast({ text: L('Doosre phone ne abhi badla hai, naya dekh lein', 'दूसरे फ़ोन ने अभी बदला है, नया देख लें', 'Another phone just changed it, check the new one') }); return }
    successFx(); invalidateShop(); setOpen({ ...open, ...patch }); load()
  }
  return (
    <main className="screen v2 has-bar">
      <TopBar title={t('tabMaal')} right={<Tap className="pl-topbtn" onClick={() => navigate('/bolo?manual=stock')}><Icon name="plus" size={22} />{t('plMaalAaya')}</Tap>} />
      {failed ? <LoadError onRetry={() => { setItems(null); load() }} />
        : !items ? <><div className="pl-hero"><i className="vsk" style={{ height: 20, width: 160 }} /><i className="vsk" style={{ height: 40, width: 200, marginTop: 8 }} /></div><i className="vsk" style={{ height: 56, borderRadius: 14 }} /><div className="vc" style={{ marginTop: 12 }}>{[0, 1, 2, 3].map((k) => <div key={k} className="vrow"><span className="t"><i className="vsk" style={{ width: 150, height: 20 }} /><i className="vsk" style={{ width: 80, height: 18, marginTop: 6 }} /></span><i className="vsk" style={{ width: 48, height: 20 }} /></div>)}</div></>
        : items.length === 0 ? <div className="vempty"><EmptyText s={t('noItems')} /><Tap className="btn vo pl-one" onClick={() => navigate('/bolo?stock=1')}><Icon name="mic" size={24} />{t('stockByVoice')}</Tap></div>
        : <>
          <div className="pl-hero">
            <div className="vlab">{items.length} {t('itemsWord')}</div>
            <div className="pl-n">{lowCount > 0 ? <><span className="ud">{lowCount}</span> {t('lowStock')}</> : t('plAllGood')}</div>
          </div>
          <div className="vstick">
            <div className="pl-find"><label className="pl-search"><Icon name="search" size={22} /><input type="search" enterKeyHint="search" placeholder={t('searchItem')} aria-label={t('searchItem')} value={q} onChange={(e) => setQ(e.target.value)} />{q && <Tap className="od-clr" aria-label={t('back')} onClick={() => setQ('')}><Icon name="x" size={22} /></Tap>}</label>
              <SortBy value={sort} onChange={setSort} label={L('Kram', 'क्रम', 'Sort')} list={[['low', L('Kam wala pehle', 'कम वाला पहले', 'Running low first')], ['most', L('Sabse zyada stock', 'सबसे ज़्यादा स्टॉक', 'Most in stock')], ['name', L('Naam se', 'नाम से', 'By name')], ['dear', L('Mehnga pehle', 'महँगा पहले', 'Costliest first')], ['cheap', L('Sasta pehle', 'सस्ता पहले', 'Cheapest first')]]} /></div>
            <Chips value={flt} onChange={pickFlt} list={[['all', t('plAll'), items.length], ['low', t('plLow'), n('low')], ['out', t('plOut'), n('out')], ['price', L('Daam nahi', 'दाम नहीं', 'No price'), n('price')], ['dead', L('Nahi bik raha', 'नहीं बिक रहा', 'Not selling'), dead ? n('dead') : null]]} />
          </div>
          {shown.length === 0 ? <div className="vempty" style={{ paddingTop: 24 }}><h2>{flt === 'dead' && !dead ? t('loading') : t('noMatch')}</h2></div> : <div className="vc">{shown.map((i) => (
            <Tap key={i.id} className="vrow" onClick={() => setOpen(i)}>
              {UI2 && <Pic i={i} size={36} />}
              <span className="t"><b>{nameOf(i)}</b><span>{price(i) != null ? `₹${Math.round(price(i)!)}${units[i.unit] ? '/' + units[i.unit] : ''}` : t('noPrice')}{markedAt('ordered', i.id) ? `, ${L('mangaya hai', 'मँगाया है', 'ordered')}` : ''}</span></span>
              <span className={`a ${isLow(i) ? 'ud' : ''}`}>{!i.stock_known ? '—' : i.stock <= 0 ? <span className="vchip out">{t('plOut')}</span> : `${fmt(i.stock)} ${units[i.unit] || L('nag', 'नग', 'pc')}`}</span>
            </Tap>))}</div>}
          {!UI2 && <div className="pl-ways">
            <Tap className="btn vo" onClick={() => navigate('/bolo?stock=1')}><Icon name="mic" size={26} />{t('stockByVoice')}</Tap>
            <Tap className="btn outline" onClick={() => navigate('/receipt')}><Icon name="camera" size={22} />{t('stockByPhoto')}</Tap>
          </div>}
          <ForecastCard />
        </>}

      <Sheet open={!!open && !priceOpen && !countOpen} onClose={() => setOpen(null)}>
        {open && <>
          <h2 className="vfig">{nameOf(open)}</h2>
          <div className="vc vset" style={{ marginTop: 16 }}>
            <Tap className="vrow" onClick={() => setCountOpen(true)}><span className="t"><b>{t('inStock')}</b></span><span className="val">{open.stock_known ? `${fmt(Math.max(0, open.stock))} ${units[open.unit]}` : t('stockNotKnown')}</span><Icon name="chev" size={22} /></Tap>
            <Tap className="vrow" onClick={() => setPriceOpen(true)}><span className="t"><b>{t('sellPrice')}</b></span><span className="val">{price(open) != null ? rupees(price(open)!) : t('priceAsk')}</span><Icon name="chev" size={22} /></Tap>
            <Tap className="vrow" role="switch" aria-checked={!open.hidden_online} onClick={() => update({ hidden_online: !open.hidden_online })}><span className="t"><b>{t('showOnline')}</b></span><span className="val">{open.hidden_online ? t('off') : t('on')}</span></Tap>
          </div>
          {open.price == null && open.learned_price != null && <p className="vlab" style={{ marginTop: 12 }}>{t('learnedNote')}</p>}
          <Tap className="btn primary" style={{ marginTop: 16 }} onClick={() => setOpen(null)}><Icon name="tick" size={22} stroke={3} />{t('ok')}</Tap>
        </>}
      </Sheet>
      <NumberSheet open={countOpen} title={`${open ? nameOf(open) : ''}, ${t('howManyNow')}`} initial={open?.stock_known ? Math.max(0, open.stock) : null} unit={open ? units[open.unit] : ''}
        onClose={() => setCountOpen(false)} onDone={async (n) => { if (!open) return; const { error } = await supabase.rpc('set_stock', { p_item: open.id, p_qty: n }); if (error) { errorFx(); toast({ text: t('saveFailed') }); return } successFx(); invalidateShop(); setOpen({ ...open, stock: n, stock_known: true }); load() }} />
      <NumberSheet open={priceOpen} title={`${open ? nameOf(open) : ''}, ${t('sellPrice')}`} initial={open ? price(open) : null} unit="₹"
        onClose={() => setPriceOpen(false)} onDone={(n) => update({ price: n })} />
    </main>
  )
}
