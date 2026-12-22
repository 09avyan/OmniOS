import { useEffect, useState } from 'react'
import { useT, rupees } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { swr } from '../lib/swr'
import { navigate, UI2 } from '../lib/router'
import { invalidateShop, type ShopItem } from '../lib/shop'
import { CATALOG } from '../voice/catalog'
import { errorFx, successFx } from '../lib/feedback'
import { EmptyText, LoadError, Sheet, Tap, toast, TopBar } from '../components/ui'
import { Lid } from '../ui2/Lid'
import { NumberSheet } from '../components/Pad'
import { Icon } from '../components/Icon'
import { ForecastCard } from './Forecast'

const CAT = new Map(CATALOG.map((c) => [c.id, c]))
const units: Record<string, string> = { kg: 'kg', g: 'g', l: 'L', ml: 'ml', pc: '', pack: 'pkt' }
const low = (i: ShopItem) => i.stock_known && i.stock <= (i.loose ? 1 : 3)
const fmt = (n: number) => +n.toFixed(3)

// Maal tab: every item the shop has, what is running low first.
export function Maal() {
  const { t, lang } = useT()
  const [items, setItems] = useState<ShopItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [q, setQ] = useState('')
  const [flt, setFlt] = useState<'all' | 'low' | 'out'>(() => (new URLSearchParams(location.search).get('f') === 'low' ? 'low' : 'all'))
  const [open, setOpen] = useState<ShopItem | null>(null)
  const [priceOpen, setPriceOpen] = useState(false)
  const [countOpen, setCountOpen] = useState(false)
  const load = () => swr('maal:items', async () => { const { data, error } = await supabase.from('items').select('id,catalog_id,name,name_hi,unit,loose,price,learned_price,stock,stock_known,hidden_online').order('name'); if (error) throw error; return ((data ?? []) as ShopItem[]).map((i) => ({ ...i, stock: Number(i.stock), price: i.price == null ? null : Number(i.price), learned_price: i.learned_price == null ? null : Number(i.learned_price) })) }, (v) => { setFailed(false); setItems(v) }).catch(() => setFailed(true))
  useEffect(() => { load() }, [])
  const nameOf = (i: ShopItem) => { const c = i.catalog_id ? CAT.get(i.catalog_id) : undefined; return lang === 'hi' ? c?.hi ?? i.name_hi ?? i.name : lang === 'en' ? c?.en ?? i.name : i.name }
  const shown = (items ?? []).filter((i) => flt === 'all' || (flt === 'out' ? i.stock_known && i.stock <= 0 : low(i))).filter((i) => !q || nameOf(i).toLowerCase().includes(q.toLowerCase()) || i.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(low(b)) - Number(low(a)))
  const lowCount = (items ?? []).filter(low).length

  async function update(patch: Partial<ShopItem>) {
    if (!open) return
    const { error } = await supabase.from('items').update(patch).eq('id', open.id)
    if (error) { errorFx(); toast({ text: t('saveFailed') }); return }
    successFx(); invalidateShop(); setOpen({ ...open, ...patch }); load()
  }
  const price = (i: ShopItem) => i.price ?? i.learned_price
  return (
    <main className="screen v2 has-bar">
      <TopBar title={t('tabMaal')} right={!UI2 && <Tap className="pl-topbtn" onClick={() => navigate('/bolo?manual=stock')}><Icon name="plus" size={22} />{t('plMaalAaya')}</Tap>} />
      {failed ? <LoadError onRetry={() => { setItems(null); load() }} />
        : !items ? <><div className="pl-hero"><i className="vsk" style={{ height: 20, width: 160 }} /><i className="vsk" style={{ height: 40, width: 200, marginTop: 8 }} /></div><i className="vsk" style={{ height: 56, borderRadius: 14 }} /><div className="vc" style={{ marginTop: 12 }}>{[0, 1, 2, 3].map((k) => <div key={k} className="vrow"><span className="t"><i className="vsk" style={{ width: 150, height: 20 }} /><i className="vsk" style={{ width: 80, height: 18, marginTop: 6 }} /></span><i className="vsk" style={{ width: 48, height: 20 }} /></div>)}</div></>
        : items.length === 0 ? <div className="vempty"><EmptyText s={t('noItems')} /><Tap className="btn vo pl-one" onClick={() => navigate('/bolo?stock=1')}><Icon name="mic" size={24} />{t('stockByVoice')}</Tap></div>
        : <>
          {!UI2 && <div className="pl-hero">
            <div className="vlab">{items.length} {t('itemsWord')}</div>
            <div className="pl-n">{lowCount > 0 ? <><span className="ud">{lowCount}</span> {t('lowStock')}</> : t('plAllGood')}</div>
          </div>}
          <Lid place="maal" label={`${items.length} ${t('itemsWord')}`} value={lowCount > 0 ? `${lowCount} ${t('lowStock')}` : t('plAllGood')} />
          <div className="vstick">
            <label className="pl-search"><Icon name="search" size={22} /><input type="search" enterKeyHint="search" placeholder={t('searchItem')} aria-label={t('searchItem')} value={q} onChange={(e) => setQ(e.target.value)} />{q && <Tap className="od-clr" aria-label={t('back')} onClick={() => setQ('')}><Icon name="x" size={22} /></Tap>}</label>
            <div className="vseg vseg3" role="group">
              {([['all', t('plAll')], ['low', t('plLow')], ['out', t('plOut')]] as const).map(([k, l]) => <button key={k} aria-pressed={flt === k} onClick={() => setFlt(k)}>{l}</button>)}
            </div>
          </div>
          {shown.length === 0 ? <div className="vempty" style={{ paddingTop: 24 }}><h2>{t('noMatch')}</h2></div> : <div className="vc">{shown.map((i) => (
            <Tap key={i.id} className="vrow" onClick={() => setOpen(i)}>
              <span className="t"><b>{nameOf(i)}</b><span>{price(i) != null ? `₹${Math.round(price(i)!)}${units[i.unit] ? '/' + units[i.unit] : ''}` : t('noPrice')}</span></span>
              <span className={`a ${low(i) ? 'ud' : ''}`}>{!i.stock_known ? '—' : i.stock <= 0 ? <span className="vchip out">{t('plOut')}</span> : `${fmt(i.stock)} ${units[i.unit]}`}</span>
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
