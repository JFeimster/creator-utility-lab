# Creator Utility Lab

A local-first pnpm/Turborepo workspace with 15 source-linked creator and strange tools across three distinctly styled Next.js apps.

## Run locally

Requires Node 22+ and pnpm 12.3.4. Run pnpm install, then pnpm dev. Visit http://localhost:3000, http://localhost:3001, and http://localhost:3002. Available commands: pnpm lint, pnpm check:registry, pnpm test, pnpm typecheck, pnpm build, pnpm test:e2e.

Original source manifests and theme registry remain in data/source. Read docs/implementation.md for source versus proposed rules, limitations, and deployment notes. Set NEXT_PUBLIC_LAB_URL, NEXT_PUBLIC_CREATOR_STUDIO_URL, and NEXT_PUBLIC_STRANGE_TOOLS_URL to correct production destinations for cross-app navigation. No paid AI provider is connected.

## Fast Release OS

Operating rules are in AGENTS.md and docs/fast-release-os.md. For future tasks:

    node scripts/release-risk.mjs --base origin/main
    node scripts/codex-check.mjs --base origin/main
    pwsh -NoProfile -File scripts/codex-ship.ps1 -Title "Implemented feature" -Paths @("apps/web/app/page.tsx")

The release script stages **only explicitly listed task files** and handles authorized feature-branch commit, push and PR creation. If `main` requires `CI / verify`, it queues GitHub-native auto-merge and **exits without polling**. No required-check rule means it leaves the PR open, avoiding an unsafe immediate merge. One CI job runs classification for every PR, deterministic checks for code and Chromium only for browser-critical changes. Existing Vercel main integrations handle production deployment. Verify deployments separately; merging alone is not proof of production health.
