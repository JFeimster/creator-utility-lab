# Creator Utility Lab — Fast Beta Release OS

**Build → classify → commit intended files → hand off → exit.** Do not use Codex to watch GitHub or Vercel. These rules apply automatically when editing this repository.

## Architecture
- Three Next.js apps: apps/web, apps/creator-studio, apps/strange-tools; pnpm/Turborepo.
- Shared infrastructure: packages/ui, packages/tool-engine, packages/registry, packages/themes, packages/ai.
- Preserve source manifests in data/source, original product IDs, public routes, working URLs and the pnpm lockfile.
- Never claim simulated tools have real provider/AI/CRM/payment integrations.

## Beta execution model
1. Inspect only files relevant to the assignment. Implement real functionality, not a new audit.
2. Identify the **exact task-owned files**. Use release-risk classification; no model-driven broad test or browser loop.
3. **Low risk (light or standard):** push a fast-forward commit to main. No PR. This deliberately allows CI to finish after the push and Vercel to deploy independently.
4. **High risk (critical):** authentication, permissions, billing/payments, shared infrastructure, APIs/global routes, production config, release policy, or unrecognized files. Push a feature branch and open a PR. **Owner or ChatGPT reviews CI and merges later.** No automatic merge.
5. Use the authorized shipping script with explicit files:
   pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Feature" -Paths @("apps/creator-studio/app/tools/example.tsx")
6. **Default: skip local tests in Codex.** GitHub Actions runs risk-selected verification and publishes a JSON release report after PR or main push. Use -RunLocalTests only when specifically requested.
7. Return the commit SHA, direct-main/PR route, changed files, and CI/deployment status **pending**. End the session immediately.

## Safety
- Exact task-owned staging only; no repository-wide git add -A, no unreviewed unrelated files or credentials.
- Direct-main pushes are non-force/fast-forward only. A stale or divergent local branch is a blocker, not permission to force push.
- Original data/source and secret files cannot be released with the script. Security/payment/shared code always uses PR.
- A direct push starts production **before CI necessarily completes**; this beta tradeoff is intentional. Follow up from ChatGPT if CI fails; do not claim a passing test or production health before verification.
- Do not bypass branch protection, use paid integrations, publish data, or run business-side effects unless separately authorized.

## ZERO-POLLING CONTRACT
Never run gh pr checks --watch, repeatedly poll Actions, wait for Vercel deployments, run automatic browser acceptance in Codex, or generate status narration while external services work. Never turn routine development into a multi-hour release session. The definition of done is **direct main push or high-risk PR submitted**.

## Available checks (run by GitHub Actions)
- pnpm check:registry; pnpm lint; pnpm test; pnpm typecheck; pnpm build
- pnpm test:e2e only for critical browser-related changes.
- Reports: GitHub Actions run summary and artifact creator-utility-release-report.
- node scripts/release-risk.mjs --base origin/main inspects committed diff without running tests.

See docs/fast-release-os.md for beta risk routing, commands and release reporting.
