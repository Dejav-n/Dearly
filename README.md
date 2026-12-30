# Dearly

Dearly is a place to create personal digital letters and share them through short links.

## Routes

- `/create` — write a letter, choose a template, and preview it.
- `/l/:letterId` — open a shared letter. The recipient page contains only the envelope and letter experience.

The root path redirects to `/create`. Letter content is not encoded in the share URL.

## Configure letter sharing

Letter persistence uses Supabase through Vercel serverless functions. The Supabase service-role key is read only by server code; it must never use a `VITE_` prefix or be placed in browser code.

1. In Supabase, run [`supabase/migrations/20261225130000_create_letters.sql`](./supabase/migrations/20261225130000_create_letters.sql), then [`supabase/migrations/20261225140000_add_letter_pages.sql`](./supabase/migrations/20261225140000_add_letter_pages.sql) in the SQL Editor.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `.env.example` in Vercel's server environment. For local Vercel development, put these values in `.env.local` (already ignored by Git).
3. Run `npx vercel dev` to exercise the API routes locally. `npm run dev` starts Vite only and does not provide the Vercel API functions.

`npm run dev` includes a development-only in-memory API so you can preview the create/open flow without Supabase. Its links work only while that local dev server is running, are not stored in a database, and are not shareable across devices. `npx vercel dev` exercises the Vercel API routes; without the migration and server environment variables it returns an explicit configuration error instead of pretending a letter was saved.

Letter IDs are generated server-side from 9 cryptographically random bytes (72 bits of entropy), checked before insert, and protected by a database primary key to handle concurrent collisions. Row Level Security is enabled with no browser-role policies; only server functions use the service-role key.

Handwritten signatures are exported as transparent PNG data URLs and stored in the `signature_image` text column alongside the letter data. This works without introducing a storage dependency, but large signatures increase database row size and are not currently optimized by Supabase Storage or CDN delivery.

Each letter page accepts up to 500 characters. Writers can add as many pages as needed; the closing and signature appear after the final page. The development API and hosting/database services still impose practical request-size limits, so this is not unlimited storage.

Password-protected access and password hashing/verification are not implemented yet. Do not treat shared letters as private; anyone with a public share link can read the letter.

The public creation endpoint does not yet include abuse/rate limiting; add an appropriate limit before opening the deployed service to unrestricted traffic.

## Development

```sh
npm install
npm run dev
```

`npm run build` creates the production frontend bundle, and `npm run lint` checks the source.
