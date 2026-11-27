# ARInfotek Billing

The invoice editor saves `ARI-2026-001` to the local PostgreSQL database with **Save invoice**.

## Local development

1. Copy `.env.example` to `.env.local` and set the local PostgreSQL connection values. Do not commit `.env.local`.
2. Install dependencies with `npm install`.
3. Run `npm run dev`. This starts the Vite frontend and local invoice API.

The API listens on `127.0.0.1:3001`; Vite proxies `/api` requests to it. The existing `invoices` and `invoice_items` tables must be present in PostgreSQL; the API only inserts and updates invoice data. PostgreSQL credentials stay server-side.

Run `npm run build` and `npm run lint` to validate changes.
