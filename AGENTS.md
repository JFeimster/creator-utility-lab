# Development-First Execution Directive

## Design acceptance

For frontend identity changes, inspect actual rendered desktop and mobile screenshots before merging. Check homepage composition, tool forms, populated results, errors, embeds, legal pages, navigation and computed contrast. Passing builds or functional tests alone does not establish visual acceptance. Preserve each app's independent visual system and keep source product IDs and routes intact.

**Build more. Ship faster. Preserve what works. Fix what breaks. Move forward.**

For authorized development and release work, inspect the real Git root and preserve unrelated files. Implement and validate the requested change before reporting progress. Continue through explicitly authorized GitHub, CI, deployment, and verification steps without pausing for routine decisions. Do not expose credentials, make paid AI calls, create paid infrastructure, bypass branch protections, or claim unverified success. If an unexpected external state-changing operation fails, diagnose it and stop that operation without retrying or trying another external mutation; report the actual blocker. Keep financial/provider outputs advisory and label assumptions, synthetic data, local rules, and unconfigured connections.

## Repository map

- `apps/web`: central product and collection discovery, port 3000
- `apps/creator-studio`: seven creator business tools, port 3001
- `apps/strange-tools`: eight experimental tools, port 3002
- `packages/ui`: shared interactive catalogs and tool interface
- `packages/tool-engine`: validated deterministic calculations and assessments
- `packages/registry`: source-linked product list
- `packages/themes`: imported Quiet Intelligence OS tokens
- `packages/ai`: server-only, currently unconfigured provider boundary
- `data/source`: unmodified Flash UI reference data
- `data/product-registry.json`: source-derived product metadata with local route additions

## Commands

- `pnpm dev`: run all apps
- `pnpm lint`: ESLint
- `pnpm check:registry`: verify all 15 products retain required source fields
- `pnpm test`: Vitest unit tests
- `pnpm typecheck`: strict app type checks
- `pnpm test:e2e`: Playwright browser smoke and critical workflows
- `pnpm build`: production builds for all apps

Treat `.next`, `node_modules`, `.turbo`, `coverage`, `test-results`, and `playwright-report` as generated. Preserve the pnpm lockfile. Production cross-app URLs must be supplied through the documented public environment variables and verified before release.

## External Operation Recovery Policy

Distinguish confirmed operation failures from response parsing failures, transport errors and uncertain operation outcomes.

When an external operation returns an unexpected response:

1. Reconcile actual resource state using read-only verification.
2. If the intended operation succeeded, reuse the resulting resource and continue.
3. If the outcome is uncertain, do not repeat the mutation.
4. If the operation definitively failed, diagnose and report the cause.
5. Use an alternative supported execution method when explicitly authorized for that recovery.
6. Never create duplicate resources, repeat paid operations or bypass security controls.
7. Continue unaffected authorized work whenever possible.

A malformed connector response is not automatically evidence of an unsuccessful operation.

Stop for material risks or unresolved blockers, not routine recoverable tooling limitations.
