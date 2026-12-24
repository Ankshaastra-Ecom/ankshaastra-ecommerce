# Ankshaastra storefront.

Vite + React + TypeScript storefront. Shopify (Storefront API + hosted checkout) is the commerce source;
Supabase project `gwjdgenoatwygrpxhmrg` holds customer accounts and synced Shopify orders.

```sh
npm ci
npm run dev      # local dev server
npm run build    # production build
npm test         # vitest
```

Environment (Vercel / `.env`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`.
Server-side secrets live only in Supabase (Edge Functions -> Secrets), see `docs/shopify-integration.md`.
