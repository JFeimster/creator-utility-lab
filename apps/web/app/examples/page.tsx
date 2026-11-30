import { evaluate } from '@lab/tool-engine';
import { pageShell, ResourceCards } from '../resource-cards';
const cases = [
  { id:'creator-sponsorship-rate-calculator', title:'Campaign quote', input:{name:'Spring creator campaign',description:'Illustrative short-form campaign scenario.',audience:25000,engagement:65,price:35,hours:4,cost:75,usageRights:30,usageMonths:3,exclusivityMonths:0,deliverableCount:1,revisionRounds:1,format:'Short-form video',deliverables:'1 reel + 3 story frames'} },
  { id:'website-roast-machine', title:'Homepage clarity check', input:{name:'Sample homepage',description:'We help busy founders launch a useful website in a weekend.',audienceType:'Busy founders',cta:'Book a free intro call',proof:'No verified proof supplied'} },
  { id:'is-this-saas-worth-paying-for', title:'Subscription value scenario', input:{name:'Scheduling tool',description:'Illustrative time-saved scenario.',audience:20,price:45,cost:29,timeSaved:2,usesPerMonth:12} }
];
export const metadata = { title: 'Examples · Creator Utility Lab' };
export default function ExamplesPage() { return pageShell('SYNTHETIC WORKING SCENARIOS', 'See how the tools work.', 'These examples use fictional inputs and the same deterministic local calculation logic as the products. Edit the assumptions in each tool before relying on its result.', <><div className="example-grid">{cases.map(item=>{const result=evaluate(item.id,item.input);return <article key={item.id}><span className="eyebrow">SYNTHETIC EXAMPLE</span><h2>{item.title}</h2><strong>{result.metric}</strong><p>{result.summary}</p><small>{result.assumptions[1]}</small></article>})}</div><h2 className="resource-subhead">Try a tool with your own assumptions</h2><ResourceCards ids={cases.map(item=>item.id)}/></>); }
