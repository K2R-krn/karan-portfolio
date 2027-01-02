# karan-portfolio

The personal website of Karansinh Rathod, software engineer.

Built with Next.js (App Router) and TypeScript. Styling is plain CSS and CSS
modules. Type is Inter Tight, loaded through `next/font`. Hosted on Vercel.

## Run it

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Build it

```bash
npm run build
npm start
```

`npm start` serves the production build on http://localhost:3000.

## Checks

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
```

## Tracking

Visits are recorded in Supabase. To set it up:

1. Run `db/events.sql` in the Supabase SQL editor. It makes the `events`
   table, the `record_event` function, the daily job that clears old IPs, and
   the reports in the `reports` schema. Running it again is safe.
2. Copy `.env.example` to `.env.local` and fill in `SUPABASE_URL`,
   `SUPABASE_SECRET_KEY` and `VISITOR_SECRET`. On Vercel, set the same three
   as environment variables.

Nothing is recorded without all three. The site works the same either way: a
request `POST /api/track` accepts gets 204 whether or not it was saved, so a
missing variable or a database problem is invisible to the visitor. A request
it turns away gets 400, 403 or 413. No answer has a body.

No IP address and no visitor name is stored for visitors from the EEA, the UK,
Switzerland, or an unknown country. The user agent itself is never stored,
only the kind of device and a short browser name. Stored IPs are cleared after
90 days.

## Layout

- `src/app` — routes, layout and global CSS
