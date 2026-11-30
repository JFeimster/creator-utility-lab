import { z } from 'zod';
export { mapRevenueCsv, parseCsv, parseRevenueAmount } from './revenue-csv';
export type { CsvRow, RevenueImport, RevenueMapping } from './revenue-csv';

const shared = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters.').max(100),
  description: z.string().trim().min(10, 'Add a little more detail.').max(2000),
  audience: z.coerce.number().min(0).max(100_000_000).default(1_000),
  price: z.coerce.number().min(0).max(10_000_000).default(25),
  conversion: z.coerce.number().min(0).max(100).default(2),
  cost: z.coerce.number().min(0).max(10_000_000).default(100),
  hours: z.coerce.number().min(0).max(100_000).default(5),
  engagement: z.coerce.number().min(0).max(100).default(4),
  deliverables: z.string().trim().default('1 short-form video'),
  usageRights: z.coerce.number().min(0).max(1000).default(0),
  usageMonths: z.coerce.number().min(1).max(60).default(3),
  exclusivityMonths: z.coerce.number().min(0).max(24).default(0),
  deliverableCount: z.coerce.number().int().min(1).max(100).default(1),
  revisionRounds: z.coerce.number().int().min(0).max(20).default(1),
  format: z.string().default('Short-form video'),
  sensitivityDelta: z.coerce.number().min(0.1).max(20).default(1),
  recentChurn1: z.coerce.number().min(0).max(100).default(4),
  recentChurn2: z.coerce.number().min(0).max(100).default(4),
  recentChurn3: z.coerce.number().min(0).max(100).default(4),
  launchWeeks: z.coerce.number().min(0).max(104).default(4),
  feeRate: z.coerce.number().min(0).max(100).default(3),
  fixedCost: z.coerce.number().min(0).max(10000000).default(0),
  variableCost: z.coerce.number().min(0).max(1000000).default(0),
  setupHours: z.coerce.number().min(0).max(100000).default(0),
  supportHours: z.coerce.number().min(0).max(100000).default(0),
  testBudget: z.coerce.number().min(0).max(10000000).default(300),
  differentiation: z.coerce.number().min(0).max(10).default(5),
  marketEvidence: z.string().default('Unverified idea'),
  audienceType: z.string().default('A first-time visitor'),
  cta: z.string().trim().max(160).default(''),
  proof: z.string().trim().max(500).default(''),
  offerTiers: z.string().max(1000).default('Free sample\nCore offer | 39\nExpanded offer | 79'),
  weakPoint: z.string().default('Customer demand'),
  runwayMonths: z.coerce.number().min(0).max(120).default(6),
  deadline: z.string().max(80).default('[date]'),
  task: z.string().max(240).default('Set the next campaign milestone'),
  owner: z.string().max(120).default('Campaign lead'),
  accountability: z.string().max(240).default('the next realistic update'),
  revenueCsvSegments: z.array(z.object({ label: z.string(), rows: z.number(), revenue: z.number() })).default([]),
  recurringCost: z.coerce.number().min(0).max(1000000).default(0),
  usesPerMonth: z.coerce.number().min(0).max(1000000).default(20),
  timeSaved: z.coerce.number().min(0).max(100000).default(2),
  csvRows: z.array(z.record(z.string(), z.string())).default([]),
  tone: z.string().default('friendly'),
  absurdity: z.coerce.number().min(1).max(5).default(3),
});

export type ToolInput = z.infer<typeof shared>;
export type ToolResult = { headline: string; metric: string; summary: string; steps: string[]; assumptions: string[]; details?: { label: string; value: string }[] };
const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0);
const pct = (value: number) => `${value.toFixed(1)}%`;
const baseAssumptions = ['Uses only the information entered in this browser.', 'Scenario math is illustrative; it is not a forecast or professional advice.'];
const result = (headline: string, metric: string, summary: string, steps: string[], assumptions: string[] = baseAssumptions, details?: ToolResult['details']): ToolResult => ({ headline, metric, summary, steps, assumptions, details });

export function evaluate(id: string, raw: unknown): ToolResult {
  const x = shared.parse(raw);
  const gross = x.audience * x.conversion / 100 * x.price;
  const net = gross - x.cost;
  switch (id) {
    case 'creator-portfolio-builder':
      return result(`${x.name}, clearly introduced`, x.description.slice(0, 92), `A first portfolio draft for ${x.name}. Lead with the audience outcome, then show proof and an easy next step.`, ['Replace the sample intro with your own voice.', 'Add three real projects and specific outcomes.', 'Preview on mobile, then download your standalone page.']);
    case 'fan-revenue-intelligence': {
      if (x.csvRows.length) {
        const rows = x.csvRows;
        const incomes = rows.map(row => Number(row.revenue));
        const total = incomes.reduce((sum, n) => sum + n, 0);
        const top = [...incomes].sort((a,b) => b-a).slice(0, Math.max(1, Math.ceil(incomes.length * .2))).reduce((sum,n) => sum+n, 0);
        const churned = rows.filter(row => /cancel|churn|inactive/i.test(Object.values(row).join(' '))).length;
        const segments = x.revenueCsvSegments.slice(0, 6).map(segment => `${segment.label}: ${segment.rows} rows · ${money(segment.revenue)}`);
        return result('Imported revenue snapshot', money(total), `${rows.length} valid rows imported locally. Recognized revenue totals ${money(total)}; the top 20% of rows account for ${total ? pct(top / total * 100) : '0.0%'} of revenue.`, ['Confirm that the export period and currency are consistent.', 'Compare plan and status segments before changing an offer.', 'Treat this as a single-period snapshot, not a trend or forecast.'], [...baseAssumptions, 'The selected revenue field was mapped and validated locally. Member identifiers were not analyzed.', `${churned} rows have a status containing cancel, churn, or inactive.`, ...segments], [{label:'Valid rows',value:String(rows.length)},{label:'Revenue total',value:money(total)},{label:'Top 20% share',value:total?pct(top/total*100):'0.0%'},{label:'Cancellation flags',value:String(churned)}]);
      }
      const paid = x.audience * x.conversion / 100;
      const membership = paid * x.price;
      return result('Revenue mix scenario', money(membership), `${Math.round(paid).toLocaleString()} paying fans at ${money(x.price)} per month produce ${money(membership)} in modeled monthly revenue.`, ['Compare this scenario with an exported, anonymized platform report.', 'Check whether a single offer dominates the mix.', 'Test one retention or bundle change and compare cohorts.'], [...baseAssumptions, 'This estimate uses audience × conversion × monthly price; no platform data is connected.'], [{ label: 'Paying fans', value: Math.round(paid).toLocaleString() }, { label: 'Monthly scenario', value: money(membership) }, { label: 'Annualized scenario', value: money(membership * 12) }]);
    }
    case 'creator-sponsorship-rate-calculator': {
      const reach = x.audience * x.engagement / 100;
      const formatFactor: Record<string, number> = { 'Short-form video': 1, 'Long-form video': 1.5, 'Story set': 0.55, 'Static post': 0.75, 'Newsletter': 1.1, 'Podcast': 1.2 };
      const baseRate = reach / 1000 * x.price * (formatFactor[x.format] ?? 1) * x.deliverableCount;
      const production = x.hours * x.cost * x.deliverableCount;
      const usage = baseRate * x.usageRights / 100;
      const exclusivity = baseRate * 0.2 * x.exclusivityMonths;
      const revision = baseRate * Math.max(0, x.revisionRounds - 1) * 0.1;
      const suggested = baseRate + production + usage + exclusivity + revision;
      return result('Sponsorship rate worksheet', money(suggested), `Working quote for ${x.deliverableCount} ${x.format.toLowerCase()} deliverable${x.deliverableCount === 1 ? '' : 's'} (${x.deliverables}): ${money(suggested)}.`, ['Replace estimated reach with recent average views for this format.', 'Price exclusivity by category and dates in the agreement.', 'Specify usage term, territory, paid amplification, and revisions in writing.'], [...baseAssumptions, 'Entered CPM is multiplied by estimated reach and a visible format factor; this is a negotiation worksheet, not a market-rate guarantee.', 'Production time is priced at the entered hourly rate for each deliverable.', `Usage premium is ${x.usageRights}% for ${x.usageMonths} months; exclusivity adds an illustrative 20% of base media value per month for ${x.exclusivityMonths} month(s).`, 'One revision round is included; additional rounds add an illustrative 10% of base media value each.'], [{ label: 'Estimated reach', value: Math.round(reach).toLocaleString() }, { label: 'Base media value', value: money(baseRate) }, { label: 'Production', value: money(production) }, { label: 'Usage rights', value: money(usage) }, { label: 'Exclusivity', value: money(exclusivity) }, { label: 'Extra revisions', value: money(revision) }]);
    }
    case 'membership-churn-predictor': {
      const atRisk = x.audience * x.conversion / 100;
      const historical = (x.recentChurn1 + x.recentChurn2 + x.recentChurn3) / 3;
      const lower = Math.max(0, x.conversion - x.sensitivityDelta);
      const higher = Math.min(100, x.conversion + x.sensitivityDelta);
      const lowerAtRisk = x.audience * lower / 100;
      const higherAtRisk = x.audience * higher / 100;
      return result('Retention sensitivity worksheet', `${Math.round(atRisk).toLocaleString()} members`, `At an assumed ${pct(x.conversion)} churn rate, about ${Math.round(atRisk).toLocaleString()} of ${x.audience.toLocaleString()} members may leave in the selected period, representing ${money(atRisk * x.price)} in recurring revenue.`, ['Compare the three entered cohort rates with the current period on the same billing basis.', 'Investigate cancellation reasons and tenure before choosing a retention change.', 'Compare the next observed cohort; the scenarios do not predict individual behavior.'], [...baseAssumptions, 'This is transparent cohort sensitivity analysis, not a trained prediction or individual risk score.', `Three entered historical rates average ${pct(historical)}.`, `At ${pct(lower)}, modeled attrition is ${Math.round(lowerAtRisk)} members (${money(lowerAtRisk * x.price)}).`, `At ${pct(higher)}, modeled attrition is ${Math.round(higherAtRisk)} members (${money(higherAtRisk * x.price)}).`], [{ label: 'Baseline churn', value: pct(x.conversion) }, { label: 'Three-period average', value: pct(historical) }, { label: `Lower (${pct(lower)})`, value: `${Math.round(lowerAtRisk)} members · ${money(lowerAtRisk * x.price)}` }, { label: `Higher (${pct(higher)})`, value: `${Math.round(higherAtRisk)} members · ${money(higherAtRisk * x.price)}` }]);
    }
    case 'creator-agency-os':
      return result('Campaign operating brief', `${x.hours} team hours · ${money(x.cost)}`, `${x.name}: ${x.description}`, ['Assign a named owner to each deliverable.', 'Record due dates, approval status, and dependencies in the local task board.', 'Track contracted, invoiced, and paid amounts separately before reporting cash collected.'], [...baseAssumptions, 'This campaign brief and task board are stored only in this browser; there is no team sync or client record system.'], [{ label: 'Budget', value: money(x.cost) }, { label: 'Capacity', value: `${x.hours} hours` }, { label: 'Next action', value: x.task }, { label: 'Due', value: x.deadline }]);
    case 'digital-product-launch-planner':
      { const fees = gross * x.feeRate / 100; const netAfterFees = gross - fees - x.cost;
      return result('Launch plan economics', money(netAfterFees), `At ${Math.round(x.audience * x.conversion / 100)} modeled buyers × ${money(x.price)}, gross is ${money(gross)}. After ${pct(x.feeRate)} estimated fees and ${money(x.cost)} entered launch costs, the scenario leaves ${money(netAfterFees)} before tax and refunds.`, ['Validate the promise with target buyers before building the full product.', `Set a weekly milestone across the ${x.launchWeeks}-week runway.`, 'Measure paid conversion, refunds, and support load after launch.'], [...baseAssumptions, 'Fee rate is an editable estimate; payment and platform fees vary.', 'Taxes, refunds, and unentered costs are excluded.'], [{ label: 'Gross scenario', value: money(gross) }, { label: 'Estimated fees', value: money(fees) }, { label: 'Launch costs', value: money(x.cost) }, { label: 'Net before tax/refunds', value: money(netAfterFees) }]); }
    case 'creator-content-offer-planner': {
      const buyers = Math.round(x.audience * x.conversion / 100);
      const tiers = x.offerTiers.split(/\r?\n/).map(line => line.split('|').map(value => value.trim())).filter(parts => parts.length >= 2 && parts[0] && Number.isFinite(Number(parts[1])) && Number(parts[1]) >= 0).slice(0, 5);
      const tierRows = tiers.map(([label, amount]) => ({ label: `Tier: ${label}`, value: money(Number(amount)) }));
      return result('Offer ladder worksheet', `${buyers.toLocaleString()} modeled buyers`, `${x.name} at ${money(x.price)} and a ${pct(x.conversion)} conversion assumption models ${money(gross)} gross revenue at the core tier.`, ['Give each tier a distinct audience outcome, not only more content.', 'Interview buyers before treating the conversion assumption as evidence.', 'Publish one clear next action and review support load after the first sales.'], [...baseAssumptions, 'Tier prices and buyer conversion are user-entered scenarios; no demand data is connected.'], [{ label: 'Core tier', value: money(x.price) }, { label: 'Modeled core revenue', value: money(gross) }, ...tierRows]);
    }
    case 'terrible-business-idea-detector': {
      const evidencePoints: Record<string, number> = { 'Unverified idea': 3, 'Customer interviews': 10, 'Active waitlist': 15, 'Paid preorders': 25 };
      const demand = evidencePoints[x.marketEvidence] ?? 3, differentiation = Math.round(x.differentiation * 2.5), economics = net >= 0 ? 20 : Math.max(0, 20 + net / Math.max(x.testBudget, 1) * 20), acquisition = x.audience > 0 ? 15 : 0, execution = x.hours <= 20 ? 15 : x.hours <= 40 ? 10 : 5;
      const score = Math.round(demand + differentiation + economics + acquisition + execution);
      return result(score >= 65 ? 'Not terrible. Prove it.' : score >= 40 ? 'Interesting, with homework.' : 'Idea needs a reality check.', `${score}/100`, `Heuristic stress test for ${x.name}. Evidence ${demand}/25 · differentiation ${differentiation}/25 · economics ${Math.round(economics)}/20 · reachability ${acquisition}/15 · test effort ${execution}/15.`, ['Ask five target buyers how they solve this today.', 'Compare alternatives and state what your idea does differently.', `Set a stop limit of ${money(x.testBudget)} and test the weakest assumption first.`], [...baseAssumptions, `Evidence level selected: ${x.marketEvidence}.`, 'The score weights user-selected evidence, differentiation, rough test economics, reachable buyers, and effort; it is not market research or investment advice.']);
    }
    case 'corporate-bs-translator': {
      const plain = x.description.replace(/circle back/gi, 'follow up').replace(/leverage/gi, 'use').replace(/synerg(y|ies)/gi, 'work together').replace(/paradigm shift/gi, 'major change').replace(/ideate/gi, 'think of ideas').replace(/low-hanging fruit/gi, 'easy first step').replace(/move the needle/gi, 'improve the result').replace(/bandwidth/gi, 'time').replace(/disrupt(ion|ive)?/gi, 'change').replace(/best-in-class/gi, 'strong').replace(/deep dive/gi, 'review').replace(/at the end of the day/gi, 'ultimately');
      const audienceLabel = x.audienceType.toLowerCase();
      const cta = x.cta.trim() || 'Confirm the next step';
      return result('Plain language', 'Jargon removed where recognized', `${plain}\n\nNext step for ${audienceLabel}: ${cta} by ${x.deadline}.`, ['Check that the translation preserves the original intent.', 'Replace the next step and deadline with an owned commitment.', 'Review before sending; this local phrase list can miss context.'], [...baseAssumptions, 'Offline phrase substitutions only; unrecognized language is preserved.', 'The original statement is not independently fact-checked.']);
    }
    case 'side-hustle-reality-checker': {
      const fees = gross * x.feeRate / 100;
      const totalHours = x.hours + x.supportHours;
      const netBeforeTax = gross - x.cost - x.fixedCost - fees;
      const netHourly = netBeforeTax / Math.max(totalHours, 1);
      const contribution = x.price * (1 - x.feeRate / 100) - x.variableCost;
      const breakEven = contribution > 0 ? Math.ceil((x.cost + x.fixedCost) / contribution) : Infinity;
      return result('Side hustle unit economics', `${money(netHourly)} / hour`, `${money(gross)} modeled sales less ${money(x.cost + x.fixedCost)} fixed costs and ${money(fees)} estimated fees leaves ${money(netBeforeTax)} before tax across ${totalHours} entered hours.`, ['Include refunds, acquisition time, supplies, and tax in your real ledger.', 'Compare the contribution per sale with fixed monthly costs.', 'Review actual paid orders after a full operating cycle.'], [...baseAssumptions, 'This estimate uses monthly customer volume × sales conversion × price; enter actual orders and expenses for reporting.', 'Estimated fee rate is editable and does not replace processor statements.', 'Tax reserves are excluded from net hourly estimate.'], [{ label: 'Gross', value: money(gross) }, { label: 'Estimated fees', value: money(fees) }, { label: 'Contribution / sale', value: money(contribution) }, { label: 'Break-even sales', value: Number.isFinite(breakEven) ? String(breakEven) : 'Not reached' }, { label: 'Hours including support', value: String(totalHours) }, { label: 'Effective hourly before tax', value: money(netHourly) }]);
    }
    case 'website-roast-machine': {
      const words = x.description.trim().split(/\s+/).length;
      const cta = /\b(buy|book|start|join|try|download|contact|subscribe|get|apply|request|see)\b/i.test(x.cta || x.description);
      const outcome = /\b(help|save|grow|build|launch|reduce|increase|improve|deliver)\b/i.test(x.description);
      const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
      const copy = normalize(x.description);
      const intended = normalize(x.audienceType);
      const audienceWords = intended.split(' ').filter(word => word.length > 2);
      const inconsistentAudience = !!intended && [`not for ${intended}`, `not aimed at ${intended}`, `exclude ${intended}`, `excluding ${intended}`].some(phrase => copy.includes(phrase));
      const exactAudience = !!intended && !inconsistentAudience && copy.includes(intended);
      const keywordMatch = !inconsistentAudience && !exactAudience && audienceWords.length > 0 && audienceWords.some(word => copy.split(' ').includes(word));
      const audience = exactAudience || keywordMatch;
      const proof = x.proof.trim().length > 0;
      const checks = [
        inconsistentAudience ? `The copy explicitly excludes the supplied audience “${x.audienceType.trim()}.”` : audience ? (exactAudience ? `The copy explicitly names “${x.audienceType.trim()}.”` : `The copy includes audience term(s) related to “${x.audienceType.trim()},” but does not state the full audience phrase.`) : intended ? `The supplied audience “${x.audienceType.trim()}” does not appear clearly in the copy.` : 'No intended audience was supplied.',
        outcome ? 'The copy contains a recognizable outcome verb.' : 'No clear outcome verb was found in the copy.',
        cta ? `A recognizable action appears in “${x.cta.trim() || x.description}.”` : 'No recognizable action was found in the CTA or copy.',
        proof ? 'A proof point was supplied by the user; it has not been independently verified.' : 'No proof point was supplied.'
      ];
      const roast = words > 80 ? 'Your hero copy is doing a director’s cut. Give visitors the trailer first.' : words < 18 ? 'That headline is so mysterious it may need its own detective.' : 'The copy has a pulse. Now make the promise impossible to miss.';
      const failed = [inconsistentAudience && 'Resolve the conflict between the supplied target audience and language that excludes them.', !audience && !inconsistentAudience && 'Name or clarify the intended audience in the copy.', !outcome && 'State a specific change or result the offer helps deliver.', !cta && 'Add a clear action visitors can take.', !proof && 'Add one concrete proof point, then verify it before publishing.'].filter(Boolean) as string[];
      return result('The friendly roast', `${[audience, outcome, cta, proof].filter(Boolean).length}/4 checks`, `${roast} ${inconsistentAudience ? `The copy appears to exclude ${x.audienceType.trim()}, which conflicts with the supplied target audience.` : exactAudience ? `The copy names ${x.audienceType.trim()}.` : keywordMatch ? 'A related audience term appears, but the full audience is not explicit.' : 'The intended audience is not clearly stated in the copy.'} This copy was assessed locally; no page or URL was fetched.`, failed.length ? failed : ['Keep the audience, outcome, action, and proof together in the first screen.', 'Test the message with a real visitor and compare what they understand.', 'Review any proof claim against its source before publishing.'], [...baseAssumptions, ...checks, 'Audience phrase and keyword matches are simple local text rules; they do not infer customer fit.', 'These are copy checks, not a fetched website, design, or conversion audit.'], [{ label: 'Word count', value: String(words) }, { label: 'Audience', value: inconsistentAudience ? 'Contradicted in copy' : exactAudience ? 'Explicitly mentioned' : keywordMatch ? 'Related term only' : intended ? 'Not clearly mentioned' : 'Not supplied' }, { label: 'Outcome', value: outcome ? 'Signal found' : 'Not found' }, { label: 'Action', value: cta ? 'Signal found' : 'Not found' }, { label: 'Proof point', value: proof ? 'User supplied · unverified' : 'Not supplied' }]);
    }
    case 'passive-income-bullshit-detector': {
      const effectiveHours = x.hours + x.supportHours + x.setupHours / 6;
      const effectiveHourly = (gross - x.cost - x.fixedCost) / Math.max(effectiveHours, 1);
      const score = Math.max(0, Math.min(100, 100 - effectiveHours * 2 - (x.cost + x.fixedCost > gross ? 25 : 0) - (x.conversion > 10 ? 10 : 0)));
      return result('Passive-income claim check', `${score}/100 passivity`, `${money(gross)} modeled revenue minus ${money(x.cost + x.fixedCost)} costs across ${effectiveHours.toFixed(1)} monthly-equivalent hours leaves ${money(effectiveHourly)} per hour before tax. Higher score means fewer disclosed labor and cost flags, not guaranteed income.`, ['Count setup, ongoing support, moderation, replacement, and refund work.', 'Add platform, advertising, and tax costs that apply to your model.', 'Treat guaranteed-income claims as a warning sign and verify the underlying records.'], [...baseAssumptions, 'Passivity score is an illustrative workload-and-cost checklist, not a probability of earning money.', 'One-time setup hours are spread across six months for comparison; change that assumption for your situation.'], [{ label: 'Modeled gross', value: money(gross) }, { label: 'Entered monthly costs', value: money(x.cost + x.fixedCost) }, { label: 'Monthly-equivalent hours', value: effectiveHours.toFixed(1) }, { label: 'Effective hourly', value: money(effectiveHourly) }]);
    }
    case 'ai-excuse-generator': {
      const tone = x.tone.toLowerCase();
      const openings: Record<string, string> = { professional: 'A quick update:', friendly: 'Hey, quick heads-up:', dramatic: 'Alas, a small plot twist:', absurd: 'The spreadsheet gremlins have filed a motion:' };
      const absurdity = x.absurdity >= 4 ? ' I am recalibrating the plan with fewer gremlins.' : '';
      return result('Honest update draft (review before sending)', tone, `${openings[tone] ?? openings.friendly} I need to adjust the plan for ${x.name}: ${x.description}.${absurdity} I will ${x.accountability} by ${x.deadline}.`, ['Confirm that every sentence is accurate.', 'Replace the date with a commitment you can meet.', 'Review and send it yourself only if it fits the situation.'], [...baseAssumptions, 'Template-based text; no AI service was called.']);
    }
    case 'is-this-saas-worth-paying-for': {
      const monthlyValue = x.timeSaved * x.price;
      const annualCost = x.cost * 12;
      const breakEvenHours = x.price > 0 ? x.cost / x.price : Infinity;
      const roi = x.cost > 0 ? (monthlyValue - x.cost) / x.cost * 100 : 0;
      const monthlyUse = x.usesPerMonth;
      const valuePerUse = monthlyUse > 0 ? monthlyValue / monthlyUse : 0;
      const alternativeSavings = Math.max(0, x.recurringCost);
      return result('Subscription value check', money(monthlyValue + alternativeSavings - x.cost), `${x.timeSaved} hours saved × ${money(x.price)}/hour = ${money(monthlyValue)} monthly time value, plus ${money(alternativeSavings)} entered alternative savings, against ${money(x.cost)} monthly price.`, ['Measure time saved across several real uses, not a best-case demo.', 'Include onboarding, switching time, taxes, and unused seats.', 'Compare measured benefit with the subscription and any lower-cost alternative.'], [...baseAssumptions, `Annual subscription cost at this price: ${money(annualCost)}.`, `Break-even time saved without alternative savings: ${Number.isFinite(breakEvenHours) ? breakEvenHours.toFixed(1) : 'not reached'} hours/month.`, `Simple time-value ROI: ${pct(roi)}.`, `Estimated value per monthly use at ${monthlyUse} uses: ${money(valuePerUse)}.`], [{ label: 'Monthly time value', value: money(monthlyValue) }, { label: 'Alternative savings', value: money(alternativeSavings) }, { label: 'Monthly price', value: money(x.cost) }, { label: 'Net entered benefit', value: money(monthlyValue + alternativeSavings - x.cost) }]);
    }
    case 'startup-graveyard-analyzer': {
      const risks = [x.conversion < 1 && 'Demand relies on an untested conversion assumption.', x.cost + x.fixedCost > gross && 'Entered costs exceed the gross revenue scenario.', x.hours + x.supportHours > 40 && 'The operating workload may be hard to sustain.', !/customer|buyer|user|client/i.test(x.description) && 'No buyer evidence is described.', x.runwayMonths < 3 && 'The entered runway is short for repeated testing.'].filter(Boolean) as string[];
      return result('Failure mode review', `${risks.length} open risk${risks.length === 1 ? '' : 's'}`, `${x.name}: ${x.description}. Most fragile assumption selected: ${x.weakPoint}. ${risks.join(' ') || 'The supplied scenario identifies early evidence; test whether it holds at larger scale.'}`, ['Separate observed facts from assumptions.', `Test the selected weak point first: ${x.weakPoint}.`, 'Choose a low-cost test that could disprove the core belief.'], [...baseAssumptions, `Entered runway: ${x.runwayMonths} months.`, 'No external company or startup facts are looked up or invented.']);
    }
    default: throw new Error('This tool is not in the product registry.');
  }
}
