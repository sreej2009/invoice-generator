# Invoice Generator

A GST tax-invoice maker: fill in the form on the left, see a live A4 invoice on the right, then save, download a PDF or print.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Features

- Business, invoice details, Bill To, items, tax, notes, bank details, signature
- GST worked out on every edit: CGST + SGST within the same state, IGST between states (auto-detected, or set by hand), slabs 0/5/12/18/28% or a custom rate
- Each GST rate gets its own line in the totals (CGST9, CGST2.5, ...), optional round-off, amount in words (Indian system: crore/lakh/thousand)
- A4 PDF download (`INV-028.pdf`). Long invoices run onto more pages and only break between rows.
- Print stylesheet: only the invoice prints, on A4
- Saved invoices in localStorage: save, open, edit, duplicate, delete
- New invoice keeps the business details and moves the number up by one (INV-028 → INV-029)
- Business details, bank details and signature are remembered in this browser. The draft you are working on is saved automatically.

## Structure

```
src/
  components/   InvoiceForm, InvoicePreview, BusinessDetails, InvoiceDetails, BillTo,
                ItemsTable, TaxSettings, Totals, BankDetails, Signature, SavedInvoices, ...
  utils/        gst.ts, numberToWords.ts, pdf.ts, storage.ts, invoiceNumber.ts, format.ts
  types/        invoice.ts
  data/         sample.ts (sample invoice), states.ts (GST state codes)
```

All data is stored in the browser (localStorage). There is no backend.

## Invoice layout

The invoice was matched to the reference `INV-028` (Zoho "Tax Invoice"), with measurements taken from the PDF itself:
A4 with margins of L 13.97 / R 10.16 / T,B 17.78 mm, one `#9e9e9e` box running the full page height, Ubuntu 8pt
(bundled via `@fontsource/ubuntu`), and the reference's column widths, `#f2f3f4` header fills and signature box.
The styles live in `src/index.css` under "A4 INVOICE".

PDFs are rendered with `modern-screenshot` + `jsPDF`. html-to-image was replaced because it shrinks font sizes,
which made line wrapping in the PDF differ from the preview. The sample logo is `public/nexuz-hub-logo.png`,
taken from the reference PDF.
