---
estimated_steps: 5
estimated_files: 4
---

# T02: Make intake submission success depend on live write completion, not anonymous readback

**Slice:** S01 — Intake live-write truthfulness
**Milestone:** M002

## Description

Refactor the restored intake service so success is determined by the required live writes themselves, not by a post-insert anonymous readback that may fail under stricter RLS. This task is the core contract repair for R027 and the most fragile part of R028. It should leave the main submission seam honest even when readback permissions differ from write permissions.

Relevant skills to load before execution: `debug-like-expert` if the existing service behavior is ambiguous or if tests reveal insert/readback mismatches that need root-cause confirmation before editing.

## Steps

1. Read the restored intake service and its nearby models/helpers completely enough to map how submission currently writes `intake_reports`, `intake_report_confidential_contacts`, and `intake_report_evidence`, and where any `insert().select().single()`-style readback is used as a success gate.
2. Change the service contract so success is based on completion of all required live writes, preserving any needed identifiers or correlation data without relying on anonymous post-write selects.
3. Distinguish clearly between write success, optional confirmation/readback mismatch, and hard write failure so downstream UI work can expose truthful state.
4. Add or update focused intake service tests that cover: successful primary report insert, successful companion/evidence inserts, readback denied after successful write, and required live write failure.
5. Keep the implementation aligned with the existing schema split from `supabase/migrations/20260317_001_m001_core_tables.sql`; do not collapse the normalized table model just to simplify tests.

## Must-Haves

- [ ] Intake success requires the real live writes to finish successfully across the required tables.
- [ ] Tests prove write-success/readback-denied behavior is handled truthfully and no silent success is granted on hard write failure.

## Verification

- `cd front-end && pnpm run test:intake-live-write`
- Review the passing test names/assertions to confirm they cover write success, companion completion, readback mismatch, and hard failure.

## Observability Impact

- Signals added/changed: service-level submission outcome states that distinguish successful writes, readback mismatch, and hard write failure.
- How a future agent inspects this: the intake-focused test suite plus the service’s structured result/status object.
- Failure state exposed: explicit blocked write phase instead of a generic readback-derived failure.

## Inputs

- `front-end/src/app/intake/data-access/intake.service.ts` — restored by T01; the primary execution seam for S01.
- `supabase/migrations/20260317_001_m001_core_tables.sql` — defines the required live write tables the service contract must respect.

## Expected Output

- `front-end/src/app/intake/data-access/intake.service.ts` and nearby intake test files — write-first intake success contract with focused regression coverage.
