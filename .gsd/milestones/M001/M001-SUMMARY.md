---
id: M001
provides:
  - Spanish-first anonymous intake, compartmentalized sensitive intake companions, a restricted reviewer moderation workflow, and bounded public actor records wired together in the real Angular app.
key_decisions:
  - Preserve the anonymous/public boundary by keeping `/intake` public, `/dashboard` restricted, confidential intake companions separated from report-core data, and public actor pages derived only from publication candidates.
patterns_established:
  - In this repo, reliable milestone proof comes from named package scripts and route-level/browser verification rather than generic forwarded Angular CLI test invocations.
observability_surfaces:
  - `cd front-end && pnpm run test:intake-flow`
  - `cd front-end && pnpm run test:intake-service`
  - `cd front-end && pnpm run test:reviewer-moderation`
  - `cd front-end && pnpm run test:public-actor-records`
  - `cd front-end && pnpm run test:end-to-end-publication-proof`
  - `cd front-end && pnpm run build`
  - Live browser routes `/intake`, `/dashboard`, `/auth/sign-in`, `/actores`, `/actores/:slug`
  - Demo storage keys `justice-ledger.intake-reports`, `justice-ledger.intake-report-companions`, `justice-ledger.reviewer-moderation`, `justice-ledger.publication-candidates`
requirement_outcomes:
  - id: R006
    from_status: active
    to_status: validated
    proof: Rerun evidence from `cd front-end && pnpm run test:reviewer-moderation` on 2026-03-17 plus live anonymous browser navigation of `/dashboard` redirecting to `/auth/sign-in`.
  - id: R007
    from_status: active
    to_status: validated
    proof: Rerun evidence from `cd front-end && pnpm run test:reviewer-moderation` on 2026-03-17 proving reviewer queue/detail routing, status changes, and bounded publication approval feedback.
  - id: R014
    from_status: active
    to_status: validated
    proof: Rerun evidence from `cd front-end && pnpm run test:reviewer-moderation` on 2026-03-17 proving explicit reviewer moderation states and transition feedback.
duration: ~1 day
verification_result: passed_with_bounded_runtime_limits
completed_at: 2026-03-17T17:04:03-04:00
---

# M001: Safe intake and controlled review baseline

**Witness Ledger now delivers the intended baseline product shape: a Spanish-first anonymous intake path with private token issuance, separated confidential intake companions, a restricted reviewer moderation workflow, and bounded public actor pages — with the reviewer regression gate freshly rerun, but the full end-to-end milestone proof still partly inherited from earlier slice evidence rather than re-executed in this closeout pass.**

## What Happened

M001 transformed the repo from an auth-oriented Angular scaffold into the first real Witness Ledger product loop. S01 restored the real front-end into the worktree, made `/intake` the public entry path, added a Spanish-first structured intake experience, and issued visible private `JL-...` case tokens without requiring ordinary user accounts. It also hardened bootstrap behavior so placeholder Supabase credentials do not break public intake, falling back to deterministic demo persistence when backend credentials are not usable.

S02 extended that intake contract with the safety boundary the milestone needed: confidential contact details and evidence metadata are accepted on the same anonymous path, but they persist as companion records separate from the core report/publication candidate surface. That established the core product rule later slices depend on: public or future-public data should never be reconstructed from mixed raw intake blobs when a safer bounded seam exists.

S03 added the restricted reviewer workflow under `/dashboard`, including queue/detail routing, explicit moderation states, bounded publication-candidate drafting, and preservation of the separation between report-core data and confidential companions. S04 then turned approved publication candidates into a real anonymous public feature under `/actores`, grouping repeated accusations into actor-level rollups, surfacing explicit Spanish status labels, and enforcing public redaction by construction through a publication-candidate-only read model.

S05 assembled the milestone into an intake-to-publication proof path, showing the intended lineage across intake core, confidential companions, reviewer moderation, and bounded public actor display. S06 and S07 then repaired the reviewer closeout trust gap: the repo regained a stable routed reviewer regression command, closeout artifacts were reconciled with the code that actually exists, and requirement transitions were narrowed to what current evidence truly supports.

As of milestone closeout, all seven slices are complete, all slice summaries exist, and the assembled system shape is present in the real app. However, the strongest truthful milestone statement remains bounded: the repaired reviewer proof and build were rerun in current closeout, while the full anonymous-intake-to-public-record rerun that supports the milestone-wide seal still depends partly on prior slice evidence rather than a fresh integrated rerun executed during S07.

## Cross-Slice Verification

Success criteria verified with specific evidence:

- **A reporter can submit a Spanish-first report without a normal account and receives a private case token.**
  - Verified by S01 via `pnpm --dir ./front-end test:intake-flow` and live browser submission on `/intake` showing Spanish success copy and a visible `JL-...` token.
  - Re-strengthened by S05 live browser proof showing anonymous intake success, token issuance, and storage writes for the submitted report.

- **An authenticated reviewer can review a submitted report, change case state, and approve publication.**
  - Verified in current repo by rerun command `cd front-end && pnpm run test:reviewer-moderation` on 2026-03-17 (`TOTAL: 2 SUCCESS`), covering authenticated reviewer route composition, detail navigation, moderation-state changes, and publication feedback.
  - Live browser proof in current closeout is bounded: anonymous `/dashboard` redirect to `/auth/sign-in` was re-verified, but live credentialed reviewer progression was not freshly completed in-browser during S07.

- **A public visitor can view a bounded actor record showing name, municipality or city, accusation summaries or rollups, and explicit status labels.**
  - Verified by S04 via `cd front-end && pnpm run test:public-actor-records` and live browser walkthrough of `/actores` and `/actores/:slug` showing actor name, city, rollups, and visible status labels.
  - Further supported by S05 live browser proof showing bounded public list/detail views for the moderated token lineage.

- **Public records do not expose exact addresses, phone numbers, family details, reporter clues, or witness identity.**
  - Verified by S04 service/route proof and live DOM checks proving banned/confidential strings stay absent from public models and pages.
  - Supported again by S05 explicit redaction checks against public DOM on list/detail surfaces.

- **The full path from intake to approved public actor record is exercised against the real app flow.**
  - Supported by S05 automated `cd front-end && pnpm run test:end-to-end-publication-proof` and live browser proof across intake, demo reviewer continuation, and public actor pages.
  - **Not freshly rerun in S07 closeout.** Current closeout therefore treats this criterion as supported by earlier milestone evidence, not newly revalidated at the end of the milestone.

Definition of done verification:

- All slices complete: **Yes** — S01 through S07 are marked `[x]` in the roadmap.
- All slice summaries exist: **Yes** — S01 through S07 summaries are present, with S06 recovered from authoritative task outputs.
- Shared components and data flows wired together: **Yes** — intake core, confidential companions, reviewer moderation, publication candidates, and public actor records are connected through shared storage seams and route composition.
- Real public intake path, reviewer path, and public actor path exist and are exercised: **Yes, with bounds** — intake and public actor paths have live/browser proof; reviewer path has current rerun automated proof plus live anonymous gate proof, but not fresh live credentialed moderation proof in this closeout.
- Success criteria re-checked against live behavior, not just artifacts: **Partially** — live behavior was checked for intake/public surfaces and anonymous reviewer-route protection; full end-to-end live rerun was not repeated in S07.
- Final integrated acceptance scenarios pass: **Supported but not freshly revalidated in closeout** — earlier S05 evidence passes; S07 did not rerun the full integrated path.

Criteria not fully met in current closeout rerun scope:

- A fresh live authenticated reviewer session reaching the repaired queue/detail UI was **not** re-proved during S07.
- A fresh end-to-end rerun from anonymous intake through public actor display was **not** executed during S07; this remains inherited from S05/S06 evidence.

## Requirement Changes

- R006: active → validated — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17) re-proved restricted `/dashboard` behavior and authenticated reviewer route composition; live browser navigation also re-confirmed anonymous redirect to `/auth/sign-in`.
- R007: active → validated — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17, `TOTAL: 2 SUCCESS`) re-proved reviewer queue/detail access, moderation-state transitions, and bounded publication approval feedback.
- R014: active → validated — `cd front-end && pnpm run test:reviewer-moderation` (2026-03-17) re-proved explicit moderation-state distinctions and transition feedback in the repaired routed reviewer workflow.

Requirements that remain active because current closeout evidence is still bounded:

- R001, R002, R003, R004, R005, R008, R009, R010, R011, R012, R013 — implemented and previously verified at slice level, but not transitioned here because the current closeout did not add stronger status evidence than already recorded.
- R015 — remains active because the durable intake → moderation → publication record chain was not freshly rerun during current closeout, even though earlier slice evidence supports it.
- R016 — remains active because the full milestone end-to-end flow was not freshly revalidated during current closeout.

## Forward Intelligence

### What the next milestone should know
- The core M001 seams are now real and should be preserved: anonymous intake writes report-core and confidential companions separately, reviewer workflow operates on that split, and public actor pages read only publication candidates.
- In this repo/harness, named package scripts are the trustworthy proof surfaces. Prefer `pnpm run test:intake-flow`, `test:intake-service`, `test:reviewer-moderation`, `test:public-actor-records`, and `test:end-to-end-publication-proof` over forwarded generic Angular CLI forms.
- Current milestone truth is asymmetrical: reviewer workflow regression proof is freshly rerunnable, but the strongest end-to-end milestone seal still depends on earlier S05/S06 evidence. If M002 needs to build on M001 with high confidence, re-run the full integrated proof first.
- The live Supabase project now carries the M001 baseline schema manually: `intake_reports`, `intake_report_confidential_contacts`, `intake_report_evidence`, `reviewer_moderation_records`, `publication_candidates`, plus the `intake_report_companions` view and the initial anonymous/public vs authenticated-reviewer RLS split.

### What's fragile
- Reviewer live auth remains the thinnest proof area — current closeout re-proved anonymous route protection and automated routed moderation, but not fresh credentialed browser progression, so auth/runtime configuration drift could hide there.
- Demo fallback storage seams are now central to local proof. If later work changes `justice-ledger.intake-reports`, `justice-ledger.intake-report-companions`, `justice-ledger.reviewer-moderation`, or `justice-ledger.publication-candidates` without updating tests, cross-slice verification will become misleading.
- Angular size budgets remain noisy but non-blocking; later UI growth can turn today’s warnings into tomorrow’s build failures if ignored.

### Authoritative diagnostics
- `cd front-end && pnpm run test:reviewer-moderation` — best current trust signal for the repaired reviewer workflow because it was rerun during closeout and proves the routed queue/detail/status/publication path.
- `cd front-end && pnpm run test:end-to-end-publication-proof` — best integrated signal when rerun is needed because it crosses intake, storage boundary, moderation, and public display.
- `/intake`, `/dashboard`, `/auth/sign-in`, `/actores`, and `/actores/:slug` plus the four `justice-ledger.*` demo keys — fastest live/debug surfaces for checking whether the milestone seams still line up.

### What assumptions changed
- “Completing all slices is enough to seal the milestone.” — It was not; closeout had to reconcile artifact claims against rerunnable current evidence.
- “Generic `pnpm test -- --watch=false --include ...` commands are reliable enough for future agents.” — In this repo/harness they are not; named scripts are the durable verification interface.
- “Reviewer proof would be strongest in the browser.” — In practice the most trustworthy current reviewer proof is the repaired routed regression command, while live credentialed auth remains environment-sensitive.

## Files Created/Modified

- `.gsd/milestones/M001/M001-SUMMARY.md` — milestone closeout summary capturing verified outcomes, bounded limits, requirement transitions, and forward intelligence.
- `.gsd/PROJECT.md` — updated current state and milestone sequence to reflect M001 completion status and bounded readiness.
- `.gsd/STATE.md` — updated active milestone/phase registry to reflect M001 closeout state.
