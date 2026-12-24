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
