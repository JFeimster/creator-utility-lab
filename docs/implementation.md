# Implementation contract

All 15 identifiers, titles, collection identifiers, original functional specifications, integration requirements, monetization concepts, theme IDs, and safety requirements remain in `data/product-registry.json` and the unmodified source files. The registry adds only `localPath` and `implementationStatus`.

The source collection describes concepts with broad workflow requirements. `packages/tool-engine` supplies locally proposed deterministic rules for each product. They are illustrative decision aids, not source formulas or predictions. The UI labels every result as local and exposes assumptions. No providers are connected, and the apps make no external sends, payments, database writes, or provider calls. The AI Excuse Generator is a local template despite its source title.

The shared input form is intentionally general. Fields are interpreted by individual modules; sponsorship uses price as CPM and cost as an hourly rate, membership uses conversion as churn, and SaaS value uses price as hourly value. These meanings appear in each result. Future revisions should give each tool a tailored input schema and form before production use.

The source theme is Quiet Intelligence OS. The central lab adapts the source palette into the requested experimental editorial direction; Creator Studio uses an after-dark violet/rose identity; Strange Little Tools uses a Dada/neo-brutalist red, yellow, and cobalt identity. All use visible focus, responsive layouts, and reduced-motion handling. Wordmark/icon and social-preview artwork are original local SVGs.

Apps use ports 3000 (lab), 3001 (creator), and 3002 (strange). Each is deployed as an independent Vercel project with its app path as the root directory and shared workspace packages included. Production URL variables are set in all three projects: `NEXT_PUBLIC_LAB_URL=https://creator-utility-lab.vercel.app`, `NEXT_PUBLIC_CREATOR_STUDIO_URL=https://creator-studio-beta-ashen.vercel.app`, and `NEXT_PUBLIC_STRANGE_TOOLS_URL=https://strange-little-tools.vercel.app`. Local development defaults use localhost.

The `@lab/ai` package is a server-only extension boundary that deliberately returns `unconfigured` and makes no requests. `.env.example` documents future key names without enabling integrations.

Release checks: `pnpm lint`, `pnpm check:registry`, `pnpm test`, `pnpm typecheck`, `pnpm test:e2e`, and `pnpm build`. CI runs the same gates. Playwright covers all 15 local routes, one directory launch/search workflow, and CSV import processing.

Flash UI registration is recorded in `data/flash-ui-registration.json` with all 15 original product IDs and verified production destinations. Flash UI PR [#133](https://github.com/JFeimster/flash-ui-portfolio/pull/133) adds direct launch actions to the existing Creator Economy and Strange Little Tools collection entries. Original prompts, collection IDs, specifications, prototype paths, and assets are preserved. Do not rewrite the Flash UI `data/site-registry.json` or publish unverified deployment paths.

## Other inspected source material

The Flash UI docs/batch-27-tool-factory.md specification describes local intake/brief, calculator, scorecard, and checklist archetypes with validation, copy, and download. This project reuses those local interaction principles but does not claim compatibility with the Flash UI factory JSON contract. A data/connected-resources.json resource was not available at the inspected path; no connected-resource metadata is assumed.
