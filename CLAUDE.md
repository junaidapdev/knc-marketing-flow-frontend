# CLAUDE.md — Engineering Standards (Web)

This document is loaded into context for every Claude Code session in this
repo. Follow it in every chunk.

## Engineering standards

### 1. Strict TypeScript, always

`tsconfig.json` enables `strict` and `noUncheckedIndexedAccess`. No `any` —
`@typescript-eslint/no-explicit-any` is an **error**. External JSON and
unknown input must be typed `unknown` and narrowed (prefer Zod).

### 2. Single source of truth for env

`src/config/env.ts` validates `import.meta.env` with Zod and exports a frozen
typed `env` object. **Nothing else in the codebase may read `import.meta.env`.**
Add new vars to the schema, `.env.example`, and the README table.

### 3. No inline strings / colors / fonts

- Colors, fonts, spacing → `src/constants/design.ts` (CSS variables).
- User-facing error and page strings → `src/constants/errors.ts`.
- Route paths → `src/constants/routes.ts` (`ROUTES.HOME`, …).
- Do not hardcode hex colors, font-family strings, or magic route paths.

### 4. Yellow is an accent

`--color-accent` (yellow) is for buttons, active states, highlights,
underlines, and borders. It is **never** a page or card background fill.
When in doubt, use white or `--color-surface`.

### 5. HTTP through the axios client only

`src/lib/api.ts` exports the shared axios instance. It:
- uses `env.VITE_API_BASE_URL` as the base,
- attaches a bearer token from `localStorage` when present,
- unwraps the `{ success, data, error, meta }` envelope on success,
- throws a typed `ApiError` on `success: false`, network errors, or unknown
  failures.

Pages/hooks depend on `api`, not raw axios. Never call `fetch` directly.

### 6. Server state via TanStack Query

Server state belongs in TanStack Query (`src/lib/queryClient.ts`). Queries
do not retry on 4xx. Do not duplicate server state in React state.

### 7. No `console.*` in source

Use `logger` from `src/lib/logger.ts`. It is silent in `production` (except
`error`) and `test`. `no-console` is a lint warning and should stay that way.

### 8. Routing through constants

Every `<Route path>` and `<Link to>` references `ROUTES.*` — no inline path
strings.

### 9. Response envelope types are shared

`src/types/api/envelope.ts` mirrors the backend envelope. When the backend
changes the shape, update both sides together.

### 10. Test behavior, not implementation

Use React Testing Library. Assert on what the user sees (wordmark, headings,
button labels), not on internal props or class names.

### 11. Ad-hoc markdown is gitignored

Only `README.md`, `CLAUDE.md`, `PROJECT_LOG.md` are tracked. Scratch files
like `NOTES.md`, `TODO.md`, `CrossFix.md` are gitignored.

## Design system (Choco Flow)

### Fonts

- **Bebas Neue** — display/titles (`--font-display`)
- **DM Sans** — UI text (`--font-body`)
- **Space Mono** — numbers, currency, financial data (`--font-mono`)

Loaded via Google Fonts in `index.html`.

### CSS variables (`src/index.css`)

```
--color-bg: #FFFFFF
--color-surface: #FAFAFA
--color-text: #1A1A1A
--color-text-muted: #6B6B6B
--color-accent: #D4A017
--color-accent-hover: #B88812
--color-border: #E5E5E5
--color-success: #2E7D32
--color-warning: #ED6C02
--color-error: #C62828
--radius: 8px
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05)
--shadow-md: 0 4px 8px rgba(0,0,0,0.08)
```

### Components

- **AppShell** — header with `MARKETING FLOW` wordmark (Bebas Neue) + yellow
  underline accent, main content area, subtle footer.
- **Button** — variants: `primary` (yellow border + text on white),
  `secondary`, `ghost`, `destructive`. No yellow fills.
- **Card** — white background, subtle border, `--shadow-sm`.

## Process

- `npm run typecheck && npm run lint && npm test` must all pass before a
  chunk is considered complete.
- Do not implement ahead of the chunk's scope.
- Log chunk completion in `PROJECT_LOG.md`.

## Runbook (production)

Deployed on **Vercel** with auto-deploy from `main`. Backed by the
`marketing-flow-api` Render service.

| Symptom | First check | Then |
|---|---|---|
| White screen / "Environment validation failed" | DevTools console — which `VITE_*` var is missing? | Add it in Vercel → Project Settings → Environment Variables (both Production and Preview), redeploy |
| Login works but data calls fail with CORS error | API's `WEB_ORIGIN` includes this exact origin? | Update `WEB_ORIGIN` on the API, redeploy the API |
| Old bundle stuck after deploy | Hard-reload (cache-control on `/assets/*` is immutable; the `index.html` reference changes per build) | If still stale, redeploy via Vercel dashboard |
| Today view loads but Marketing dashboard 401s | User's Supabase session expired or backend `WEB_ORIGIN` mismatched | Re-login; check `WEB_ORIGIN` |

**Rollback:** Vercel dashboard → Deployments → pick a previous green
deploy → "Promote to Production".
