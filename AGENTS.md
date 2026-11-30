# Creator Utility Lab — Fast Release OS

**Build features, run focused checks, release through existing infrastructure.** These instructions apply to repository development tasks; do not repeat a long workflow in each prompt.

## Architecture
- Public pnpm/Turborepo monorepo: apps/web, apps/creator-studio, apps/strange-tools.
- Shared packages: ui, tool-engine, registry, themes, ai.
- Preserve original data/source manifests, source product IDs, existing routes, production domains and pnpm lockfile.
- Do not create duplicate backend services, app registries, ZIP tools or paid provider integrations.
- Browser-local demos remain labeled as demonstrations; never imply live CRM, AI or payment connectivity without verification.

## Default workflow
1. Inspect affected code and dependencies only, rather than starting a full repository audit for every task.
2. Implement working functionality. Fix code failures found during the authorized work.
3. Run node scripts/codex-check.mjs --base origin/main for local deterministic validation. This does not install Chromium.
4. For an explicitly authorized release, run pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Task title" -Paths @('path/to/changed-file.tsx') from a feature branch. Pass exact task-owned paths; do not stage unrelated or untracked local files.
5. GitHub Actions performs risk-classified verification. Browser acceptance runs only when browser-critical surfaces change. If main requires `CI / verify`, GitHub-native auto-merge handles the merge, and existing Vercel main connections deploy automatically. Without verifiable required checks the ship script leaves the PR open.
6. Return the PR URL/head SHA, affected apps/routes, and any real blockers. **End immediately after PR submission and confirmed native auto-merge request.** Do not wait for CI, assume a future merge SHA, or inspect deployments. Review production via ChatGPT when requested.

## Safety and verification
- scripts/release-risk.mjs decides light, standard and critical scopes; unknown paths fail closed.
- Shared UI, app layouts/navigation, auth, APIs and browser contracts require pre-merge browser acceptance. Frontend brand/identity redesign requires rendered desktop/mobile visual inspection when materially changed.
- Shared business logic, provider boundaries, package/build configuration and release tooling require deterministic CI. Original data/source is protected.
- **ZERO POLLING:** No `gh pr checks --watch`, repeated GitHub Actions queries, waiting for Vercel, continuous live-site browsing, CI-status loops or idle model narration during a release. Native GitHub auto-merge owns waiting.
- Require an independently verifiable `CI / verify` branch-protection check before requesting auto-merge; without it, leave the PR open. Never bypass required checks or branch protections. Diagnose unexpected external state-change failures read-only; do not repeat failed mutations blindly.
- Don't send real messages, make paid calls, expose secrets, or change external systems without the user's specific authorization.

## Commands
- pnpm dev — launch three apps on ports 3000, 3001, 3002
- pnpm lint; pnpm check:registry; pnpm test; pnpm typecheck; pnpm build — source checks
- pnpm test:e2e — browser suite, delegated to critical CI
- node scripts/release-risk.mjs --base origin/main — classify committed changes
- node scripts/codex-check.mjs --base origin/main — inspect local changes and validate
- pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "..." -Paths @("app/file.tsx") — stage only explicitly identified task files and request native auto-merge

Read docs/fast-release-os.md for rules and prerequisites.
