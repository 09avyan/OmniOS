# Digi Udyog: the product in one file

For someone new, a person or an AI. Updated 25 Dec 2026. The original brief is [PROJECT.md](../PROJECT.md); what works today, with links, is in [README.md](../README.md); owner decisions are in [DECISIONS.md](../DECISIONS.md).

## The problem
1. Kirana shops run on memory, a notebook and a calculator.
2. Typing does not fit the counter: one hand gives change, there is a queue.
3. Udhaar (credit) is the biggest money risk. Diaries forget, and reminding people is awkward.
4. Stock is a guess, and what is owed to suppliers sits on paper slips.
5. Most business apps expect typing and English.

## The idea
The owner speaks as they would to a customer: "Sharma ji, do kilo cheeni, ek Maggi, aadha kilo toor dal". The app makes the bill, lowers the stock, updates the khata and prepares a WhatsApp bill.

| Say | Result |
|---|---|
| "Maal aaya, 10 Aashirvaad atta" | Stock added |
| "Gupta ji ne 500 diye" | Udhaar payment |
| "Cheeni kitni bachi?" | Answered aloud |
| "Galla mein 4,200 hai" | Cash drawer checked |

Rules that do not change: nothing saves before the owner confirms; how it is paid is the owner's tap; doubts are asked beside the item and never stop the bill; saved things can be undone; nothing in the app is made up.

## The item list ("Universe")
27,500 items with Hindi, Hinglish and English names, spoken forms, sizes and flavours, so no shop has to set up a catalogue. **Names and sizes only, no prices.** A shop's price is typed, comes with stock, or is learned after 3 bills at the same price.

- "Maggi" picks this shop's usual flavour, or the default one, with a small "change".
- "Maggi chicken" uses exactly that.
- If the shop really sells a mix, the top 2 or 3 are offered with the usual one ticked.

## Others in this field
From public information in November 2026; check before using it outside.

| | Strong at | Weak at |
|---|---|---|
| Khatabook, OkCredit | simple udhaar book with reminders | bills, stock |
| Vyapar, myBillBook | GST bills, accounts | needs typing at a desk |
| Payment apps' shop tools | collecting UPI | running the shop |
| Paper diary | free, instant | totals, reminders, stock |

Ours: speaking the whole bill, knowing the shelf on day one, one sentence that updates bill, stock and khata.

## Later
- **Home delivery and staff accounts:** partly built, hidden until finished ([next-steps.md](next-steps.md)).
- **Assistant (phase 2):** agents for collecting udhaar and customer orders, always asking the owner first; paper khata by photo; profit.
- **Network (phase 3):** delivery and more than one shop in an order.
- **Distributor side:** [distributor.md](distributor.md).

Earning: [revenue.md](revenue.md). Prices: [pricing.md](pricing.md). Next steps: [next-steps.md](next-steps.md).

## Risks
- Voice works best in Chrome on Android; iPhones are weak. Never yet proven in a real, noisy shop.
- Handwritten supplier bills are sometimes misread; the check screen is the safety net.
- Pack photos come from brand websites without permission; if a brand objects, they are removed.

## Words
Udhaar: credit. Khata: the credit book. Hisaab: accounts. Galla: cash drawer. Maal: stock. Bolo: speak.
