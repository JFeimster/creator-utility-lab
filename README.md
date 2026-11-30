# Creator Utility Lab

A local-first pnpm/Turborepo workspace with 15 source-linked creator and strange tools across three distinctly styled Next.js apps.

## Run locally

Requires Node 20+ and pnpm 12.3.4. Run `pnpm install`, then `pnpm dev`. Visit http://localhost:3000, http://localhost:3001, and http://localhost:3002. Run `pnpm lint`, `pnpm test`, `pnpm typecheck`, `pnpm test:e2e`, and `pnpm build` for release checks.

The source manifests and theme registry are preserved under `data/source/`. Read `docs/implementation.md` for source versus locally proposed rules, limitations, and future deployment notes. Set `NEXT_PUBLIC_LAB_URL`, `NEXT_PUBLIC_CREATOR_STUDIO_URL`, and `NEXT_PUBLIC_STRANGE_TOOLS_URL` to production destinations for cross-app navigation. No provider accounts or paid AI service are used by the apps.
