# Distributor side: agreed plan (nothing built yet)

Planned with the owner, finished 23 Dec 2026. Build it when the start signal below is met. Everything about distributors stays in this one file. "Owner" marks a decision; the rest is a design suggestion and may change when we build.

## Goal
A wholesaler gets a simple app. Shops join by a link, see the rates and send restock orders from the Maal screen. This solves the two problems the owner named: taking orders, and salesmen's visits.

## Start signal
- About 30 active shops in one area (owner). Until then, do not build.
- No distributor is known yet: the shops introduce their own (owner). Test this first, at no cost: ask 3 merchants "who is your main wholesaler, and would you introduce me?" If they hesitate, this way of finding distributors must change before building.
- Count which suppliers our shops use most, to know whom to ask for. Tell the shops first (owner).
- Also check how many shops send an order list every week. If under half do, rethink.

## Decided by the owner
| Topic | Decision |
|---|---|
| Who first | A wholesaler with many brands |
| Shop's cost | Ordering is free for good. Paid shop plans add order history, comparing rates and repeat orders |
| Distributor's cost | Free at first, then ₹249 a month |
| Rates | One fixed rate for every shop, plus discounts |
| Discounts | Percent off for a chosen shop; lower rate by quantity; buy 10 get 1 free. Suggested build order: this one |
| Where orders live | Only inside the app in version 1 |
| Changing a sent order | The distributor may change rate or quantity; the shop taps OK before dispatch |
| Joining | Only by a link or code the distributor shares. No public list |
| First 3 price lists | We enter them from the distributor's paper or Excel list |
| Smallest order | Each distributor sets one, or none. The shop sees how much more is needed |
| Short or damaged goods | The shop marks what arrived; only that goes into stock and udhaar. The distributor sees the difference |
| Udhaar | Either side enters an amount and the other agrees. No answer: it stays "waiting", outside the agreed total, with a reminder after 3 days |
| Visits | A visit day per shop; the evening before, the shop is reminded to send its order |

## Version 1, step by step
1. We create the distributor in the admin: code, PIN, name, phone, area. No self sign-up.
2. Price list from the Universe: rate per pack, case size, smallest quantity, in or out of stock.
3. The distributor shares a link; the shop joins; the distributor approves once. A shop can join several.
4. In Maal, "Distributor se mangayein": low items are filled in, the shop changes quantities and sends.
5. The distributor's orders ring and show a badge: accept, out of stock, change, then confirmed, dispatched, delivered.
6. No WhatsApp copy means an unopened order is a missed one: the shop sees "not seen yet" and a call button.
7. On delivery the shop marks what arrived; it goes into stock, and the amount waits for agreement in both books.
8. Payment is outside the app (cash, UPI) and recorded by hand.

**Screens.** Shop: Settings > Distributors, Maal > order, order status. Distributor: same app at `/d` with Orders, Price list, Shops, Settings.

## Later
- **Version 2:** salesman (agent) accounts with visits; WhatsApp copies of orders.
- **Low stock shared with the distributor:** only if the shop agrees, per distributor, switched off at any time.
- **Not planned:** online payment, lending, delivery tracking, GST invoices, ratings.

## What the app already has for this
| Tool | Use here |
|---|---|
| Order list by voice | Becomes the restock order |
| "Mangi par nahi thi" list | Demand the distributor cannot see today |
| Rate alert | Buying rates over time, to compare price lists |
| Expiry and damage claims | The claim, ready to send |
| Supplier book (`suppliers`, `supplier_entries`) | The book a joined distributor links to |
| Wholesale words (bori, peti, carton) | Case sizes. Kept on the phone today; must move to the database first |

## Data (new tables, all with row-level security)
- `distributors(id, code, name, phone, area, active, min_order)`
- `distributor_items(distributor_id, universe_id, rate, case_size, min_qty, in_stock)`
- `distributor_discounts(distributor_id, kind: shop|quantity|free_goods, store_id, universe_id, values)`
- `distributor_links(store_id, distributor_id, status: pending|approved|blocked, supplier_id, visit_day)`
- `restock_orders(id, store_id, distributor_id, status, seen_at, created_at, note)`, `restock_order_lines(order_id, universe_id, qty, rate, received_qty, state)`
- Agreed udhaar: amount, who entered it, waiting / agreed / marked wrong

A shop sees only its own links and orders and the price lists it was approved for. A distributor sees only orders sent to them, and only the name, phone and area of joined shops. Functions follow the `_store()` pattern with a new `_distributor()` guard; none can be run without login.

## Risks
1. **Distributors do not open the app.** Test with 3 distributors and 10 shops for two weeks. Go on only if 5 shops send 3 or more orders and 2 distributors confirm most within a day.
2. **Too few shops order**, so the fee is not worth it to the distributor.
3. **Old rates.** Show "rate updated N days ago"; final rates are confirmed on accept.
4. **Cases against pieces.** One case size per item, shown on the line.
