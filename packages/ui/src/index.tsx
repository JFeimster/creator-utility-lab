'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy, Download, FlaskConical, RotateCcw, Search, Share2, Sparkles, BadgeDollarSign, BriefcaseBusiness, ChartNoAxesCombined, CircleHelp, FileText, Flame, Lightbulb, Megaphone, MessageSquareText, Microscope, Rocket, Scale, ShieldAlert, ShoppingBag, TrendingDown, WandSparkles, Workflow, type LucideIcon } from 'lucide-react';
import type { Product } from '@lab/registry';
import { products, toolDescriptions, embeddableProductIds } from '@lab/registry';
import { evaluate, mapRevenueCsv, parseCsv, type RevenueMapping, type ToolResult } from '@lab/tool-engine';
import { trackProductEvent } from './analytics';

const appUrls = { lab: process.env.NEXT_PUBLIC_LAB_URL || 'http://localhost:3000', creator: process.env.NEXT_PUBLIC_CREATOR_STUDIO_URL || 'http://localhost:3001', strange: process.env.NEXT_PUBLIC_STRANGE_TOOLS_URL || 'http://localhost:3002' };
const EMBEDDABLE = new Set<string>(embeddableProductIds);
const SHARE_STORAGE_NOTICE = 'Scenarios are saved only in this browser. They are not synced, uploaded, or included in public links.';

export function Header({ active }: { active: 'lab' | 'creator' | 'strange' }) {
  const randomTool=()=>{const list=active==='strange'?products.filter(p=>p.collectionId==='strange-little-tools'):products;const p=list[Math.floor(Math.random()*list.length)];const app=p.collectionId==='creator-economy-products'?'creator':'strange';window.location.href=`${appUrls[app]}${p.localPath}`;};
  const links=active==='lab'?<><a href={`${appUrls.lab}/tools`}>All tools</a><a href={`${appUrls.lab}/collections`}>Collections</a><a href={`${appUrls.lab}/use-cases`}>Use cases</a><a href={`${appUrls.lab}/embed`}>Embeds</a><a href={`${appUrls.lab}/developers`}>Developers</a><a href={`${appUrls.lab}/integrations`}>Integrations</a><a href={`${appUrls.lab}/resources`}>Resources</a><a href={`${appUrls.lab}/about`}>About</a><a href={appUrls.creator}>Creator Studio</a><a href={appUrls.strange}>Strange Little Tools</a></>:active==='creator'?<><a href={`${appUrls.creator}/#revenue`}>Revenue</a><a href={`${appUrls.creator}/#launch`}>Launch &amp; offers</a><a href={`${appUrls.creator}/#build`}>Build &amp; operate</a><a href={appUrls.lab}>Lab</a><a href={appUrls.strange}>Strange</a></>:<><a href={`${appUrls.strange}#cabinet`}>Browse tools</a><button className="header-random" type="button" onClick={randomTool}>Surprise me <ArrowRight size={14}/></button><a href={appUrls.lab}>Lab</a><a href={appUrls.creator}>Creator Studio</a></>;
  return <header className={`header header-${active}`}><a className="brand" href={appUrls[active]}><span className="brand-mark" aria-hidden>{active === 'creator' ? '◉' : active === 'strange' ? '✳' : '◈'}</span><span>{active === 'creator' ? 'Creator Studio' : active === 'strange' ? 'Strange Little Tools' : 'Creator Utility Lab'}</span></a><nav aria-label="Main navigation">{links}</nav><details className="mobile-menu"><summary>Menu</summary><nav aria-label="Mobile navigation">{links}</nav></details></header>;
}

const productIcons: Record<string,LucideIcon>={'creator-portfolio-builder':FileText,'fan-revenue-intelligence':ChartNoAxesCombined,'creator-sponsorship-rate-calculator':Megaphone,'membership-churn-predictor':TrendingDown,'creator-agency-os':Workflow,'digital-product-launch-planner':Rocket,'creator-content-offer-planner':ShoppingBag,'terrible-business-idea-detector':Lightbulb,'corporate-bs-translator':MessageSquareText,'side-hustle-reality-checker':Scale,'website-roast-machine':Flame,'passive-income-bullshit-detector':ShieldAlert,'ai-excuse-generator':WandSparkles,'is-this-saas-worth-paying-for':BadgeDollarSign,'startup-graveyard-analyzer':Microscope};
export function ProductMark({id,className=''}:{id:string;className?:string}){const Icon=productIcons[id]??CircleHelp;return <span className={`product-mark ${className}`} aria-hidden="true"><Icon size={19} strokeWidth={1.8}/></span>}
export function ProductArtwork({ id, className = '' }: { id: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`product-artwork ${className}`} src={`${appUrls.lab}/artwork/${id}.svg`} alt="" loading="lazy" decoding="async"/>;
}

export function Catalog({ collection = 'all' }: { collection?: string }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(collection);
  const choices = collection === 'all' ? [{ id: 'all', label: 'All tools' }, { id: 'creator-economy-products', label: 'Creator economy' }, { id: 'strange-little-tools', label: 'Strange tools' }] : [{ id: collection, label: collection === 'creator-economy-products' ? 'Creator tools' : 'Strange tools' }];
  const filtered = useMemo(() => products.filter(p => (category === 'all' || p.collectionId === category) && `${p.title} ${p.description}`.toLowerCase().includes(query.toLowerCase())), [category, query]);
  return <><section className="hero"><div><span className="eyebrow">INDEPENDENT TOOL LAB · ISSUE 001</span><h1>{collection === 'strange-little-tools' ? 'Useful answers. Unusual questions.' : collection === 'creator-economy-products' ? 'Build the business behind your work.' : 'Small tools for the work you actually do.'}</h1><p className="lead">Fifteen practical experiments for creators, operators, and people with one specific question. Choose a tool, try your own numbers, and keep the result.</p><div className="hero-links"><a className="primary" href="#catalog">Find your tool <ArrowRight size={16}/></a><span>15 tools · 3 apps · local by default</span></div></div><div className="hero-panel"><span className="eyebrow">THE WORKBENCH</span><div className="panel-number">15<span> WORKING TOOLS</span></div><p>Enter an idea. Get a concrete next move.</p><div className="status-row"><span>CALCULATIONS</span><strong>EXPLAINED</strong></div><div className="status-row"><span>DATA</span><strong>STAYS IN YOUR BROWSER</strong></div><div className="status-row"><span>INTEGRATIONS</span><strong>NONE CONNECTED</strong></div></div></section><section className="catalog" id="catalog"><div className="section-heading"><span className="eyebrow">BROWSE THE LAB</span><h2>A good tool starts with a good question.</h2><p>Search the collection or explore by mood.</p></div><div className="catalog-controls"><label className="search-box"><Search size={17}/><span className="sr-only">Search tools</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools, topics, or ideas"/></label><div className="filter-chips" aria-label="Filter tools">{choices.map(c => <button type="button" key={c.id} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.label}</button>)}</div></div><div className="catalog-count">{filtered.length} tool{filtered.length === 1 ? '' : 's'} <span>· Pick one and make it yours</span></div><div className="cards">{filtered.map(p => <ProductCard key={p.id} p={p}/>)}</div>{filtered.length === 0 && <div className="empty-catalog"><h3>Nothing on this shelf yet.</h3><p>Try another phrase or switch collections.</p></div>}</section></>;
}

export function ProductCard({ p }: { p: Product }) {
  const app = p.collectionId === 'creator-economy-products' ? 'creator' : 'strange';
  return <a className={`product-card card-${p.priority % 5}`} href={`${appUrls[app]}${p.localPath}`}><ProductArtwork id={p.id}/><span className="eyebrow">{p.category} / {String(p.priority).padStart(2, '0')}</span><h3>{p.title}</h3><p>{toolDescriptions[p.id] ?? p.description}</p><span className="card-link">Open tool <ArrowRight size={16}/></span></a>;
}

type Field = { name: string; label: string; type?: 'number' | 'text' | 'textarea' | 'select' | 'date'; min?: number; max?: number; step?: number; initial?: string | number; options?: string[]; hint?: string };
const common: Field[] = [{ name: 'name', label: 'Name or project', initial: 'My new idea' }, { name: 'description', label: 'Describe the situation', type: 'textarea', initial: 'A useful offer that solves a specific audience problem.' }];
const fieldSets: Record<string, Field[]> = {
  'creator-portfolio-builder': [{ ...common[0], label: 'Creator / brand name', initial: 'Alex Morgan' }, { name: 'description', label: 'Short bio and audience promise', type: 'textarea', initial: 'I help independent artists build a consistent creative practice.' }, { name: 'theme', label: 'Portfolio template', type: 'select', options: ['Editorial', 'Minimal', 'Playful'], initial: 'Editorial' }, { name: 'offer', label: 'Featured offer', initial: 'Creative coaching' }, { name: 'projects', label: 'Selected project titles (one per line)', type: 'textarea', initial: 'Independent album launch\nCommunity art workshop\nStudio journal' }, { name: 'cta', label: 'Contact call to action', initial: 'Start a project together' }, { name: 'ctaLink', label: 'CTA destination (URL or #contact)', initial: '#contact' }],
  'fan-revenue-intelligence': [{ ...common[0], label: 'Creator / channel', initial: 'Sample creator' }, { name: 'description', label: 'Revenue notes', type: 'textarea', initial: 'Membership and digital product scenario.' }, { name: 'audience', label: 'Reachable audience', type: 'number', initial: 10000 }, { name: 'conversion', label: 'Paid conversion (%)', type: 'number', initial: 3, step: 0.1 }, { name: 'price', label: 'Monthly membership ($)', type: 'number', initial: 12 }, { name: 'cost', label: 'Other monthly revenue ($)', type: 'number', initial: 1800 }],
  'creator-sponsorship-rate-calculator': [{ ...common[0], label: 'Creator / campaign', initial: 'Spring campaign' }, { name: 'description', label: 'Campaign context', type: 'textarea', initial: 'A sponsored short-form video for an engaged niche audience.' }, { name: 'audience', label: 'Audience size (followers)', type: 'number', initial: 25000 }, { name: 'engagement', label: 'Estimated average reach (%)', type: 'number', initial: 65, step: 0.1 }, { name: 'format', label: 'Deliverable format', type: 'select', options: ['Short-form video', 'Long-form video', 'Story set', 'Static post', 'Newsletter', 'Podcast'] }, { name: 'deliverableCount', label: 'Number of deliverables', type: 'number', min: 1, initial: 1 }, { name: 'price', label: 'Target CPM ($)', type: 'number', initial: 35 }, { name: 'hours', label: 'Production hours per deliverable', type: 'number', initial: 4 }, { name: 'cost', label: 'Hourly production rate ($)', type: 'number', initial: 75 }, { name: 'usageRights', label: 'Usage-rights premium (%)', type: 'number', initial: 30 }, { name: 'usageMonths', label: 'Usage term (months)', type: 'number', min: 1, initial: 3 }, { name: 'exclusivityMonths', label: 'Category exclusivity (months)', type: 'number', min: 0, initial: 0 }, { name: 'revisionRounds', label: 'Included revision rounds', type: 'number', min: 0, initial: 1 }, { name: 'deliverables', label: 'Deliverable notes', initial: '1 reel + 3 story frames' }],
  'membership-churn-predictor': [{ ...common[0], label: 'Membership / cohort', initial: 'Monthly members' }, { name: 'description', label: 'Cohort context', type: 'textarea', initial: 'Current billing period; use rates from the same period length.' }, { name: 'audience', label: 'Active members at start of period', type: 'number', initial: 1200 }, { name: 'conversion', label: 'Baseline churn rate (%)', type: 'number', initial: 5, step: 0.1 }, { name: 'price', label: 'Recurring price per member ($)', type: 'number', initial: 15 }, { name: 'sensitivityDelta', label: 'Sensitivity range (percentage points)', type: 'number', min: 0.1, initial: 1 }, { name: 'recentChurn1', label: 'Previous period churn (%)', type: 'number', initial: 4 }, { name: 'recentChurn2', label: 'Two periods ago (%)', type: 'number', initial: 4.5 }, { name: 'recentChurn3', label: 'Three periods ago (%)', type: 'number', initial: 4.2 }],
  'creator-agency-os': [{ ...common[0], label: 'Campaign / creator', initial: 'Studio campaign' }, { name: 'description', label: 'Campaign objective and scope', type: 'textarea', initial: 'Deliver a reviewed campaign package on time.' }, { name: 'hours', label: 'Team hours allocated', type: 'number', initial: 20 }, { name: 'cost', label: 'Campaign budget ($)', type: 'number', initial: 1500 }, { name: 'task', label: 'First deliverable / task', initial: 'Approve first draft' }, { name: 'owner', label: 'Task owner', initial: 'Campaign lead' }, { name: 'deadline', label: 'Due date or milestone', type: 'date' }],
  'digital-product-launch-planner': [{ ...common[0], label: 'Product name', initial: 'Field notes workshop' }, { name: 'description', label: 'Who it helps and the outcome', type: 'textarea', initial: 'A hands-on workshop for independent designers.' }, { name: 'audience', label: 'Reachable audience', type: 'number', initial: 1800 }, { name: 'conversion', label: 'Purchase conversion (%)', type: 'number', initial: 2 }, { name: 'price', label: 'Launch price ($)', type: 'number', initial: 49 }, { name: 'cost', label: 'Launch costs ($)', type: 'number', initial: 400 }, { name: 'feeRate', label: 'Estimated platform / payment fees (%)', type: 'number', initial: 3 }, { name: 'launchWeeks', label: 'Weeks until launch', type: 'number', initial: 4 }],
  'creator-content-offer-planner': [{ ...common[0], label: 'Offer title', initial: 'The creator clarity kit' }, { name: 'description', label: 'Promise and audience', type: 'textarea', initial: 'A practical toolkit for creators planning their first digital offer.' }, { name: 'audience', label: 'Potential buyers', type: 'number', initial: 2400 }, { name: 'conversion', label: 'Core offer conversion (%)', type: 'number', initial: 2 }, { name: 'price', label: 'Core offer ($)', type: 'number', initial: 39 }, { name: 'offerTiers', label: 'Offer ladder (one tier per line: name | price)', type: 'textarea', initial: 'Free sample | 0\nCreator clarity kit | 39\nKit + workshop | 79' }],
  'terrible-business-idea-detector': [{ ...common[0], label: 'Business idea', initial: 'A directory for neighborhood plant swaps' }, { name: 'description', label: 'Problem, buyer, and current alternative', type: 'textarea', initial: 'Neighbors struggle to find safe places to exchange plants.' }, { name: 'marketEvidence', label: 'Strongest demand evidence so far', type: 'select', options: ['Unverified idea', 'Customer interviews', 'Active waitlist', 'Paid preorders'] }, { name: 'differentiation', label: 'How different is the current option? (0–10)', type: 'number', initial: 6, max: 10 }, { name: 'audience', label: 'Reachable initial buyers', type: 'number', initial: 100 }, { name: 'price', label: 'Price per sale ($)', type: 'number', initial: 20 }, { name: 'testBudget', label: 'Maximum low-cost test budget ($)', type: 'number', initial: 300 }, { name: 'hours', label: 'Build hours before test', type: 'number', initial: 12 }],
  'corporate-bs-translator': [{ ...common[0], label: 'Subject', initial: 'Project update' }, { name: 'description', label: 'Paste the corporate sentence', type: 'textarea', initial: 'Let us leverage synergies and circle back after a deep dive.' }, { name: 'audienceType', label: 'Who will read it?', type: 'select', options: ['A teammate', 'A client', 'A public audience', 'An executive'] }, { name: 'cta', label: 'Concrete next step', initial: 'Review the revised project plan' }, { name: 'deadline', label: 'Date / time commitment', initial: 'Friday' }],
  'side-hustle-reality-checker': [{ ...common[0], label: 'Side hustle', initial: 'Custom portrait commissions' }, { name: 'description', label: 'What are you selling?', type: 'textarea', initial: 'Custom portraits for local musicians and independent shops.' }, { name: 'audience', label: 'Potential monthly buyers reached', type: 'number', initial: 20 }, { name: 'conversion', label: 'Expected order conversion (%)', type: 'number', initial: 10 }, { name: 'price', label: 'Price per sale ($)', type: 'number', initial: 85 }, { name: 'cost', label: 'Monthly fixed expenses ($)', type: 'number', initial: 250 }, { name: 'variableCost', label: 'Materials / variable cost per order ($)', type: 'number', initial: 12 }, { name: 'feeRate', label: 'Payment / platform fees (%)', type: 'number', initial: 4 }, { name: 'hours', label: 'Fulfillment hours per month', type: 'number', initial: 18 }, { name: 'supportHours', label: 'Admin / sales hours per month', type: 'number', initial: 6 }],
  'website-roast-machine': [{ ...common[0], label: 'Brand / page', initial: 'Acme Studio homepage' }, { name: 'description', label: 'Paste hero copy or page messaging', type: 'textarea', initial: 'We help busy founders launch a useful website in a weekend.' }, { name: 'audienceType', label: 'Intended audience', initial: 'Busy founders' }, { name: 'cta', label: 'Call to action text', initial: 'Book a free intro call' }, { name: 'proof', label: 'Proof point (user supplied; verify before publishing)', initial: '12 customer launches with permission to reference' }],
  'passive-income-bullshit-detector': [{ ...common[0], label: 'Income claim / model', initial: 'Automated template shop' }, { name: 'description', label: 'How is the money supposed to be made?', type: 'textarea', initial: 'Sell downloadable templates through a marketplace.' }, { name: 'audience', label: 'Monthly potential buyers reached', type: 'number', initial: 100 }, { name: 'conversion', label: 'Claimed conversion (%)', type: 'number', initial: 5 }, { name: 'price', label: 'Price per sale ($)', type: 'number', initial: 30 }, { name: 'cost', label: 'Monthly support and ad cost ($)', type: 'number', initial: 250 }, { name: 'fixedCost', label: 'Monthly platform / software cost ($)', type: 'number', initial: 200 }, { name: 'setupHours', label: 'One-time setup hours', type: 'number', initial: 30 }, { name: 'hours', label: 'Monthly maintenance hours', type: 'number', initial: 6 }, { name: 'supportHours', label: 'Monthly customer support hours', type: 'number', initial: 6 }],
  'ai-excuse-generator': [{ ...common[0], label: 'Situation', initial: 'Move a project deadline' }, { name: 'description', label: 'What happened? Keep it honest.', type: 'textarea', initial: 'The source material arrived later than planned, so review needs another day.' }, { name: 'tone', label: 'Tone', type: 'select', options: ['friendly', 'professional', 'dramatic', 'absurd'], initial: 'friendly' }, { name: 'absurdity', label: 'Absurdity (1–5)', type: 'number', min: 1, max: 5, initial: 3 }, { name: 'accountability', label: 'Specific recovery action', initial: 'send the revised draft' }, { name: 'deadline', label: 'Realistic next update date', initial: '[date]' }],
  'is-this-saas-worth-paying-for': [{ ...common[0], label: 'Software', initial: 'Project planning tool' }, { name: 'description', label: 'What job should it do?', type: 'textarea', initial: 'Coordinate handoffs and identify overdue work.' }, { name: 'cost', label: 'Monthly subscription ($)', type: 'number', initial: 29 }, { name: 'timeSaved', label: 'Hours saved per month (measured or estimated)', type: 'number', initial: 3 }, { name: 'price', label: 'Value of your time per hour ($)', type: 'number', initial: 40 }, { name: 'usesPerMonth', label: 'Uses per month', type: 'number', initial: 12 }, { name: 'recurringCost', label: 'Other monthly value / costs avoided ($)', type: 'number', initial: 0 }],
  'startup-graveyard-analyzer': [{ ...common[0], label: 'Startup scenario', initial: 'A local delivery marketplace' }, { name: 'description', label: 'What was attempted? Separate known facts from guesses.', type: 'textarea', initial: 'A team tested demand with two local restaurants and a small group of buyers.' }, { name: 'weakPoint', label: 'Most fragile assumption', type: 'select', options: ['Customer demand', 'Distribution access', 'Contribution margin', 'Operational capacity'] }, { name: 'audience', label: 'Potential reachable users', type: 'number', initial: 500 }, { name: 'conversion', label: 'Tested conversion (%)', type: 'number', initial: 1 }, { name: 'price', label: 'Price / transaction ($)', type: 'number', initial: 12 }, { name: 'cost', label: 'Operating costs ($)', type: 'number', initial: 900 }, { name: 'hours', label: 'Weekly operating hours', type: 'number', initial: 25 }, { name: 'runwayMonths', label: 'Cash runway (months)', type: 'number', initial: 6 }],
};

const defaultValues: Record<string, string | number> = { name: 'My useful experiment', description: 'A useful offer that solves a specific audience problem.', audience: 1000, price: 25, conversion: 2, cost: 100, hours: 5, engagement: 4, usageRights: 30, deliverables: '1 short-form video', tone: 'friendly', absurdity: 3, feeRate: 3, supportHours: 0, fixedCost: 0, variableCost: 0 };
type SavedScenario = { id: string; name: string; savedAt: string; inputs: Record<string, string>; result: ToolResult; csvRows?: Record<string, string>[]; csvMapping?: RevenueMapping };
type Task = { id: string; title: string; owner: string; due: string; done: boolean };
const scenarioKey = (id: string) => `cul:v1.2:scenarios:${id}`;
const taskKey = 'cul:v1.2:agency-tasks';

export function Tool({ p }: { p: Product }) {
  const fields = fieldSets[p.id] ?? common;
  const formRef = useRef<HTMLFormElement>(null);
  const [resultState, setResultState] = useState<ToolResult | null>(null);
  const [resultInputs, setResultInputs] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [agencyTask, setAgencyTask] = useState('');
  const [agencyOwner, setAgencyOwner] = useState('');
  const [agencyDue, setAgencyDue] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [csvRawRows, setCsvRawRows] = useState<Record<string, string>[]>([]);
  const [csvMapping, setCsvMapping] = useState<RevenueMapping>({ revenue: '', member: '', plan: '', status: '' });
  const [csvError, setCsvError] = useState('');
  const [portfolio, setPortfolio] = useState({ name: 'Alex Morgan', description: 'I help independent artists build a consistent creative practice.', offer: 'Creative coaching', theme: 'Editorial', projects: 'Independent album launch\nCommunity art workshop\nStudio journal', cta: 'Start a project together', ctaLink: '#contact' });
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [scenarioName, setScenarioName] = useState('');
  const [selectedScenario, setSelectedScenario] = useState('');
  const [embedMode, setEmbedMode] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const embedded = new URLSearchParams(window.location.search).get('embed') === '1' || window.self !== window.top;
    setEmbedMode(embedded);
    if (embedded) document.documentElement.classList.add('embed-context');
    return () => { document.documentElement.classList.remove('embed-context'); };
  }, []);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(scenarioKey(p.id)) || '[]') as SavedScenario[];
      setScenarios(Array.isArray(saved) ? saved.filter(item => item && typeof item.id === 'string' && item.result) : []);
    } catch { setScenarios([]); }
    if (p.id === 'creator-agency-os') {
      try { const saved = JSON.parse(localStorage.getItem(taskKey) || '[]') as Task[]; setTasks(Array.isArray(saved) ? saved.filter(task => task && typeof task.title === 'string') : []); }
      catch { setTasks([]); }
    }
  }, [p.id]);

  const csvColumns = useMemo(() => Object.keys(csvRawRows[0] ?? {}), [csvRawRows]);
  const csvPreview = useMemo(() => {
    if (!csvRawRows.length || !csvMapping.revenue) return null;
    try { return mapRevenueCsv(csvRawRows, csvMapping); } catch { return null; }
  }, [csvRawRows, csvMapping]);
  const textOutput = resultState ? [resultState.headline, resultState.metric, resultState.summary, '', 'Next steps:', ...resultState.steps.map((step, index) => `${index + 1}. ${step}`), '', 'Assumptions:', ...resultState.assumptions].join('\n') : '';
  const shareUrl = typeof window === 'undefined' ? '' : `${window.location.origin}${p.localPath}`;
  const shareSummary = resultState ? makeShareSummary(p.title, resultState, shareUrl) : '';
  const selectedSaved = scenarios.find(scenario => scenario.id === selectedScenario);

  function saveScenarios(next: SavedScenario[]) {
    try { localStorage.setItem(scenarioKey(p.id), JSON.stringify(next.slice(0, 10))); setScenarios(next.slice(0, 10)); setNotice('Scenario saved in this browser.'); setError(''); }
    catch { setError('This browser could not save the scenario. Check local storage space or privacy settings.'); }
  }
  function saveCurrentScenario() {
    if (!resultState || !formRef.current) return;
    const name = scenarioName.trim() || `${p.title} · ${new Date().toLocaleDateString()}`;
    const saved: SavedScenario = { id: crypto.randomUUID(), name, savedAt: new Date().toISOString(), inputs: Object.fromEntries(new FormData(formRef.current).entries()) as Record<string, string>, result: resultState, ...(p.id === 'fan-revenue-intelligence' ? { csvRows: csvRawRows, csvMapping } : {}) };
    saveScenarios([saved, ...scenarios]); setSelectedScenario(saved.id); setScenarioName('');
  }
  function loadScenario(scenario: SavedScenario) {
    if (!formRef.current) return;
    for (const [name, value] of Object.entries(scenario.inputs)) {
      const control = formRef.current.elements.namedItem(name);
      if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) control.value = value;
    }
    if (scenario.csvRows) setCsvRawRows(scenario.csvRows);
    if (scenario.csvMapping) setCsvMapping(scenario.csvMapping);
    setResultInputs(scenario.inputs); setResultState(scenario.result); setNotice(`Loaded “${scenario.name}” from this browser.`); setError('');
  }
  function renameScenario(scenario: SavedScenario) {
    const name = window.prompt('Rename this saved scenario', scenario.name)?.trim();
    if (!name || name === scenario.name) return;
    saveScenarios(scenarios.map(item => item.id === scenario.id ? { ...item, name } : item));
  }
  function deleteScenario(scenario: SavedScenario) {
    const next = scenarios.filter(item => item.id !== scenario.id);
    saveScenarios(next); if (selectedScenario === scenario.id) setSelectedScenario('');
  }
  function run(form: HTMLFormElement) {
    const raw: Record<string, unknown> = Object.fromEntries(new FormData(form).entries());
    try {
      if (p.id === 'fan-revenue-intelligence' && csvRawRows.length) {
        const mapped = mapRevenueCsv(csvRawRows, csvMapping);
        if (!mapped.rows.length) throw new Error(mapped.errors[0] || 'Map a valid revenue column before analyzing.');
        raw.csvRows = mapped.rows; raw.revenueCsvSegments = mapped.segments;
        setNotice(`${mapped.rows.length} valid rows analyzed locally${mapped.errors.length ? `; ${mapped.errors.length} invalid row(s) skipped` : ''}.`);
      }
      const next = evaluate(p.id, raw);
      trackProductEvent({ event: 'tool_run', productId: p.id });
      const inputs = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
      setResultInputs(inputs); setResultState(next); setError(''); setCopied(false); setSelectedScenario('');
      if (p.id === 'creator-portfolio-builder') setPortfolio({ name: String(raw.name), description: String(raw.description), offer: String(raw.offer), theme: String(raw.theme), projects: String(raw.projects), cta: String(raw.cta), ctaLink: String(raw.ctaLink) });
    } catch (reason) { setResultState(null); setError(reason instanceof Error ? reason.message : 'Check the entered values and try again.'); }
  }
  function download(content: BlobPart, name: string, type = 'text/plain;charset=utf-8') {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function updateTasks(next: Task[]) { setTasks(next); try { localStorage.setItem(taskKey, JSON.stringify(next)); } catch { setError('The task changed on screen but this browser could not persist it.'); } }
  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!agencyTask.trim()) return;
    updateTasks([{ id: crypto.randomUUID(), title: agencyTask.trim(), owner: agencyOwner.trim() || 'Unassigned', due: agencyDue, done: false }, ...tasks]);
    setAgencyTask(''); setAgencyOwner(''); setAgencyDue('');
  }
  async function copy(text: string, message: string) {
    try { await navigator.clipboard.writeText(text); setCopied(true); setNotice(message); setError(''); }
    catch { setError('Clipboard access is unavailable here. Use a download instead.'); }
  }
  async function downloadCard() {
    if (!resultState) return;
    try { const blob = await renderResultCard(p.title, resultState, shareUrl, p.collectionId); download(blob, `${p.id}-result.png`, 'image/png'); setNotice('Branded result card downloaded. It excludes input text and imported rows.'); }
    catch { setError('This browser could not render a PNG card. Use the printable report or text exports instead.'); }
  }
  async function shareNative() {
    if (!resultState || !navigator.share) { setNotice('Native sharing is not available on this device. Copy the share-safe summary instead.'); return; }
    try { await navigator.share({ title: p.title, text: shareSummary, url: shareUrl }); setNotice('Share sheet opened with a summary that excludes private inputs.'); }
    catch (reason) { if (reason instanceof Error && reason.name !== 'AbortError') setError('The device could not open its share sheet.'); }
  }
  function copyEmbed() {
    const frame = `<iframe src="${window.location.origin}${p.localPath}?embed=1" title="${escapeAttribute(p.title)} — Creator Utility Lab" loading="lazy" style="width:100%;min-height:720px;border:0" referrerpolicy="strict-origin-when-cross-origin" allow="clipboard-write"></iframe>\n<p>Tool provided by <a href="${window.location.origin}${p.localPath}">Creator Utility Lab</a>.</p>`;
    void copy(frame, 'Responsive iframe snippet copied. Keep the Creator Utility Lab attribution with the embed.');
  }

  return <div className={`tool-shell ${embedMode ? 'is-embedded' : ''}`}>
    {!embedMode && <a className="back" href="/">← Back to catalog</a>}
    <div className="tool-layout">
      <section className="tool-form-column"><div className="tool-intro"><ProductArtwork id={p.id} className="tool-intro-art"/><div><span className="eyebrow">{p.category}</span><h1>{p.title}</h1><p className="lead">{toolDescriptions[p.id] ?? p.description}</p></div></div>

        {p.id === 'fan-revenue-intelligence' && <section className="csv-import"><h2>Revenue file workbench</h2><p>Choose a local CSV, map its columns, and review aggregate totals before analysis. Member names and IDs are never shown in the preview.</p><label>Revenue export CSV<input aria-label="Import revenue CSV" type="file" accept=".csv,text/csv" onChange={async event => { const file = event.currentTarget.files?.[0]; if (!file) return; if (file.size > 5_000_000) { setCsvRawRows([]); setCsvError('File is larger than 5 MB. Export a smaller date range.'); return; } try { const rows = parseCsv(await file.text()); setCsvRawRows(rows); const columns = Object.keys(rows[0] ?? {}); const find = (patterns: RegExp[]) => columns.find(column => patterns.some(pattern => pattern.test(column))) || ''; setCsvMapping({ revenue: find([/revenue/, /amount/, /^mrr$/]), member: find([/member/, /customer/, /subscriber/, /account/]), plan: find([/plan/, /tier/, /product/]), status: find([/status/, /state/, /cancel/]) }); setCsvError(''); setNotice(`${rows.length} rows loaded in this browser. Map columns and review the aggregate preview.`); }
          catch (reason) { setCsvRawRows([]); setCsvError(reason instanceof Error ? reason.message : 'Could not read this CSV.'); } }}/></label>
          <div className="mapping-grid">{([['revenue', 'Revenue amount'], ['member', 'Member ID (not displayed)'], ['plan', 'Plan / offer'], ['status', 'Subscription status']] as const).map(([key, label]) => <label key={key}>{label}<select aria-label={label} value={csvMapping[key] || ''} onChange={event => setCsvMapping(current => ({ ...current, [key]: event.target.value }))}><option value="">{key === 'revenue' ? 'Choose a column' : 'Leave unmapped'}</option>{csvColumns.map(column => <option key={column} value={column}>{column}</option>)}</select></label>)}</div>
          <button type="button" className="text-button" onClick={() => download('member_id,revenue,plan,status\nmember-001,12,monthly,active\nmember-002,24,monthly,cancelled\nmember-003,0,monthly,active\n', 'sample-creator-revenue.csv', 'text/csv;charset=utf-8')}>Download sample CSV</button>
          {csvError && <p role="alert" className="error">{csvError}</p>}
          {csvRawRows.length > 0 && <div className="csv-preview" role="status"><strong>{csvPreview ? `Import preview · ${csvPreview.rows.length} valid of ${csvRawRows.length} rows` : 'Choose a revenue column to preview the import'}</strong><p>{csvPreview ? `Aggregate mapped revenue: ${formatMoney(csvPreview.totalRevenue)}. Invalid rows: ${csvPreview.errors.length}.` : 'No totals are calculated until you map a revenue column.'}</p>{csvPreview?.segments.slice(0, 4).map(segment => <p key={segment.label}>{segment.label} · {segment.rows} rows · {formatMoney(segment.revenue)}</p>)}</div>}
        </section>}

        <form ref={formRef} onChange={event => {
          if (p.id !== 'creator-portfolio-builder') return;
          const data = Object.fromEntries(new FormData(event.currentTarget).entries());
          setPortfolio(current => ({ ...current, name: String(data.name ?? current.name), description: String(data.description ?? current.description), offer: String(data.offer ?? current.offer), theme: String(data.theme ?? current.theme), projects: String(data.projects ?? current.projects), cta: String(data.cta ?? current.cta), ctaLink: String(data.ctaLink ?? current.ctaLink) }));
        }} onSubmit={event => { event.preventDefault(); run(event.currentTarget); }}>
          <div className="form-fields">{fields.map(field => <label className={field.type === 'textarea' ? 'wide-field' : ''} key={field.name}>{field.label}{field.hint && <span className="field-hint">{field.hint}</span>}{field.type === 'textarea' ? <textarea name={field.name} required rows={field.name === 'description' ? 4 : 3} defaultValue={field.initial ?? defaultValues[field.name] ?? ''}/> : field.type === 'select' ? <select name={field.name} defaultValue={field.initial ?? field.options?.[0]}>{field.options?.map(option => <option key={option}>{option}</option>)}</select> : <input name={field.name} type={field.type ?? 'text'} required={field.name === 'name' || field.name === 'description'} min={field.min ?? (field.type === 'number' ? 0 : undefined)} max={field.max} step={field.step ?? (field.type === 'number' ? 'any' : undefined)} defaultValue={field.initial ?? defaultValues[field.name] ?? ''}/>}</label>)}</div>
          <div className="form-actions"><button type="submit">Run the tool <ArrowRight size={16}/></button><button type="button" className="secondary" onClick={event => { event.currentTarget.form?.reset(); setResultState(null); setResultInputs({}); setError(''); setNotice(''); }}><RotateCcw size={15}/>Reset</button><button type="button" className="text-button" onClick={event => { const form = event.currentTarget.form; if (!form) return; Object.entries(defaultValues).forEach(([key, value]) => { const control = form.elements.namedItem(key); if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) control.value = String(value); }); setResultState(null); setError(''); }}>Load generic sample</button></div>
          <details className="tool-method"><summary>How this works</summary><p>This browser tool uses inspectable offline rules. Inputs stay in this browser unless you choose to export or share them. No external AI, analytics, or provider connection is active. Results are illustrative and should be reviewed before use.</p></details>
          {error && <p role="alert" className="error">{error}</p>}{notice && <p role="status" className="action-notice">{notice}</p>}
        </form>

        {p.id === 'creator-agency-os' && <section className="agency-tasks"><div className="section-title-row"><div><span className="eyebrow">LOCAL CAMPAIGN BOARD</span><h2>Tasks and handoffs</h2></div><button type="button" className="secondary" onClick={() => download(tasksToCsv(tasks), 'campaign-task-board.csv', 'text/csv;charset=utf-8')}>Export task CSV</button></div><form onSubmit={addTask}><label>Task<input value={agencyTask} onChange={event => setAgencyTask(event.target.value)} placeholder="Add a handoff or review" required/></label><label>Owner<input value={agencyOwner} onChange={event => setAgencyOwner(event.target.value)} placeholder="Unassigned"/></label><label>Due date<input type="date" value={agencyDue} onChange={event => setAgencyDue(event.target.value)}/></label><button type="submit">Add task</button></form><ul className="task-list">{tasks.map(task => <li key={task.id}><label className="task-check"><input type="checkbox" checked={task.done} onChange={event => updateTasks(tasks.map(item => item.id === task.id ? { ...item, done: event.target.checked } : item))}/><span className={task.done ? 'task-done' : ''}>{task.title}</span></label><span>{task.owner}{task.due ? ` · ${task.due}` : ''}</span><button type="button" className="text-button" aria-label={`Delete ${task.title}`} onClick={() => updateTasks(tasks.filter(item => item.id !== task.id))}>Delete</button></li>)}</ul><p>Tasks stay in this browser. There is no team sync or shared client database.</p></section>}
      </section>

      <aside className="output" aria-live="polite">
        {p.id === 'creator-portfolio-builder' && <PortfolioPreview portfolio={portfolio}/>}
        {resultState ? <><span className="eyebrow">YOUR RESULT · REVIEWABLE</span><h2>{resultState.headline}</h2><div className="metric">{resultState.metric}</div><p>{resultState.summary}</p>{p.id === 'creator-sponsorship-rate-calculator' && resultState.details && <ScenarioBars details={resultState.details.filter(detail => ['Base media value','Production','Usage rights','Exclusivity','Extra revisions'].includes(detail.label))} />}{resultState.details && <div className="detail-grid">{resultState.details.map(detail => <div key={detail.label}><span>{detail.label}</span><strong>{detail.value}</strong></div>)}</div>}<h3>Try this next</h3><ol>{resultState.steps.map(step => <li key={step}>{step}</li>)}</ol><h3>Assumptions</h3><ul>{resultState.assumptions.map(assumption => <li key={assumption}>{assumption}</li>)}</ul>
          <div className="result-actions"><span className="eyebrow">KEEP, SHARE, OR REUSE</span><div className="actions primary-actions"><button type="button" onClick={() => void copy(textOutput, 'Detailed result copied. Review it before sharing.') }><Copy size={15}/>{copied ? 'Copied' : 'Copy full result'}</button><button type="button" className="secondary" onClick={() => void copy(shareSummary, 'Share-safe summary copied. It excludes entered text and imported rows.')}>Copy share-safe</button><button type="button" className="secondary" onClick={shareNative}><Share2 size={15}/>Share on device</button></div><details className="export-options"><summary>More export formats</summary><div className="actions"><button type="button" className="secondary" onClick={() => void downloadCard()}><Download size={15}/>Download PNG card</button><button type="button" className="secondary" onClick={() => download(JSON.stringify({ productId: p.id, title: p.title, generatedAt: new Date().toISOString(), result: resultState }, null, 2), `${p.id}-report.json`, 'application/json;charset=utf-8')}>Download JSON</button><button type="button" className="secondary" onClick={() => download(resultToCsv(p.title, resultState), `${p.id}-report.csv`, 'text/csv;charset=utf-8')}>Download CSV</button><button type="button" className="secondary" onClick={() => window.print()}>Print / save PDF</button>{p.id === 'creator-portfolio-builder' && <button type="button" onClick={() => download(portfolioHtml(portfolio), 'creator-portfolio.html', 'text/html;charset=utf-8')}>Download HTML portfolio</button>}{p.id === 'digital-product-launch-planner' || p.id === 'creator-content-offer-planner' || p.id === 'creator-agency-os' ? <button type="button" className="secondary" onClick={() => download(resultToMarkdown(p.title, resultState, resultInputs), `${p.id}-plan.md`)}>Download Markdown planning brief</button> : null}</div></details>
            <p className="privacy-caption">PNG and native-share summaries leave out your entered text and customer rows. No public result link is created. Full exports are downloaded only to your device.</p>
          </div>
          <section className="scenario-manager"><div className="section-title-row"><div><span className="eyebrow">LOCAL ONLY</span><h3>Save a scenario</h3></div><span aria-label={`${scenarios.length} of 10 scenarios saved`}>{scenarios.length}/10 saved</span></div><div className="scenario-save"><label>Scenario name<input value={scenarioName} onChange={event => setScenarioName(event.target.value)} maxLength={80} placeholder={`${p.title} · ${new Date().toLocaleDateString()}`}/></label><button type="button" onClick={saveCurrentScenario}>Save</button></div><p>{SHARE_STORAGE_NOTICE}</p>{scenarios.length > 0 ? <div className="scenario-controls"><label>Saved scenarios<select aria-label="Saved scenarios" value={selectedScenario} onChange={event => setSelectedScenario(event.target.value)}><option value="">Choose a scenario</option>{scenarios.map(scenario => <option key={scenario.id} value={scenario.id}>{scenario.name}</option>)}</select></label><div className="scenario-buttons"><button type="button" className="secondary" disabled={!selectedSaved} onClick={() => selectedSaved && loadScenario(selectedSaved)}>Load</button><button type="button" className="secondary" disabled={!selectedSaved} onClick={() => selectedSaved && renameScenario(selectedSaved)}>Rename</button><button type="button" className="text-button" disabled={!selectedSaved} onClick={() => selectedSaved && deleteScenario(selectedSaved)}>Delete</button></div>{selectedSaved && <div className="scenario-compare"><strong>Comparison · {selectedSaved.name}</strong><p>Saved: {new Date(selectedSaved.savedAt).toLocaleString()}</p><p>Saved result: {selectedSaved.result.metric}</p><p>Current result: {resultState.metric}</p></div>}</div> : <p className="scenario-empty">No scenarios saved yet. Give this one a name and choose Save to keep it in this browser.</p>}</section>
          {EMBEDDABLE.has(p.id) && !embedMode && <section className="embed-panel"><div className="section-title-row"><div><span className="eyebrow">DISTRIBUTE THE TOOL</span><h3>Embed this tool</h3></div></div><p>Visitors use the same local workflow in their own browser. Their entries are not sent to your site or saved in a public result. Keep the attribution link.</p><details className="embed-details"><summary>View embed code and setup instructions</summary><div className="embed-code-wrap"><label>HTML snippet<textarea readOnly rows={5} value={`<iframe src="${shareUrl}?embed=1" title="${p.title} — Creator Utility Lab" loading="lazy" style="width:100%;min-height:720px;border:0" referrerpolicy="strict-origin-when-cross-origin" allow="clipboard-write"></iframe>\n<p>Tool provided by <a href="${shareUrl}">${p.title} · Creator Utility Lab</a>.</p>`}/></label><button type="button" onClick={copyEmbed}><Copy size={15}/>Copy embed code</button></div><ol><li>Paste the snippet into your CMS or page HTML block.</li><li>Set the iframe width to 100%; adjust its minimum height to fit your layout.</li><li>Keep the linked attribution and check your site’s frame policy.</li></ol></details></section>}
        </> : <div className="empty-result"><Sparkles size={26}/><h2>Your result appears here.</h2><p>Use the product-specific fields, then review the assumptions before reusing an output.</p></div>}
        {embedMode && <p className="embed-attribution">A local utility from <a href={shareUrl}>Creator Utility Lab</a> · inputs stay in this browser.</p>}
        {!embedMode && <div className="related-tools"><span className="eyebrow">KEEP EXPLORING</span>{relatedProducts(p.id).map(product => { const app = product.collectionId === 'creator-economy-products' ? appUrls.creator : appUrls.strange; return <a className="related-card" key={product.id} href={`${app}${product.localPath}`}><ProductMark id={product.id}/><span><strong>{product.title}</strong><small>{toolDescriptions[product.id]}</small></span><b>Open <ArrowRight size={14}/></b></a>; })}</div>}
      </aside>
    </div>
  </div>;
}

function ScenarioBars({ details }: { details: { label: string; value: string }[] }) {
  const values = details.map(detail => ({ ...detail, amount: Number(detail.value.replace(/[^\d.-]/g, '')) || 0 }));
  const total = values.reduce((sum, detail) => sum + detail.amount, 0);
  return <div className="scenario-bars" role="img" aria-label={`User-entered sponsorship quote components: ${values.map(detail => `${detail.label} ${detail.value}`).join(', ')}`}><h3>Quote composition</h3><p>Illustrative breakdown from the values you entered</p>{values.map(detail => <div className="scenario-bar-row" key={detail.label}><span>{detail.label}</span><div><i style={{ width: `${total ? Math.max(2, detail.amount / total * 100) : 0}%` }} /></div><strong>{detail.value}</strong></div>)}</div>;
}
function relatedProducts(id: string) {
  const suggestions: Record<string, string[]> = {
    'fan-revenue-intelligence': ['membership-churn-predictor', 'creator-sponsorship-rate-calculator', 'creator-content-offer-planner'],
    'creator-sponsorship-rate-calculator': ['creator-portfolio-builder', 'creator-agency-os', 'fan-revenue-intelligence'],
    'creator-portfolio-builder': ['creator-content-offer-planner', 'digital-product-launch-planner', 'creator-sponsorship-rate-calculator'],
    'creator-agency-os': ['creator-sponsorship-rate-calculator', 'creator-portfolio-builder', 'fan-revenue-intelligence'],
    'membership-churn-predictor': ['fan-revenue-intelligence', 'creator-content-offer-planner', 'digital-product-launch-planner'],
    'terrible-business-idea-detector': ['side-hustle-reality-checker', 'startup-graveyard-analyzer', 'passive-income-bullshit-detector'],
    'website-roast-machine': ['corporate-bs-translator', 'terrible-business-idea-detector', 'creator-portfolio-builder'],
    'is-this-saas-worth-paying-for': ['side-hustle-reality-checker', 'passive-income-bullshit-detector', 'startup-graveyard-analyzer'],
  };
  const ids = suggestions[id] ?? (id.startsWith('creator-') || id.startsWith('digital-product') || id.startsWith('fan-') || id.startsWith('membership-') ? suggestions['creator-portfolio-builder'] : suggestions['terrible-business-idea-detector']);
  return ids.map(getProduct).filter((product): product is Product => Boolean(product));
}
function getProduct(id: string) { return products.find(product => product.id === id); }

function PortfolioPreview({ portfolio }: { portfolio: { name: string; description: string; offer: string; theme: string; projects: string; cta: string; ctaLink: string } }) {
  return <div className="portfolio-preview"><div className={`portfolio-cover template-${portfolio.theme.toLowerCase()}`}><span>{portfolio.theme.toUpperCase()} / CREATOR</span><h2>{portfolio.name}</h2><p>{portfolio.description}</p><strong>{portfolio.offer}</strong><span className="portfolio-cta-preview">{portfolio.cta} ↗</span><small>Destination: {portfolio.ctaLink}</small></div><h3>Selected work</h3><ul>{portfolio.projects.split(/\r?\n/).filter(Boolean).map((project, index) => <li key={`${project}-${index}`}>{project}</li>)}</ul><p>Edits appear here as you type. Export creates a standalone HTML draft.</p></div>;
}
function portfolioHtml(value: { name: string; description: string; offer: string; theme: string; projects: string; cta: string; ctaLink: string }) {
  const esc = (text: string) => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char));
  const palette = value.theme === 'Minimal' ? ['#f7f7f5', '#1f2526', '#5a716a'] : value.theme === 'Playful' ? ['#fff3c9', '#201d28', '#eb5261'] : ['#f4f1e8', '#171717', '#ff6230'];
  const projects = value.projects.split(/\r?\n/).filter(Boolean).slice(0, 12).map(project => `<li>${esc(project)}</li>`).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(value.name)} — creator portfolio</title><meta name="description" content="${esc(value.description.slice(0, 155))}"><style>:root{color-scheme:light}*{box-sizing:border-box}body{font:18px/1.6 system-ui,sans-serif;max-width:960px;margin:8vh auto;padding:24px;background:${palette[0]};color:${palette[1]}}h1{font-size:clamp(3rem,11vw,8rem);line-height:.92;letter-spacing:-.07em;max-width:850px}article{border-top:2px solid;padding:24px 0}a{display:inline-block;background:${palette[2]};color:${palette[0]};padding:13px 18px;text-decoration:none;font-weight:800}.eyebrow{text-transform:uppercase;font-size:12px;letter-spacing:.15em}</style><p class="eyebrow">${esc(value.theme)} · CREATOR PORTFOLIO</p><h1>${esc(value.name)}</h1><p>${esc(value.description)}</p><article><h2>Featured offer</h2><p>${esc(value.offer)}</p></article><article><h2>Selected work</h2><ul>${projects}</ul><p>Add project details, authorized images, and verified outcomes before publishing.</p></article><a href="${esc(safePortfolioHref(value.ctaLink))}">${esc(value.cta)}</a><footer id="contact"><small>Draft portfolio — verify your CTA destination and add authorized project details before publishing.</small></footer></html>`;
}
function safePortfolioHref(value: string) { const trimmed = value.trim(); if (trimmed.startsWith('#') && /^#[a-zA-Z0-9_-]+$/.test(trimmed)) return trimmed; try { const url = new URL(trimmed); return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) ? trimmed : '#contact'; } catch { return '#contact'; } }

function formatMoney(value: number) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0); }
function escapeAttribute(value: string) { return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char)); }
function csvCell(value: string) { return `"${value.replace(/"/g, '""')}"`; }
function resultToCsv(title: string, result: ToolResult) { return [['section', 'label', 'value'], ['result', 'product', title], ['result', 'headline', result.headline], ['result', 'metric', result.metric], ['result', 'summary', result.summary], ...(result.details?.map(detail => ['detail', detail.label, detail.value]) ?? []), ...result.steps.map((step, index) => ['next step', String(index + 1), step]), ...result.assumptions.map((assumption, index) => ['assumption', String(index + 1), assumption])].map(row => row.map(value => csvCell(String(value))).join(',')).join('\r\n'); }
function tasksToCsv(tasks: Task[]) { return [['task', 'owner', 'due', 'status'], ...tasks.map(task => [task.title, task.owner, task.due, task.done ? 'done' : 'open'])].map(row => row.map(csvCell).join(',')).join('\r\n'); }
function resultToMarkdown(title: string, result: ToolResult, inputs: Record<string, string>) { return `# ${title} — working brief\n\n${result.headline}\n\n**Scenario metric:** ${result.metric}\n\n${result.summary}\n\n## Inputs used\n\n${Object.entries(inputs).map(([key, value]) => `- ${key}: ${value}`).join('\n')}\n\n## Next steps\n\n${result.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n## Assumptions\n\n${result.assumptions.map(item => `- ${item}`).join('\n')}\n`; }
function makeShareSummary(title: string, result: ToolResult, url: string) {
  const safeMetric = /^[\d$€£¥,.%/\-\s]+(?:members?|hours?|\/\s*hour|\/100)?$/i.test(result.metric) ? `\nScenario metric: ${result.metric}` : '';
  return `${title}${safeMetric}\nMade with Creator Utility Lab. This share-safe summary excludes entered text, form values, and imported rows.\n${url}`;
}
async function renderResultCard(title: string, result: ToolResult, url: string, collection: string) {
  const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 630;
  const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas is unavailable.');
  const creator = collection === 'creator-economy-products'; const ink = creator ? '#f8f7fa' : '#161616'; const paper = creator ? '#101014' : '#f3ecd8'; const accent = creator ? '#b56bff' : '#fbe344'; const side = creator ? '#ff467e' : '#2348f5';
  context.fillStyle = paper; context.fillRect(0, 0, canvas.width, canvas.height); context.strokeStyle = ink; context.lineWidth = 7; context.strokeRect(34, 34, 1132, 562);
  context.fillStyle = side; context.fillRect(34, 34, 16, 562); context.fillStyle = ink; context.font = '800 24px Arial'; context.fillText('CREATOR UTILITY LAB  /  LOCAL RESULT', 86, 104);
  context.fillStyle = accent; context.fillRect(86, 145, 1025, 3);
  context.fillStyle = ink; context.font = '900 54px Arial'; const safeTitle = title.length > 35 ? `${title.slice(0, 32)}…` : title; context.fillText(safeTitle, 86, 232);
  context.fillStyle = side; context.font = '900 82px Arial'; const metricSafe = /^[\d$€£¥,.%/\-\s]+(?:members?|hours?|\/\s*hour|\/100)?$/i.test(result.metric); context.fillText(metricSafe ? result.metric.slice(0, 24) : 'A scenario, made clear.', 86, 360);
  context.fillStyle = ink; context.font = '600 22px Arial'; context.fillText('Built from inputs on your device. No private entries or imported rows are shown.', 86, 458);
  context.font = '700 19px Arial'; context.fillText(url.slice(0, 100), 86, 526); context.font = '800 16px Arial'; context.fillText('OPEN THE TOOL  ↗', 86, 560);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not export PNG')), 'image/png'));
}
