# M002/S01 — Research

**Date:** 2026-03-18

## Summary

S01 owns R027, R028, R035, and R037, and supports later milestone proof in R038. The slice is about one narrow but high-risk seam: anonymous intake must write to the live Supabase project truthfully, and the product must stop reporting success when the real live path is blocked. The milestone context already identifies the known failure mode: a write can succeed while a chained readback like `.insert(...).select(...).single()` fails under stricter RLS, creating ambiguous or false-negative/false-positive submission behavior depending on how the service handles fallback.

The strongest implementation direction is to treat intake persistence as a write-first contract, not a write-then-readback proof. The repo-side schema confirms the intended live write seam is split across `public.intake_reports`, `public.intake_report_confidential_contacts`, and `public.intake_report_evidence`, with reviewer-only reads later composed through `public.intake_report_companions`. That means S01 should prove anonymous insertability into the write tables directly, return success from the write path itself, and surface explicit live-path failure telemetry when any required insert is blocked. Silent demo/local fallback on this main intake loop is directly banned by D009 and R042.

There is one important repository constraint for the planner: this M002 worktree does not currently contain the expected Angular application source files named in milestone context (`front-end/src/app/...`). Only `.gsd` metadata and the Supabase migration file are present here. So the planner should split execution into: (1) materialize or restore the actual frontend source into this worktree, then (2) implement the intake truthfulness changes against the existing service/UI seams referenced in milestone context. Research can still identify the intended seams and proof order from milestone context, requirements, decisions, and the live schema.

## Recommendation

Plan S01 around a strict live-write contract with no production-path fallback:

1. **Fix the intake persistence contract first**
   - Use the three write tables as the authoritative success boundary.
   - Do not require anonymous post-insert row readback to decide whether submission succeeded.
   - If the app currently chains `insert().select().single()`, replace that success criterion with direct write confirmation from insert responses or a purpose-built RLS-safe confirmation seam.

2. **Remove silent demo/local fallback on the main intake path second**
   - Intake should either use live Supabase or fail visibly.
   - Local/demo accommodations, if still needed, must be explicit opt-in dev/test modes, not an automatic recovery path for a broken live write.

3. **Add truthful failure/status signaling third**
   - Reporter-facing messaging should stay generic per D011.
   - Operator-facing telemetry should clearly distinguish Supabase unconfigured, table insert failure, companion insert failure, and readback/policy mismatch if any optional confirmation step remains.

4. **Only after the contract is truthful, wire verification**
   - Add named rerunnable checks proving successful anonymous live writes and visible failure when the live path is blocked.

Why this approach: S01 is the foundation for every downstream slice. If intake success is still inferred from a fragile readback or masked by demo fallback, S02-S05 inherit false confidence. The migration file already shows the normalized table split and reviewer companion view shape, so the safest path is to preserve that design and make the intake service honest about which part of the live transaction actually succeeded.

## Implementation Landscape

### Key Files

- `.gsd/milestones/M002/M002-CONTEXT.md` — identifies the intended intake seam and already documents the key bug class: insert success followed by readback failure from stricter RLS.
- `.gsd/DECISIONS.md` — D009 forbids silent demo/local fallback on the main loop; D010 requires rerunnable proof; D011 requires generic public messaging with actionable operator diagnostics.
- `.gsd/REQUIREMENTS.md` — S01-owned requirements are R027, R028, R035, and R037.
- `supabase/migrations/20260317_001_m001_core_tables.sql` — authoritative repo-side schema for this slice. Confirms the live intake write path is split across:
  - `public.intake_reports`
  - `public.intake_report_confidential_contacts`
  - `public.intake_report_evidence`
  and that reviewer reads later depend on `public.intake_report_companions`.
- `front-end/src/app/intake/data-access/intake.service.ts` — not present in this worktree, but milestone context names it as the primary service seam to change. Planner should treat this as the main execution target once source is materialized.
- `front-end/src/app/core/services/supabase.service.ts` — not present in this worktree, but milestone context identifies it as the Supabase readiness/configuration seam used by the app.
- Intake UI files under `front-end/src/app/intake/...` — not present in this worktree, but they will need truthful status/error handling updates once the service contract changes.

### Build Order

1. **Restore/materialize the frontend source into this worktree**
   - No file-level execution planning inside `front-end/src/app` is trustworthy until the actual source tree exists here.
   - Confirm the specific intake service implementation before assigning code tasks.

2. **Inspect and rewrite the success criterion in `intake.service.ts` first**
   - Prove whether the current code uses chained insert+select readback.
   - Make write success depend on the required insert operations, not anonymous readback.
   - This is the highest-risk logic and unblocks all later UI/status work.

3. **Remove or gate demo/local fallback on the production intake path**
   - Search for demo/local branches in the intake service and any shared storage/config helpers.
   - Convert them into explicit non-production/testing paths or delete them from the main intake submission flow.

4. **Add/operator-align telemetry and status mapping**
   - Ensure the service returns enough structured state for UI/operator surfaces to distinguish live success, live failure, and configuration failure.
   - Keep reporter-facing text generic while preserving actionable diagnostics for operators.

5. **Update intake UI to reflect truthful outcomes**
   - Success only on real live write success.
   - No “success” state when the service has fallen back or when a required write failed.
   - Show explicit failure state when live Supabase is unavailable or blocked.

6. **Finish with named verification artifacts**
   - Add focused service tests for insert success/failure/readback mismatch handling.
   - Add a rerunnable live verification command or scripted check for anonymous intake against the real Supabase project.

### Verification Approach

- **Schema/contract inspection first**
  - Confirm the intended write tables remain `intake_reports`, `intake_report_confidential_contacts`, and `intake_report_evidence`.
  - Confirm no new schema work is needed unless execution finds an actual RLS/policy mismatch.

- **Service-level proof after source is restored**
  - Add or update a focused intake service test covering:
    - primary report insert succeeds
    - optional/companion inserts succeed
    - insert succeeds but readback is denied
    - live Supabase failure does not fall back silently
  - Success should be tied to the write contract, not a post-write anonymous select.

- **Build/regression proof**
  - Run the frontend build and the intake-focused test command(s) once the source tree is present.
  - Keep any existing intake-flow regression green if present.

- **Live verification for this slice**
  - Submit one anonymous intake against the configured live Supabase project.
  - Verify the created row(s) exist in the live write tables.
  - Then simulate or reproduce a blocked live-path condition and confirm the app shows explicit failure instead of succeeding on demo/local fallback.
  - Capture the exact rerunnable command/test names because D010 requires named proof, not ad hoc inspection.

## Constraints

- This worktree currently lacks the actual `front-end/src/app/...` files referenced by milestone context, so execution planning must begin with source restoration/materialization.
- D009 / R035 prohibit silent production-path fallback to demo/local data on intake.
- D011 constrains UX: reporter-facing failures stay generic, but operator diagnostics must remain actionable.
- The schema is already normalized around separate report/contact/evidence writes; S01 should not collapse that model just to simplify submission handling.

## Common Pitfalls

- **Using anonymous readback as the success gate** — RLS may allow inserts but deny selects; treat writes and readbacks as separate concerns.
- **Removing ambiguity by declaring success too early** — if companion inserts are required for contract completeness, success must wait until all required writes complete.
- **Keeping fallback “just for resilience” on the main path** — for this milestone that behavior is explicitly banned because it manufactures false confidence.
- **Making operator diagnostics public-facing** — D011 requires the audience split; keep reporter copy generic.

## Open Risks

- The actual Angular service code is absent from this worktree, so the exact fallback branches, telemetry structures, and test seams still need confirmation once source is restored.
- Repo migration state may not match the manually applied Supabase project state; execution may discover RLS/policy drift even if the schema shape matches.
- If the current service assumes a returned inserted row ID from readback rather than from write metadata/client-generated values, refactoring may need a small contract change in the intake success payload.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Supabase / Postgres policy-aware data work | `supabase/agent-skills@supabase-postgres-best-practices` | none found locally; available via `npx skills add supabase/agent-skills@supabase-postgres-best-practices` |
| Angular routing/components/forms | `analogjs/angular-skills@angular-routing`, `analogjs/angular-skills@angular-forms`, `analogjs/angular-skills@angular-component` | none found locally; available via `npx skills add ...` |
