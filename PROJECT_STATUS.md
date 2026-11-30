# Project status

**Current stage:** local implementation ready for automated release validation. GitHub repository and production projects have not yet been published or verified.

## Architecture

pnpm workspace and Turborepo manage three independent Next.js apps. Shared UI, product registry, theme data, tool engine, and AI boundary are separate workspace packages. Each app has a standalone root directory suitable for an independent Vercel project; shared workspace packages require monorepo dependency resolution.

## Tool status

All 15 source IDs have a local workflow. Results are deterministic and explain their assumptions. The Creator Studio includes portfolio HTML export, revenue CSV import, sponsorship economics, churn sensitivity, a local task list, launch planning, and offer scenarios. Strange tools provide offline language, website-copy, business-risk, side-hustle, SaaS, and startup analyses. The startup review does not fetch facts about real companies. Results are not professional advice.

## Deployment

Expected Vercel roots are `apps/web`, `apps/creator-studio`, and `apps/strange-tools`, on `main`. Set all three `NEXT_PUBLIC_*_URL` values to verified production domains on each deployment. No custom domain or integration is configured here. See `docs/implementation.md`.
