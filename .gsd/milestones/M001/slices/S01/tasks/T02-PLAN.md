---
estimated_steps: 4
estimated_files: 6
---

# T02: Restore the real application source into this worktree and re-establish concrete S01 seams

**Slice:** S01 — Anonymous intake foundation
**Milestone:** M001

## Description

T01 proved the remaining slice work cannot execute because the promised Angular/Supabase source tree is missing from this worktree and from reachable refs. This task restores the intended application source into the M001 worktree from the project’s real source-of-truth, then re-identifies the concrete route, auth, and persistence seams S01 must use.

This task must not invent a substitute scaffold. If the restored app uses different paths than the original plan assumed, record the discovered equivalents and treat them as canonical for the rest of S01.

## Steps

1. Restore, import, or sync the real application source into this worktree using the project’s intended source-of-truth.
2. Verify the restored tree now contains the executable app files needed for S01, including package/runtime entry points plus concrete route/auth/persistence seams.
3. Inspect the restored files and record the discovered equivalents for the original planned paths if they differ.
4. Update task output with the exact files future S01 tasks must extend.

## Must-Haves

- [ ] The worktree contains the real application source needed for S01.
- [ ] Concrete route, auth, and persistence files are identified from the restored app.
- [ ] No replacement or fabricated parallel scaffold is introduced.

## Verification

- Repository inventory commands show the restored app tree is now present in this worktree.
- Targeted file inspection confirms the real route/auth/persistence seams S01 will modify next.

## Observability Impact

- Signals added/changed: repository inventory now includes app source and executable entry files.
- How a future agent inspects this: restored file tree, identified route/auth/persistence files, and task notes documenting discovered path equivalents.
- Failure state exposed: missing or partial source restoration, wrong app imported, or unresolved implementation seams.

## Inputs

- T01 summary — documents the absence that must now be resolved.
- Project-provided source-of-truth for the real app — must be the basis of restoration.

## Expected Output

- Restored app files under `front-end/`, `supabase/`, or discovered equivalents.
- Task notes that map the original plan assumptions to the actual restored file paths.
