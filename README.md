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
