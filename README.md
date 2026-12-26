# تحصيل · Tahsil

Collections and receivables for a small distributor in Cairo, Egypt. A demo, not a product you can install.

Live: **https://engadhamtamer.github.io/tahsil-collections/**

The idea: a collector should never be told "this customer owes 38,200" without being shown why. Every figure in Tahsil is computed from the invoice rows on the page — days late from the due date and today, the receivable from what was invoiced minus what was received, the aging buckets from the same rows, and the reminder message from the invoice's own numbers. Nothing is stored as a summary and nothing is estimated.

## What is in it

- **لوحة التحصيل** — receivable, past due, collected in the last 30 days, collection rate, days sales outstanding, and an aging bar whose five buckets must add up to the receivable. Today's call list is sorted by days late × amount.
- **الفواتير** — every invoice with its issue date, due date, amount, what was paid, what is left, how late it is, and its state. Filters for overdue, due within 7 days, open and paid, plus search by invoice number, customer or area.
- **الفاتورة** — one invoice: the arithmetic of its lateness, every receipt recorded against it, and its promise to pay. From here you record a payment, log a promise, or generate a reminder.
- **التحصيل اليومي** — the collector's sheet: everything recorded today, totalled by method, with a receipt for each one, plus the most overdue invoices ready to collect.
- **العملاء** — balance, credit limit and how much of it is used, the oldest late invoice, and a full statement per customer with a running balance.
- **المتابعات** — promises to pay with broken ones brought back to the top, a reminder queue, and a log of what was sent this session.

## Conventions

- Arabic first and RTL by default; English behind the switch in the header, with the whole layout flipped to LTR. Every string lives in `js/i18n.js`.
- Amounts carry the figure in Arabic words on the receipt, the way an Egyptian receipt does.
- Demo data only: the company, customers, invoices, prices and phone numbers are generated, and the phone numbers cannot dial.
- No storage, no network calls, no server. State lives in the page and resets on reload; the rail has a reset button.
- Plain static output: three scripts, one stylesheet, two local font files, all referenced with relative paths, so it runs from any static host including a subfolder.

## Files

```
index.html      the shell and the social-card meta
styles.css      one stylesheet: paper, ink, one green
js/data.js      the generated book: customers, invoices, payments, promises
js/i18n.js      every visible string, Arabic and English, plus the amount in words
js/app.js       hash router, five views, payments, promises, reminders
build/gen_data.py   regenerates js/data.js from a fixed seed
```

Built by Adham Tamer · Cairo, Egypt.
