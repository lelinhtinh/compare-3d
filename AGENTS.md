# Compare 3D

Use the existing checkout. For substantial UI/UX work, delegate to the three
project agents in `.codex/agents/`:

1. Run `ux_audit` and `library_audit` in parallel to identify user-facing issues
   and reusable components. Define acceptance criteria from the request and
   the audits before integrating the changes.
2. Give implementation agents distinct file ownership if dividing the work.
   The lead agent owns integration and resolves conflicting findings.
3. Ask `qa` to verify the integrated result independently against the acceptance
   criteria. Resolve regressions and rerun affected checks before reporting
   completion. If custom agents are unavailable, cover these review and
   verification steps in the main session.

Run `npm run lint`, `npm run test -- --run`, `npm run test:e2e -- --run`, and
`npm run build` for full UI verification. In the configured Cloud environment,
use `--config node_modules/.compare-3d-vitest.mts` for the browser suite if the
local override is present. Use a real browser for responsive checks and flows
that depend on actual URL state or WebGL.
