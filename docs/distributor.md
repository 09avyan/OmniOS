# Distributor side: design (nothing built yet)

> **22 Dec 2026, owner:** all distributor planning stays in this one file. Start about 4 months after the pilot begins, when there are shops whose orders are worth showing to a distributor. Not before: a distributor app with no ordering shops has nothing to offer.
>
> **Already built in the pilot, and what each one feeds here**
> | Pilot tool | What it gives the distributor side |
> |---|---|
> | Order list by voice (sent on WhatsApp) | The restock order itself: step 4 becomes "send to the app" instead of WhatsApp |
> | "Mangi par nahi thi" list | Demand a distributor cannot see today |
> | Rate alert | A record of each item's buying rate over time, to compare price lists |
> | Expiry and damage claims | The claim, with item, quantity and reason, ready to send |
> | Supplier book | The ledger a linked distributor joins |
> | Wholesale words (bori, peti, carton) | Case sizes per item, asked from the shop. Kept on the phone today; must move to the database first |
>
> **Decide with pilot data:** how many shops send an order list every week, and to how many different suppliers. Under half the shops, or one supplier each, and this is not worth building.

> **23 Dec 2026, owner's answers (these win over anything older below):**
> - No distributor is known yet. First a decent network of shops, then those shops introduce their own distributors.
> - First type: a wholesaler with many brands, not a single-company agent.
> - Problems to solve: taking orders, and salesmen's visits.
> - Orders stay inside the app in version 1. WhatsApp copies and salesman (agent) accounts are version 2.
> - Letting a distributor see a shop's low stock is for later (see "Later").
> - Approach the first distributor at about 30 active shops in one area.
> - We may count which suppliers our shops use most, to know whom to ask for; shops are told first.
> - One fixed rate for every shop, plus discounts the distributor can give.
> - Free at first. After that, ordering stays free for every shop; paid shop plans add extras (order history, comparing rates, repeat orders). Distributors pay ₹249 a month.
> - All three discounts: percent off for a chosen shop, a lower rate by quantity, and "buy 10 get 1 free". Suggested build order is this order.
> - The distributor may change rate or quantity after an order is sent, but the shop must tap OK before dispatch.
> - Udhaar: either side enters an amount and the other agrees. It works both ways round.
> - Version 1 handles visits with a visit day per shop: the shop is reminded the evening before to send its order.

## Goal
A distributor (wholesaler / agent / salesman's company) gets a simple app. Shops link to them, see their price list, and send a restock order from the Maal screen. The distributor sees orders, confirms, and marks them delivered.

## Who and why
- **Shop owner (existing user):** today restocks by phone call or WhatsApp to the distributor's salesman. Pain: forgetting items, wrong rates, no record.
- **Distributor:** takes orders by voice note and paper. Pain: unclear orders, no shop-wise history, chasing payment.

## What we reuse (already in the app)
- `suppliers` + `supplier_entries`: the shop's own ledger of what it owes a supplier. A linked distributor becomes one of these automatically, so "kitna dena hai" works with no new ledger.
- Maal screen "Kam hai" list: the natural place to start a restock order.
- Shop code + PIN login pattern: same pattern for the distributor (distributor code + PIN).
- Order notification jingle: distributors get the same sound for new orders.

## Version 1 scope (smallest useful)
1. **Distributor account:** code + PIN, name, phone, area. Created by us (admin page), not self sign-up, so we control quality during the pilot.
2. **Price list:** distributor adds items from the Universe catalogue with their rate per pack and minimum quantity. They can switch an item "out of stock".
3. **Link:** shop adds a distributor by their code (Settings > Distributors). Distributor approves once. One shop can link to several distributors.
4. **Restock order:** from Maal, tap "Distributor se mangayein". Low-stock items are pre-filled. Shop picks a distributor, adjusts quantities, sends. Price shown is the distributor's rate, marked "rate may change".
5. **Distributor inbox:** new orders list (sound + badge), per-line accept / out of stock, then Confirmed, Dispatched, Delivered.
6. **Delivery closes the loop:** on Delivered, the shop gets a prompt "Maal aaya, stock mein jodein?" using the existing add-stock flow, and the amount goes to that supplier's ledger once the other side agrees.
7. **Payment:** recorded by hand on both sides (cash, UPI outside the app). No online payment in v1 (zero spend, no regulatory work).

## Not in v1
Online payment or credit lending, delivery tracking, GST invoices, salesman accounts, distributor-to-company ordering, ratings.

## Later
- **Version 2:** salesman (agent) accounts with visits, and WhatsApp copies of orders.
- **Low stock shared with the distributor:** only if the shop agrees, per distributor, and it can be switched off at any time. Not dated.

## Data (new tables, all with row-level security)
- `distributors(id, code, name, phone, area, active)`
- `distributor_items(distributor_id, universe_id, rate, min_qty, in_stock)`
- `distributor_links(store_id, distributor_id, status: pending|approved|blocked, supplier_id)`
- `restock_orders(id, store_id, distributor_id, status, created_at, note)` and `restock_order_lines(order_id, universe_id, qty, rate, state)`

Access rules: a shop sees only its own links and orders, and only approved distributors' price lists. A distributor sees only orders addressed to them and only the name, phone and area of the linked shops. Functions follow the existing pattern (`_store()` for shops, a new `_distributor()` guard), and are not executable by anon.

## Screens
- **Shop:** Settings > Distributors (list, add by code); Maal "Distributor se mangayein"; order status page.
- **Distributor app** (same PWA, route `/d`, own tab bar: Orders, Price list, Shops, Settings), same new look, same 56px buttons and voice-first rules. No mic needed on the price list; keep the rest.

## Risks (ranked)
1. **Distributors may not adopt it.** Salesmen prefer WhatsApp. Mitigation: pilot with 3 distributors and 10 shops before building more. With no WhatsApp copy in version 1, a distributor who does not open the app misses the order, so the shop must see "not seen yet" and be able to call.
2. **Rates go stale.** Distributor price lists change weekly. Mitigation: show "rate updated N days ago"; the distributor confirms final rates on accept.
3. **Wrong pack mapping.** Distributors sell in cases, shops count in pieces. Mitigation: one case size per item in v1, shown on the line.

## Test before building more (pilot plan)
Find 3 distributors in Indore and 10 of our pilot shops. Run it for two weeks with the smallest version (steps 1, 2, 4, 5). Success: at least 5 shops send 3+ orders and 2 distributors confirm most of them within a day. If not, stop and rethink before building steps 3, 6 and 7.

## Open questions for the owner
1. What happens to an udhaar entry the other side never answers?
2. Can a shop find distributors in a list, or only join by a link or code?
3. Who puts in the price list of the first 3 distributors?
4. Is there a smallest order amount?
5. What if fewer goods arrive than were ordered, or some are damaged?
