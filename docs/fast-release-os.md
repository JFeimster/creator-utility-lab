# Creator Utility Lab — Fast Beta Release OS

## Short version

- **Low risk:** implement, classify, stage only task files, commit, fast-forward push directly to main, exit. No PR or local test suite by default.
- **High risk:** implement, stage, commit on a feature branch, push and open a PR; exit. User or ChatGPT reviews CI and merges separately.
- **GitHub Actions:** automatically run risk-selected tests for **both PRs and pushes to main**. Write Actions job summary and downloadable JSON release report.
- **Vercel:** automatically deploy updated main across the three existing apps; deployment is not blocked by post-push CI.
- **ChatGPT:** examine latest release report, CI errors, production deployments and affected routes when requested.

## Classification

| Risk | Examples | Shipping |
| --- | --- | --- |
| Light | README, docs | Direct main |
| Standard | Isolated individual app modules, feature tests | Direct main |
| Critical | Auth, security, billing, payment, API/global UI/navigation, shared packages, build/runtime config, release scripts, unknown paths | PR; manual or ChatGPT-assisted merge |
| Protected | Original data/source or credentials | Blocked without separate migration/secret handling |

The classifier is intentionally conservative. For example, app-level entrypoint changes and shared UI packages remain high risk. For security-sensitive code, manual review is part of the beta release.

## Use the release script

From a synchronized local repo, with Git and Node:

    pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Update an isolated creator tool" -Paths @("apps/creator-studio/app/tools/tool.tsx")

The script detects risk automatically. An isolated tool file goes straight to main; auth/shared code goes to a PR. You can run it from a clean feature branch if it contains the latest origin/main; low-risk branch commits fast-forward to main. A high-risk change on local main creates a release feature branch before commit. It does **not** force-push or overwrite other changes.

Only exact -Paths files are staged. Files outside the listed paths remain local and uncommitted. If unrelated changes are already staged, shipping stops. Source manifests and credential files are blocked.

### Optional local validation

Skip by default to save Codex usage:

    pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Feature" -Paths @("apps/creator-studio/app/tools/tool.tsx") -RunLocalTests

Use that flag only for a specific need. Otherwise GitHub Actions tests the pushed code after the developer exits. A post-push failure may occur **after Vercel deploys**; this is a conscious beta risk, not a green test guarantee.

## Release report

The existing CI workflow runs on PRs **and** push to main. The Actions run displays a short summary and attaches artifact creator-utility-release-report containing artifacts/ci-release-report.json with:
- Commit SHA, trigger and run URL
- CI status
- Release risk and browser gate
- Changed files when Git history allows
- Production not independently verified
- Next action when CI fails

There is no scheduled or ongoing ChatGPT review; ask ChatGPT when you want it to inspect current GitHub/Vercel status. The agent should not wait for the release report.

## Production

Vercel continues to auto-deploy main:
- https://creator-utility-lab.vercel.app/
- https://creator-studio-beta-ashen.vercel.app/
- https://strange-little-tools.vercel.app/

A passing CI run does not prove production app behavior. No new Vercel resources or credentials are created.

## Why this is lean

No native auto-merge configuration, branch-protection ceremony, custom Actions merge bot, or Codex CI polling is required. High-risk PRs can be reviewed and merged directly in GitHub or through ChatGPT after reading their actual check results.
