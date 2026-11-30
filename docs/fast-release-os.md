# Creator Utility Lab Fast Release OS

## Default operating model

ChatGPT or Codex authors code. Local deterministic checks handle focused feedback. A single GitHub pull-request CI workflow is the independent release gate. **Codex never monitors that gate:** the ship script submits a PR, requests native GitHub auto-merge only when main requires the CI check, and ends immediately. The existing three Vercel connections automatically deploy main. This replaces routine Chromium installation with risk-driven browser testing.

### Risk levels

| Level | Sources | Required checks |
| --- | --- | --- |
| Light | README and ordinary Markdown/docs | Risk-classifier unit tests only; no pnpm install |
| Standard | App feature files, registry metadata and unit tests | Source registry, lint, Vitest, typecheck and three-app build |
| Critical without browser | Tool engine, provider interface, environment/build/release configuration | All deterministic checks; original source mutations blocked |
| Critical with browser | App entrypoints/layout, shared UI, public assets, routes/auth APIs, E2E tests | Deterministic checks plus Chromium Playwright |

Unknown paths fail closed. This monorepo currently builds all apps for code changes to protect against cross-package breakage. Narrowing later should use verified dependency-graph evidence.

### Implement locally

    node scripts/release-risk.mjs --base origin/main
    node scripts/codex-check.mjs --base origin/main

Local checks examine working-tree/untracked changes, install no browsers, and do not modify external state.

### Ship from a feature branch

    pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Short description" -Paths @("apps/web/app/page.tsx","tests/example.test.ts")
    pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Short description" -Paths @("apps/web/app/page.tsx") -NoMerge

Prerequisites: Git, authenticated GitHub CLI, Node 22, pnpm 12.3.4 and a feature branch. It validates uncommitted work, stages **only explicitly supplied file paths** (no `git add -A` against the entire repository), commits, pushes, and reuses or creates a PR. It performs a read-only required-check preflight and requests `gh pr merge --auto --squash` **without waiting**. GitHub waits and merges only after the protected `CI / verify` check passes. If branch protection is missing or unreadable, the script stops safely with the PR open; if `-NoMerge` is set, it ends after PR submission. It does not bypass protection or repeat state-changing operations after a failure.

### Production

Three independent existing Vercel projects deploy from main:
- https://creator-utility-lab.vercel.app/
- https://creator-studio-beta-ashen.vercel.app/
- https://strange-little-tools.vercel.app/

A successful GitHub merge does not prove that all deployments succeeded. Verify exact SHA and affected routes after release. Release tooling does not change Vercel project, environment or secrets.

### Limitations

A lightweight GitHub check still runs for every PR. Heavy Playwright only runs when browser-critical surfaces change. For material visual identity redesign, verify desktop and mobile rendering. Original source data/source remains protected.

If repository branch rules currently require a different check name, reconcile them against CI / verify before relying on unattended merge.

### Mandatory one-time GitHub setting

The repository is public and native auto-merge is enabled, but those settings **do not themselves guarantee CI-gated merging**. In repository Settings → Branches, protect `main`, require a pull request, and select required status check **`verify` / `CI / verify`**. If the protection check cannot be verified, the release script refuses to queue auto-merge and the PR remains open. No GitHub Actions auto-merge bot is needed.

### Zero-polling contract

After the PR is created and auto-merge is queued, the development agent must **stop**. Never run `gh pr checks --watch`, `gh run watch`, repeated workflow-status requests, or Vercel deployment polling. CI and Vercel continue independently. A later user-initiated ChatGPT review can inspect merge and deployment status. An unverified PR is never claimed as merged.
