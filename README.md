# Creator Utility Lab

A local-first pnpm/Turborepo workspace with 15 source-linked creator and strange tools across three distinctly styled Next.js apps.

## Run locally

Requires Node 22+ and pnpm 12.3.4. Run pnpm install, then pnpm dev. Visit http://localhost:3000, http://localhost:3001, and http://localhost:3002. Available commands: pnpm lint, pnpm check:registry, pnpm test, pnpm typecheck, pnpm build, pnpm test:e2e.

Original source manifests and theme registry remain in data/source. Read docs/implementation.md for source versus proposed rules, limitations, and deployment notes. Set NEXT_PUBLIC_LAB_URL, NEXT_PUBLIC_CREATOR_STUDIO_URL, and NEXT_PUBLIC_STRANGE_TOOLS_URL to production destinations for cross-app navigation. No paid AI provider is connected.

## Fast Beta Release OS

Codex builds, ships, and **exits**. Low-risk changes commit and fast-forward push directly to main. High-risk changes (auth, payments, shared infrastructure, global UI/route changes) open a PR for owner or ChatGPT-assisted merge. No Codex CI polling or Vercel browsing.

Use the existing release script with exact task-owned paths:

    pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Update tool" -Paths @("apps/creator-studio/app/tools/tool.tsx")

Routine local tests are skipped by default. Add -RunLocalTests to opt in. GitHub Actions independently validates **main pushes and PRs** and publishes an Actions job summary plus JSON release artifact; Vercel deploys main independently and is not held behind post-push test results.

Read AGENTS.md and docs/fast-release-os.md for route classification, explicit staging and risks. A pushed commit is not proof that CI or production verification has passed.

## Reusable Product Factory

`factory/` contains a configuration-driven generator for separate Flash UI product monorepos. Start with [factory/README.md](factory/README.md) and its Business Finance Tools example. Generation is local-only; it does not create a remote repository or deployment.
