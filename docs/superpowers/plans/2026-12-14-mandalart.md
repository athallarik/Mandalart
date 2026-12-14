# Mandalart Progress Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A web app for tracking self-improvement with the Mandalart method. It covers daily logging, progressive-overload target suggestions, a 9x9 grid colored by consistency, and period archives. v1 is invite-only.

**Architecture:** A Vite + React SPA that talks directly to Supabase (Postgres + Auth). Row Level Security enforces data isolation. All scoring rules (achievement, consistency, streak, overload) live as pure, unit-tested functions in `src/domain/`. UI components never compute those rules themselves.

**Tech Stack:** Vite 8, React 19 (JavaScript + JSDoc), react-router, @supabase/supabase-js, @tanstack/react-query, Tailwind CSS v4, shadcn/ui-style primitives (Radix), motion (`motion/react`), Recharts, sonner, vite-plugin-pwa, Vitest + @testing-library/react.

**Spec:** `docs/superpowers/specs/2026-12-14-mandalart-design.md` (Indonesian). Section refs below (§) point to it.

## Global Constraints

- Project root: `D:\arik-react\mandalart` (existing Vite 8 + React 19 JS template). Build on it; do not switch to Next.js or TypeScript.
- UI language: Bahasa Indonesia, friendly tone. Never show guilt/"GAGAL" styling for missed days (§2 anti-goals).
- Default timezone `Asia/Jakarta`; every `log_date` / "today" is computed in `profiles.timezone`, never UTC.
- Dates in domain code are ISO strings `YYYY-MM-DD`.
- Targets never change without explicit user action. Accepting a suggestion sets `effective_from = tomorrow`.
- Frontend env only `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. No service key in client code.
- v1 invite-only: Supabase "Allow new users to sign up" = off. Users are added via dashboard Invite.
- Logging ±20 actions must take ≲30 s: autosave per change, no big save button.
- Editable log window: today + 6 previous days. Older is read-only.
- Design must not be "AI slop" (§11 definition). Design skills from §11 are part of done, not optional.
- Respect `prefers-reduced-motion` everywhere motion is used.
- Breakpoint: `md` = 768px (full 9x9 at ≥768, 3x3 zoom below).

## Review Focus

1. **Day boundary in WIB.** A log saved at 23:50 and at 00:10 Asia/Jakarta lands on two different `log_date`s, even when the device clock is UTC. Test in Task 2.
2. **Target change mid-day.** After a target is accepted today, today is still judged against the old target, and tomorrow against the new one. Test in Task 2 (`targetOn`) and Task 4.
3. **Double tap / fast edits on the log page.** Never creates two log rows for the same action+day. The last value wins. Test in Task 6 (upsert payload) plus the DB unique constraint in Task 5.
4. **Period ended but not archived.** The grid is read-only, logging is blocked, and the summary and "Arsipkan & mulai baru" are shown. The app never crashes or keeps logging. Test in Task 13.
5. **Another user's data.** User B can never read or write user A's mandalarts/actions/logs, even by guessing IDs. Verified by the RLS check script in Task 5.

---

## File Structure

```
src/
  domain/            pure rules, no React, no Supabase
    dates.js         timezone-aware today, ranges
    targets.js       targetOn()
    achievement.js   isAchieved(), consistency(), aggregate(), colorLevel()
    streak.js        activeDates(), streak()
    overload.js      stepFor(), suggestUp(), suggestDown(), evaluateSuggestion()
    summary.js       periodSummary()
    *.test.js
  lib/
    supabase.js      client singleton
    queryClient.js
  data/              Supabase access + mapping, one file per aggregate
    mappers.js       DB rows -> domain shapes (tested)
    mandalart.js     fetch/create/update/archive mandalart tree
    logs.js          fetch range, upsertLog
    suggestions.js   create/resolve suggestions, accept -> target change
    profile.js
    hooks.js         TanStack Query hooks wrapping the above
  design/            tokens.css, DESIGN.md lives at repo root
  components/ui/     primitives (Button, Input, Dialog, Sheet, Stepper, ...)
  features/
    auth/            LoginPage, RequireAuth, InviteOnlyNotice
    wizard/          CreateMandalartWizard + steps
    grid/            MandalartGrid, GridCell, AspectBlock, MobileGrid, GridHeader
    log/             DailyLogPage, LogRow (numeric/boolean/milestone), DatePicker
    action/          ActionDetailPage, StepChart, SuggestionCard, EditActionDialog
    archive/         PeriodSummary, ArchiveListPage, ArchiveViewPage
    settings/        SettingsPage
  App.jsx            routes
supabase/migrations/ SQL
scripts/rls-check.mjs
vercel.json, .env.example, DESIGN.md, README.md
```

---

### Task 1: Scaffold, tooling, repo

**Files:**
- Modify: `package.json`, `vite.config.js`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `index.html` (lang="id", title "Mandalart")
- Delete: `src/App.css`, `src/assets/*` template files
- Create: `.env.example`, `vercel.json`, `src/lib/supabase.js`, `src/lib/queryClient.js`, `src/domain/smoke.test.js`

**Interfaces:**
- Produces: `supabase` (default export of `src/lib/supabase.js`), `queryClient`, alias `@/` → `src/`, `npm test` runs Vitest.

- [ ] **Step 1:** `git init`, add `.env*` (except `.env.example`) to `.gitignore`, initial commit of the template as-is.
- [ ] **Step 2:** Install: `npm i react-router @supabase/supabase-js @tanstack/react-query motion recharts sonner clsx tailwind-merge @radix-ui/react-dialog @radix-ui/react-popover @radix-ui/react-tooltip` and `npm i -D tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom vite-plugin-pwa`.
- [ ] **Step 3:** Configure `vite.config.js`: react + tailwind plugins, `resolve.alias['@']`, `test: { environment: 'jsdom', setupFiles: 'src/test/setup.js' }`. Add `"test": "vitest run"`, `"test:watch": "vitest"`.
- [ ] **Step 4:** Write `src/domain/smoke.test.js` with `expect(1+1).toBe(2)`. Run `npm test`. Expected: 1 passed.
- [ ] **Step 5:** `.env.example` with the two `VITE_` vars. `vercel.json`: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`. `supabase.js` throws a clear Indonesian error if the env vars are missing.
- [ ] **Step 6:** `App.jsx` renders a placeholder route tree (`/`, `/login`). Run `npm run build`. Expected: success.
- [ ] **Step 7:** Commit `chore: scaffold tooling`.

---

### Task 2: Domain — dates, targets, achievement, consistency (§8.1, §8.2)

**Files:**
- Create: `src/domain/dates.js`, `src/domain/targets.js`, `src/domain/achievement.js`, matching `*.test.js`

**Interfaces:**
- Produces:
  - `todayInTz(tz: string, now?: Date): string`
  - `addDays(date: string, n: number): string`
  - `daysInRange(from: string, to: string): string[]` (inclusive, ascending; `[]` if from > to)
  - `targetOn(history: {target:number, effectiveFrom:string}[], date: string): number|null` (latest entry with effectiveFrom ≤ date)
  - Domain `Action` shape (used by all later tasks): `{ id, aspectId, position, title, type:'numeric'|'boolean'|'milestone', unit, currentTarget, targetHistory, createdOn:string, completedOn:string|null, removedOn:string|null }`
  - Domain `Log` shape: `{ actionId, date, value:number|null, done:boolean|null }`
  - `isAchieved(action: Action, log: Log|undefined, date: string): boolean`
  - `consistency(action: Action, logsByDate: Map<string, Log>, opts: {from:string, to:string, today:string}): number|null` (0..1, `null` = no counted days)
  - `aggregate(values: (number|null)[]): number|null` (mean of non-null)
  - `colorLevel(pct: number|null): 0|1|2|3|4` (null→0, <0.40→1, <0.70→2, <0.90→3, ≥0.90→4; pct 0 → 1)

- [ ] **Step 1: Write failing tests**
  - `todayInTz('Asia/Jakarta', new Date('2026-12-14T16:50:00Z'))` → `'2026-12-14'`; `...T17:10:00Z` → `'2026-12-15'` (Review Focus 1).
  - `targetOn([{target:10,effectiveFrom:'2026-12-01'},{target:12,effectiveFrom:'2026-12-15'}], '2026-12-14')` → 10; `'2026-12-15'` → 12; `'2026-11-30'` → null (Review Focus 2).
  - numeric: value 12 vs target 12 → true; 11 → false; no log → false. boolean: `done:true` → true.
  - consistency window 2026-12-08..2026-12-14, today 2026-12-14, action created 2026-12-01: achieved on 5 past days, today not logged → `5/6`. Today achieved → `6/7`. Today logged but below target → `5/6` (today counts only once achieved).
  - action created 2026-12-12, window as above, achieved 12 & 13, today not logged → `2/2`.
  - action created after `to` → `null`.
  - milestone: `completedOn` set → 1; unset → 0.
  - `aggregate([0.5, null, 1])` → 0.75; `aggregate([null])` → null.
  - `colorLevel` boundary cases: null→0, 0→1, 0.39→1, 0.4→2, 0.69→2, 0.7→3, 0.89→3, 0.9→4, 1→4.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (functions undefined).
- [ ] **Step 3:** Implement. `todayInTz` uses `Intl.DateTimeFormat('en-CA', {timeZone})`. Counted days = days in `[max(from, createdOn), min(to, removedOn ?? to)]`. Today (=`opts.today`) counts only if achieved.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit `feat(domain): achievement and consistency`.

---

### Task 3: Domain — streak (§8.3)

**Files:** Create `src/domain/streak.js`, `src/domain/streak.test.js`

**Interfaces:**
- Consumes: `Log`, `Action`, `addDays`
- Produces: `activeDates(logs: Log[], actions: Action[]): Set<string>` (date with value>0, done true, or a milestone `completedOn`); `streak(active: Set<string>, today: string): number`

- [ ] **Step 1: Failing tests:** active {12,13,14} today 14 → 3. Active {12,13}, today 14 (not yet logged) → 2. Active {11,12}, today 14 → 0. A log with value 0 or done false is not active. Milestone completedOn 13 counts.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement: start at today if active, else at yesterday; count back.
- [ ] **Step 4:** Run. Expected PASS.
- [ ] **Step 5:** Commit `feat(domain): streak`.

---

### Task 4: Domain — progressive overload (§8.4)

**Files:** Create `src/domain/overload.js`, `src/domain/overload.test.js`

**Interfaces:**
- Consumes: `isAchieved`, `targetOn`, `addDays`, `Action`, `Log`
- Produces:
  - `stepFor(target: number): number` (<10 → 0.5; <20 → 1; ≤100 → 5; >100 → 10)
  - `suggestUp(target: number): number`
  - `suggestDown(target: number): number|null`
  - `evaluateSuggestion(action: Action, logsByDate: Map<string,Log>, ctx: {today:string, lastTargetChangeOn:string|null, lastDismissedOn:string|null, hasPending:boolean}): {kind:'up'|'down', from:number, to:number}|null`

- [ ] **Step 1: Failing tests** (values from spec):
  - `suggestUp`: 2→2.5, 10→12, 12→14, 20→25, 100→115, 150→180, 0.5→1.
  - `suggestDown`: 10→8.5, 20→15, 1→0.5, 0.5→null.
  - Up: past 7 days (today excluded) with 5 achieved, action age ≥7, no target change or dismissal in the last 7 days → `{kind:'up', from:10, to:12}`. 4 achieved → null.
  - Down: last 3 past days not achieved (incl. no log) → `{kind:'down', ...}`. Only 2 → null.
  - Today unlogged never triggers down (Review Focus / §8.4).
  - Action age 6 days → null. `lastDismissedOn` = 3 days ago → null. `hasPending` → null. Non-numeric → null.
  - When both qualify (impossible by construction), up wins. Document this with a test that 5-of-7 plus 3-misses can't co-occur.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement `suggestUp`:
  ```js
  const s = stepFor(t);
  const up = Math.ceil((t * 1.15) / s) * s;
  const max = Math.floor((t * 1.25) / s) * s;
  const min = t + s;
  return round2(Math.max(min, Math.min(up, max)));
  ```
  `suggestDown`: `down = floor(t*0.85/s)*s`, capped at `t - s`. Return null if < 0.5. Round to 2 decimals to avoid float noise.
- [ ] **Step 4:** Run. Expected PASS.
- [ ] **Step 5:** Commit `feat(domain): progressive overload`.

---

### Task 5: Database schema, RLS, functions

**Files:**
- Create: `supabase/migrations/0001_schema.sql`, `supabase/migrations/0002_rls.sql`, `supabase/migrations/0003_functions.sql`, `scripts/rls-check.mjs`

**Interfaces:**
- Produces: tables exactly as spec §6 (`profiles, mandalarts, aspects, actions, target_history, logs, suggestions`); denormalized `user_id` on **every** table (simplifies RLS; set via default `auth.uid()`); RPCs:
  - `create_action(p_aspect_id uuid, p_position int, p_title text, p_type text, p_unit text, p_target numeric) returns actions` (inserts action + initial target_history in one transaction; raises if numeric without target)
  - `set_target(p_action_id uuid, p_target numeric, p_reason text, p_effective_from date) returns void`
  - `archive_mandalart(p_id uuid) returns void`
  - `delete_account() returns void` (`security definer`, deletes the caller's rows and `auth.users` row)

- [ ] **Step 1: USER ACTION.** Create a Supabase project (free), disable "Allow new users to sign up", enable the Email + Google providers, and paste the URL + anon key into `.env.local`. Also create two test users via Invite, with credentials in `.env.test.local` (gitignored).
- [ ] **Step 2:** Write `0001_schema.sql`: tables, checks, `unique(action_id, log_date)`, partial unique `mandalarts(user_id) where status='active'`, `unique(aspect_id, position) where removed_at is null`, trigger creating `profiles` on `auth.users` insert.
- [ ] **Step 3:** Write `0002_rls.sql`: enable RLS on all tables; policies `using (user_id = auth.uid()) with check (user_id = auth.uid())` for select/insert/update/delete.
- [ ] **Step 4:** Write `0003_functions.sql` with the four RPCs. Every RPC verifies ownership via `auth.uid()`.
- [ ] **Step 5:** Apply via Supabase SQL editor or `npx supabase db push`. Expected: no errors.
- [ ] **Step 6:** Write `scripts/rls-check.mjs`: sign in as A, create a mandalart; sign in as B, select by A's id → 0 rows, update → 0 rows affected, insert log on A's action → error. Run `node scripts/rls-check.mjs`. Expected: prints `RLS OK` (Review Focus 5).
- [ ] **Step 7:** Commit `feat(db): schema, rls, rpc`.

---

### Task 6: Data layer and hooks

**Files:**
- Create: `src/data/mappers.js`, `src/data/mappers.test.js`, `src/data/mandalart.js`, `src/data/logs.js`, `src/data/logs.test.js`, `src/data/suggestions.js`, `src/data/profile.js`, `src/data/hooks.js`

**Interfaces:**
- Consumes: `supabase`, domain shapes from Task 2, RPCs from Task 5
- Produces:
  - `toAction(row, targetRows): Action`, `toLog(row): Log`, `toMandalartTree(rows): {id, goal, periodStart, periodEnd, status, aspects: {id, position, title, actions: Action[]}[]}` (always 8 aspect slots, each with 8 action slots, `null` for empty)
  - `buildLogUpsert(actionId, date, patch: {value?, done?}): object` (payload with `onConflict: 'action_id,log_date'`)
  - Hooks: `useProfile()`, `useActiveMandalart()`, `useMandalart(id)`, `useArchivedMandalarts()`, `useLogs(mandalartId, from, to)`, `useUpsertLog()` (optimistic, debounced 400 ms per action+date, last write wins), `useSuggestions(mandalartId)`, `useResolveSuggestion()`, `useCreateMandalart()`, `useSaveAspect()`, `useCreateAction()`, `useUpdateAction()`, `useRemoveAction()`, `useSetTarget()`, `useArchiveMandalart()`
  - `ensureSuggestions(tree, logsByAction, ctx)`: runs `evaluateSuggestion` per numeric action and inserts the missing pending rows (called after log save and on app open)

- [ ] **Step 1: Failing tests:** `toMandalartTree` with 2 aspects and 3 actions returns 8 aspect slots, the right positions filled, and the rest `null`. `toAction` maps `created_at` timestamps to `createdOn` in the profile tz. `buildLogUpsert` for 3 rapid patches produces the same conflict key (Review Focus 3).
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement mappers, data functions, hooks. Timezone-sensitive mapping takes `tz` as a parameter.
- [ ] **Step 4:** Run. Expected PASS.
- [ ] **Step 5:** Commit `feat(data): supabase data layer`.

---

### Task 7: Design direction and design system

**Files:**
- Create: `DESIGN.md`, `PRODUCT.md`, `src/design/tokens.css`, `src/components/ui/*` (Button, IconButton, Input, NumberStepper, Toggle, Dialog, Sheet, Tooltip, Popover, Card, Badge, Skeleton, Toaster wrapper)
- Modify: `src/index.css`

**Interfaces:**
- Produces: CSS variables for the 5 consistency levels `--level-0..4` (light + dark), type scale, spacing, radius, motion durations/easings (`--ease-out`, `--dur-fast/base/slow`). The UI primitives above are used by every feature task.

- [ ] **Step 1:** Run skill `ui-ux-pro-max` (product: personal habit/self-improvement tracker, Operate mode, Indonesian) to pick style, palette, and font pairing. Record the rationale.
- [ ] **Step 2:** Run `impeccable init` (writes `PRODUCT.md`), `impeccable shape`, and `impeccable document` (writes `DESIGN.md`). Apply `frontend-design` and `design-taste-frontend` (if available) for the aesthetic POV. Grid Mandalart = the signature visual. The §11 anti-slop list must appear in `DESIGN.md` as hard rules.
- [ ] **Step 3:** Use `design-system` to produce the three-layer tokens in `tokens.css`. The `--level-*` ramp must pass WCAG AA for text on every level.
- [ ] **Step 4:** Build primitives with `ui-styling` + `emil-design-eng` guidance (press states, focus rings, popover origin). Toasts via `sonner` per `ask-sonner`.
- [ ] **Step 5:** Add a temporary `/dev/ui` route showing all primitives and the level ramp. Run `impeccable critique` on it and fix to a score ≥ the skill's "ship" bar.
- [ ] **Step 6:** Commit `feat(design): design system and primitives`.

---

### Task 8: Auth, routing, layout, settings

**Files:**
- Create: `src/features/auth/LoginPage.jsx`, `src/features/auth/RequireAuth.jsx`, `src/features/auth/InviteOnlyNotice.jsx`, `src/features/settings/SettingsPage.jsx`, `src/components/AppShell.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `supabase`, `useProfile`, primitives
- Produces: routes `/login`, `/` (home), `/catat`, `/aksi/:id`, `/arsip`, `/arsip/:id`, `/buat`, `/pengaturan`. All except `/login` are wrapped in `RequireAuth`. `/` redirects to `/buat` when there is no active mandalart.

- [ ] **Step 1: Failing test** (`RequireAuth.test.jsx`): with no session it renders a redirect to `/login`. With a session it renders the children.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement. Login has magic-link email input + "Masuk dengan Google". Supabase's "Signups not allowed" error maps to `InviteOnlyNotice` ("Web ini masih tertutup, minta undangan ke pemilik"). Settings: name, timezone select (IANA list, default Asia/Jakarta), logout, delete account (confirm by typing `HAPUS`).
- [ ] **Step 4:** Run tests. Expected PASS. Manual: invited user can log in, uninvited email sees the notice.
- [ ] **Step 5:** Commit `feat(auth): login, routing, settings`.

---

### Task 9: Create-mandalart wizard (§7.2)

**Files:** Create `src/features/wizard/CreateMandalartWizard.jsx`, `StepGoal.jsx`, `StepPeriod.jsx`, `StepAspects.jsx`, `StepActions.jsx`, `wizardValidation.js`, `wizardValidation.test.js`

**Interfaces:**
- Consumes: `useCreateMandalart`, `useSaveAspect`, `useCreateAction`, primitives
- Produces: `validateActionDraft(draft): string|null` (Indonesian error or null); `periodEnd(start: string, preset: '3m'|'6m'|'1y', custom?: string): string`; wizard accepts optional `copyFrom` tree (used by Task 13).

- [ ] **Step 1: Failing tests:** numeric without target → `'Isi target awal untuk aksi angka'`. Numeric target 0 → error. Boolean without target → null. `periodEnd('2026-12-14','1y')` → `'2027-12-13'`, `'3m'` → `'2027-03-13'`.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement the 4 steps. Goal is required, period defaults to 1y from today, aspects and actions are optional/skippable. Draft is kept in component state until "Mulai" creates everything. Default action type numeric. Units offered as suggestions (menit, km, halaman, kali) plus free text.
- [ ] **Step 4:** Run tests. Expected PASS. Manual: create a mandalart with 2 aspects / 3 actions, land on `/`.
- [ ] **Step 5:** Commit `feat(wizard): create mandalart`.

---

### Task 10: Home grid (§7.3)

**Files:** Create `src/features/grid/MandalartGrid.jsx`, `GridCell.jsx`, `AspectBlock.jsx`, `MobileGrid.jsx`, `GridHeader.jsx`, `AspectSummarySheet.jsx`, `gridModel.js`, `gridModel.test.js`

**Interfaces:**
- Consumes: `useActiveMandalart`, `useLogs`, `useSuggestions`, `consistency`, `aggregate`, `colorLevel`, `streak`, `activeDates`, `todayInTz`
- Produces: `buildGridModel(tree, logsByAction, {today, from, to}): {goal:{level,pct}, aspects:[{slot, title|null, level, pct, actions:[{slot, action|null, level, pct, hasSuggestion}]}]}` (8×8, stable slot order matching the 9x9 layout).

- [ ] **Step 1: Failing tests:** tree with empty slots → empty cells are `action:null, level:0`. Aspect pct = aggregate of its actions. Goal pct = aggregate of non-empty aspects. Pending suggestion flags `hasSuggestion`.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement. Desktop ≥768px: full 9x9 (center block = goal + aspects, outer blocks = aspect center + 8 actions). Mobile: 3x3 core; tapping an aspect zooms to its 3x3 with a shared-layout transition (`choreograph`, `animate`) and swipe between aspects (`gestures`). Empty cell = "+ Tambah aksi" opening an inline create dialog. Header: goal, days left, streak. Sticky "Catat hari ini" FAB. A banner above the grid lists pending suggestions.
- [ ] **Step 4:** Run tests. Expected PASS. Manual at 375px and 1280px.
- [ ] **Step 5:** Commit `feat(grid): home mandalart grid`.

---

### Task 11: Daily log (§7.4)

**Files:** Create `src/features/log/DailyLogPage.jsx`, `LogRow.jsx`, `LogDatePicker.jsx`, `logModel.js`, `logModel.test.js`

**Interfaces:**
- Consumes: `useUpsertLog`, `useLogs`, `useUpdateAction` (milestone complete/undo), `ensureSuggestions`, `isAchieved`, `todayInTz`, `addDays`
- Produces: `editableDates(today: string): string[]` (today + 6 back, descending); `isEditable(date, today): boolean`; `dailyTally(tree, logsByAction, date): {achieved:number, total:number}`

- [ ] **Step 1: Failing tests:** `editableDates('2026-12-14')` length 7, first `'2026-12-14'`, last `'2026-12-08'`. `isEditable('2026-12-07','2026-12-14')` false, `isEditable('2026-12-15','2026-12-14')` false. Tally excludes completed milestones and removed actions.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement. Group by aspect, ordered by position. Numeric row: NumberStepper with ±1/±5, target shown, achieved state styled subtly. Boolean: single-tap toggle. Milestone: "Selesai" with confirm + undo toast. Autosave optimistic. Past dates outside the window render read-only. Footer "x dari y aksi tercapai hari ini". Achievement feedback is a small celebratory motion, reduced-motion safe.
- [ ] **Step 4:** Run tests. Expected PASS. Manual: log 20 actions in ≲30 s on a phone viewport.
- [ ] **Step 5:** Commit `feat(log): daily logging`.

---

### Task 12: Action detail, chart, suggestions (§7.5)

**Files:** Create `src/features/action/ActionDetailPage.jsx`, `StepChart.jsx`, `SuggestionCard.jsx`, `EditActionDialog.jsx`, `chartModel.js`, `chartModel.test.js`

**Interfaces:**
- Consumes: `useMandalart`, `useLogs`, `useSetTarget`, `useResolveSuggestion`, `useUpdateAction`, `useRemoveAction`, `consistency`, `targetOn`, `addDays`
- Produces: `buildChartSeries(action, logsByDate, from, to): {date, target:number|null, actual:number|null}[]`; `targetGrowth(action): {from:number, to:number, pct:number}`

- [ ] **Step 1: Failing tests:** series over 5 days with a target change on day 3 → target column steps 10,10,12,12,12. Missing logs → `actual:null`. `targetGrowth` 10→15 → pct 0.5.
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement. Recharts step line for target + dots for actual. Range toggle 30 hari / seluruh periode. Stats: 7-day %, 30-day %, target growth. SuggestionCard: up uses "Udah konsisten nih. Naikin target ke {to} {unit}?", down uses "Biar kebiasaannya nggak putus, turunin dikit ke {to} {unit}?", buttons **Naikin/Turunin** and **Nanti**. Accept calls `set_target(..., effective_from = addDays(today,1))`. Edit: title/unit, manual target (reason `manual`, effective tomorrow). Type change is disabled when logs exist, with an explanation. Delete is a soft delete with confirm.
- [ ] **Step 4:** Run tests. Expected PASS.
- [ ] **Step 5:** Commit `feat(action): detail, chart, suggestions`.

---

### Task 13: Period end, summary, archive (§7.6)

**Files:** Create `src/domain/summary.js`, `src/domain/summary.test.js`, `src/features/archive/PeriodSummary.jsx`, `ArchiveListPage.jsx`, `ArchiveViewPage.jsx`
- Modify: `src/features/grid/MandalartGrid.jsx` (read-only mode), `src/features/log/DailyLogPage.jsx` (blocked when ended)

**Interfaces:**
- Consumes: `consistency`, `aggregate`, `activeDates`, `streak`, `targetGrowth`, `useArchiveMandalart`, wizard `copyFrom`
- Produces: `isPeriodOver(mandalart, today): boolean`; `periodSummary(tree, logsByAction, {periodStart, periodEnd, archivedOn}): {bestAspect, worstAspect, topGrowth:[{action, pct}], daysLogged:number, longestStreak:number}` (whole-period window per §8.2)

- [ ] **Step 1: Failing tests:** `isPeriodOver({periodEnd:'2026-12-13'}, '2026-12-14')` true, same day false. Summary over a fixture: best/worst aspect correct, topGrowth sorted desc, longestStreak computed across the period (not ending today).
- [ ] **Step 2:** Run. Expected FAIL.
- [ ] **Step 3:** Implement. When the period is over, the grid is read-only, `/catat` shows "Periode sudah selesai" with a link to the summary, and **Arsipkan & mulai baru** archives the mandalart and opens the wizard with "Salin struktur" (last targets become initial) or "Mulai kosong". Early archive goes through a confirm dialog. Archive list → read-only grid using whole-period colors + summary (Review Focus 4).
- [ ] **Step 4:** Run tests. Expected PASS.
- [ ] **Step 5:** Commit `feat(archive): period summary and archive`.

---

### Task 14: PWA and mobile feel

**Files:** Modify `vite.config.js`, `index.html`; Create `public/icons/*`, `public/manifest` via plugin config

- [ ] **Step 1:** Configure `vite-plugin-pwa` (`registerType: 'autoUpdate'`, name "Mandalart", `lang: 'id'`, `display: 'standalone'`, theme colors from tokens, 192/512 maskable icons drawn to match DESIGN.md).
- [ ] **Step 2:** Apply the `mobile-native` checklist: viewport-fit cover + safe areas, input font ≥16px, no tap highlight flash, `touch-action` on the grid, `100dvh`, status bar color.
- [ ] **Step 3:** `npm run build && npm run preview`. Lighthouse PWA "installable" passes.
- [ ] **Step 4:** Commit `feat(pwa): installable app and mobile polish`.

---

### Task 15: Quality pass (design is part of done)

- [ ] **Step 1:** `break-ui` on grid, log, and detail: 80-char action titles, all 64 empty, 9999 values, emoji, decimals. Fix each break.
- [ ] **Step 2:** `fix-layout-shift` on all routes at mobile + desktop.
- [ ] **Step 3:** `review-animations` → `remove-animations` for anything unneeded, `interrupt-ui` on grid zoom/sheets, `animation-performance` check.
- [ ] **Step 4:** `design:accessibility-review` to WCAG 2.1 AA (focus order on grid, keyboard log entry, contrast of all `--level-*`).
- [ ] **Step 5:** `design:ux-copy` pass on all Indonesian strings (friendly, no guilt).
- [ ] **Step 6:** `impeccable critique` + `audit` + `polish` + `harden` on every route. Re-check against the §11 anti-slop list in `DESIGN.md`.
- [ ] **Step 7:** `npm test && npm run lint && npm run build`. Expected: all green.
- [ ] **Step 8:** Commit `chore: quality pass`.

---

### Task 16: README and deploy readiness (§10)

**Files:** Modify `README.md`

- [ ] **Step 1:** README in Indonesian: create the Supabase project, run migrations, disable signups, invite users, fill `.env.local`, `npm run dev`, `npm test`, deploy to Vercel (import repo, set the 2 env vars, add the Vercel domain to Supabase Auth redirect URLs and the Google OAuth origins), and a note about the free-tier pause after 7 days idle.
- [ ] **Step 2:** Commit `docs: setup and deploy guide`.
