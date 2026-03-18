# S01: Intake live-write truthfulness — UAT

**Milestone:** M002
**Written:** 2026-03-18

## UAT Type

- UAT mode: mixed
- Why this mode is sufficient: S01 changes both contract behavior and reporter-facing failure truthfulness, so it needs automated gate coverage plus a human walkthrough of `/intake` state transitions.

## Preconditions

- `front-end` dependencies are installed.
- The Angular app can run locally.
- For the live-success pass, valid `SUPABASE_URL` and `SUPABASE_ANON_KEY` are available for the real Supabase project.
- For the blocked-live-path pass, the tester can temporarily point the app at missing or intentionally broken live config/policy.
- Run these gates first:
  - `pnpm --dir front-end run test:intake-live-write`
  - `pnpm --dir front-end run build`
  - `powershell -NoProfile -Command '& { $env:SUPABASE_URL="https://caggarfggwuytfygaryl.supabase.co"; $env:SUPABASE_ANON_KEY="sb_publishable_qo4OMPjmUIeo08M1PML6hA_tlWQNmqB"; pnpm --dir front-end run verify:intake-live-supabase }'`

## Smoke Test

Open `/intake`, fill the required fields, submit once against a live-configured environment, and confirm the UI only shows the token success panel after the report is accepted by the live path.

## Test Cases

### 1. Live submission succeeds only after the Supabase-backed write path completes

1. Start the app with valid Supabase config.
2. Open `/intake` as an anonymous visitor.
3. Fill all required core fields.
4. Add optional confidential contact data.
5. Add one evidence link or note.
6. Submit the report.
7. **Expected:** The form transitions to the success panel, shows a `JL-...` private token, and shows a receipt date.
8. **Expected:** No copy claims local/demo persistence.
9. **Expected:** The success state appears only once the live path returns success.

### 2. Missing or broken live configuration fails visibly instead of silently falling back

1. Start the app with missing Supabase config or intentionally broken live-path config.
2. Open `/intake`.
3. Fill the required fields and submit.
4. **Expected:** The form stays on the intake surface and shows an explicit failure state.
5. **Expected:** The UI does not issue a success token card.
6. **Expected:** The app does not silently persist to demo/local storage while claiming success.
7. **Expected:** Operator inspection of intake telemetry shows `fallbackDisabled: true` and a `blockingPhase` of `supabase-readiness` or the failing write phase.

### 3. Companion-table failure stays truthful when the main report insert succeeded first

1. Use an environment where `intake_reports` can insert but one companion table path is intentionally blocked by policy or schema drift.
2. Open `/intake` and submit a report that includes the blocked companion data type.
3. **Expected:** The UI shows failure rather than success.
4. **Expected:** No token success state is shown for the incomplete write.
5. **Expected:** Operator diagnostics identify the blocked phase (`confidential-contact-insert` or `evidence-insert`) and list earlier completed phases.

## Edge Cases

### Readback unavailable after successful write

1. Exercise a case where the anonymous insert succeeds but confirmation fields are not readable in the insert response.
2. **Expected:** The submission is still treated as successful if all required writes completed.
3. **Expected:** Operator telemetry marks `readbackStatus: unavailable` rather than misreporting a hard failure.

## Failure Signals

- A successful intake submission appears when Supabase config is missing.
- The UI says the report was received but only local/demo storage was used on the main path.
- Companion-table write failures still produce a token success state.
- Intake telemetry lacks `blockingPhase`, `completedPhases`, or `fallbackDisabled` on live-path failure.
- `pnpm --dir front-end run test:intake-live-write` or `pnpm --dir front-end run build` fails.

## Not Proven By This UAT

- Reviewer queue/detail live reads, moderation writes, or public actor-record live reads.
- Full end-to-end intake → moderation → publication proof; that belongs to later M002 slices and final S05 proof.

## Notes for Tester

This slice intentionally keeps reporter-facing failure copy generic and Spanish-first. For operator truth, inspect the structured intake telemetry rather than expecting detailed raw Supabase errors in the public UI. Existing bundle budget warnings during `build` are known and do not invalidate S01.
