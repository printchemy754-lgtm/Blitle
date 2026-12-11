# Blitle

Blitle is a Casio calculator app marketplace. The site includes a demo catalog, search and categories, Supabase email accounts, editable public developer profiles (name, bio, and photo), developer app lists, and `.g3a` uploads limited to 2 MB. Checkout is intentionally a demo: no payments are collected.

## Run locally

```sh
npm install
npm run dev
```

Without Supabase settings, the catalog uses sample apps and account/listing actions explain that backend setup is needed.

## Connect Supabase

1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` to the project URL (for project reference `nzidagrfprivekdvurpw`, that is `https://nzidagrfprivekdvurpw.supabase.co`) and `VITE_SUPABASE_ANON_KEY` to the project's **publishable** key (or legacy anon key).
3. In the Supabase SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql). If you already ran an earlier version, run the updated script again to add the `profiles` table and profile-photo storage bucket.
4. In Supabase Auth settings, configure the site URL and allowed redirect URLs for your local and production domains. For local development, use `http://localhost:3000` to match the dev server. Email confirmation can be enabled in the Auth provider settings.
5. Restart the Vite server after changing `.env`.

The browser key is designed to be public; row-level security and storage policies in the SQL script protect user-owned listings, profile edits, and uploads. Developer names, bios, and profile photos are public. Never put a service-role key in `.env`, frontend code, or Git.

If uploads report that a bucket is missing, run the complete `supabase/schema.sql` script in the project's SQL Editor. It creates both `app-files` and `profile-photos` buckets and their access policies.

## Payments

Checkout is not connected and the site does not claim that a purchase happened. A live marketplace needs a payment provider, server-side checkout/session creation, verified payment webhooks, and gated file delivery. Do not collect money using a client-only button.

## Production build

```sh
npm run build
npm run preview
```
