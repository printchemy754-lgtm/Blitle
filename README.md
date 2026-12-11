# Blitle

Blitle is a Casio calculator app marketplace. The site includes a demo catalog, search and categories, Supabase email accounts, app listings, and `.g3a` uploads limited to 2 MB. Checkout is intentionally a demo: no payments are collected.

## Run locally

```sh
npm install
npm run dev
```

Without Supabase settings, the catalog uses sample apps and account/listing actions explain that backend setup is needed.

## Connect Supabase

1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` to the project URL (for project reference `nzidagrfprivekdvurpw`, that is `https://nzidagrfprivekdvurpw.supabase.co`) and `VITE_SUPABASE_ANON_KEY` to the project's **publishable** key (or legacy anon key).
3. In the Supabase SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql).
4. In Supabase Auth settings, configure the site URL and allowed redirect URLs for your local and production domains. Email confirmation can be enabled in the Auth provider settings.
5. Restart the Vite server after changing `.env`.

The browser key is designed to be public; row-level security and storage policies in the SQL script protect user-owned listings and uploads. Never put a service-role key in `.env`, frontend code, or Git.

## Payments

Checkout is not connected and the site does not claim that a purchase happened. A live marketplace needs a payment provider, server-side checkout/session creation, verified payment webhooks, and gated file delivery. Do not collect money using a client-only button.

## Production build

```sh
npm run build
npm run preview
```
