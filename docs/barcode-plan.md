# Barcode billing: plan (26 Dec 2026)

**State:** steps 1 and 2 are built together, inside the new bill page, and hidden. Turn it on for one phone with `/bolo?manual=1&naya=1`, off with `naya=0` (`app/src/lib/barcode.ts`). Not yet tried on a real phone. Our own code and MRP list (step 3) is not in.

The owner asked for this on 26 Dec; it replaces "barcode scanner: not to be made" of 25 Dec.

## Weakest points first
- **Old phones.** Reading a barcode needs a sharp, close picture. Cheap cameras without autofocus may fail. Nobody has tried this on a real shop phone.
- **It may be slower than speaking.** "Do Maggi, ek Parle-G" is one sentence; scanning is one pack at a time. Scanning wins for packs that are hard to say, for new helpers, and in noise.
- **Loose goods have no barcode** (sugar, dal), so voice stays the main way.
- **Price-marked packs change size, not price.** A stored MRP can be out of date; the pack in the hand is always right.

## What the shopkeeper sees
1. On the bill page, a **Scan** button beside the search box. The camera opens in a strip at the top; the bill stays visible below.
2. Hold a pack in front. A beep and a short buzz, and the item is on the bill. The same pack again makes it 2. The camera stays open for the next pack.
3. **Known code:** added at once with the shop's own price.
4. **Known code, no shop price yet:** the MRP is filled in and marked "Daam sahi?", as unsure prices are today.
5. **Unknown code:** "Yeh kaunsa saaman hai?" The owner says or types the name once. That shop knows it from then on.
6. Nothing is saved until the owner confirms the bill, as today.

## How it works
| Part | Plan |
|---|---|
| Reading the code | Chrome on Android has a reader built in (`BarcodeDetector`): nothing to download. Phones without it (all iPhones, some old Androids) are told to speak or type; a reader to download comes only if the test shows shops need it |
| Which item | 1) codes this shop taught, 2) our own list, 3) what other shops chose, 4) ask. Tables and functions for 1 and 3 exist since migration 0049 (`item_codes`, `code_save`, `code_guess`) |
| Our own list | A separate file, code to item and size, with MRP. Not inside the item list: every phone downloads that one (2.5 MB). Fetched on the first scan, then kept, so it works offline |
| Size | Kept: a size is its own item id, and the shop code points to that |
| Wrong reads | Only EAN-13, EAN-8 and UPC-A, the check digit must be right, and the same code must be seen twice |

## MRP rules
- The shop's own price always wins. MRP only fills an empty price, and the owner sees that it did.
- Every MRP carries its source and date. None from memory.
- Price-marked packs (Rs 5, Rs 10) are kept as their own size.

## Order of work
1. **Test on the hidden page:** 3 real old phones, 20 packs each, in the shop's light. **Go on only if at least 16 of 20 are read within 2 seconds.** Otherwise the button stays hidden.
2. Scan on the bill page, with teaching unknown codes.
3. Our code and MRP list.
4. The same button in stock-in and in the price check ("yeh kitne ka hai?").

## Decided by the owner (26 Dec 2026)
- Free for every shop.
- No shop price yet: MRP is filled in and marked "Daam sahi?".
- Phone camera only. No USB or Bluetooth scanners.
- The bill page drawing in the layout of a shopping app is approved, in the shop app's own navy, blue and amber. Buttons for adding more must be big.
