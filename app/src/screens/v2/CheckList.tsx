import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { swr, markDirty } from '../../lib/swr'
import { invalidateShop } from '../../lib/shop'
import { navigate } from '../../lib/router'
import { rupees } from '../../lib/i18n'
import { errorFx, successFx } from '../../lib/feedback'
import { NumberSheet } from '../../components/Pad'
import { Icon } from '../../components/Icon'
import { Tap, toast } from '../../components/ui'

type Say = (hg: string, hi: string, en: string) => string
type Flag = { id: string; kind: 'neg_stock' | 'dup_payment' | 'dup_customer'; amount: number | null; item: string | null; item_hi: string | null; unit: string | null; stock: number | null; customer: string | null; tag: string | null; bill: string | null }

// "Check these": what came up when two phones worked offline (migration 0039). Nothing was dropped; each item is one tap.
export function CheckList({ L }: { L: Say }) {
  const [flags, setFlags] = useState<Flag[]>([])
  const [count, setCount] = useState<Flag | null>(null)
  const load = () => { swr('flags', async () => { const { data, error } = await supabase.rpc('open_flags'); if (error) throw error; return (data ?? []) as Flag[] }, setFlags).catch(() => {}) }
  useEffect(() => { load(); window.addEventListener('omni-synced', load); return () => window.removeEventListener('omni-synced', load) }, [])
  async function fix(f: Flag, action: 'ok' | 'set' | 'remove', value?: number) {
    const { error } = await supabase.rpc('resolve_flag', { p_id: f.id, p_action: action, p_value: value ?? null })
    if (error) { errorFx(); toast({ text: L('Net chahiye — dobara koshish karein', 'नेट चाहिए — दोबारा कोशिश करें', 'Needs internet — try again') }); return }
    successFx(); markDirty(); invalidateShop(); setFlags((x) => x.filter((y) => y.id !== f.id)); load()
  }
  if (!flags.length) return null
  const who = (f: Flag) => (f.tag ? `${f.customer} · ${f.tag}` : f.customer ?? '')
  return (
    <section className="nh-check" aria-label={L('Yeh dekh lein', 'यह देख लें', 'Check these')}>
      <h2>{L('Yeh dekh lein', 'यह देख लें', 'Check these')} <small>{flags.length}</small></h2>
      <p className="nh-check-why">{L('Do phone bina net ke chale the. Sab kuch save hai — bas yeh pakka karein.', 'दो फ़ोन बिना नेट के चले थे। सब कुछ सेव है — बस यह पक्का करें।', 'Two phones worked offline. Everything is saved — just confirm these.')}</p>
      {flags.map((f) => (
        <div key={f.id} className="nh-chk">
          <Icon name={f.kind === 'neg_stock' ? 'box' : 'user'} size={24} />
          <div className="nh-chk-b">
            {f.kind === 'neg_stock' && <>
              <b>{L(`${f.item}: stock ${f.stock} dikh raha hai`, `${f.item_hi ?? f.item}: स्टॉक ${f.stock} दिख रहा है`, `${f.item}: stock shows ${f.stock}`)}</b>
              <span>{L('Dono phone se bika. Asli ginti likhein.', 'दोनों फ़ोन से बिका। असली गिनती लिखें।', 'Sold on both phones. Enter the real count.')}</span>
              <div className="nh-chk-a"><Tap className="btn primary s" onClick={() => setCount(f)}>{L('Ginti likhein', 'गिनती लिखें', 'Enter count')}</Tap><Tap className="btn outline s" onClick={() => fix(f, 'ok')}>{L('Theek hai', 'ठीक है', 'It is fine')}</Tap></div>
            </>}
            {f.kind === 'dup_payment' && <>
              <b>{L(`${who(f)}: ${rupees(f.amount ?? 0)} do baar jama`, `${who(f)}: ${rupees(f.amount ?? 0)} दो बार जमा`, `${who(f)}: ${rupees(f.amount ?? 0)} paid twice`)}</b>
              <span>{L('Dono phone par likha gaya. Ek baar hi mila?', 'दोनों फ़ोन पर लिखा गया। एक बार ही मिला?', 'Written on both phones. Was it paid only once?')}</span>
              <div className="nh-chk-a"><Tap className="btn primary s" onClick={() => fix(f, 'remove')}>{L('Ek hatayein', 'एक हटाएँ', 'Remove one')}</Tap><Tap className="btn outline s" onClick={() => fix(f, 'ok')}>{L('Dono sahi', 'दोनों सही', 'Both are right')}</Tap></div>
            </>}
            {f.kind === 'dup_customer' && <>
              <b>{L(`${who(f)}: ${rupees(f.amount ?? 0)} ka bill`, `${who(f)}: ${rupees(f.amount ?? 0)} का बिल`, `${who(f)}: ${rupees(f.amount ?? 0)} bill`)}</b>
              <span>{L('Bina net ke naya naam likha tha; isi naam ke khate mein joda.', 'बिना नेट के नया नाम लिखा था; इसी नाम के खाते में जोड़ा।', 'Added as a new name offline; put in the khata with this name.')}</span>
              <div className="nh-chk-a"><Tap className="btn primary s" onClick={() => fix(f, 'ok')}>{L('Sahi hai', 'सही है', 'That is right')}</Tap>{f.bill && <Tap className="btn outline s" onClick={() => navigate('/bill/' + f.bill)}>{L('Bill dekhein', 'बिल देखें', 'See bill')}</Tap>}</div>
            </>}
          </div>
        </div>
      ))}
      <NumberSheet open={!!count} title={count ? L(`${count.item} — asli ginti`, `${count.item_hi ?? count.item} — असली गिनती`, `${count.item} — real count`) : ''} initial={null} zero unit={count?.unit ?? undefined} onClose={() => setCount(null)} onDone={(n) => { const f = count!; setCount(null); void fix(f, 'set', n) }} />
    </section>
  )
}
