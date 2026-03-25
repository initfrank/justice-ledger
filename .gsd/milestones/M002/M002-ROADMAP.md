# M002: Live Supabase truthfulness and verification

**Vision:** Witness Ledger’s existing intake, reviewer moderation, and public actor record loop runs on the real Supabase project, exposes truthful live-path status, and no longer gives false confidence through silent production-path demo fallback.

## Success Criteria

- A reporter can submit an intake report and the result truthfully reflects the real live Supabase write path.
- A reviewer can load queue and case detail data from live Supabase records.
- A reviewer can change moderation status and persist publication candidate data to live Supabase.
- A public visitor can load actor list and actor detail pages from live publication data in Supabase.
- The full intake → moderation → publication loop is exercised once against the real Supabase-backed path.
- Production-path breakage no longer masquerades as success through silent demo/local fallback.

## Key Risks / Unknowns

- RLS and PostgREST behavior can differ across insert, readback, select, and upsert paths, so apparently similar operations may fail for different reasons.
- Current service code, current migration files, and the manually applied Supabase project state may not fully match.
- Demo/local fallback can hide integration failure and make verification misleading if it remains on the main product loop.
- Source/status truth signals can become noisy or inconsistent if they are not carried through the existing telemetry seams.

## Proof Strategy

- Intake write ambiguity → retire in S01 by proving anonymous intake writes to live Supabase and broken live writes fail visibly without production-path fallback.
- Reviewer read ambiguity → retire in S02 by proving queue/detail surfaces load live Supabase case data and show truthful source/failure state.
- Reviewer write ambiguity → retire in S03 by proving moderation and publication writes persist in live Supabase and survive reload.
- Public read ambiguity → retire in S04 by proving actor list/detail pages load from live publication data and stay bounded.
- Assembled-loop false confidence → retire in S05 by proving one end-to-end intake → moderation → publication flow against the real Supabase-backed loop with named rerunnable verification plus a live walkthrough.

## Verification Classes

- Contract verification: service/route tests, artifact checks, and explicit assertions that production paths no longer use demo fallback.
- Integration verification: real Supabase-backed intake, reviewer, and public record interactions in the running app.
- Operational verification: explicit live-path failure visibility when RLS/config/schema blocks a required read or write.
- UAT / human verification: visual confirmation that source/status truth signals are understandable without making the public interface noisy.

## Milestone Definition of Done

This milestone is complete only when all are true:

- All slice deliverables are complete.
- Intake, reviewer, and public record services are actually wired to live Supabase on the main loop.
- Production-path silent demo fallback is removed from those surfaces.
- Relevant surfaces expose truthful source/status or explicit live-path failure state.
- Success criteria are re-checked against live behavior, not just service mocks.
- Final integrated acceptance scenarios pass against the real Supabase-backed loop.

## Requirement Coverage

- Covers: R027, R028, R029, R030, R031, R032, R033, R034, R035, R036, R037, R038
- Partially covers: none
- Leaves for later: R039, R040, R041
- Orphan risks: none

## Slices

- [x] **S01: Intake live-write truthfulness** `risk:high` `depends:[]`
  > After this: Anonymous intake writes to live Supabase, success reflects the real write path, and broken write/policy states fail visibly instead of falling back silently.
- [x] **S02: Reviewer live-read surface** `risk:high` `depends:[S01]`
  > After this: Reviewer queue and case detail load from live Supabase tables/view, with truthful source/failure indicators on the reviewer surface.
- [x] **S03: Reviewer persistence to live moderation data** `risk:high` `depends:[S02]`
  > After this: Reviewer status changes and publication candidate updates persist to live Supabase and are visible after reload.
- [x] **S04: Public live-read publication surface** `risk:medium` `depends:[S03]`
  > After this: Public actor list and detail pages read from live Supabase publication data with truthful live-source status.
- [x] **S05: End-to-end Supabase proof and failure visibility** `risk:medium` `depends:[S01,S02,S03,S04]`
  > After this: One intake can be submitted, reviewed, moderated/published, and then seen publicly through the real Supabase-backed loop, with named rerunnable proof plus a live walkthrough.
- [x] **S06: Successful live end-to-end Supabase walkthrough proof** `risk:medium` `depends:[S05]`
  > Outcome recorded on 2026-03-18: the canonical `verify:end-to-end-live-supabase` harness was rerun against the prepared live environment, but the latest artifact set at `front-end/.artifacts/verify-end-to-end-live-supabase/2026-03-18T20-45-06-167Z/` proves a remaining live reviewer-auth blocker instead of the required success path. The blocker is now localized to `/auth/sign-in`: browser-typed email input does not persist, keystrokes spill into the password field, no auth request is emitted, and reviewer bootstrap never leaves the sign-in route. See `S06-SUMMARY.md` for exact evidence and next inspection steps.

## Boundary Map

### S01 → S02

Produces:
- live intake submission contract that returns truthful success/failure without relying on silent demo fallback
- stable intake persistence seam for `intake_reports`, `intake_report_confidential_contacts`, and `intake_report_evidence`
- operator-actionable intake failure telemetry for live Supabase write/RLS/config problems

Consumes:
- nothing (first slice)

### S02 → S03

Produces:
- reviewer queue/detail read seam sourced from `intake_reports`, `intake_report_companions`, `reviewer_moderation_records`, and `publication_candidates`
- reviewer-surface source/status truth signals for live reads
- explicit failure behavior when reviewer live-read dependencies are blocked

Consumes from S01:
- truthful live intake persistence behavior and failure telemetry

### S03 → S04

Produces:
- live reviewer moderation write seam for `reviewer_moderation_records`
- live publication-candidate write seam for `publication_candidates`
- persistence contract that survives reload and feeds public publication reads

Consumes from S02:
- reviewer queue/detail live-read surface

### S03 → S05

Produces:
- reviewer moderation/publication proof surface showing live writes and reload-stable records

Consumes from S02:
- reviewer queue/detail live reads

### S04 → S05

Produces:
- public actor list/detail live-read surface derived from `publication_candidates`
- public-facing source/status truth signal for live publication reads

Consumes from S03:
- persisted live publication candidate data

### S01/S02/S03/S04 → S05

Produces:
- end-to-end Supabase-backed intake → moderation → publication proof with explicit failure visibility

Consumes from S01:
- truthful intake live-write behavior

Consumes from S02:
- reviewer live-read behavior

Consumes from S03:
- reviewer live-write persistence

Consumes from S04:
- public live publication reads
