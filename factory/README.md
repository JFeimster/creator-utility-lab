# Flash UI Product Factory

Generate a standalone pnpm/Turborepo workspace from registered Flash UI collection manifests. It creates an application directory, typed product registry, one route per product, theme references, source copies, release scripts, and a short Codex implementation brief. Generated routes are clearly marked scaffolding; the factory does not turn specifications into functioning products by itself.

## Configuration

Use `factory/configs/*.json`. The schema is `factory/schemas/project-config.schema.json`. Keep project identity, applications, ports, source repo/ref, registered collection paths, themes and release policy in that one JSON file. Production URLs and deployment IDs are intentionally absent. `mode: "remote"` fetches a read-only registry, resolves each requested collection against its `dataPath`, and reads the canonical theme registry. `mode: "local"` reads the same relative paths from `-SourceRoot`.

Before any destination is created, the generator validates config, source collection membership, manifest structure, duplicate product IDs, application assignment and theme references. Missing sources fail with their path; the generator does not invent replacement specs. Original manifests are written under `data/source/` unchanged, alongside source registry snapshots.

## Initialize on Windows

Dry run:

```powershell
pwsh -NoProfile -File factory/scripts/initialize-project.ps1 `
  -Config factory/configs/business-finance-tools.json `
  -TargetBase 'C:\Users\jason\OneDrive\Desktop\Sites' `
  -DryRun
```

Generate a local workspace:

```powershell
pwsh -NoProfile -File factory/scripts/initialize-project.ps1 `
  -Config factory/configs/business-finance-tools.json `
  -TargetBase 'C:\Users\jason\OneDrive\Desktop\Sites'
```

The default base is that same `Sites` directory. If a parent Git repository exists, it is detected and reported; the generator initializes a separate local Git root inside the new destination and never runs Git mutations against the parent. Existing destination directories are always rejected.

Add `-InstallDependencies` to run `pnpm install` after generation. The script never cleans, overwrites, initializes a remote, creates Vercel resources, publishes or deploys. It initializes a local `main` branch in the new target only, with no remote configured.

## Generated output and handoff

The generator writes app shells and `/tools/<original-product-id>` routes, shared package entrypoints, normalized product and Flash UI registration exports, source copies, `CODEX_BUILD_PROMPT.md`, repository-specific `AGENTS.md`, focused registry checks, and the adapted Fast Beta release scripts plus GitHub Actions workflow. Read the brief and implement actual functionality against the preserved sources; do not label shells as completed tools.

The generated repository starts without a remote and with `repositoryAuthorized: false`. Initial publication is a separate reviewed bootstrap: create the intended repository, set and verify its origin, review the imported `data/source/` files for intentional inclusion, then explicitly authorize bootstrap in `factory.project.json`. Normal `scripts/codex-ship.ps1` refuses to run until authorization is configured. During routine releases, source manifests and credentials remain protected. Low-risk authorized changes can fast-forward to main; critical changes go through a PR for owner review. No auto-merge, polling, force-push or unrequested local test suite. A direct-main deployment may begin before CI completes.

For future Flash UI registration, review `data/flash-ui-registration.json`. It carries original product and collection IDs, repository, app, route and actual implementation state. Production destination remains null and verified remains false until independently confirmed. This factory does not modify Flash UI Portfolio or initiate deployment.

## Business Finance Tools example

The example uses one `finance-tools` application for the directory plus calculator, FinOps and ecommerce categories (port 3100). It imports 23 entries: 10 `functional-prototype` calculator definitions, 7 FinOps concepts and 6 ecommerce concepts. The 10 calculator entries retain these IDs:

`business-loan-true-cost`, `sba-acquisition-affordability`, `working-capital-gap`, `revenue-based-financing-calculator`, `credit-utilization-scenarios`, `cash-runway`, `freelance-rate-profit`, `agency-pricing-margin`, `ecommerce-break-even`, `business-valuation-quick-estimator`.

Their registered demo paths are preserved in the imported source manifest. The example brief calls for source review and formula-preserving reuse; it does not claim the destination already implements them. The other 13 entries are concept shells pending product work.
