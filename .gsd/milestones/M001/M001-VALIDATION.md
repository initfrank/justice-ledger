---
verdict: needs-remediation
remediation_round: 0
---

# Milestone Validation: M001

## Success Criteria Checklist
- [x] Criterion 1 — A reporter can submit a Spanish-first report without a normal account and receives a private case token — evidence: S01 delivered a public `/intake` route, Spanish-first form/success copy, structured submission, and visible `JL-...` token proof via `test:intake-flow` plus live browser verification; S05 repeated the live intake proof and captured token `JL-060Q-8870-ENEL-W80S`.
- [ ] Criterion 2 — An authenticated reviewer can review a submitted report, change case state, and approve publication — gap: S03 and S05 only proved the reviewer continuation with a temporary browser-only session shim because checked-in Supabase credentials are placeholders, so the milestone does not yet have real authenticated reviewer proof. S03 also closed with `pnpm --dir front-end test:reviewer-moderation` still failing in the routed detail workflow spec.
- [x] Criterion 3 — A public visitor can view a bounded actor record showing name, municipality or city, accusation summaries or rollups, and explicit status labels — evidence: S04 shipped `/actores` list/detail routes backed only by publication candidates, proved grouped rollups and visible status labels in targeted specs, and S05 re-verified the public list/detail flow live with bounded fields and status labels.
- [x] Criterion 4 — Public records do not expose exact addresses, phone numbers, family details, reporter clues, or witness identity — evidence: S02 proved sensitive contact/evidence data stays in companion storage, S04 proved the public service reads only publication candidates and excludes banned/reviewer-only fields, and S05 explicitly checked that phone, email, reviewer notes, family references, and confidential section labels were absent from the public DOM.
- [x] Criterion 5 — The full path from intake to approved public actor record is exercised against the real app flow — evidence with caveat: S05 assembled the intake → moderation/publication → public display chain in the real app and validated the storage boundaries and public surface, but the reviewer leg still relied on a documented browser-only continuation instead of a real authenticated reviewer session because credentials are placeholders.

## Slice Delivery Audit
| Slice | Claimed | Delivered | Status |
|-------|---------|-----------|--------|
| S01 | Anonymous intake foundation with Spanish-first public route, structured submission, and private case token issuance without auth | Summary substantiates restored Angular app, public `/intake`, structured payload, token issuance, safe placeholder-credential fallback, route guard proof, and live browser verification | pass |
| S02 | Sensitive submission data and evidence handling separated from the public-report path | Summary substantiates confidential contact/evidence UI, split persistence into report-core plus companion records, focused service proof, upgraded route proof, and live storage-boundary verification | pass |
| S03 | Reviewer moderation workflow with protected queue/detail views, explicit statuses, and bounded publication-candidate drafting | Summary substantiates shipped reviewer workflow UI, visible status transitions, confidential/report-core separation, and live demo-mode moderation/publication actions, but it also records a failing `test:reviewer-moderation` spec and lack of real authenticated runtime proof | gap |
| S04 | Public actor records and accusation rollups with bounded fields and redaction | Summary substantiates publication-candidate-only read model, anonymous `/actores` routes, grouped actor rollups, visible status labels, targeted route/service proofs, and live redaction verification | pass |
| S05 | End-to-end publication proof across anonymous intake, moderation, and bounded public actor display | Summary substantiates assembled automated proof and live browser walkthrough, including storage-chain checks and public redaction checks, but the reviewer step still depends on a browser-only continuation rather than authenticated reviewer proof | gap |

## Cross-Slice Integration
- S01 → S02: aligned. S02 explicitly extended the S01 intake contract and preserved token issuance while splitting report-core versus companion storage.
- S02 → S03: mostly aligned. S03 consumed the report-core/companion boundary and kept confidential contact/evidence visually separated in reviewer detail, matching the boundary map.
- S03 → S04: aligned. S04 consumed publication candidates, not raw intake or companion records, which matches the intended handoff and D011.
- S01/S02/S03/S04 → S05: partially aligned. S05 successfully chained the storage and route boundaries together, but the moderation leg is not fully retired because the real authenticated reviewer flow was not exercised end-to-end.
- Boundary mismatch that remains material: the roadmap’s success criterion and milestone definition of done require an authenticated reviewer path exercised against live behavior, while delivered evidence only shows anonymous redirect plus a demo-only reviewer continuation shim.
- Additional integration weakness: S03’s routed reviewer proof is not fully green (`test:reviewer-moderation` failing), which means one of the key cross-slice reviewer seams lacks durable automated coverage at closeout.

## Requirement Coverage
- All active requirements R001–R016 are addressed by at least one slice.
- Requirement status metadata is not fully reconciled with the delivered evidence:
  - R003 remains `active` in `.gsd/REQUIREMENTS.md` even though S02 reports it validated with route/service/runtime proof.
  - R005 remains `active` even though S02 reports it validated.
  - R011 remains `active` even though S04 and S05 provide explicit validation evidence for public redaction boundaries.
  - R015 remains `active` even though S05 provides assembled record-chain proof.
  - R016 remains `active` even though S05 provides milestone-level assembled-flow evidence; however, the authenticated reviewer gap means this should not be marked fully validated yet.
- Material requirement gap: R006 is only partially retired in practice because the restricted reviewer auth boundary was proven for anonymous redirect, but the milestone lacks proof of a real authenticated reviewer session using the intended auth platform.

## Verdict Rationale
Verdict: `needs-remediation`.

M001 delivered most of the planned product shape: anonymous Spanish-first intake works, sensitive data is compartmentalized, the public bounded actor surface exists and is redaction-aware, and there is substantial assembled-flow proof. However, the milestone roadmap and definition of done require the real public intake path, reviewer path, and public actor path to all exist and be exercised against live behavior. That standard is not yet met for the reviewer leg.

Two issues are material enough to block milestone closure:
1. The reviewer workflow was not proven through a real authenticated reviewer session; both S03 and S05 explicitly relied on a temporary browser-only shim because Supabase credentials remain placeholders.
2. The dedicated automated reviewer workflow proof is not clean at closeout because `front-end/src/app/features/dashboard/reviewer-workflow.spec.ts` still has a failing routed detail test.

These are not minor documentation nits; they affect one of the milestone’s central success criteria and the integrated acceptance requirement for a controlled reviewer workflow. The milestone should not be sealed until reviewer authentication/runtime proof and durable reviewer automation are repaired.

## Remediation Plan
Add the following remediation slices to `.gsd/milestones/M001/M001-ROADMAP.md` before re-running validation:

- **S06: Authenticated reviewer proof hardening** `risk:high` `depends:[S03,S05]`
  > After this: A real authenticated reviewer session can access the restricted moderation workflow in the live app, review a submitted report, change status, and approve publication without relying on the browser-only demo shim.

- **S07: Reviewer workflow regression repair and closeout reconciliation** `risk:medium` `depends:[S06]`
  > After this: The routed reviewer workflow proof is green again, requirement statuses/validation notes are reconciled with delivered evidence, and the end-to-end milestone proof reflects the real authenticated reviewer path.
