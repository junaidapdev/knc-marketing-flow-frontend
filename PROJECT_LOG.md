# Project Log

Newest entries at the top.

## 2026-04-25 — Chunk 14 lite — Production hardening (Web)

Chunk 14 descoped to the high-leverage pieces for a 2–5 user internal
app. Skipped Sentry (we'll hear about bugs in Slack first), skipped a
permanent bundle-analyzer wiring (Vite already code-splits the lazy
routes; one-off `vite build` inspection is enough), skipped GitHub
Actions deploy logic (Vercel auto-deploys from the GitHub integration).

Landed:

- **`vercel.json`** at the repo root: framework Vite, SPA rewrite
  (`/(.*)` → `/index.html`), security headers on every response
  (HSTS one year + includeSubDomains, `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`,
  a locked-down `Permissions-Policy: camera=(), microphone=(),
  geolocation=()`), and `Cache-Control: public, max-age=31536000,
  immutable` on `/assets/*` (safe because Vite fingerprints those
  filenames per build).
- **`.github/workflows/ci.yml`** runs typecheck + lint + test + build
  on PR and on push to main. The `build` step uses placeholder
  `VITE_*` env values so the bundle doesn't fail env validation in CI.
  Vercel handles the actual production deploy.
- **README** gained the missing `VITE_SUPABASE_URL` /
  `VITE_SUPABASE_ANON_KEY` rows in the env table, plus a Deployment
  (Vercel) section walking through one-time setup, env var placement
  (Production *and* Preview — getting Preview wrong gives white
  screens), and the `WEB_ORIGIN`-on-the-API tie-in.
- **CLAUDE.md** gained a Runbook with symptom → first check → fix
  rows for the failure modes we'll actually see (missing env →
  white screen, CORS, stale bundle, expired session).

Re-audit confirmed standards still hold:
`grep -rn 'import\.meta\.env'` and `grep -rn 'console\.'` both empty
outside `src/config/env.ts`. Only tracked markdown is README.md /
CLAUDE.md / PROJECT_LOG.md.

All gates green: 41/41 tests across 14 files; production build runs
clean.

## 2026-04-25 — Chunk 13 complete — Module 4.7 COMPLETE

Social media performance dashboard UI lands at `/marketing`. The page
turns the synced TikTok / Instagram / Snapchat data into something the
team can actually read at a glance.

### Pieces

- **`KpiCard`** — one card per platform: brand-color dot + Bebas Neue
  platform name, big Space Mono follower count, and 7d/30d delta cells
  (green ↑ / red ↓ / muted —). Empty state when followers is `null`.
- **`KpiStrip`** — fixed 3-column grid driven by `useSocialKpis`; falls
  back to a stable `[tiktok, instagram, snapchat]` order even when the
  API returns rows in a different order or omits one.
- **`FollowerTrendChart`** — Recharts `LineChart` with three colored
  lines (TikTok #FF2D55, IG #BC1888, Snap #FFFC00 — brand colors are
  the documented exception to the "yellow = accent only" rule). 30 / 60
  / 90 day segmented control drives the snapshots query days param.
  Snapshots are bucketed by date before plotting so multiple captures on
  the same day collapse into one point per platform.
- **`TopPostsTable`** — sticky header, alternating row tints, 60×60
  thumbnail (placeholder when missing), caption truncated at 80 chars,
  link to the original post when URL is present. Sortable numeric
  columns (plays / likes / comments / shares / saves) drive the API
  `sortBy` param. Engagement-rate column = (likes+comments+shares+saves)
  ÷ plays. When the platform filter is set to Instagram, shares and
  saves columns hide — IG's scraper output doesn't include them, so the
  columns would just be em-dashes.
- **`RefreshButton`** — `useTriggerSocialRefresh` mutation. Disables and
  shows "Refreshing…" while pending; success invalidates kpis,
  snapshots, posts, and sync-status query keys.
- **`SyncStatusBanner`** — visible only when at least one platform's
  most recent sync log is `failed`. Lists which platforms failed.
- **`Marketing.tsx`** — composes the above with state for trend window,
  platform filter, and sort key. "Last synced" timestamp pulled from
  sync-status (falls back to "Never synced").
- `/marketing` route wired into `App.tsx` behind `ProtectedRoute`. Nav
  item + breadcrumb already in place from earlier copy/nav chunk.

### Hooks + types

- `useSocialKpis` (30s stale), `useSocialSnapshots({platform?, days})`,
  `useSocialPosts({platform?, sortBy?, limit?})` (30s stale),
  `useSocialSyncStatus` (15s stale, 60s refetch interval),
  `useTriggerSocialRefresh` (POST `/social/refresh`).
- `src/types/domain/social.ts` — `Platform`, `SyncStatus`, `PlatformKpi`,
  `SocialSnapshot`, `SocialPost`, `SyncStatusSummary`.
- `src/constants/marketing.ts` — `PLATFORM_LABELS`,
  `PLATFORM_CHART_COLORS`, `TREND_WINDOWS`, `PLATFORM_OPTIONS`.

### Tests

- `tests/Marketing.test.tsx` (3 tests):
  - renders title + KPI labels + trend title + posts title, formats
    `12,345` followers, and shows `↑ 100` / `↓ 25` for positive/negative
    deltas.
  - shows the failed-sync banner when `lastByPlatform` includes a
    `failed` entry.
  - clicking "Refresh now" calls POST `/social/refresh`.
- Recharts' `ResponsiveContainer` is stubbed to a fixed-size div in the
  test (same pattern used for the Budget chart).

All gates green: `npm run typecheck`, `npm run lint`,
`npm test` → 41/41 across 14 files.

## 2026-04-24 — Chunk 10 complete — V1 (non-social) COMPLETE

Notification center + a polish pass. V1 feels finished.

### Notifications

- `useNotifications` — TanStack Query against `GET /notifications`
  with a 15s stale time and a 60s background refetch so the bell
  stays live-ish without manual invalidation.
- `NotificationBell` — rounded button in the header with a red
  numeric badge (overdue + due-today, `recent` isn't counted so
  the badge doesn't grow on completions). Dropdown opens on click,
  closes on outside-click and Escape.
- `NotificationDropdown` — three sections (Overdue / Due today /
  Recent activity) with per-section counts. Each item is a link; V1
  points every task to `/calendar` via `hrefFor(task)` — entry-detail
  deep links land in a later chunk. Empty state renders when every
  bucket is empty.

### Polish

- `Skeleton` primitive — `animation: pulse` via a one-time injected
  keyframe rule. Use anywhere a page is loading slow content.
- `EmptyState` primitive — uniform pattern for empty lists (title +
  message + optional action slot).
- `ErrorBoundary` at the app root — catches any render-time throw,
  renders a centered card with a **Reload** button. Logs the error
  via the app logger (silent in prod except for `error`).
- `CommandPalette` — global **Cmd+K / Ctrl+K** opens a Modal with a
  fuzzy-filtered list of the primary nav items. Arrow-up/down to
  move, Enter to navigate, Escape to close. All keyboard-driven.
- `AppShell` header now hosts the `NotificationBell` (only when
  logged in).

### Robustness fix

- Made the bell's count access defensive (`data?.counts?.total ??
  0`) so other tests whose generic `/notifications` mock returns
  `[]` no longer crash the render tree.

### Tests

- `NotificationBell.test.tsx` (4 new): no-badge when empty, badge
  shows `overdue + dueToday` total (recent excluded), dropdown
  opens with the correct section headers, "all caught up" empty
  state.
- All existing tests still green after the AppShell + bell change.

### Gates

Both repos all green:
- API: `typecheck`, `lint`, `test` (117/117 across 18 files).
- Web: `typecheck`, `lint`, `test` (38/38 across 13 files).

## 2026-04-23 — Chunk 9h + 9i complete — Templates + Settings

### 9h — Templates

- Extended `useTemplates` with `useCreateTemplate`, `useUpdateTemplate`,
  `useDeleteTemplate` mutations; all invalidate the `templates` query.
- `constants/templateTypes.ts` — cadence/shoot-mode label maps,
  `DAYS_OF_WEEK` with short labels (Sun..Sat), and the subset of
  `CalendarEntryType` values allowed in templates.
- `TemplateForm` — shared create/edit form: name, brand, content type,
  cadence, days-of-week checkboxes (shown only for weekly/custom),
  default assignee, shoot mode, notes, active toggle.
- `TemplatesPage` — title + New template CTA, table with name
  (clickable link → edit modal), brand, content, cadence, days
  (formatted short day labels), shoot mode, active pill, row-level
  Delete with a `window.confirm` prompt.
- Tests (3 in `tests/Templates.test.tsx`): empty state renders,
  existing-template row renders + opens add dialog, create fires
  `POST /templates` with the expected payload.

### 9i — Settings (backend + frontend)

- **Backend** — migration
  `supabase/migrations/20260423_07_user_settings.sql` creates
  `user_settings (user_id uuid PK, claude_api_key text, timestamps)`
  with RLS enabled and the usual service_role / authenticated
  policies. Added to `TABLES.USER_SETTINGS` and the `Database`
  Row/Insert/Update types.
  - `settingsService` with `getSettingsForUser(userId)` (lazily creates
    an empty row on first read) and `updateSettingsForUser(userId,
    input)` (upsert on `user_id`). Both return a **redacted**
    `UserSettings` shape where `claude_api_key` is collapsed to a
    boolean `claudeApiKeySet`, so the raw key never leaves the server
    after save.
  - `src/schemas/settings.ts` — partial update schema; `.refine` rejects
    empty bodies with 422 `VALIDATION_FAILED`.
  - `src/routes/settings.ts` — `GET /settings`, `PATCH /settings`,
    scoped to `req.user.id`.
  - API tests (4 in `tests/settings.test.ts`): returns redacted
    settings when a row exists, lazy-creates on first read, PATCH
    updates + redacts the response, PATCH null clears the key,
    empty-body 422.
- **Frontend**:
  - `useSettings` + `useUpdateSettings` hooks on `/settings`.
  - `SettingsPage` — two cards: **Claude API** (password input, Save
    button, status pill showing "Configured" / "Not set", a
    just-saved confirmation flash) and **AI assist** with a
    permanently-disabled "Generate Script" button (tooltip + pill:
    "Coming soon") per the spec.
  - Tests (4 in `tests/Settings.test.tsx`): Not-set pill when key
    absent, Configured pill when present, Save fires
    `PATCH /settings` with the typed key, Generate Script is
    disabled with the Coming soon tooltip.

### Gates

Both repos all green:
- API: `typecheck`, `lint`, `test` (114/114 across 17 files).
- Web: `typecheck`, `lint`, `test` (34/34 across 12 files).

## 2026-04-23 — Chunk 9g complete — Budget page

- Added `recharts` (`^2.13.0`).
- Domain: `BudgetEntry` type + hooks `useBudgetEntries({ planId })`,
  `useCreateBudgetEntry`, `useDeleteBudgetEntry`. Create/delete both
  invalidate `budget-entries` and the `budget-dashboard` cache, so the
  donut and summary cards update live.
- Constants: `BUDGET_CATEGORY_COLORS` (indigo / teal / green / rose /
  amber-brown — no yellow) + `BUDGET_CATEGORY_LABELS` in
  `constants/budgetCategories.ts`.
- Components in `src/components/budget/`:
  - `BudgetSummary` — three cards (Spent in Space Mono, Ceiling,
    Ceiling used with a yellow-accent progress bar). A vs-last-month
    delta pill appears only when the backend dashboard has data to
    compare (green when down, warning when up).
  - `SpendDonut` — Recharts `PieChart` at 60/90 inner/outer radius,
    colored cells from the category palette, and a keyed legend
    underneath (label + formatted SAR). Empty-state card when no
    category has non-zero spend.
  - `BudgetEntryForm` — simple create dialog: date (defaults to the
    1st of the plan's month), category, amount, description, and an
    optional receipt URL (URL input for V1 — upload-from-disk is a
    follow-up since there's no backend receipt-upload endpoint yet).
- `BudgetPage` — plan picker (defaults to newest plan via
  `useEffect`), the three summary cards, then a 2-column grid: donut
  on the left, entries table on the right. Table columns: date (Space
  Mono), category (with a small colored swatch matching the donut),
  description, amount + SAR suffix, receipt (image `<img>` thumbnail
  when the URL looks like an image, otherwise a `View` link), and a
  row-level Delete.
- Tests (3 in `tests/Budget.test.tsx`): title + summary render with
  the "1,000" ceiling; an image receipt renders as an `<img>` scoped
  to the row (so Recharts' SVG `img`-role elements don't collide);
  the create flow fires `POST /budget-entries` with the expected
  payload. `vi.mock('recharts')` swaps `ResponsiveContainer` for a
  plain wrapper so the chart renders in jsdom.
- Gates green: `typecheck`, `lint`, `test` (27/27 across 10 files).
  `/budget` serves HTTP 200.

## 2026-04-23 — Chunk 9f complete — Shop Activities page

- Domain: `ShopActivity` type mirror + hooks
  (`useShopActivities({ planId })`, create / update / delete,
  `useRequestPhotoUploadUrl`, plus a `uploadFileToSignedUrl(uploadUrl,
  file)` helper that PUTs via plain `fetch` so the axios Bearer
  interceptor doesn't tag along on the signed-URL request).
- Labels in `constants/shopActivityTypes.ts`.
- `components/shopActivities/ActivityDrawer.tsx` — right-side drawer
  showing the activity's week, status pill, editable status +
  notes, current photo (if any) or an empty-state line, an
  `Upload photo` CTA wired to a hidden `<input type="file">`, and
  Delete / Save actions. The upload flow is:
  1. `POST /shop-activities/:id/photo-upload-url` → `{ uploadUrl,
     publicUrl }`
  2. `PUT` the file bytes to `uploadUrl`
  3. `PATCH` the activity with `photoUrl = publicUrl`
  All three steps show a unified `Uploading…` state; a generic
  `SHOP_ACTIVITY_UPLOAD_ERROR` message renders on any failure so
  the user isn't confused by Supabase-specific details.
- `ShopActivitiesPage` — plan picker at top (default-selects the
  newest plan via `useEffect` once plans load), then a matrix card:
  - Rows = Kayan Sweets branches.
  - Cols = weeks of the selected plan's month (reusing `monthWeeks`
    from the wizard).
  - Each cell is a dropdown: `None` + the 5 activity types. Picking
    a type in an empty cell fires `POST /shop-activities`; changing
    the type on an existing cell fires `PATCH`; switching back to
    `None` fires `DELETE`.
  - A `Details` link under each non-empty cell opens the drawer,
    and a small green dot badge appears when that activity already
    has a photo uploaded.
- Tests (3 in `tests/ShopActivities.test.tsx`): matrix renders with
  branch row + week columns, creating a type in an empty cell fires
  `POST /shop-activities`, switching to None fires `DELETE`.
- Gates green: `typecheck`, `lint`, `test` (24/24 across 9 files).

## 2026-04-23 — Chunk 9e complete — Offers page

- Domain: `Offer` type mirror + hooks: `useOffers(filters)`,
  `useCreateOffer`, `useUpdateOffer`, `useDeleteOffer`. Mutations
  invalidate the `offers` query cache on success.
- `constants/offerTypes.ts` centralises `OFFER_TYPE_OPTIONS`,
  `OFFER_STATUS_OPTIONS`, and their human labels so copy stays out of
  components.
- `OfferForm` (shared create + edit): plan picker only shown in create
  mode (the backend disallows moving an offer between plans); brand,
  type, start/end dates, budget, free-form products / mechanic text;
  status dropdown appears only in edit mode.
- `OffersPage`:
  - Header with title + primary "New offer" CTA; CTA is disabled with
    a tooltip when the user has no plans yet.
  - Toolbar with three filter dropdowns (plan / brand / status) —
    each is wired to the TanStack Query key so the list refetches as
    filters change.
  - Empty-state card with a short prompt pointing to the dialog.
  - Table with name (clickable link that opens the edit modal),
    type, brand, plan month, `startDate → endDate` (Space Mono),
    status pill tinted by state (live → success, planned → warning,
    ended → neutral), and a row-level Delete action.
  - Delete uses `window.confirm`, matching the Calendar page's
    pattern for V1.
- Tests (4 in `tests/Offers.test.tsx`): empty state renders, row
  renders with status pill + `500 SAR` budget annotation, create
  dialog fires `POST /offers` with the expected payload + closes on
  success, "New offer" CTA disables when there are no plans.
- Gates green: `typecheck`, `lint`, `test` (21/21 across 8 files).
  `/offers` serves HTTP 200 in dev.

## 2026-04-23 — Chunk 9d complete — Planning Wizard (7 steps)

- Domain + hooks:
  - `RecurringTemplate` type mirror and `useTemplates` (TanStack Query,
    5-minute stale time).
  - `useSubmitWizard` mutation — wraps `POST /plans/wizard` and
    invalidates the plans cache on success.
  - `useLocalStorageState` — tiny SSR-safe helper backing a
    `mf.wizard.draft.v1` key so users can close the tab and resume.
    The backend draft API (`PATCH /plans/:id/wizard-draft`) exists but
    isn't wired into the wizard flow yet — that endpoint requires an
    existing plan; localStorage keeps the UX simple until we design
    the promote-then-resume flow.
- `components/wizard/wizardState.ts` — single-source state shape +
  helpers (`defaultWizardState` next-month default, UTC-safe
  `lastDayOfMonth` / `isoDate` / `salaryWeekRange` / `monthWeeks`).
- One file per step: Step1Month, Step2Budget, Step3Templates (with
  live entry-count preview computed client-side using the same
  cadence rules as the backend applicator), Step4SalaryWeek
  (auto-suggested last-7-days range, toggle-on per optional offer),
  Step5Offers (repeatable inline offers), Step6ShopActivities
  (branches × weeks matrix with a type dropdown per cell),
  Step7Review (summary card + Save draft / Publish buttons).
- `StepNav` bar with Back / Skip / Next — Skip fires on every step
  per spec; Back hidden on step 1; Next hidden on step 7 since the
  review step owns its own action buttons.
- `PlanWizardPage` composes all steps, loads brands + Kayan Sweets
  branches + templates, builds the submit payload (promoting the
  optional salary offer into the `offers` array, filtering out
  incomplete rows), and on success clears the localStorage draft
  and navigates to `/calendar`.
- Added `New Plan` to the left-rail nav.
- `apiMock` helper extended with `apiPostMock` / `apiPatchMock` /
  `apiDeleteMock` so mutations are now testable too.
- Tests (4 new in `tests/PlanWizard.test.tsx`): renders step 1;
  walks all 7 steps via Next + Skip; resumes from localStorage on
  step 7 and `Publish` fires `POST /plans/wizard` with the expected
  payload + navigates to `/calendar`; Back button hidden on step 1,
  shown on 2+.
- Gates green: `typecheck`, `lint`, `test` (17/17 across 7 files).
  Dev server serves `/plans/new` with HTTP 200.

## 2026-04-23 — Chunk 9c complete — Calendar (month + week views)

- Domain: `CalendarEntry` type (mirrors API shape) + hooks for list /
  create / update / delete under `useCalendarEntries`.
- Entry-type color tokens in `constants/entryTypes.ts` — ten subtle
  tints, each with bg/border/fg. Yellow stays reserved for the app
  accent; chips never use it.
- UI primitives added: `Modal`, `Drawer`, and `Field` / shared input
  styles — all keyboard-dismissable (Escape) and overlay-click-to-close.
- `components/calendar/` layer:
  - `dateUtils.ts` — UTC-safe ISO day math (`monthGridDates`,
    `weekGridDates`, `startOfWeekIso`, `addDaysIso`, `todayIsoUtc`, …).
  - `MonthGrid.tsx` — 6×7 Sunday-start table; out-of-month cells are
    dimmed; today is marked with a yellow circular badge (the only
    yellow fill on the page).
  - `WeekGrid.tsx` — 1×7 wide view anchored to the week containing
    the calendar anchor.
  - `EntryChip.tsx` — colored chip per entry type, click stops
    propagation so it opens the detail drawer instead of the add
    dialog.
  - `EntryForm.tsx` — type-aware form (platform/script fields appear
    for video & story types; status appears only in edit mode).
  - `EntryDetailDrawer.tsx` — right-side drawer with entry metadata,
    task list (client-side filtered by `task.calendarEntryId`), and
    Edit/Delete actions.
- Calendar page wires Month/Week toggle, Prev/Today/Next nav, a brand
  filter (`All brands` by default), the add-entry modal when a cell is
  clicked, and the detail drawer when a chip is clicked. Shows a
  "No plan for this month yet" card (reusing the Today copy pattern)
  when the anchor month has no plan. Clicks on empty cells are
  suppressed when there's no plan so users can't create orphan entries.
- Delete uses a `window.confirm` for V1 — replaced with a proper
  confirmation modal in a later chunk if the UX demands it.
- Tests (4 new in `tests/Calendar.test.tsx`): title + grid render;
  clicking a day opens the Add-Entry dialog; chips render from the
  mocked `GET /plans/:id/entries` and clicking a chip opens the
  detail drawer; Week-view toggle swaps the grid.
- All gates green: `typecheck`, `lint`, `test` (13/13 across 6 files).

## 2026-04-23 — Chunk 9a + 9b complete — shell/nav + Today view

Shipped the first two sub-steps of the big frontend chunk. The rest of
Chunk 9 (9c–9i) land in subsequent passes.

### 9a — Shell, navigation, lazy-loaded routes

- `src/constants/routes.ts` extended with `CALENDAR`, `PLAN_NEW`,
  `OFFERS`, `SHOP_ACTIVITIES`, `BUDGET`, `TEMPLATES`, `SETTINGS`.
- `src/constants/nav.ts` — `PRIMARY_NAV` and `BREADCRUMB_LABELS` drive
  the sidebar and breadcrumb rendering from one source of truth.
- `components/layout/Sidebar.tsx` — left-rail NavLinks with yellow
  accent as the active-state cue (left border + subtle surface
  background). No yellow fill.
- `components/layout/Breadcrumbs.tsx` — walks the URL prefix-by-prefix
  and renders only segments with declared labels; hidden on Today.
- `components/layout/AppShell.tsx` rebuilt around `flex { Sidebar,
  column { header, breadcrumbs, main } }`.
- Routes in `App.tsx` are lazy-loaded (`React.lazy` + `Suspense` with
  a tiny `RouteFallback`) for Calendar, PlanWizard, Offers,
  ShopActivities, Budget, Templates, Settings; Today stays eagerly
  imported.
- Placeholder pages for 9c–9i that render a `<ComingSoon />` shell so
  navigation works end-to-end immediately.

### 9b — Today view (/)

- Replaces the old Home page. Greeting "HELLO, {FIRST NAME}" in Bebas
  Neue + the current long-format date underneath.
- Hooks added: `useTasks` / `useTasksToday`, `usePlans` /
  `usePlanForMonth`, `useBudgetDashboard` — all TanStack Query.
- `components/ui/Pill.tsx` — reusable soft-tint status pill (neutral /
  success / warning / error / accent). Uppercase Bebas Neue as per
  the locked design language.
- `components/today/TaskList.tsx` — rows with step label, assignee,
  due date (Space Mono), and a red `OVERDUE` pill when `dueDate <
  today` and the task isn't terminal.
- `components/today/BudgetSnapshot.tsx` — current-month spend with a
  yellow-accent progress bar showing `% of monthly ceiling`.
- `components/today/BrandBalance.tsx` — scorecard per visible brand.
  V1 note: FryBee always shows 0, `is_hidden` brands are filtered
  out entirely — matches the spec.
- Today page composes all three cards + grouped-by-assignee today
  tasks + 3-day lookahead with proper empty states and the
  "no plan for this month" fallback.
- All user-visible copy in `constants/copy.ts`; no inline hex colors,
  no inline route strings.

### Tests

- `Today.test.tsx` (2 cases): empty-state happy-path; overdue tasks
  + assignee grouping from mocked `/tasks/today` + `/tasks` +
  `/assignees`.
- `App.test.tsx` updated to stub the api client so Today's hooks
  don't fire real HTTP requests in jsdom.
- 9/9 tests passing across 5 files.

### Gates

`npm run typecheck`, `npm run lint`, `npm test` all green. `npm run
dev` serves `/`, `/calendar`, `/offers` (and the rest) with HTTP 200.

## 2026-04-23 — Chunk 3 complete — auth + reference data hooks

Frontend auth flow, protected routing, and TanStack Query reference-data
hooks.

- `@supabase/supabase-js` installed; env extended with `VITE_SUPABASE_URL`
  and `VITE_SUPABASE_ANON_KEY` (anon only — service role stays on the API).
- `src/lib/auth.ts` — Supabase client (auto-refresh on, session persisted
  under `mf.supabase.auth`) plus `signInWithPassword`, `signOut`,
  `getSession`, `onAuthStateChange`.
- `AuthProvider` in `src/contexts/AuthContext.tsx` hydrates from
  `getSession()` on mount, subscribes to `onAuthStateChange`, and syncs the
  access token into the axios client via `setAuthToken(session.access_token)`
  on every change — so the API interceptor always has a fresh bearer.
- `useAuth()` hook in `src/hooks/useAuth.ts`; throws outside the provider
  to catch misuse.
- `ProtectedRoute`: splash while `isLoading`, else redirect to `/login`
  preserving `state.from` for post-login return.
- `Login` page at `/login`: centered card on soft off-white
  (`--color-surface`), Bebas Neue wordmark + yellow accent underline,
  DM Sans form, yellow-bordered submit; "invalid login" is mapped to
  `ERRORS.UNAUTHORIZED.message`. Already-authenticated visits redirect to
  the home page (or `state.from`).
- `Home` page greets `HELLO, {FIRST NAME}` (derived from email local-part,
  upper-cased) with `Marketing Flow v{version}` beneath in muted DM Sans.
- `AppShell` gains a `Sign out` ghost button in the header when a user is
  signed in.
- Reference data hooks — `useBrands`, `useBranches({ brandId?, city? })`,
  `useAssignees` — all backed by TanStack Query with a 5-minute stale time
  and hitting `/brands`, `/branches`, `/assignees` via the shared `api`
  client (which already unwraps the envelope).
- Domain types (`Brand`, `Branch`, `Assignee`, `AuthenticatedUser`) live in
  `src/types/domain/`, mirroring the API side.
- All new user-facing strings in `src/constants/copy.ts`; no inline JSX
  copy.
- Tests (7/7 passing across 4 files): Login form renders, ProtectedRoute
  redirects when unauthenticated and renders content when authenticated,
  `<App />` happy paths for both states, `useBrands` fetches through the
  mocked api client and serves cached data on remount without re-fetching.
- `npm run dev` boots Vite on :5173; `/` and `/login` both return 200.

All gates green: `npm run typecheck`, `npm run lint`, `npm test` (7/7).

## 2026-04-23 — Chunk 0B complete

Frontend foundation + design system.

- Vite 5 + React 18 + TypeScript 5 (`strict`, `noUncheckedIndexedAccess`).
- `src/config/env.ts` is the only reader of `import.meta.env` — validated
  with Zod and frozen.
- Design tokens centralised in `src/constants/design.ts`; matching CSS
  variables live in `src/index.css`. Fonts loaded from Google Fonts in
  `index.html` (Bebas Neue, DM Sans, Space Mono).
- Yellow is treated as an accent only. `Button` variants use yellow borders
  and text, never fills.
- `src/lib/api.ts` — axios instance with baseURL from env, bearer-token
  interceptor, envelope unwrap, and a typed `ApiError` for failures.
- `src/lib/queryClient.ts` — TanStack Query client; does not retry on 4xx.
- `src/lib/logger.ts` — silent in `production` (except `error`) and `test`.
- Components: `AppShell` (wordmark + yellow underline + footer), `Button`
  (primary/secondary/ghost/destructive), `Card` (white + subtle shadow).
- Pages: `Home` (title + version from env), `NotFound`.
- Routing via `ROUTES.*` constants; user-facing copy via `ERRORS.*` +
  `PAGE_NOT_FOUND_*`.
- Vitest + React Testing Library: `tests/App.test.tsx` renders `<App />` and
  asserts the wordmark + title are present.
- Tooling: ESLint (`no-explicit-any` = error, `no-console` = warn),
  Prettier, `.gitignore` matching the API repo's exclusions, `.env.example`.
- Docs: `README.md`, `CLAUDE.md`.

No feature pages, auth flows, or live API calls yet — those land in later
chunks.
