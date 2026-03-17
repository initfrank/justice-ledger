---
estimated_steps: 4
estimated_files: 5
---

# T01: Materialize the application source tree and lock the anonymous/public boundary

**Slice:** S01 — Anonymous intake foundation
**Milestone:** M001

## Description

Research proved the current worktree does not yet contain the expected app source, which blocks normal implementation. This task first restores or materializes the real application files into the worktree, then uses the discovered Angular routing/auth seams to make the anonymous intake entry path public while keeping reviewer and admin surfaces restricted.

Load the `frontend-design` skill only if route work also requires building or refining the intake entry UI shell in this task; otherwise focus on repository materialization and routing/auth composition.

## Steps

1. Confirm the expected application source is missing or incomplete in this worktree, then materialize/sync the real repository contents without leaving the worktree.
2. Identify the actual Angular route table and auth guard/service files present after materialization, updating the plan notes if their names differ from research assumptions.
3. Wire a dedicated anonymous intake route that is reachable without login and keep reviewer/admin/dashboard routes behind the existing restricted auth boundary.
4. Add or update a focused verification check proving the intake route is public while restricted routes still reject or redirect unauthenticated visitors.

## Must-Haves

- [ ] The worktree contains the real application source needed for S01 execution.
- [ ] Anonymous intake routing is explicitly public and does not inherit reviewer/admin auth guards.
- [ ] Restricted reviewer/admin routes remain protected after the routing change.

## Verification

- `find . -maxdepth 8 -type f | sort | head -500`
- Project-native route/auth verification proving anonymous intake is reachable without login and restricted routes are still blocked.

## Observability Impact

- Signals added/changed: route guard outcomes and route-table wiring for public vs restricted entrypoints.
- How a future agent inspects this: read the route table, auth guard wiring, and run the targeted route/auth verification.
- Failure state exposed: missing source tree, intake route accidentally guarded, or restricted routes accidentally opened.

## Inputs

- `.gsd/milestones/M001/slices/S01/S01-RESEARCH.md` — identifies the missing-source-tree risk and the priority of proving the public/restricted boundary first.
- `.gsd/PROJECT.md` — confirms the expected Angular standalone + Supabase-auth architecture the restored files should match.

## Expected Output

- `front-end/src/app/app.routes.ts` or discovered equivalent — updated routing that exposes anonymous intake publicly and preserves restricted auth on reviewer/admin routes.
- One or more discovered auth/routing files — concrete boundary wiring ready for intake feature implementation.
