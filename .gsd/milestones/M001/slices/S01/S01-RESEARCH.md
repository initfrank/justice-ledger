# M001 / S01 — Research

**Date:** 2026-03-17

## Summary

S01 owns R001, R002, R004, and R013 and supports the later milestone proof in R016. The intended product shape is clear from project context and decisions: anonymous intake must be a public, Spanish-first flow that is explicitly separate from reviewer/admin authentication; it must collect structured incident data plus a narrative; and submission must return a private case token for later continuity.

This work is currently blocked by an important repository reality: the working tree provided for this research unit does not contain the expected application source files referenced by milestone context (`front-end/src/app/...`, Supabase scaffold, or any runnable app code). Within `C:/Users/fafv5/source/repos/justice-ledger/.gsd/worktrees/M001`, only `.gsd` metadata and runtime files are present. That means the planner should treat S01 first as a repository/materialization check before assigning normal implementation tasks. The architecture recommendation itself is still stable: add a public intake route outside auth guards, define a report submission contract with token issuance at write time, and keep reviewer auth reuse isolated to restricted routes only.

## Recommendation

Treat S01 as a targeted research result with an immediate prerequisite: restore or materialize the actual application files into this worktree before planning execution tasks. Once source is present, the preferred approach is to extend the existing Angular standalone app instead of inventing a parallel app: add a Spanish-first anonymous intake route on the public side, reuse existing restricted auth only for reviewer/admin areas, and persist anonymous reports with a generated private case token at creation time.

Implementation should prove the public/restricted boundary first, because that is the slice's highest-risk assumption and the main milestone risk called out in roadmap/context. After that, define the anonymous intake data contract for structured fields + narrative, then wire token issuance into the submission success state. This order best protects against accidentally entangling the reporter path with the existing auth-oriented scaffold.

## Implementation Landscape

### Key Files

- `.gsd/PROJECT.md` — Confirms the product architecture: Angular standalone app, existing Supabase-backed auth for restricted operators, anonymous reporter path still missing.
- `.gsd/DECISIONS.md` — Hard constraints for S01: anonymous intake without public accounts (D002), token-only continuity (D003), Spanish-first public/reporter surfaces (D007).
- `.gsd/REQUIREMENTS.md` — S01-owned requirements: R001, R002, R004, R013.
- `.gsd/milestones/M001/M001-CONTEXT.md` — Names the expected existing code seams (`front-end/src/app/app.routes.ts`, auth service, dashboard scaffold) that execution should target once the worktree contains app code.
- `.gsd/milestones/M001/M001-ROADMAP.md` — Establishes slice boundary: deliver anonymous submission contract, public submission route/UI, and case-token record shape.

### Build Order

1. **Verify or restore source tree presence in this worktree.** No implementation planning is reliable until `front-end/` and referenced source files actually exist here.
2. **Prove route separation first.** Add/confirm a public anonymous intake entry path outside auth-guarded reviewer/dashboard areas so R001 is structurally satisfied.
3. **Define submission contract second.** Model structured incident fields plus narrative in the intake form and backend/write path to satisfy R002.
4. **Add token issuance at submission time third.** Return and persist a private case token as part of successful anonymous submission to satisfy R004 and unblock S02 continuity work.
5. **Polish Spanish-first surface last.** Ensure intake labels, helper text, and success/token messaging are Spanish-first to satisfy R013.

### Verification Approach

- First verification step for the executor: `find . -maxdepth 8 -type f` or equivalent repository inventory from the worktree root to confirm the application code is present before any slice build begins.
- Once source exists, verify route wiring by checking the Angular route table and ensuring anonymous intake is reachable without auth while reviewer/dashboard routes remain protected.
- Verify contract coverage with focused tests or route/service checks around anonymous submission payload shape and returned token.
- Verify observable behavior in the running app: a public user can open the intake page without logging in, submit a report in Spanish, and see a success state containing a private case token.

## Constraints

- Current provided worktree for this unit does not include the application source files described in milestone context; planner should not assume executable implementation can start immediately.
- S01 must preserve the hard boundary from decisions: anonymous reporter flow cannot depend on normal public account creation, and continuity is token-only in M001.
- Public/reporter-facing UX is Spanish-first; English-first scaffolding or placeholder copy would miss owned requirement R013.

## Common Pitfalls

- **Auth leakage into intake flow** — Do not place intake under existing authenticated shells, guards, or account-oriented services; the anonymous route must stand alone.
- **Token added as an afterthought** — Generate and persist the private case token at report creation time, not as a later manual or reviewer-side action, so continuity is guaranteed.
- **Narrative-only intake** — Do not rely solely on freeform text; S01 must capture structured incident fields plus narrative because downstream moderation/publication depends on shaped data.

## Open Risks

- The largest immediate risk is environmental: if the worktree remains metadata-only, the planner will need a prerequisite task to restore/sync the actual repository contents before execution agents can act on S01.
- Because the expected Angular/Supabase files were not present, exact file-level task decomposition inside `front-end/src/app/` could not be confirmed from this unit's filesystem and must be revalidated once source is available.

## Skills Discovered

| Technology | Skill | Status |
|------------|-------|--------|
| Frontend UI / Angular-style public intake surfaces | `frontend-design` | available |
