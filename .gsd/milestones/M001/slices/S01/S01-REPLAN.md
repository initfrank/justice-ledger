# S01 Replan — Anonymous intake foundation

## Blocker Discovered

- **Task:** T01 — Materialize the application source tree and lock the anonymous/public boundary
- **Blocker:** The M001 worktree and reachable git refs do not contain the promised Angular/Supabase application source tree.
- **Why this blocks the original plan:** The remaining S01 tasks assumed an existing `front-end/` app, real auth guards, and a real persistence path that could be extended. T01 verified those inputs do not exist anywhere reachable from this repository state, so the original implementation and runtime-verification tasks cannot proceed as written without fabricating a parallel application scaffold.

## What Changed in the Plan

The slice plan is now split into two phases:

1. **Unblock the repository state first** by obtaining or restoring the real application source into this worktree.
2. **Resume the original intake implementation and proof work only after that prerequisite is satisfied.**

This keeps T01 as a historical blocker record, preserves the requirement that S01 be implemented against the real app rather than an invented replacement, and makes the next executable action explicit.

## Incomplete Tasks Modified, Added, or Removed

### Modified

- **T02** was rewritten.
  - **Before:** Directly implement the Spanish-first intake flow and token issuance.
  - **After:** First restore or import the real application source and verify the concrete route/auth/persistence seams needed by S01 now exist in this worktree.
  - **Why:** The original T02 depended on files and systems that were proven absent.

- **T03** was rewritten.
  - **Before:** Add slice-level proof for the completed anonymous intake flow.
  - **After:** Implement the Spanish-first anonymous intake flow, token issuance, and success state only after T02 has restored the real app sources.
  - **Why:** The original implementation work had to move later because the prerequisite codebase is missing.

### Added

- **T04** was added.
  - **Purpose:** Add the durable slice-level automated and runtime proof after the app has been restored and the intake flow implemented.
  - **Why:** The original proof task still needs to exist, but it now belongs after the repository-unblock and implementation work.

### Removed

- No completed tasks were removed.
- No incomplete task IDs were deleted; instead, the work was rewritten and sequenced to match the blocker reality.

## New Risks / Considerations

- **Source provenance risk:** When the real app source is restored, the executor must verify it is the intended application and not a newly invented scaffold.
- **Path drift risk:** The eventual source tree may not use the exact `front-end/` and `supabase/` paths assumed by the original plan. Future tasks now explicitly require discovered equivalents to be recorded and used.
- **Schedule risk:** S01 cannot produce runtime proof until the missing source is supplied, so downstream slices remain blocked on repository restoration.
- **Verification continuity risk:** Once the app arrives, the executor must preserve the anonymous/public boundary evidence discovered in T01 and then re-establish executable proof without skipping the real-route and real-auth checks.

## Replan Outcome

S01 remains aimed at the same end-state — a Spanish-first anonymous intake flow with private case-token issuance outside reviewer/admin auth — but the remaining work is now executable against the repository state actually provided. The next task is to restore the real application source into the worktree and verify the concrete seams before any feature implementation resumes.
