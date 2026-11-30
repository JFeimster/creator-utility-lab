const descriptions: Record<string, string> = {
  'creator-portfolio-builder': 'Draft a creator portfolio with editable templates, selected work, a featured offer, and a standalone HTML export. Your draft stays in this browser.',
  'fan-revenue-intelligence': 'Map a creator revenue CSV, preview validated rows, and compare revenue by plan and status. Imported member details stay in your browser.',
  'creator-sponsorship-rate-calculator': 'Build an editable sponsorship quote from reach, deliverables, production, exclusivity, usage rights, and revision assumptions.',
  'membership-churn-predictor': 'Compare membership churn assumptions with recent cohort rates and see low, baseline, and high retention sensitivity scenarios.',
  'creator-agency-os': 'Organize a local creator campaign brief with owned tasks, due dates, status, and downloadable operations reports.',
  'digital-product-launch-planner': 'Estimate a digital product launch scenario after editable platform fees and launch costs, then download a structured planning brief.',
  'creator-content-offer-planner': 'Plan a creator offer ladder with editable tier prices, a core conversion scenario, and concrete publishing next steps.',
  'terrible-business-idea-detector': 'Stress-test a business idea using your demand evidence, differentiation, reachable buyers, and a capped experiment budget.',
  'corporate-bs-translator': 'Translate common corporate jargon into plain language and add an audience-specific action and deadline with offline rules.',
  'side-hustle-reality-checker': 'Estimate side-hustle contribution, break-even sales, fees, expenses, and effective hourly value from your own scenario.',
  'website-roast-machine': 'Run an offline website-copy check for audience, outcome, call to action, and supplied proof. No page is fetched.',
  'passive-income-bullshit-detector': 'Inspect a passive-income claim against modeled revenue, costs, setup effort, maintenance, and customer support hours.',
  'ai-excuse-generator': 'Draft an honest deadline update with a selected tone, accountable recovery action, and realistic next-update date. No AI call is made.',
  'is-this-saas-worth-paying-for': 'Compare a software subscription with measured time value, monthly usage, and other costs avoided in an editable scenario.',
  'startup-graveyard-analyzer': 'Review a startup scenario by its weakest assumption, evidence, runway, costs, and workload without inventing company history.',
};

export function getProductSeoDescription(id: string) {
  return descriptions[id] ?? 'Run a focused Creator Utility Lab workflow with offline rules, visible assumptions, and exports you control.';
}
