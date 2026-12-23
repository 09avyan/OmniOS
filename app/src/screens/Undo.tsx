import { useEffect, useState } from 'react'
import { useL, useT, rupees } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { swr, readCache } from '../lib/swr'
import { navigate } from '../lib/router'
import { invalidateShop } from '../lib/shop'
import { errorFx, successFx } from '../lib/feedback'
import { clock, dayWord } from '../lib/when'
import { Icon } from '../components/Icon'
import { LoadError, Sheet, Tap, toast, TopBar } from '../components/ui'

type Act = { k: 'bill' | 'pay' | 'opening' | 'stock' | 'count' | 'return' | 'supplier' | 'gullak'; ref: string; at: string; who: string | null; amount: number | null; n: number; note: string | null }
const ICON: Record<Act['k'], string> = { bill: 'receipt', pay: 'cash', opening: 'book', stock: 'stockin', count: 'count', return: 'undo', supplier: 'truck', gullak: 'pot' }

/** "Galti sudhaarein": everything the shop did in the last 24 hours that can be taken back, newest first. */
export function UndoList() {
  const { L } = useL()
  const { lang, t } = useT()
  const [list, setList] = useState<Act[] | null>(() => readCache<Act[]>('undo') ?? null)
  const [failed, setFailed] = useState(false)
  const [sure, setSure] = useState<Act | null>(null)
  const [busy, setBusy] = useState(false)
  const load = () => { setFailed(false); swr('undo', async () => { const { data, error } = await supabase.rpc('recent_actions'); if (error) throw error; return data as Act[] }, setList).catch(() => setFailed(true)) }
  useEffect(load, [])
  const word: Record<Act['k'], string> = {
    bill: L('Bill', 'बिल', 'Bill'), pay: t('paySaved'), opening: L('Purana udhaar likha', 'पुराना उधार लिखा', 'Old udhaar added'), stock: L('Maal aaya', 'माल आया', 'Stock added'),
    count: L('Stock gina', 'स्टॉक गिना', 'Stock counted'), return: L('Saaman wapas', 'सामान वापस', 'Items returned'), supplier: L('Supplier ko diya', 'सप्लायर को दिया', 'Paid supplier'), gullak: L('Gullak', 'गुल्लक', 'Savings box'),
  }
  const effect: Record<Act['k'], string> = {
    bill: L('Bill hat jayega, saaman stock mein wapas aayega aur udhaar kam hoga.', 'बिल हट जाएगा, सामान स्टॉक में वापस आएगा और उधार कम होगा।', 'The bill is removed, its items go back to stock and any udhaar comes off.'),
    pay: L('Yeh paisa khate se hat jayega, udhaar phir se badh jayega.', 'यह पैसा खाते से हट जाएगा, उधार फिर से बढ़ जाएगा।', 'This payment is removed and the udhaar goes back up.'),
    opening: L('Yeh purana udhaar khate se hat jayega.', 'यह पुराना उधार खाते से हट जाएगा।', 'This old udhaar is removed from the khata.'),
    stock: L('Itna maal stock se kam hoga. Saath likha supplier ka bill bhi hatega.', 'इतना माल स्टॉक से कम होगा। साथ लिखा सप्लायर का बिल भी हटेगा।', 'This stock is taken off again, along with the supplier bill saved with it.'),
    count: L('Stock ginti se pehle jaisa ho jayega.', 'स्टॉक गिनती से पहले जैसा हो जाएगा।', 'Stock goes back to what it was before the count.'),
    return: L('Saaman phir se bika hua maana jayega.', 'सामान फिर से बिका हुआ माना जाएगा।', 'The items count as sold again.'),
    supplier: L('Yeh paisa supplier ke hisaab se hat jayega.', 'यह पैसा सप्लायर के हिसाब से हट जाएगा।', 'This payment is removed from the supplier account.'),
    gullak: L('Gullak ki yeh entry hat jayegi.', 'गुल्लक की यह एंट्री हट जाएगी।', 'This savings entry is removed.'),
  }
  const what = (a: Act) => [a.k === 'stock' || a.k === 'count' || a.k === 'return' ? (a.n > 1 ? L(`${a.who} aur ${a.n - 1}`, `${a.who} और ${a.n - 1}`, `${a.who} and ${a.n - 1} more`) : a.who) : a.who, a.k === 'bill' ? (a.note === 'udhaar' ? t('udhaar') : a.note === 'upi' ? 'UPI' : t('payCash')) : ''].filter(Boolean).join(', ')
  async function undo(a: Act) {
    setBusy(true)
    const { error } = await supabase.rpc('undo_action', { p_kind: a.k, p_ref: a.ref }).then((r) => r, () => ({ error: { message: 'net' } }))
    setBusy(false); setSure(null)
    if (error) { errorFx(); toast({ text: /too_old|not_found/.test(error.message) ? L('Yeh ab wapas nahi ho sakta', 'यह अब वापस नहीं हो सकता', 'This can no longer be undone') : /cannot|not_enough/.test(error.message) ? L('Isse hisaab galat hoga, isliye wapas nahi kiya', 'इससे हिसाब गलत होगा, इसलिए वापस नहीं किया', 'Not undone: it would make the accounts wrong') : t('saveFailed') }); load(); return }
    successFx(); invalidateShop(); setList((l) => l && l.filter((x) => x !== a)); toast({ text: L('Wapas le liya', 'वापस ले लिया', 'Undone') }); load()
  }
  return (
    <main className="screen v2 has-bar">
      <TopBar back="/aur" title={L('Galti sudhaarein', 'गलती सुधारें', 'Fix a mistake')} />
      <p className="vlab pl-note">{L('Pichhle 24 ghante ka kaam. Jo galat hua use wapas lein.', 'पिछले 24 घंटे का काम। जो गलत हुआ उसे वापस लें।', 'Everything from the last 24 hours. Take back what went wrong.')}</p>
      {failed && !list ? <LoadError onRetry={load} /> : !list ? <div className="vempty"><p>{t('loading')}</p></div> : list.length === 0 ? <div className="vempty"><h2>{L('Abhi kuch nahi', 'अभी कुछ नहीं', 'Nothing yet')}</h2></div>
        : <div className="vc" style={{ marginTop: 12 }}>{list.map((a) => (
          <div key={a.k + a.ref} className="vrow un-row"><span className="un-i"><Icon name={ICON[a.k]} size={22} /></span><span className="t"><b>{word[a.k]}{a.amount ? ` ${rupees(Math.abs(a.amount))}` : ''}</b><span>{what(a)}{what(a) ? ', ' : ''}{dayWord(a.at, lang)} {clock(a.at)}</span></span>
            <Tap className="btn s outline" aria-label={`${L('Wapas lein', 'वापस लें', 'Undo')}: ${word[a.k]} ${what(a)}`} onClick={() => setSure(a)}>{L('Wapas lein', 'वापस लें', 'Undo')}</Tap></div>))}</div>}
      <Tap className="btn quiet" onClick={() => navigate('/wapas')}>{L('Purane bill ka saaman wapas karna hai', 'पुराने बिल का सामान वापस करना है', 'Return items from an older bill')}</Tap>
      <Sheet open={!!sure} onClose={() => setSure(null)}>
        {sure && <><h2 className="h2">{word[sure.k]}{sure.amount ? ` ${rupees(Math.abs(sure.amount))}` : ''}</h2>{what(sure) && <p className="vlab">{what(sure)}</p>}<p style={{ margin: '12px 0 16px' }}>{effect[sure.k]}</p>
          <Tap className="btn primary" disabled={busy} onClick={() => undo(sure)}><Icon name="undo" size={22} />{L('Haan, wapas lein', 'हाँ, वापस लें', 'Yes, undo')}</Tap><Tap className="btn quiet" onClick={() => setSure(null)}>{L('Rehne dein', 'रहने दें', 'Keep it')}</Tap></>}
      </Sheet>
    </main>
  )
}
