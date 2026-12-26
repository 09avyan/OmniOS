import { DELIVERY } from '../../lib/delivery'
/** Everything a teammate may need to do, once: the guide (#/help) lists these and the search box finds them.
    `tab` = the task is about one shop, so it asks which shop first and opens that part of the shop's page. */
export type Task = { id: string; group: string; a: string; how: string; to?: string; tab?: string; words?: string }
export const TASKS: Task[] = [
  { id: 'new', group: 'Shops', a: 'Add a new shop', how: 'Type its name. The app makes a Shop ID and a PIN, and the owner logs in with these two.', to: 'shops/new', words: 'create open join sign up login id code' },
  { id: 'items', group: 'Shops', a: 'Set up what a shop sells', how: 'Tick items from the ready list, then save.', tab: 'items', words: 'products stock catalogue tick' },
  { id: 'pin', group: 'Shops', a: 'Change a shop’s PIN', how: 'For an owner who forgot it. All phones of that shop are logged out.', tab: 'details', words: 'forgot password login locked' },
  { id: 'edit', group: 'Shops', a: 'Correct a shop’s details', how: 'Name, phone, area, UPI ID, opening hours, language.', tab: 'details', words: 'edit change address number hours language' },
  { id: 'pause', group: 'Shops', a: 'Pause or remove a shop', how: 'Pausing deletes nothing and can be undone. Removing cannot.', tab: 'close', words: 'stop delete block clear' },
  ...(DELIVERY ? [{ id: 'delivery', group: 'Shops', a: 'Turn on home delivery for a shop', how: 'The page shows what the shop still needs. The shop then sets its areas and smallest order.', tab: 'delivery', words: 'staff rider home deliver' }] satisfies Task[] : []),
  { id: 'phone', group: 'Shops', a: 'Log out a lost phone', how: 'On the shop’s page, under Phones.', tab: 'now', words: 'stolen device logout' },
  { id: 'visit', group: 'Shops', a: 'Log a visit to a merchant', how: 'What they said, in their own words, and what you promised.', to: 'visits/new', words: 'feedback review saying call note meeting' },
  { id: 'improve', group: 'Shops', a: 'See what to improve', how: 'What merchants said, counted by shops, most wanted first.', to: 'visits/improve', words: 'feedback review problem wish complaint idea' },
  { id: 'due', group: 'Money', a: 'See who has to pay', how: 'Call or WhatsApp from the list. The message is already written.', to: 'money/collect', words: 'due collect late reminder pending' },
  { id: 'pay', group: 'Money', a: 'Record a payment', how: 'After the money has come. The shop’s plan starts or goes on by itself.', tab: 'plan', words: 'paid received cash upi plan renew subscription' },
  { id: 'income', group: 'Money', a: 'See the income, month by month', how: 'Plans, adverts, bags and anything else.', to: 'money/income', words: 'earned revenue received' },
  { id: 'price', group: 'Money', a: 'Change a plan or a price', how: 'New payments use it. A shop that has paid keeps its old price till its date.', to: 'money/prices', words: 'discount offer cost' },
  { id: 'advert', group: 'Money', a: 'Run a brand advert', how: 'Add the brand, choose the shops and the dates, then watch the results.', to: 'money/adverts', words: 'sponsor ad campaign company' },
  { id: 'waiting', group: 'Orders', a: 'Check online orders from customers', how: 'If a shop has not answered, call the shop.', to: 'orders/customers', words: 'waiting customer pickup' },
  { id: 'bags', group: 'Orders', a: 'Send carry bags', how: 'Move each order along: confirmed, packed, on the way, delivered.', to: 'orders/bags', words: 'delivery packet' },
  { id: 'asks', group: 'Orders', a: 'Answer what shops asked for', how: 'New items, features and bags that shops asked for in the app.', to: 'orders/requests', words: 'request feature item feedback' },
  { id: 'use', group: 'Numbers', a: 'See how shops use the app', how: 'Which parts are used, and at what hour.', to: 'reports/use', words: 'usage analytics busy' },
  { id: 'voice', group: 'Numbers', a: 'See what shops said to the app', how: 'What was spoken and whether the app understood.', to: 'reports/activity', words: 'mic speech history log error' },
  { id: 'file', group: 'Numbers', a: 'Download the data', how: 'Opens in Excel or Google Sheets.', to: 'reports/download', words: 'export csv excel backup sheet' },
]
export const linkOf = (t: Task) => (t.tab ? `pick/${t.id}` : t.to!)
/** Every typed word must be in the task or its other names. */
export const findTasks = (q: string) => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return w.length ? TASKS.filter((t) => w.every((x) => `${t.a} ${t.words ?? ''}`.toLowerCase().replace(/’/g, "'").includes(x))) : [] }
