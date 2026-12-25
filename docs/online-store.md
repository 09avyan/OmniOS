# Online shop: how it works

Pick up only, pay at the counter only. What it looks like: [design-rules.md](design-rules.md). Why: [DECISIONS.md](../DECISIONS.md).

## How customers find it
- Link `/s/<public-name>`, set by the admin, separate from the login code.
- QR in the shop app (show, print, share) and a line under every WhatsApp bill.

## What the customer does (no login)
1. **Find.** Search forgives spelling mistakes and knows Hindi, Hinglish, English and sizes ("atta 5kg"); it can be spoken. If nothing fits it shows the closest items. Or go by category. A returning customer sees the last order and usual items first.
2. **Or bring a list.** "Have a list?" takes a typed, pasted or spoken list and matches it to the shop's items.
3. **Add.** Only items with a price that the shop shows. Out of stock: ask for it, and the shop sees who asked. The basket stays on the phone for 3 days.
4. **Send.** Name and phone, remembered on that phone. At most 3 open orders for one number.
5. **Follow** at `/o/<token>`: sent, accepted (with a ready time), packing, ready, with the number to say at the counter. If the shop could not take it, the reason is shown. It can be changed or cancelled until accepted.

## What the shop does
- A new order rings while the app is open and sends a phone notification if turned on.
- Accept with a ready time (15, 30 or 60 minutes) or reject with a reason. No answer in 30 minutes closes the order; one placed while the shop is shut counts from opening.
- Pack (tick, or mark "not there", and the customer sees the new total), then ready, then bill.
- Items customers asked for: one list with the item, how many people and who.
- Settings: online on or off, hours, link, QR.

## Built on 25 Dec 2026 (migration 0058)
- The shop's phone rings again 5, 12 and 20 minutes into the half hour; an open app rings every 5 minutes. Stops when the order is answered.
- One basket is one order, also when Send is pressed again on a bad network. A basket changed after a failed send counts as a new one.
- If the customer changed the order meanwhile, accepting is refused and the new order is shown.
- "Less / none" on an item: give fewer, give a similar item, or none. The customer sees what they asked for and what they get.
- "10 more minutes" moves the time on the customer's page. When everything is ticked, one press marks the order ready and opens the WhatsApp message.
- A ready bag nobody collected says for how many days it has waited.
- Home asks once more to turn on the order bell when the online shop is on and the phone is silent. **On 25 Dec no shop phone had it on**, so nothing could ring with the app closed.
- Not built: reminder to the shop before the time, reminder to a customer who did not come, telling the customer without WhatsApp.
Checks: `supabase/checks/order-link-checks.sql` (11, undo themselves).

## Plan: the full order, step by step (25 Dec 2026; mostly built, see above)
Read in the code and database on 25 Dec, not tried with a real customer. The way from basket to counter is complete. What is weak is every place where one side waits and nobody tells them.

### Where an order can go wrong today
| | What happens now | Why it hurts |
|---|---|---|
| 1 | The shop's phone gets **one** notification. If it is missed, the order closes by itself after 30 minutes | A lost sale and a customer who does not come back. The worst one |
| 2 | On a bad network, pressing Send again can make a **second order** | The shop packs twice |
| 3 | The shop can only say "there" or "not there". 3 asked, 2 on the shelf, cannot be written | The whole item is lost, or a phone call |
| 4 | "Give a similar one" is asked of the customer, but the shop has no place to choose the similar item | Wrong bill, or an argument at the counter |
| 5 | The ready time cannot be moved. If the shop is late, the customer sees the old time | They come, and wait |
| 6 | The customer hears "ready" only if the order page is open, or the shop presses WhatsApp | The bag stands there |
| 7 | An order nobody collects stays under "Ready" for ever | Items off the shelf, wrong count on Home |
| 8 | The customer can change the order until the second it is accepted; the shop's page can be 15 seconds old | The shop accepts something it has not seen |

### The flow we want
| Step | Customer | Shop | By itself |
|---|---|---|---|
| 1 Send | Name, phone, "if something is finished". One press, one order, even on a bad network | | Each basket carries its own number; the same number twice is the same order |
| 2 Ring | "Sent. The shop answers by 4:10" | Rings, notification | Again after 5 and 15 minutes if nobody opened it |
| 3 Answer | Sees the ready time | Accept with 15, 30 or 60 minutes, or no with a reason | If the order changed since the shop opened it, it shows the change and asks again |
| 4 Pack | Sees packing, and any change with the new total | Tick; write a smaller amount; choose a similar item | "Call first" orders show the call button at the item that is missing |
| 5 Late | Sees the new time | "10 minutes more", one press | Reminder to the shop 5 minutes before the time |
| 6 Ready | Order number and total | "Ready" opens the finished WhatsApp message in the same press | |
| 7 Collect | Says the number, pays cash, UPI or udhaar | Number or name, then the bill is already filled | Order and bill are joined; stock goes down once |
| 8 Not collected | Reminder, then "closed" | Next morning: "2 bags not collected", remind or put back | Never closed without the shop's yes |

### Order of work
1. **Never lose an order**: ring again (1), no double order (2), check for a change before accepting (8). Database and two screens, no new page.
2. **Say what is really in the bag**: smaller amount and similar item (3, 4).
3. **Time**: 10 minutes more, reminder before the time, bags not collected (5, 7).
4. **Ready in one press** (6). Sending by itself needs the paid WhatsApp service, so it stays one press.

Left out on purpose: paying in the app, a login for customers, chat. Each one makes the first order harder.

**Best test before building 2 to 4:** build step 1, then have 10 real customers of one shop order. Write down how many orders were answered in 5 minutes and how many were collected. If the shop does not answer in time, no other step matters.

## Reaching the shop without the QR (25 Dec 2026, migration 0059)
- **`/s`**: the customer writes the shop's name (Hindi or English letters) or its full phone number. Shops opened before stand on top. A wrong or old `/s/...` link opens this page too, not a dead end.
- Doors to it: the language and login pages ("Grahak hain? Yahan se saaman mangwayein"), and every link the shop already sends: bill page, khata page (new button), order page.
- Saved on the phone's home screen, a customer page gets the icon "Meri Dukaan" and opens the last shop (`shop.webmanifest`), not the shopkeeper's login.
- The shop's side ("Meri online dukaan"): copy the link (also for Google Maps), a ready greeting for WhatsApp Business, WhatsApp share, and a poster with the name, the QR and the written address.
- **Decided for the shop:** no list of shops and no search by area. "Kirana" or "store" alone finds nothing. Otherwise the app would show a shop's customers its rivals. A shop that hides its number is not found by number.
- Not built: a button that saves the icon by itself (the browser's own menu does it), a short name of our own domain (costs money).

## Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063)
**Nobody sees any of this** until the whole feature, staff accounts included, is finished (owner). The switch is `DELIVERY` in `app/src/lib/delivery.ts` plus the plan feature `delivery`. What is left: [next-steps.md](next-steps.md).

**Who may use it:** Admin turns it on for one shop at a time (Shops, a shop, Home delivery). Needed: shop running, a plan with home delivery, online orders on, a shop link and a phone number. The shop needs no staff account: it takes the order out itself.

**Without staff accounts (migration 0061):** customer orders to their home → shop accepts and packs → "Bhejein" (the customer sees "on the way") → handed over, the shop makes the bill → or "Wapas aaya". Staff accounts are closed (`plans.limits.staff` = 0) until planned with the owner.

**With staff accounts (built, closed):** customer picks "Send it home" and writes the address (and an area, if the shop set areas) → shop accepts and packs → "Bhejein", pick the staff member → the staff member sees it on their own phone: call, map, items → hands it over and says cash, UPI or later (later only if the shop allows it) → the bill is made by itself → the shop takes the cash and ticks it off. If nobody is home, the staff member picks a reason and the order goes back to the shop.

- No new order status: "on the way" is `ready` with `out_at`. `orders.mode, address, area, rider, out_at, delivered_at, paid, cash_in_at, back_reason`.
- A staff account logs in with the Shop ID and its own PIN, on one phone. It can call only the `rider_*` functions: no items, khata, sales or rates.
- A staff member with an order on the way or cash in hand cannot be removed.
- Screens: `app/src/screens/Delivery.tsx` (shop), `Rider.tsx` (staff), `desk/Shop.tsx` (admin). Checks: `supabase/checks/delivery-checks.sql`.

Left out on purpose: delivery charge, time slots, live location, a notification on a closed staff phone (the open page looks every 20 seconds).
