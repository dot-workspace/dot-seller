# Dot Seller

All-in-one Meesho & Indian E-commerce Seller Toolkit built on the Dot Workspace platform.

## Features (MVP)
- **Label Sorter & SKU Picklist:** Multi-PDF browser-side sorting by Courier (Valmo, Shadowfax, Delhivery, XpressBees, etc.) & SKU, optional 4×6 thermal crop, courier split summary, and CSV packing picklist.
- **Payment, RTO & Profit Analyzer:** Upload Meesho Payment/Settlement Excel (`.xlsx` / `.csv`) or try built-in sample data to see SKU-wise true net profit, RTO/Return %, and loss-making SKU alerts.
- **Dot Workspace Connected:** Dot ID login, glassmorphism 9-dot app switcher, and context-aware Ask Dobal AI assistant.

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
