# Dearly

Dearly is an experimental digital-letter website and a hands-on learning project. It explores how a real-world website is built, deployed, and connected to a backend while giving people a more personal way to share thoughtful words.

Create a letter, choose a design, add a handwritten signature, and share it with a link. The recipient can open the envelope and read the letter without creating an account.

> **Project status:** Dearly is a learning project, not a fully hardened production service. Please do not use it to store highly sensitive information.

## What you can do

- Choose from occasion- and feeling-based letter templates.
- Write a letter across multiple pages, with up to 500 characters per page.
- Add recipient and sender names, and draw a handwritten signature.
- Preview the letter and envelope before sharing.
- Create a short link for the recipient to open the letter.
- Read the letter in a recipient-focused view with page navigation and a small celebration.

## How it works

- `/` and `/create` open the letter creator.
- `/l/:letterId` opens a shared letter.
- Letter content is stored by the API and is not included in the share URL.
- In the local Vite preview, letters are held in memory and disappear when the dev server stops.
- With the Vercel API configured, letters are stored in Supabase.

## Built with

- React
- Vite
- Vercel serverless functions
- Supabase REST API and PostgreSQL

## Run locally

### Quick UI preview

```sh
npm install
npm run dev
```

This starts the Vite app with a development-only, in-memory letters API. It is useful for trying the create-and-open flow, but preview links only work on that running local server. They are not saved to Supabase or shareable with other devices.

### Run the Vercel API locally

To test persistent letter sharing, configure Supabase and use Vercel's local development server:

1. Copy the example environment variables into `.env.local` and fill in your own Supabase project values:

   ```sh
   cp .env.example .env.local
   ```

2. Apply the database migrations in order, as described in [Database setup](#database-setup).
3. Run:

   ```sh
   npx vercel dev
   ```

`npm run dev` starts Vite only; it does not run the Vercel serverless functions. The Vercel API reports a configuration error if its server environment variables or database setup are missing.

## Database setup

Run these SQL migrations in order in the Supabase SQL Editor:

1. [`20261225130000_create_letters.sql`](./supabase/migrations/20261225130000_create_letters.sql)
2. [`20261225131500_add_signature_image.sql`](./supabase/migrations/20261225131500_add_signature_image.sql)
3. [`20261225140000_add_letter_pages.sql`](./supabase/migrations/20261225140000_add_letter_pages.sql)

The API expects these server-side environment variables:

```text
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-server-only-key
```

For deployment, set them in the Vercel project's server environment. Never add the service-role key to browser code, give it a `VITE_` prefix, or commit a real key to Git. `.env.local` is ignored by Git; `.env.example` contains placeholders only.

## Privacy and current limitations

- Shared letters are accessible to anyone who has the share link. There is no password protection or recipient authentication yet; do not treat a link as a private or secure inbox.
- The public letter-creation endpoint does not currently have abuse protection or rate limiting. This project is not ready for unrestricted public traffic.
- Letter data does not currently have an automatic expiration or self-service delete flow.
- Handwritten signatures are stored as PNG data URLs in the database row. Large signatures increase database and request sizes; they are not currently served through object storage or a CDN.
- Each page is limited to 500 characters. Hosting and database request-size limits also apply, so the number of pages is practically limited.
- Supabase Row Level Security is enabled without browser-role access policies. The Vercel API uses the service-role key on the server to access letter records.

## Useful commands

```sh
npm run dev     # Start the Vite development preview
npm run build   # Build the production frontend
npm run lint    # Run ESLint
npm run preview # Preview the production build locally
```

## Learning goals

Dearly is also a place to learn by building: React UI and state, API routes, database migrations, environment variables, deployment, and the trade-offs involved in sharing user-created content.
