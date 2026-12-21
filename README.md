# DAILYBOOK_CRM
A single-page, browser-based CRM and accounting workspace built for gold bullion dealers, jewellers, and refiners — it unifies a 14-column daybook register, dual-unit (cash + fine gold) counterparty ledgers, tag-level jewellery inventory, certified diamond vault, and an old-gold scrap/refining desk in one luxury-themed dashboard.

Who it's for

Gold souk showrooms, bullion trading houses, jewellery manufacturers, and small refiners in markets like Dubai/Deira that deal in both AED cash and 24K fine-gold weight, and need one ledger that tracks both simultaneously.

Modules

1. Executive Dashboard

An at-a-glance vault and treasury overview with KPI cards:

- Closing cash in hand (with bank/vault indicator)
- Fine gold vault position (24K equivalent) — the dark premium card
- Daybook sales & net profit
- Party receivables/payables split by money and gold
- Quick links to jewellery stock, diamond vault, and scrap/meltable value
- Live gold spot ticker and karat rate conversion (24K/22K/18K/14K)
- Recent Daybook entries and counterparty balances, with jump links to full views

2. Daily Daybook Register (14-column spreadsheet)

The accounting core, styled like an Excel sheet with interactive column controls. Columns: Date, Particulars, Ref, Folio, Credit Sale, Credit Purchase, Cash Purchase, Cash Sale, Cash Received, Payment, Cash in Hand (running), Cost, Profit, Expenses.

- Inline Excel-style filter/sort dropdowns on every column (ALL / NON-ZERO / ZERO + text search)
- Running cash-in-hand recalculated chronologically from an editable opening balance
- Quick transaction entry ribbon with transaction types: Cash Sale, Credit Sale, Cash Purchase, Credit Purchase, Cash Received, Payment, Expenses — each auto-routes into the right column and syncs to the party ledger
- Opening balance carry-forward row
- Totals row + Export to Excel/CSV
- Purity/weight tags (e.g., 22K × gross grams) on entries, with fine-weight conversion
- Entries are linked to a counterparty, automatically adjusting their money and gold balances

3. Dual-Unit Party Ledgers (Money & Gold)

Counterparty accounts storing two balances simultaneously: AED receivable/payable and 24K fine-gold receivable/payable.

- Searchable, category-filtered card grid (Retail/VIP Customer, Bullion Supplier, Goldsmith Workshop, Wholesale Buyer, Refinery Partner)
- Status chips for Receivable / Payable / Settled / Gold Receivable / Gold Payable
- Add new counterparty with name, type, phone, TRN, notes
- Statement drawer per party showing daybook-linked transactions
- Quick settlement form supporting four modes: money receipt, money payment, gold receipt, gold issue — posting back to the daybook

4. Stock Jewellery (Tag-Level Inventory)

Finished-goods inventory tracked per tag: name, category, karat, gross weight, stone weight, making charge per gram, stone value, status (In Stock / Reserved / Sold).

- Auto valuation: fine weight → metal value at live 24K rate → making charges → stone value → total & estimated cost
- Category filtering, add-item modal, quick-sell to Daybook (auto-creates a sale entry and updates the tag status)
- Live gold rate sensitivity (valuations react to the spot price editor)

5. Stock Diamond (Certified Solitaires & Parcels)

Gem vault register with cert lab (GIA/IGI/Parcel), certificate number, shape, carats, colour, clarity, cut, cost per carat, vault location (Safe Box / Parcel Drawer), and status.

- Shape filters, add-diamond form, one-click toggle between Available and Allocated to Order
- Parcel lots (multiple stones) alongside single certified solitaires

6. Old Gold, Scrap & Refining Desk

Purchase and refining workflow for trade-in/broken gold:

- Assay calculator: gross weight → tested purity % → melting loss % → net fine gold recovered, with a dealer buyback spread below spot → AED payout
- Posts scrap purchase directly into the Daybook and creates a scrap lot
- Melting-vault list of active lots with total fine gold
- Batch send to refinery action (settles active lots and books the flow)

Working mechanics

- Live gold spot editor: one 24K rate input drives all karat conversions (22K = 0.916, 18K = 0.750, 14K = 0.585) and all stock valuations.
- Cross-module sync: actions in jewellery, scrap, and ledgers write into the daybook and update counterparty balances.
- Persistence: everything is stored in the browser's localStorage (key aurumvault_erp_v2) — no backend required.
- Demo/reset: ships with seeded Dubai showroom data (parties, daybook entries, jewellery tags, diamonds, scrap lots) and a confirmed "Reset Demo Data" action.
- UX: responsive layout with sticky obsidian sidebar + mobile header, toast notifications, modals for add/settle/confirm flows, tabular-numeral mono formatting for money/weights.

Tech stack

- React 18 (single large App.tsx component tree) + Vite 6
- Tailwind CSS via CDN, Lucide React icons
- npm run dev on port 5173, npm run build, and an esbuild syntax check script (npm run check)

Design theme

"Obsidian & gold" luxury identity: cream workspace (#F8F7F4), dark slate sidebar, amber-gold accents (AurumVault brand), royal-blue Excel-style daybook header.
