# Project status

**Current stage:** initial production release and Flash UI integration complete. The private GitHub repository is `JFeimster/creator-utility-lab`. All fifteen products are live from the verified `main` source commit `4d965d42e9c439fd017f82b9d560953725e6a0fc`; the release metadata and Flash UI registration are recorded in this repository.

## Architecture

pnpm workspace and Turborepo manage three independent Next.js apps. Shared UI, product registry, theme data, tool engine, and AI boundary are separate workspace packages. Each app uses a standalone Vercel project root with access to workspace packages outside that root.

## Tool status

All 15 product IDs have deterministic local workflows with visible assumptions. Creator Studio includes portfolio HTML export, revenue CSV import, sponsorship economics, churn sensitivity, a local task list, launch planning, and offer scenarios. Strange Little Tools provides offline language, website-copy, business-risk, side-hustle, SaaS, and startup analyses. The startup review does not fetch facts about real companies. Results are not professional advice, and the apps have no connected data providers.

## Vercel production

All three projects are connected to `JFeimster/creator-utility-lab`, use `main`, Next.js, Node 22.x, and the pnpm monorepo. Public production domains are assigned; Vercel Authentication protection applies to previews, while production domains are public.

| Application | Project ID | Production URL | Verified deployment |
| --- | --- | --- | --- |
| Lab | `prj_B3vpZT7qFogNJR5ZZfGl5Y2EeEPk` | https://creator-utility-lab.vercel.app | `dpl_CiHKhE1KVCS1mPPakcVfybzT8Xyj` |
| Creator Studio | `prj_X7aP1ipLgzFBEfbZC7nV7c1vZzQS` | https://creator-studio-beta-ashen.vercel.app | `dpl_4NGauTqFJoPECDaULyxqS7ZRrHdE` |
| Strange Little Tools | `prj_tJ5LSHKAgbJ5GCbfn7GPjf8DuVOM` | https://strange-little-tools.vercel.app | `dpl_4WSw4vpfBeksipgQmqT8QgfCj5aH` |

The production URL variables are configured in all three production environments. Fifteen product routes returned HTTP 200. Production browser checks found no broken assets, JavaScript errors, or localhost links; Lab search and cross-app links worked, and representative Creator Studio and Strange Little Tools input-to-output workflows completed.

## Flash UI integration

PR [#133](https://github.com/JFeimster/flash-ui-portfolio/pull/133) merged as `2e59ce32325c3227d805be1ca1a980f970cdb9c6` and deployed as `dpl_7s6NqEmDnSynL8RxaX7x9CdTvD8f` at https://flash-ui-portfolio.vercel.app/. The original product IDs and collection entries now show direct launch actions on:

- https://flash-ui-portfolio.vercel.app/collections/creator-economy-products/
- https://flash-ui-portfolio.vercel.app/collections/strange-little-tools/

The registration file is `data/flash-ui-registration.json`. The public portfolio receives product IDs and verified launch destinations only; private source files are not included.

## Next feature batch

Tailor each product's inputs and validation to its own workflow, starting with the Creator Studio revenue import and sponsorship tools. Keep calculations local and expose assumptions with each result.
