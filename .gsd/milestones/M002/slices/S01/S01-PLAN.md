# M002/S01: Intake live-write truthfulness

**Goal:** Make the intake path truthful: anonymous submissions must persist through the real live Supabase write seam, return success only when the required live writes succeed, and fail visibly without silent production-path fallback.
**Demo:** From the actual intake entrypoint, a report submission either completes against live Supabase and reports live success, or surfaces an explicit failure state tied to the blocked live path; it never silently falls back to demo/local storage while appearing successful.

## Must-Haves

- Restore or materialize the actual frontend source needed to execute S01 inside this worktree before changing intake behavior.
- Rewrite the intake persistence contract so required live writes to `intake_reports`, `intake_report_confidential_contacts`, and `intake_report_evidence` determine success, not anonymous readback.
- Remove or explicitly gate silent demo/local fallback from the production intake submission path.
- Expose truthful intake failure/status signals that keep reporter-facing copy generic while giving operators actionable diagnostics.
- Add named rerunnable verification proving live-write success handling and visible live-path failure handling.

## Proof Level

- This slice proves: contract
- Real runtime required: yes
- Human/UAT required: yes

## Verification

- `cd front-end && pnpm run test:intake-live-write`
- `cd front-end && pnpm run build`
- `cd front-end && pnpm run verify:intake-live-supabase`
- Browser walkthrough of `/intake` showing: (1) live success only after a real Supabase-backed submission, and (2) explicit failure state when the live path is intentionally blocked or misconfigured

### Concrete verification targets locked by T01

- Service logic under test: `front-end/src/app/intake/data-access/intake.service.ts`
- Intake service spec entrypoint: `front-end/src/app/intake/data-access/intake.service.spec.ts`
- Intake UI flow spec entrypoint: `front-end/src/app/intake/intake-flow.spec.ts`
- Supabase readiness seam: `front-end/src/app/core/services/supabase.service.ts`
- Intake UI status seam: `front-end/src/app/intake/features/intake-page/intake-page.component.ts`
- Live verification script: `front-end/scripts/verify-intake-live-supabase.mjs`
- Named commands: `pnpm run test:intake-live-write`, `pnpm run build`, `pnpm run verify:intake-live-supabase`

## Observability / Diagnostics

- Runtime signals: structured intake submission status covering Supabase readiness, report insert phase, companion insert phase, fallback-disabled state, and final live success/failure result.
- Inspection surfaces: intake UI status/error state, operator-facing telemetry/log fields, live Supabase write tables, and the named verification command/script.
- Failure visibility: last blocking phase plus actionable operator diagnostic for config, policy, schema drift, or write failure; no silent demo/local recovery on the main path.
- Redaction constraints: reporter-facing copy stays generic; do not expose secrets, confidential contacts, evidence contents, or other sensitive report data in logs or UI diagnostics.

## Integration Closure

- Upstream surfaces consumed: `front-end/src/app/intake/data-access/intake.service.ts`, `front-end/src/app/core/services/supabase.service.ts`, intake UI files under `front-end/src/app/intake/...`, and `supabase/migrations/20260317_001_m001_core_tables.sql`.
- New wiring introduced in this slice: live-write-first intake submission contract, no-fallback production intake path, intake operator diagnostics, and named verification entrypoints for live-write truthfulness.
- What remains before the milestone is truly usable end-to-end: reviewer live reads/writes, public live reads, and the assembled intake → moderation → publication proof in later slices.

## Tasks

- [x] **T01: Restore the intake source surface and lock the slice verification contract** `est:45m`
  - Why: Execution cannot truthfully modify or verify the intake seam until the actual frontend source exists in this worktree and the slice has named verification targets tied to the real write tables.
  - Files: `front-end`, `.gsd/milestones/M002/slices/S01/S01-PLAN.md`, `.gsd/milestones/M002/slices/S01/tasks/T01-PLAN.md`, `supabase/migrations/20260317_001_m001_core_tables.sql`
  - Do: materialize the missing Angular source into this worktree without changing intended runtime behavior; confirm the real intake service/UI/test file paths; add the named intake verification entrypoints or placeholders the rest of the slice will fill; and document the exact command names and file targets executors will use. Keep the scope focused on making the code surface available and the verification contract explicit, not on changing intake truthfulness logic yet.
  - Verify: `find front-end/src/app -maxdepth 5 -type f | sort | sed -n '1,200p'` and confirm the plan-referenced intake files plus the named test/verification entrypoints exist on disk.
  - Done when: the worktree contains the real intake source tree and the slice has concrete file paths and command names for service tests, build verification, and live verification.
- [x] **T02: Make intake submission success depend on live write completion, not anonymous readback** `est:1.5h`
  - Why: R027 and the highest-risk part of R028 fail if the service still treats post-insert readback as the success gate rather than the actual required live writes.
  - Files: `front-end/src/app/intake/data-access/intake.service.ts`, related intake models/helpers under `front-end/src/app/intake/...`, `front-end/src/app/core/services/supabase.service.ts`, `front-end/src/app/intake/data-access/*.spec.ts` or equivalent intake test files
  - Do: inspect the restored intake service, replace any `insert().select().single()`-style success dependency with a write-first contract across `intake_reports`, `intake_report_confidential_contacts`, and `intake_report_evidence`, and preserve any needed identifier flow without requiring anonymous readback. Add focused tests for report insert success, companion insert completion, readback-denied-but-write-succeeded handling, and hard live-write failure.
  - Verify: `cd front-end && pnpm run test:intake-live-write`
  - Done when: the intake service reports success only after all required live writes succeed, no test still depends on anonymous post-write select to call the submission successful, and the named intake truthfulness test passes.
- [x] **T03: Remove production-path fallback and surface actionable live-path failure state in the intake UI** `est:1.5h`
  - Why: R028, R035, and R037 are not met until the main intake flow stops silently switching to demo/local storage and exposes truthful failure state for operators.
  - Files: `front-end/src/app/intake/data-access/intake.service.ts`, intake UI files under `front-end/src/app/intake/...`, `front-end/src/app/core/services/supabase.service.ts`, intake telemetry/status helpers, `front-end/package.json` or related command wiring for verification
  - Do: remove or explicitly gate demo/local fallback from the production intake path; thread structured live-status/failure data into the intake UI; keep reporter-facing failure copy generic while exposing actionable operator diagnostics; and add/update the rerunnable live verification command/script that proves both live success and visible blocked-live-path failure behavior.
  - Verify: `cd front-end && pnpm run test:intake-live-write && pnpm run build && pnpm run verify:intake-live-supabase`
  - Done when: the intake UI cannot report success through silent fallback, operators can identify the blocking live phase from the surfaced diagnostics, the build stays green, and the named live verification command is ready for S01 proof capture.

## Files Likely Touched

- `front-end/src/app/intake/data-access/intake.service.ts`
- `front-end/src/app/core/services/supabase.service.ts`
- `front-end/src/app/intake/...`
- `front-end/package.json`
- `supabase/migrations/20260317_001_m001_core_tables.sql`
- `.gsd/milestones/M002/slices/S01/tasks/T01-PLAN.md`
- `.gsd/milestones/M002/slices/S01/tasks/T02-PLAN.md`
- `.gsd/milestones/M002/slices/S01/tasks/T03-PLAN.md`
