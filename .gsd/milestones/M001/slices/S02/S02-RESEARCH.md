# M001/S02 — Research

**Date:** 2026-03-17

## Summary

S02 is a targeted research slice, not greenfield architecture. S01 already established the only intake path that should be extended: `front-end/src/app/intake/` owns the anonymous public form, the typed submission contract, the token issuance path, and the Supabase-vs-local fallback behavior. The current intake model only captures `contactPreference` text, not actual confidential contact details or evidence metadata, so S02 should extend the existing `IntakeReportFormValue` / `IntakeReportCreatePayload` contract rather than introduce a second submission flow. This slice directly advances R003, R005, and R012, and it supports later R011/R015/R016 by forcing a clean separation between review-only sensitive fields and anything that could ever feed a public actor record.

The main implementation constraint is that the checked-in environment still uses placeholder Supabase credentials, and S01 deliberately hardened the app so anonymous intake still works in local demo mode. That means S02 must preserve dual persistence behavior: when Supabase is configured, confidential contact and evidence metadata should write through explicit review-only paths; when it is not configured, the same separation must still be visible in local persistence so later slices do not accidentally treat sensitive data as part of the future public record shape. The existing dashboard is still template content, so S02 should create the data seams and intake UX now, but only the minimum reviewer-facing inspection surface needed to prove separation if a lightweight dashboard readout is required for verification.

## Recommendation

Extend the existing intake contract in-place with two new concepts: (1) optional confidential contact details as a distinct nested object or parallel review-only payload, and (2) evidence attachments represented by explicit metadata records plus selected `File` objects during submission. Keep publishable allegation fields and sensitive fields structurally separate in code, storage mapping, and demo fallback records. Do not hide sensitive data only by convention or naming; give it its own types, mapper logic, and persistence keys/tables so later moderation/publication work has a safe default boundary.

Concretely, the best approach is to split the current single payload into a report core plus sensitive companions. In Angular, the intake form should add optional confidential-contact controls and file upload controls, but the `IntakeService` should map them into separate persistence shapes rather than flattening everything into `intake_reports`. For Supabase mode, plan on one primary `intake_reports` insert plus companion writes for confidential contact and evidence metadata/storage references. For demo mode, store the public-core-like report record separately from a review-only companion blob in localStorage so the planner can later hand moderation tasks a clean review seam. This aligns with roadmap language (“stored on a separate path from the public record surface”) and avoids later untangling when S03/S04 build reviewer screens and bounded actor records.

## Implementation Landscape

### Key Files

- `front-end/src/app/intake/models/intake-report.model.ts` — current anonymous intake contract. Today it only contains core incident fields plus `contactPreference`; S02 should expand this into explicit types for confidential contact input, evidence metadata, and a report shape that distinguishes public-core candidate fields from sensitive review-only fields.
- `front-end/src/app/intake/data-access/intake.service.ts` — central seam for payload construction, Supabase persistence, local demo fallback, token issuance, and telemetry. This is the highest-value S02 file because it currently flattens all fields into `intake_reports` / `justice-ledger.intake-reports` and therefore currently has no structural sensitive-data boundary.
- `front-end/src/app/intake/features/intake-page/intake-page.component.ts` — owns the reactive form and validation aggregation. Add optional confidential-contact controls and evidence selection state here instead of creating a parallel page.
- `front-end/src/app/intake/features/intake-page/intake-page.component.html` — existing Spanish-first intake form. This is where S02 should add serious, explicit reviewer-only copy for confidential contact and evidence upload, while preserving the existing public anonymous flow and visible token success state.
- `front-end/src/app/intake/features/intake-page/intake-page.component.css` — current intake page styling seam. Use it for any new evidence/contact UI; the installed `frontend-design` skill reinforces keeping the public-facing surface calm, intentional, and non-generic rather than bolting on raw template controls.
- `front-end/src/app/intake/data-access/intake.service.spec.ts` — current service proof. Extend it first to lock the new data-separation contract in both Supabase and local demo modes before broad UI work.
- `front-end/src/app/intake/intake-flow.spec.ts` — canonical route-level proof from S01. Extend this to prove the anonymous intake route still works with the new fields and that the success/token path survives the added complexity.
- `front-end/src/app/core/services/supabase.service.ts` — still the source of truth for whether configured Supabase mode exists. S02 should not bypass its placeholder-safe behavior.
- `front-end/src/app/features/dashboard/data-access/dashboard-routing.ts` and `front-end/src/app/features/dashboard/pages/home/*` — current restricted area is still template-only. If S02 needs a minimal reviewer-visible proof surface for sensitive data separation, these are the least risky existing seams to replace or extend.
- `front-end/package.json` — only `test:intake-flow` exists today. S02 will likely need another named test target or should at minimum preserve and possibly expand the current focused proof command.

### Build Order

1. **Define the separated data model first.** Update `intake-report.model.ts` so the planner/executors have explicit shapes for: report core, confidential contact payload, evidence draft/metadata, and submission result/telemetry updates if needed. This is the architectural center of the slice and unblocks both service mapping and UI work.
2. **Refactor `IntakeService` next.** Make the separation real in `buildCreatePayload`, Supabase persistence, and local fallback persistence. This is the slice’s highest-risk seam because a poor shape here will leak into every later slice.
3. **Lock service-level proof before heavy UI work.** Expand `intake.service.spec.ts` to assert that confidential contact and evidence metadata are stored separately from the main report path in both configured and local-demo modes.
4. **Extend the intake form/UI.** Add optional confidential contact fields and evidence upload controls to `intake-page.component.ts/html/css`, following the same Spanish-first anonymous route and success-state pattern already established in S01.
5. **Refresh route/integration proof.** Update `intake-flow.spec.ts` so `/intake` still passes as the public path, the new fields can be submitted, and token visibility remains intact.
6. **Only then add any minimal dashboard/reviewer read surface if verification truly needs it.** Do not start by rebuilding the dashboard template; S02’s primary obligation is the sensitive-data boundary, not full moderation UX.

### Verification Approach

- `pnpm --dir ./front-end test:intake-flow` — must remain green after S02 changes; it is the authoritative route/guard/token proof established by S01.
- `pnpm --dir ./front-end test -- --watch=false --include src/app/intake/data-access/intake.service.spec.ts --browsers ChromeHeadless` — focused service proof for separation logic if no new npm script is added.
- `pnpm --dir ./front-end build` — confirms the expanded form, file input handling, and any new dashboard/read seams still compile.
- Browser verification against `pnpm --dir front-end start -- --host 127.0.0.1 --port 4200`:
  - `/intake` loads anonymously.
  - Reporter can add optional confidential contact details and at least one evidence file/material.
  - Successful submission still shows the visible `JL-...` token in `.token-card strong`.
  - In demo mode, local persistence visibly keeps sensitive companion data on a separate path/key/object structure from the main report record.
- Inspect `localStorage` in demo mode and/or service tests to verify the critical slice promise: sensitive contact and evidence data are not flattened into the future-public report surface by default.

## Constraints

- Placeholder Supabase credentials remain the checked-in default (`front-end/src/environments/environment.ts`), so S02 must preserve S01’s safe no-credentials runtime behavior instead of making anonymous intake depend on a live backend.
- `SupabaseService` returns `null` when credentials are unconfigured; `IntakeService` must continue to work under that condition.
- The current dashboard is template/sample content, so any reviewer-facing proof in S02 should be minimal and seam-oriented, not a premature full moderation rebuild.
- S01 established `front-end/src/app/intake/` as the canonical anonymous submission path; introducing a second path would create milestone-level drift.

## Common Pitfalls

- **Accidental flattening of sensitive fields** — if confidential contact or evidence metadata are added directly onto the existing top-level persisted record without a separate mapper/path, S03/S04 will inherit an unsafe default. Avoid by creating distinct types and persistence helpers now.
- **Treating file inputs like normal reactive-form strings** — browser `File` objects need explicit component/service handling and should not be assumed to serialize into the same shape as plain form values. Keep selected files separate from core text payload mapping.
- **Breaking demo-mode proof while chasing backend purity** — because local fallback is the active runtime in this worktree, separation must be demonstrable there too, not only in a hypothetical Supabase schema.
- **Losing the visible token success seam** — later fields and async upload logic must not disrupt `.token-card strong` or the existing success-state verification that downstream slices rely on.

## Open Risks

- The repository currently shows no checked-in Supabase schema/migration files for evidence/contact companion storage, so executors may need to encode the intended storage contract at the Angular service layer first and defer true backend schema realization until credentials or database assets are available.
- Evidence storage may have two viable M001 implementations: true Supabase Storage uploads with metadata references, or a narrower metadata-only/demo placeholder in local mode. The planner should decide based on actual environment readiness, but keep the interface compatible with later hardening.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Frontend UI polish for Angular/Tailwind intake surfaces | installed `frontend-design` | available |
| Angular forms/signals/routing | `analogjs/angular-skills@angular-forms`, `analogjs/angular-skills@angular-signals`, `analogjs/angular-skills@angular-routing` | none found locally; promising external skills |
| Supabase data/storage patterns | `supabase/agent-skills@supabase-postgres-best-practices` | none found locally; promising external skill |

## Sources

- Existing repo roadmap and requirement framing establish that S02 must produce an “evidence attachment record shape” and an “optional confidential contact record path” separate from the public record surface (source: inlined `.gsd/milestones/M001/M001-ROADMAP.md` and `.gsd/REQUIREMENTS.md`).
- S01 forward intelligence explicitly says S02 should extend `IntakeReportFormValue` / `IntakeReportCreatePayload` rather than invent a second submission path, and warns that placeholder-credential handling plus token visibility are fragile seams to preserve (source: inlined `.gsd/milestones/M001/slices/S01/S01-SUMMARY.md`).
