---
estimated_steps: 4
estimated_files: 4
---

# T02: Capture the successful artifact set and wire the proof into milestone closeout records

**Slice:** S06 — Successful live end-to-end Supabase walkthrough proof
**Milestone:** M002

## Description

Use the prepared environment and any T01 hardening to obtain one fully successful canonical live walkthrough run, then link that exact proof into the milestone records. Load the `test` skill for verification discipline and keep the work centered on the existing artifact contract rather than inventing new reports. This task closes the milestone loop by replacing earlier blocked-only proof with one successful timestamped artifact directory that future agents and humans can inspect directly.

## Steps

1. Re-run `pnpm --dir front-end run verify:end-to-end-live-supabase` until one timestamped directory under `front-end/.artifacts/verify-end-to-end-live-supabase/` contains a fully successful walkthrough summary and the required screenshots/trace files.
2. Inspect `summary.json`, `timeline.log`, `trace.zip`, `public-list.png`, `public-detail.png`, and `final-page.png` to confirm the real intake → reviewer queue/detail → moderation/publication save → public list/detail chain completed successfully and that the artifact contents match the command output.
3. Update `.gsd/REQUIREMENTS.md`, `.gsd/milestones/M002/M002-ROADMAP.md`, and `.gsd/milestones/M002/slices/S06/S06-SUMMARY.md` so they reference the successful canonical run, its artifact path, and the fact that S06 finished the live walkthrough proof bar for the milestone.
4. Run the final required regression/build checks and make sure the summary tells future agents which artifact directory is authoritative and what remaining operational caveats, if any, still matter.

## Must-Haves

- [ ] The successful proof is the canonical `verify:end-to-end-live-supabase` run, not a manual substitute or a second script.
- [ ] The artifact directory used as proof contains `summary.json`, `timeline.log`, `trace.zip`, `public-list.png`, `public-detail.png`, and `final-page.png`.
- [ ] Milestone closeout records reference the exact successful artifact path and validation outcome for `R038`.
- [ ] Final documentation preserves truthful operational notes without exposing secrets or committed reviewer session state.

## Verification

- `pnpm --dir front-end run verify:end-to-end-live-supabase`
- `pnpm --dir front-end run build`
- Manual inspection of the successful `front-end/.artifacts/verify-end-to-end-live-supabase/<timestamp>/` directory contents and `summary.json`

## Observability Impact

- Signals added/changed: milestone-level proof references to the successful canonical artifact set.
- How a future agent inspects this: open the exact artifact directory cited in `S06-SUMMARY.md`/`REQUIREMENTS.md`, then read `summary.json` and `timeline.log` first.
- Failure state exposed: if the final run regresses, the latest artifact directory and canonical command output remain the authoritative place to see which stage broke.

## Inputs

- `front-end/.artifacts/verify-end-to-end-live-supabase/` — artifact root populated by the canonical harness, with the successful timestamped directory produced after T01.
- `front-end/scripts/verify-end-to-end-live-supabase.mjs` — final authoritative live-proof command and artifact contract.
- T01 task summary — the exact env/session setup and any minimal harness/auth hardening required to obtain a successful run.
- `.gsd/milestones/M002/slices/S06/S06-PLAN.md` — slice stopping condition and required closeout linkage.

## Expected Output

- `front-end/.artifacts/verify-end-to-end-live-supabase/<successful-timestamp>/` — one authoritative successful artifact set for the real live walkthrough.
- `.gsd/REQUIREMENTS.md` — updated validation text referencing the successful canonical run and artifact path.
- `.gsd/milestones/M002/M002-ROADMAP.md` and `.gsd/milestones/M002/slices/S06/S06-SUMMARY.md` — slice marked complete with linked proof and concise forward-intelligence notes.
