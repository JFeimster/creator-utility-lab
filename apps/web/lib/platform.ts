import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { products, productIntents, toolDescriptions } from '@lab/registry';
import { evaluate } from '@lab/tool-engine';
import { z } from 'zod';

export const VERSION = 'v1';
export const MAX_BODY = 16_384;
const text = z.string().trim().max(2000);
const number = (max = 10_000_000) => z.coerce.number().finite().min(0).max(max);
const core = { name: text.min(2).max(100), description: text.min(10) };
const fields = {
  'creator-portfolio-builder': { cta: text.max(160) },
  'fan-revenue-intelligence': { audience: number(100_000_000), conversion: number(100), price: number(), cost: number() },
  'creator-sponsorship-rate-calculator': { audience: number(100_000_000), engagement: number(100), format: z.enum(['Short-form video','Long-form video','Story set','Static post','Newsletter','Podcast']), deliverableCount: number(100).int(), price: number(), hours: number(100_000), cost: number(), usageRights: number(1000), usageMonths: number(60), exclusivityMonths: number(24), revisionRounds: number(20), deliverables: text },
  'membership-churn-predictor': { audience: number(100_000_000), conversion: number(100), price: number(), sensitivityDelta: number(20), recentChurn1: number(100), recentChurn2: number(100), recentChurn3: number(100) },
  'creator-agency-os': { hours: number(100_000), cost: number(), task: text.max(240), owner: text.max(120), deadline: text.max(80) },
  'digital-product-launch-planner': { audience: number(100_000_000), conversion: number(100), price: number(), cost: number(), feeRate: number(100), launchWeeks: number(104) },
  'creator-content-offer-planner': { audience: number(100_000_000), conversion: number(100), price: number(), offerTiers: text.max(1000) },
  'terrible-business-idea-detector': { marketEvidence: z.enum(['Unverified idea','Customer interviews','Active waitlist','Paid preorders']), differentiation: number(10), audience: number(100_000_000), price: number(), testBudget: number(), hours: number(100_000) },
  'corporate-bs-translator': { audienceType: text, cta: text.max(160), deadline: text.max(80) },
  'side-hustle-reality-checker': { audience: number(100_000_000), conversion: number(100), price: number(), cost: number(), variableCost: number(), feeRate: number(100), hours: number(100_000), supportHours: number(100_000) },
  'website-roast-machine': { audienceType: text, cta: text.max(160), proof: text.max(500) },
  'passive-income-bullshit-detector': { audience: number(100_000_000), conversion: number(100), price: number(), cost: number(), fixedCost: number(), setupHours: number(100_000), hours: number(100_000), supportHours: number(100_000) },
  'ai-excuse-generator': { tone: z.enum(['friendly','professional','dramatic','absurd']), absurdity: number(5), accountability: text.max(240), deadline: text.max(80) },
  'is-this-saas-worth-paying-for': { cost: number(), timeSaved: number(100_000), price: number(), usesPerMonth: number(1_000_000), recurringCost: number() },
  'startup-graveyard-analyzer': { weakPoint: z.enum(['Customer demand','Distribution access','Contribution margin','Operational capacity']), audience: number(100_000_000), conversion: number(100), price: number(), cost: number(), hours: number(100_000), runwayMonths: number(120) },
} as const;
export const toolNames: Record<keyof typeof fields,string> = {
  'creator-portfolio-builder':'generate_portfolio_brief','fan-revenue-intelligence':'analyze_fan_revenue','creator-sponsorship-rate-calculator':'calculate_sponsorship_rate','membership-churn-predictor':'analyze_membership_churn','creator-agency-os':'plan_creator_campaign','digital-product-launch-planner':'plan_digital_product_launch','creator-content-offer-planner':'plan_creator_offer','terrible-business-idea-detector':'evaluate_business_idea','corporate-bs-translator':'translate_corporate_jargon','side-hustle-reality-checker':'calculate_side_hustle_economics','website-roast-machine':'analyze_website_copy','passive-income-bullshit-detector':'evaluate_passive_income_claim','ai-excuse-generator':'generate_accountable_update','is-this-saas-worth-paying-for':'evaluate_saas_value','startup-graveyard-analyzer':'analyze_startup_scenario'
};
export type ToolId = keyof typeof fields;
export const supported = products.filter(p => p.id in fields).map(p => ({ id:p.id as ToolId, title:p.title, description:toolDescriptions[p.id] || p.description, path:p.localPath, mcpTool:toolNames[p.id as ToolId] }));
export const recommendations = productIntents.map(i => ({ id:i.id, label:i.label, toolIds:i.productIds.filter(id => id in fields) }));
export function schemaFor(id:string) { return id in fields ? z.object({ ...core, ...fields[id as ToolId] }).strict() : null; }
export function requestId() { return randomUUID(); }
export class PlatformError extends Error { constructor(public code:string, public status:number) { super(code); } }
export function runTool(id:string, payload:unknown, request_id:string=requestId()) {
  const schema=schemaFor(id); if(!schema) throw new PlatformError('unknown_tool',404);
  const parsed=schema.safeParse(payload); if(!parsed.success) throw new PlatformError('invalid_input',400);
  const result=evaluate(id,parsed.data);
  const clean=(s:string)=>s.replaceAll('This campaign brief and task board are stored only in this browser; there is no team sync or client record system.','This server response is not stored as a task board; there is no team sync or client record system.').replaceAll('Preview on mobile, then download your standalone page.','Use the browser product page for a mobile preview or standalone HTML export.').replaceAll('this browser','this request').replaceAll('locally','on the server').replaceAll('local phrase list','deterministic phrase list').replaceAll('local task board','separate task board').replaceAll('local text rules','deterministic text rules');
  return { api_version:VERSION, request_id, tool_id:id, execution_mode:'server-deterministic', result:{...result,summary:clean(result.summary),steps:result.steps.map(clean),assumptions:result.assumptions.map(clean)}, assumptions_and_limitations:[...result.assumptions.map(clean),'Inputs are processed on the server for this request. No AI or external data provider is invoked. No scenario is synchronized.'] };
}
export function errorBody(error:PlatformError, id:string|null, request_id:string=requestId()) { return { api_version:VERSION,request_id,tool_id:id,execution_mode:'server-deterministic',result:null,assumptions_and_limitations:[],error:{code:error.code,message:error.code.replaceAll('_',' ')} }; }
export function safeEqual(a:string,b:string) { const x=Buffer.from(a),y=Buffer.from(b); return x.length===y.length && timingSafeEqual(x,y); }
export function configured() { return !!(process.env.CUL_OPERATOR_TOKEN && process.env.CUL_OPERATOR_TOKEN.length>=32 && process.env.CUL_REDIS_URL && process.env.CUL_REDIS_TOKEN); }
export function bearer(request:Request) { const token=process.env.CUL_OPERATOR_TOKEN; const header=request.headers.get('authorization')||''; return !!(token && header.startsWith('Bearer ') && safeEqual(header.slice(7),token)); }
export function bodySize(request:Request) { const n=Number(request.headers.get('content-length')||0); return n>MAX_BODY; }
export async function readJson(request:Request) { if(bodySize(request)) throw new PlatformError('request_too_large',413); const raw=await request.text(); if(Buffer.byteLength(raw)>MAX_BODY) throw new PlatformError('request_too_large',413); try { return JSON.parse(raw) as unknown; } catch { throw new PlatformError('invalid_json',400); } }
export async function redis(command:(string|number)[]) { const url=process.env.CUL_REDIS_URL,token=process.env.CUL_REDIS_TOKEN; if(!url||!token) throw new PlatformError('execution_unavailable',503); const response=await fetch(`${url.replace(/\/$/,'')}/${command.map(x=>encodeURIComponent(String(x))).join('/')}`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store'}); if(!response.ok) throw new PlatformError('execution_unavailable',503); return (await response.json() as {result:unknown}).result; }
export async function rateLimit(request:Request) { const auth=request.headers.get('authorization')||''; const key='cul:rate:'+createHash('sha256').update(auth).digest('hex'); const raw=await redis(['INCR',key]); const value=Number(raw); if(raw===null||!Number.isInteger(value)||value<1) throw new PlatformError('execution_unavailable',503); if(value===1) { const expiry=await redis(['EXPIRE',key,60]); if(expiry!==1) throw new PlatformError('execution_unavailable',503); } if(value>30) throw new PlatformError('rate_limited',429); }
export function responseError(error:unknown,id:string|null,request_id:string) { const e=error instanceof PlatformError?error:new PlatformError('internal_error',500); return Response.json(errorBody(e,id,request_id),{status:e.status,headers:{'Cache-Control':'no-store'}}); }
