# Dot Seller

All-in-one Meesho & Indian E-commerce Seller Toolkit built on the [Dot Workspace](https://dotworkspace.vercel.app/) platform.

## Live Tools
- **Dot Seller Home:** [https://dot-seller.vercel.app/](https://dot-seller.vercel.app/)
- **Free Meesho Label Cropper & Courier Sorter (4×6 Thermal, 4-on-A4 & 6-on-A4):** [https://dot-seller.vercel.app/meesho-label-cropper](https://dot-seller.vercel.app/meesho-label-cropper)
- **Free Meesho Profit, RTO & Settlement Calculator:** [https://dot-seller.vercel.app/meesho-profit-calculator](https://dot-seller.vercel.app/meesho-profit-calculator)

## Features
- **Label Cropper, Courier Sorter & AWB Picklist:** 100% browser-side multi-PDF sorting by Courier (Valmo, Shadowfax, Delhivery, XpressBees, Ecom Express, BlueDart, DTDC + custom delivery partners with inline 1-click add for Unknown couriers) & SKU, 4×6 thermal crop, 4-per-A4 & 6-per-A4 layouts with live Page 1 preview, pre-print reconciliation check, ZIP per courier, and AWB packing picklist CSV.
- **Merge PDF:** Combine multiple shipping label or invoice PDFs into one clean PDF locally in the browser with drag-and-drop ordering.
- **Payment, RTO & Profit Analyzer:** Upload Meesho Payment/Settlement Excel (`.xlsx` / `.csv`) or try built-in sample data to see SKU-wise true net profit, RTO/Return %, and loss-making SKU alerts.
- **Dot Workspace Connected:** Dot ID login (Google & email), 9-dot app switcher, and context-aware Ask Dobal AI assistant.

## Local Development (Node 22)
```bash
NPM_TOKEN=$(gh auth token) npm install
npm run dev
```

## Hosting (Vercel)
Add `NPM_TOKEN` (GitHub classic PAT with `read:packages`) to Vercel Environment Variables (Production, Preview, Development).

### Manual Seller Pro payments

Set `SELLER_PRO_UPI_ID` and `SELLER_PRO_WHATSAPP_NUMBER` in the Vercel Production environment, then redeploy. Use an international WhatsApp number with its country code. Optionally set `SELLER_PRO_PAYEE_NAME` to the registered payee name. Checkout stays unavailable until both the UPI ID and WhatsApp number are configured.

A signed-in seller pays ₹249 in a UPI app and sends their UPI transaction ID or UTR and Dot ID email via the prefilled WhatsApp draft. In your UPI or bank transaction history, verify the recipient, amount, successful status and that the reference has not already been used. Then find the matching email in **[Owner Admin](https://dotworkspace.vercel.app/dot-seller/admin) → Sellers & Users** and click **Grant Pro**. Renewal and revocation are manual. The checkout does not confirm payment or change entitlements.

## Admin traffic analytics

Apply the SQL in `supabase/migrations/20261221100250_seller_traffic.sql` to the
Seller Supabase project before deploying the app. It uses the existing
`SELLER_SUPABASE_URL` and `SELLER_SUPABASE_SECRET_KEY` server variables. Keep the
secret server-side. Open **Analytics → Traffic** in the existing Dot Workspace
admin panel.

The report uses India Standard Time and counts unique browsers, visits after
30 minutes of inactivity, public page and workspace tab views, and completed
tool actions. Browsers that appear signed in at any point in the selected
range count as signed-in visitors for that range. Clearing browser storage or
changing browser profiles starts a new visitor. The source, location and
device charts use page views. Referrer hosts and UTM source tags are collected
when available. Locations use Vercel's approximate country and city headers
and display Unknown when unavailable. Events contain no raw IP addresses,
uploaded files, filenames, full referrer URLs, or account IDs. Browsers
with Do Not Track or Global Privacy Control enabled are excluded.

Traffic begins accumulating after deployment. Existing signup and label
counters cannot reconstruct guest traffic or historical page views.

Apply the traffic funnel migration after the base traffic migration and
`supabase/dot-seller-admin.sql`. Signup attribution starts with the funnel
deployment. It counts a verified first-time Dot Seller profile created on
the same browser after a guest tool completion, with credit assigned to the
last eligible tool within seven days. The guest page view, completion and
signup must all fall within the selected reporting period. The comparison
uses the immediately preceding range with the same number of IST calendar days.
