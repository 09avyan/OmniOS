import { describe, expect, it } from 'vitest'
import { command, itemsSaid, notForBill } from '../commands'
import { parse } from '../parse'
import { catalogIndex } from '../catalog'

const path = (s: string) => command(s)?.split('?')[0] ?? null
describe('tool commands by voice', () => {
  it.each([
    ['order bana do', '/mangwana'], ['order list banao', '/mangwana'], ['maal ki list bana do', '/mangwana'], ['ऑर्डर बना दो', '/mangwana'],
    ['oreo manga tha nahi tha', '/mangi'], ['grahak ne besan maanga par nahi tha', '/mangi'], ['ओरियो मांगा था नहीं था', '/mangi'], ['kisi ne sabudana poocha, nahi hai', '/mangi'],
    ['5 maggi expire ho gayi', '/kharab'], ['do kilo aata kharab ho gaya', '/kharab'], ['पाँच मैगी एक्सपायर हो गई', '/kharab'], ['तीन अंडे टूट गए', '/kharab'],
    ['mahine ka khata bhejo', '/mahina'], ['din band karo', '/galla'], ['दुकान बंद करो', '/galla'], ['gullak mein 200 daalo', '/gullak'], ['ruka hua maal dikhao', '/ruka'], ['dead stock', '/ruka'], ['kiska rate badha', '/rate'], ['किसका रेट बढ़ा', '/rate'], ['महीने का खाता भेजो', '/mahina'], ['डेड स्टॉक दिखाओ', '/ruka'], ['रुका हुआ माल', '/ruka'], ['गुल्लक दिखाओ', '/gullak'], ['आटा ख़राब हो गया', '/kharab'],
  ])('%s', (said, to) => expect(path(said)).toBe(to))

  // a normal bill, payment, stock-in or question must never open a tool
  it.each(['sharma ji do kilo cheeni ek maggi', 'दो किलो चीनी, एक मैगी', 'gupta ji ne 500 diye', 'maal aaya 10 aashirvaad atta', 'cheeni kitni bachi', 'kitne online order aaye', 'aaj kitna bika', 'sada namak do packet', 'toota chawal 2 kilo',
    'cheeni 2 kilo 45 rupaye kilo', 'cheeni ka rate 45', 'galla mein 4200 hai', 'sharma ji ka udhaar kitna hai', 'nahi cheeni', 'das ka khata copy', 'dal chahiye 2 kilo'])('not a command: %s', (said) => expect(command(said)).toBeNull())

  it('keeps only the items', () => {
    expect(itemsSaid('grahak ne besan maanga par nahi tha', false)).toBe('besan')
    expect(itemsSaid('5 maggi expire ho gayi', true)).toBe('5 maggi')
    expect(itemsSaid('do kilo aata kharab ho gaya', true)).toBe('do kilo aata')
    expect(itemsSaid('पाँच मैगी एक्सपायर हो गई', true)).toBe('पाँच मैगी')
    expect(itemsSaid('order bana do', true)).toBe('')
    expect(itemsSaid('oreo aur sabudana manga tha, nahi tha', false)).toBe('oreo aur sabudana')
  })
})

describe('the mic inside a bill only makes the bill', () => {
  const other = (s: string) => notForBill(s, parse(s, catalogIndex(), ['Gupta ji']).intent)
  it.each(['Gupta ji ne 500 diye', 'maal aaya, 10 aashirvaad atta', 'cheeni kitni bachi', 'aaj kitna bika', 'galla mein 4200 hai', '5 maggi expire ho gayi', 'order bana do', 'Sharma ji ne cheeni wapas ki'])('not a bill: %s', (s) => expect(other(s)).toBe(true))
  it.each(['do maggi aur ek parle g', 'Sharma ji, 2 kilo cheeni', 'ek thums up udhaar mein', 'cheeni 44 rupaye kilo', 'दो मैगी', '10 rupaye ka namkeen'])('a bill: %s', (s) => expect(other(s)).toBe(false))
})
