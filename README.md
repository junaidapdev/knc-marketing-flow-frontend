# marketing-flow-web

Web client for the Kayan Sweets Marketing Flow.

## Tech stack

- Vite 5 + React 18 + TypeScript 5 (`strict`)
- React Router v6
- TanStack Query v5
- Axios (with response-envelope unwrapping)
- Zod
- ESLint + Prettier
- Vitest + React Testing Library

## Setup

```bash
npm install
cp .env.example .env
```

## Environment variables

All env vars are validated at startup by `src/config/env.ts`. Only that file
reads `import.meta.env`.

| Variable             | Required | Default                   | Notes                                     |
| -------------------- | -------- | ------------------------- | ----------------------------------------- |
| `VITE_API_BASE_URL`  | no       | `http://localhost:3000`   | marketing-flow-api base URL               |
| `VITE_APP_VERSION`   | no       | `0.0.0`                   | Shown on the home page                    |
| `VITE_APP_ENV`       | no       | `development`             | `development` \| `test` \| `production`   |
| `VITE_SUPABASE_URL`  | yes (prod) | placeholder              | Supabase project URL (used by the auth client) |
| `VITE_SUPABASE_ANON_KEY` | yes (prod) | placeholder          | Supabase anon key (safe to ship to the browser) |

## Scripts

```bash
npm run dev        # start Vite dev server on :5173
npm run build      # typecheck + production build
npm run preview    # preview the built bundle
npm test           # run Vitest suites
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## Folder structure

```
src/
  config/        # env validation — only place that reads import.meta.env
  constants/     # design tokens, routes, user-facing error messages
  lib/           # axios, TanStack Query client, logger
  types/api/     # shared API envelope types (mirror backend)
  components/
    layout/      # AppShell
    ui/          # Button, Card, …
  pages/         # route-level components
  App.tsx        # routes + providers
  main.tsx       # entry — mounts <App /> into #root
  index.css      # CSS variables + resets
tests/           # Vitest suites + setup
```

## Design system

Fonts (loaded in `index.html` from Google Fonts):

- **Bebas Neue** — display / titles
- **DM Sans** — UI text
- **Space Mono** — numbers, currency, financial data

Colors and spacing live as CSS variables in `src/index.css` and are mirrored
in `src/constants/design.ts`. Do not inline colors, font families, or spacing
values — reference the tokens.

**Yellow is an accent only.** Use `--color-accent` for buttons, active
states, highlights, and underlines. Never use it as a page or card
background fill.

## Deployment (Vercel)

Deployed to **Vercel** with auto-deploy from `main` and preview
deployments per PR.

**One-time setup:**

1. Import the GitHub repo in the Vercel dashboard. Framework: **Vite**.
   Build / output settings come from `vercel.json` automatically.
2. Add env vars in Project Settings → Environment Variables:
   `VITE_API_BASE_URL` (the deployed API URL),
   `VITE_APP_VERSION` (e.g. `1.0.0`),
   `VITE_APP_ENV=production`,
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
3. Set the same vars on the **Preview** environment too — without them
   the Supabase client throws on boot and the preview is a white screen.
4. After the API is deployed, set `WEB_ORIGIN` on the API to this app's
   production URL so CORS lets the browser through.

**`vercel.json`** ships HSTS, `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
a locked-down `Permissions-Policy`, an SPA rewrite (`/(.*)` → `/index.html`),
and a 1-year immutable cache on `/assets/*`. HTTPS-only is on by default
on Vercel — no extra config needed.

**Rollback:** in the Vercel dashboard → Deployments → pick a previous
successful deploy → "Promote to Production".

## CI

`.github/workflows/ci.yml` runs `typecheck`, `lint`, `test`, and `build`
on every PR and on pushes to `main`. Vercel handles the deploy step
itself — the CI workflow does not need deploy secrets.
