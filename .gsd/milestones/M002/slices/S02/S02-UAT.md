# S02: Reviewer live-read surface — UAT

**Milestone:** M002
**Written:** 2026-03-18

## UAT Type

- UAT mode: artifact-driven
- Why this mode is sufficient: S02’s proof target is reviewer live-read truthfulness and blocked-read visibility, and the slice plan explicitly allows non-runtime verification through reviewer service/routed tests plus a green production build.

## Preconditions

- Worktree is at `C:\Users\fafv5\source\repos\justice-ledger`.
- Front-end dependencies are installed.
- The reviewer slice code from S02 is present.
- Run verification from the project root without changing directories:
  - `pnpm --dir front-end run test:reviewer-moderation`
  - `pnpm --dir front-end run build`
- For artifact inspection, reviewer observability code should exist in:
  - `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.ts`
  - `front-end/src/app/features/dashboard/pages/home/home.component.html`
  - `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`

## Smoke Test

Run `pnpm --dir front-end run test:reviewer-moderation`.

Expected: the Angular reviewer gate passes with 7/7 successful specs, proving the reviewer queue/detail surfaces still expose truthful live-read state and blocked-live-read failure state without silent demo/local fallback.

## Test Cases

### 1. Reviewer service reports successful live Supabase reads truthfully

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the suite includes `src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`.
3. Inspect the passing spec named `loads reviewer queue and detail from the live Supabase path with completed dependency phases and no silent fallback`.
4. **Expected:** the spec proves `loadQueue()` and `loadCase()` succeed through the Supabase read seam, telemetry reports `source: 'supabase'`, `liveReadStatus: 'success'`, `fallbackDisabled: true`, the full completed-phase chain is present, and no demo moderation storage is used.

### 2. Reviewer service exposes blocked live-read failures with dependency attribution

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the suite includes the passing service specs for:
   - missing reviewer config / missing Supabase client
   - dependency-blocked reviewer reads
3. Inspect the expectations in `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`.
4. **Expected:** blocked reads set `liveReadStatus: 'blocked'`, preserve `fallbackDisabled: true`, name the `blockingPhase`, preserve `completedPhases`, and keep diagnostics structural/redacted rather than leaking confidential contact content.

### 3. `/dashboard` visibly communicates live-source truth on success

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the passing routed spec `renders the authenticated reviewer queue with visible live-source truth indicators and navigates into case detail sections`.
3. Inspect `front-end/src/app/features/dashboard/pages/home/home.component.html`.
4. **Expected:** the queue route visibly renders:
   - `Lectura en vivo confirmada`
   - `Fuente: supabase`
   - fallback-disabled wording (`Deshabilitado para la ruta principal`)
   - the completed reviewer read phases
   - a structural diagnostic summary
   - queue content driven by reviewer cases rather than implied demo/local fallback.

### 4. `/dashboard/cases/:caseToken` visibly communicates live-source truth on success

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the same passing routed spec covers navigation into `/dashboard/cases/JL-CASE-0001`.
3. Inspect `front-end/src/app/features/dashboard/pages/case-detail/case-detail.html` equivalent rendered source via `case-detail.component.html`.
4. **Expected:** the detail route visibly renders:
   - `Caso leído desde Supabase`
   - `Fuente: supabase`
   - fallback-disabled wording
   - completed phases / last action / publication readiness observability
   - confidential contact and evidence only in the successful loaded-case branch.

### 5. Queue and detail routes stay truthful when live reads are blocked

1. Run `pnpm --dir front-end run test:reviewer-moderation`.
2. Confirm the passing routed spec `surfaces explicit blocked-live-read state on the queue and detail routes without implying demo fallback or leaking sensitive diagnostics`.
3. Inspect the blocked-read UI branches in:
   - `front-end/src/app/features/dashboard/pages/home/home.component.html`
   - `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html`
4. **Expected:** both routes visibly say the live read is blocked, show the source and `blockingPhase`, explicitly state that no demo/local fallback was shown, and do not render confidential contact details on the blocked branch.

### 6. Slice closure remains build-safe

1. Run `pnpm --dir front-end run build`.
2. Confirm the production build completes successfully.
3. Review any emitted messages.
4. **Expected:** the build passes. Warning-level budget noise may still appear, but there are no reviewer-slice compile or integration failures.

## Edge Cases

### Missing reviewer live-read dependencies

1. Review the blocked dependency assertions in `front-end/src/app/features/dashboard/data-access/reviewer-moderation.service.spec.ts`.
2. **Expected:** if `intake_report_companions`, `reviewer_moderation_records`, or another reviewer dependency fails, the service attributes the failure to that dependency phase instead of silently serving demo/local reviewer data.

### Detail route blocked before case content loads

1. Review the blocked-read branch in `front-end/src/app/features/dashboard/pages/case-detail/case-detail.component.html` and the routed failure spec.
2. **Expected:** the detail page still renders an observability card with `liveReadStatus`, `blockingPhase`, completed phases, and structural diagnostics even when no case content is available.

### Sensitive contact data on failure branches

1. Review the failure-path assertions in `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts`.
2. **Expected:** blocked-live-read UI does not expose reviewer-only contact details such as phone, email, safe-contact notes, or related confidential fields.

## Failure Signals

- `pnpm --dir front-end run test:reviewer-moderation` fails.
- The reviewer service no longer reports `fallbackDisabled: true` for the main reviewer read path.
- Queue/detail UI stops showing `Fuente: supabase`, completed phases, or blocking phase information.
- Reviewer routes imply success while the live read is actually blocked.
- Blocked-read UI reveals confidential contact fields.
- `pnpm --dir front-end run build` fails or introduces reviewer route compilation errors.

## Not Proven By This UAT

- A live authenticated reviewer session against the running app and real Supabase project.
- Reviewer moderation writes or publication-candidate persistence; those belong to S03.
- Public actor list/detail live-read behavior; that belongs to S04.
- The assembled intake → moderation → publication live loop proof; that belongs to S05.

## Notes for Tester

This slice is intentionally about truthfulness of reviewer reads, not end-to-end reviewer operations. If the fast reviewer gate and build both pass, the slice proves the reviewer UI no longer hides broken live reads behind silent demo/local behavior. Warning-level bundle/style budget messages from `ng build` are currently known and non-blocking for S02.