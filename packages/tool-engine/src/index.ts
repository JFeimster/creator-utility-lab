import { z } from 'zod';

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
        const findNumber = (row: Record<string, string>, keys: string[]) => { for (const key of keys) { const value = row[key]; if (value !== undefined && value !== '' && Number.isFinite(Number(value.replace(/[$,]/g, '')))) return Number(value.replace(/[$,]/g, '')); } return 0; };
        const incomes = rows.map(row => findNumber(row, ['revenue', 'amount', 'mrr', 'monthly_revenue']));
        const total = incomes.reduce((sum, n) => sum + n, 0);
        const top = [...incomes].sort((a,b) => b-a).slice(0, Math.max(1, Math.ceil(incomes.length * .2))).reduce((sum,n) => sum+n, 0);
        const churned = rows.filter(row => /cancel|churn|inactive/i.test(Object.values(row).join(' '))).length;
        const recurringRows = rows.filter(row => /monthly|annual|subscription|member/i.test(Object.values(row).join(' '))).length;
        return result('Imported revenue snapshot', money(total), `${rows.length} rows imported locally. Recognized revenue total ${money(total)}; the top 20% of rows account for ${total ? pct(top / total * 100) : '0.0%'} of recognized revenue.`, ['Check that your export period and currency match.', 'Review large contributors without treating one period as a trend.', 'Compare cancellation flags with cohort retention over time.'], [...baseAssumptions, 'CSV was parsed in this browser. Revenue headers recognized: revenue, amount, MRR, monthly_revenue. Other columns were not analyzed for forecasting.', `Rows marked cancel/churn/inactive by text scan: ${churned}.`, `Rows with subscription/member terms: ${recurringRows}.`], [{label:'Imported rows',value:String(rows.length)},{label:'Revenue total',value:money(total)},{label:'Top 20% share',value:total?pct(top/total*100):'0.0%'},{label:'Cancellation flag rows',value:String(churned)}]);
      }
      const paid = x.audience * x.conversion / 100;
      const membership = paid * x.price;
      return result('Revenue mix scenario', money(membership), `${Math.round(paid).toLocaleString()} paying fans at ${money(x.price)} per month produce ${money(membership)} in modeled monthly revenue.`, ['Compare this scenario with an exported, anonymized platform report.', 'Check whether a single offer dominates the mix.', 'Test one retention or bundle change and compare cohorts.'], [...baseAssumptions, 'This estimate uses audience × conversion × monthly price; no platform data is connected.'], [{ label: 'Paying fans', value: Math.round(paid).toLocaleString() }, { label: 'Monthly scenario', value: money(membership) }, { label: 'Annualized scenario', value: money(membership * 12) }]);
    }
    case 'creator-sponsorship-rate-calculator': {
      const reach = x.audience * x.engagement / 100;
      const production = x.hours * x.cost;
      const usage = x.price * x.usageRights / 100;
      const suggested = reach / 1000 * x.price + production + usage;
      return result('Sponsorship rate worksheet', money(suggested), `A working quote for ${x.deliverables}: ${money(suggested)} using estimated reach, entered CPM, production time, and a ${x.usageRights}% usage-rights premium.`, ['Confirm average reach for the matching format and time window.', 'List revisions, exclusivity, and paid amplification separately.', 'Negotiate usage duration and territory in writing.'], [...baseAssumptions, 'Price is treated as CPM; cost as hourly production value; engagement as reach proxy.'], [{ label: 'Estimated reach', value: Math.round(reach).toLocaleString() }, { label: 'Production', value: money(production) }, { label: 'Usage premium', value: money(usage) }]);
    }
    case 'membership-churn-predictor': {
      const atRisk = x.audience * x.conversion / 100;
      return result('Retention risk sensitivity', `${Math.round(atRisk).toLocaleString()} members`, `If ${pct(x.conversion)} of ${x.audience.toLocaleString()} members churn in a period, modeled recurring revenue at risk is ${money(atRisk * x.price)}.`, ['Compare the rate against your own monthly cohort history.', 'Look at cancellation reasons and tenure by cohort.', 'Test one retention change and compare the next cohort.'], [...baseAssumptions, 'Transparent sensitivity calculation only; this is not a trained predictive model or individual risk score.'], [{ label: 'Assumed churn', value: pct(x.conversion) }, { label: 'Members at risk', value: Math.round(atRisk).toLocaleString() }, { label: 'Revenue at risk', value: money(atRisk * x.price) }]);
    }
    case 'creator-agency-os':
      return result('Agency weekly workspace', `${x.hours} h · ${money(x.cost)}`, `${x.name}: ${x.description}`, ['Add creators and assign a clear owner.', 'Tie each campaign to deliverables, due dates, and approvals.', 'Record invoices and payments separately from projected revenue.'], [...baseAssumptions, 'This starter brief is kept in local browser storage; it is not synced to a team.']);
    case 'digital-product-launch-planner':
      return result('Launch plan economics', money(net), `At ${Math.round(x.audience * x.conversion / 100)} modeled buyers × ${money(x.price)}, gross is ${money(gross)} and the entered launch cost leaves ${money(net)} before fees and tax.`, ['Week 1: interview target buyers and validate the promise.', 'Week 2: publish a minimum offer and collect explicit interest.', 'Launch: measure paid conversion, refunds, and support load.'], baseAssumptions, [{ label: 'Gross scenario', value: money(gross) }, { label: 'Launch cost', value: money(x.cost) }, { label: 'Net before fees', value: money(net) }]);
    case 'creator-content-offer-planner': {
      const buyers = Math.round(x.audience * x.conversion / 100);
      return result('Offer and publishing scenario', `${buyers.toLocaleString()} buyers`, `${x.name} at ${money(x.price)} with a ${pct(x.conversion)} conversion assumption models ${money(gross)} gross revenue.`, ['Tier 1: free useful introduction that earns attention.', 'Tier 2: focused paid outcome at the entered price.', 'Bundle: add a relevant template or office hour, then test demand.'], baseAssumptions, [{ label: 'Starter offer', value: money(x.price) }, { label: 'Bundle idea', value: `${money(x.price * 1.5)} (proposed test)` }, { label: 'Gross scenario', value: money(gross) }]);
    }
    case 'terrible-business-idea-detector': {
      const demand = Math.min(30, x.conversion * 0.3), differentiation = Math.min(25, x.engagement * 3), economics = net > 0 ? 25 : Math.max(0, 25 + net / Math.max(x.cost, 1) * 25), acquisition = x.audience > 0 ? 10 : 0, execution = x.hours < 20 ? 10 : 5;
      const score = Math.round(demand + differentiation + economics + acquisition + execution);
      return result(score >= 65 ? 'Not terrible. Prove it.' : score >= 40 ? 'Interesting, with homework.' : 'Idea needs a reality check.', `${score}/100`, `Heuristic stress test for ${x.name}. Demand ${Math.round(demand)}/30 · differentiation ${Math.round(differentiation)}/25 · economics ${Math.round(economics)}/25 · acquisition ${acquisition}/10 · execution ${execution}/10.`, ['Ask five target buyers how they solve this today.', 'Compare two alternatives and state what is distinct.', 'Run one low-cost paid test before building more.'], [...baseAssumptions, 'Heuristic checklist score, not market research or investment advice.']);
    }
    case 'corporate-bs-translator': {
      const plain = x.description.replace(/circle back/gi, 'follow up').replace(/leverage/gi, 'use').replace(/synerg(y|ies)/gi, 'work together').replace(/paradigm shift/gi, 'major change').replace(/ideate/gi, 'think of ideas').replace(/low-hanging fruit/gi, 'easy first step').replace(/move the needle/gi, 'improve the result').replace(/bandwidth/gi, 'time').replace(/disrupt(ion|ive)?/gi, 'change').replace(/best-in-class/gi, 'strong').replace(/deep dive/gi, 'review').replace(/at the end of the day/gi, 'ultimately');
      return result('Plain language', 'Jargon removed where recognized', plain, ['Name who owns the action.', 'Add a deadline and measurable result.', 'Review the original claim for accuracy.'], [...baseAssumptions, 'Offline phrase rules only. Unrecognized language is preserved.']);
    }
    case 'side-hustle-reality-checker': {
      const netHourly = (gross - x.cost) / Math.max(x.hours, 1);
      const breakEven = x.price > 0 ? Math.ceil(x.cost / x.price) : 0;
      return result('Side hustle math', `${money(netHourly)} / hour`, `${money(gross)} modeled revenue less ${money(x.cost)} expenses over ${x.hours} hours. Break-even is ${breakEven} sales at ${money(x.price)} each.`, ['Include unpaid admin, acquisition, taxes, and refund time.', 'Track actual paid orders for a full cycle.', 'Set a time and cash limit for the next experiment.'], baseAssumptions, [{ label: 'Gross', value: money(gross) }, { label: 'Expenses', value: money(x.cost) }, { label: 'Effective hourly', value: money(netHourly) }]);
    }
    case 'website-roast-machine': {
      const words = x.description.trim().split(/\s+/).length;
      const cta = /\b(buy|book|start|join|try|download|contact|subscribe|get)\b/i.test(x.description);
      const roast = words > 80 ? 'Your hero copy is doing a director’s cut. Give visitors the trailer first.' : words < 18 ? 'That headline is so mysterious it may need its own detective.' : 'The copy has a pulse. Now make the promise impossible to miss.';
      return result('The friendly roast', cta ? 'CTA spotted' : 'CTA missing', `${roast} ${cta ? 'A next step appears in the copy.' : 'No clear action word showed up.'} This check used your pasted text only; no URL was fetched.`, ['Lead with a specific audience and outcome.', 'Use one action label that says what happens next.', 'Ask a first-time visitor what they think you sell.'], [...baseAssumptions, `Word count: ${words}. CTA check: simple offline keyword scan.`]);
    }
    case 'passive-income-bullshit-detector': {
      const effectiveHourly = (gross - x.cost) / Math.max(x.hours, 1);
      const score = Math.max(0, Math.min(100, 100 - x.hours * 2 - (x.cost > gross ? 25 : 0) - (x.conversion > 10 ? 20 : 0)));
      return result('Passivity claim check', `${score}/100 passivity`, `${money(gross)} modeled revenue minus ${money(x.cost)} entered expenses across ${x.hours} hours. Effective hourly return: ${money(effectiveHourly)}. Higher score means fewer disclosed labor/cost flags, not guaranteed income.`, ['Count setup and recurring support hours.', 'Add platform, ad, refund, and replacement costs.', 'Treat any guaranteed-income claim as a warning sign.'], [...baseAssumptions, 'Passivity score is a transparent heuristic, not a probability of earning money.']);
    }
    case 'ai-excuse-generator': {
      const tone = x.tone.toLowerCase();
      const openings: Record<string, string> = { professional: 'A quick update:', friendly: 'Hey, quick heads-up:', dramatic: 'Alas, a small plot twist:', absurd: 'The spreadsheet gremlins have filed a motion:' };
      const absurdity = x.absurdity >= 4 ? ' I am recalibrating the plan with fewer gremlins.' : '';
      return result('Excuse draft (check that it is true)', tone, `${openings[tone] ?? openings.friendly} I need to adjust the plan for ${x.name}: ${x.description}.${absurdity} I will send a realistic next step by [date].`, ['Replace the bracket with a date you can meet.', 'Keep the explanation honest and specific.', 'Send it yourself only if it fits the situation.'], [...baseAssumptions, 'Template-based text; no AI service was called.']);
    }
    case 'is-this-saas-worth-paying-for': {
      const monthlyValue = x.timeSaved * x.price;
      const annualCost = x.cost * 12;
      const breakEvenHours = x.price > 0 ? x.cost / x.price : Infinity;
      const roi = x.cost > 0 ? (monthlyValue - x.cost) / x.cost * 100 : 0;
      return result('Subscription value check', money(monthlyValue - x.cost), `${x.timeSaved} hours saved × ${money(x.price)}/hour = ${money(monthlyValue)} monthly time value against ${money(x.cost)} monthly price.`, ['Measure time saved during a real trial.', 'Include onboarding, switching, and unused seats.', 'Cancel if measured value stays below cost.'], [...baseAssumptions, `Annual subscription cost at this price: ${money(annualCost)}.`, `Break-even time saved: ${Number.isFinite(breakEvenHours) ? breakEvenHours.toFixed(1) : 'not reachable'} hours/month.`, `Simple monthly ROI: ${pct(roi)}.`]);
    }
    case 'startup-graveyard-analyzer': {
      const risks = [x.conversion < 1 && 'Demand relies on an untested conversion assumption.', x.cost > gross && 'Entered costs exceed the gross revenue scenario.', x.hours > 40 && 'The operating workload may be hard to sustain.', !/customer|buyer|user|client/i.test(x.description) && 'No buyer evidence is described.'].filter(Boolean) as string[];
      return result('Failure mode review', `${risks.length} open risk${risks.length === 1 ? '' : 's'}`, `${x.name}: ${x.description}. ${risks.join(' ') || 'The supplied scenario identifies early evidence; test whether it holds at larger scale.'}`, ['Separate observed facts from assumptions.', 'Interview customers or users; do not infer market history.', 'Choose a cheap test that could disprove the core belief.'], [...baseAssumptions, 'No external company or startup facts are looked up or invented.']);
    }
    default: throw new Error('This tool is not in the product registry.');
  }
}
