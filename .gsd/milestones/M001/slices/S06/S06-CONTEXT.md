---
id: S06
milestone: M001
status: ready
---

# S06: Authenticated reviewer proof hardening — Context

## Goal

Prove that a real reviewer can sign in with email and password, access the restricted moderation workflow in the live app, perform moderation actions on a real submitted report, and sign out cleanly without relying on the browser-only demo shim.

## Why this Slice

S05 proved the assembled intake-to-publication story, but the roadmap still identifies a reviewer-proof gap because the restricted moderation path needs to be exercised through a real authenticated reviewer session. This slice closes that trust gap before final closeout work in S07 and ensures the milestone evidence reflects the real operator path rather than a demo continuation shortcut.

## Scope

### In Scope

- Use the existing sign-in path as the normal reviewer entry route.
- Authenticate with reviewer email and password rather than an alternate demo-only path.
- Prove the reviewer can reach the restricted dashboard with a real authenticated session.
- Prove the reviewer can open a real submitted report, change status, and approve publication.
- Prove the reviewer can sign out at the end of the flow.
- Keep auth-failure handling minimal for this slice rather than building a richer recovery UX.

### Out of Scope

- Designing a new invite-only reviewer onboarding flow.
- Expanding auth failure handling into a guided troubleshooting or recovery experience.
- Reworking the broader auth architecture or introducing a different reviewer identity model.
- Solving general Supabase administration workflows beyond what is needed to make the reviewer proof real.

## Constraints

- Respect the existing milestone decision to reuse Supabase-backed auth for reviewer/admin access.
- Use the standard sign-in page and an email/password reviewer account for the proof.
- Preserve the anonymous reporter/public boundary; this slice is about the restricted reviewer path only.
- Single-reviewer publication remains the baseline moderation rule for M001.
- The slice should not depend on a browser-only continuation shim for reviewer access.

## Integration Points

### Consumes

- `front-end/src/app/core/auth/data-access/auth.service.ts` — existing Supabase-backed reviewer sign-in and session handling seam.
- `front-end/src/app/core/guards/auth.guard.ts` — restricted-route enforcement that must admit real reviewer sessions and block anonymous access.
- `front-end/src/app/features/dashboard/` — restricted dashboard shell and current reviewer workflow surface.
- S03 reviewer moderation outputs — existing review/status/publication workflow that this slice must exercise through real auth.
- S05 assembled proof path — current end-to-end publication proof that needs a real authenticated reviewer leg.

### Produces

- Real authenticated reviewer proof path — evidence that the moderation workflow works through actual reviewer login rather than demo continuation.
- Reviewer session closeout proof — evidence that sign-out works after moderation activity.
- Slice context for planning — clarified human expectations about entry path, proof depth, and acceptable failure UX.

## Open Questions

- How reviewer accounts should be provisioned in local/dev proof environments — current thinking is that a manually seeded Supabase auth user is acceptable for this slice if it keeps the proof real.
- Whether privileged Supabase credentials should be used only for setup/seeding versus broader administration from the repo — current thinking is setup-only, with no frontend exposure and no scope expansion in this slice.
- How much of the routed reviewer workflow from S05 is still trustworthy without reproof once real auth is enforced — current thinking is that S06 should explicitly re-exercise the critical path rather than assuming prior browser-only proof still stands.
