# Business Finance Tools — Codex implementation brief

## Objective

Implement a trustworthy financial tools directory for small businesses, operators, ecommerce sellers, financing advisors and fractional CFOs. Use the generated foundation; do not recreate its monorepo, product registry or routes.

## Application assignments

One Next.js app, `finance-tools` at `apps/finance-tools` (port 3100), owns the central directory and all three product groups. Preserve original IDs, titles, specifications, safety notes and prototype destinations from `data/source/`.

- **Business Calculators & Financial Tools (`business-calculators`)**: `business-loan-true-cost`, `sba-acquisition-affordability`, `working-capital-gap`, `revenue-based-financing-calculator`, `credit-utilization-scenarios`, `cash-runway`, `freelance-rate-profit`, `agency-pricing-margin`, `ecommerce-break-even`, `business-valuation-quick-estimator`.
- **FinOps & Cash Flow Automation (`finops-cashflow-automation`)**: `cash-flow-forecasting-studio`, `accounts-receivable-autopilot`, `invoice-exception-detector`, `expense-policy-agent`, `subscription-spend-auditor`, `fractional-cfo-client-portal`, `cash-conversion-cycle-planner`.
- **Ecommerce & Marketplace Sellers (`ecommerce-marketplace`)**: `amazon-seller-margin-calculator`, `shopify-profit-analyzer`, `inventory-reorder-planner`, `product-research-intelligence`, `returns-cost-calculator`, `ecommerce-funding-readiness-tool`.

## Build priorities

1. Make the home page a searchable central directory with clear collection groupings and working product routes.
2. Review the original `business-calculator-ideas.json` demos before rebuilding any calculator. The 10 entries are marked `functional-prototype`, browser-only, and have registered demo paths. Preserve and test their existing formulas, defaults, assumptions, validation and disclosures when reusing or porting them. Treat this as calculator reuse, not evidence that the generated shells already work.
3. Implement the 7 FinOps and 6 ecommerce concept products as actual local workflows from their source specifications. Start with user-entered or imported files; label mock data and unverified integrations. Do not claim live accounting, marketplace, bank, billing or AI connections.
4. Use the available shared packages and the referenced `quiet-intelligence-os` theme where useful. Keep the directory and tools responsive, keyboard accessible and clear about the financial assumptions and limits.
5. Keep calculations deterministic and inspectable. Do not initiate payments, messages, record writes or financing submissions.

## Acceptance

Every product presented as implemented must have validated inputs, meaningful results, visible assumptions and limitations, an accessible responsive interface, and tests for its calculations or workflow. Preserve every original product ID and source requirement. Unsupported integrations remain explicitly unconfigured. Generated route shells must not be marketed as functioning products.

## Release

Read the generated `AGENTS.md`. Follow its Fast Beta Release OS, exact-file staging and risk classifier. Shared packages, financial transaction handling, API, build or release changes go through a critical-risk PR for owner review; never auto-merge or poll CI/deployments.
