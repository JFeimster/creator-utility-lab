import { describe,it,expect } from 'vitest';
import { evaluate } from '../packages/tool-engine/src/index';
import registry from '../data/product-registry.json';
const input={name:'Test product',description:'A useful offer for an audience',audience:1000,price:25,conversion:2,cost:100,hours:5};
describe('local tool coverage',()=>{for(const p of registry.entries){it(p.id,()=>{const r=evaluate(p.id,input);expect(r.headline.length).toBeGreaterThan(3);expect(r.steps.length).toBeGreaterThan(0);expect(r.assumptions.length).toBeGreaterThan(0)})}it('rejects empty input',()=>expect(()=>evaluate(registry.entries[0].id,{...input,description:''})).toThrow())});
describe('product-specific scenario math',()=>{
  it('includes deliverable, production, usage, exclusivity, and revision lines in sponsor pricing',()=>{
    const r=evaluate('creator-sponsorship-rate-calculator',{...input,audience:10000,engagement:50,price:20,hours:2,cost:50,deliverableCount:2,usageRights:20,exclusivityMonths:2,revisionRounds:3});
    expect(r.metric).toBe('$560'); expect(r.details?.map(item=>item.label)).toContain('Exclusivity');
  });
  it('compares current churn to recent rates and lower and higher sensitivity cases',()=>{
    const r=evaluate('membership-churn-predictor',{...input,audience:1000,conversion:5,price:10,sensitivityDelta:2,recentChurn1:4,recentChurn2:6,recentChurn3:5});
    expect(r.details?.map(item=>item.value)).toContain('5.0%');
    expect(r.details?.some(item=>item.value.includes('30 members'))).toBe(true);
    expect(r.details?.some(item=>item.value.includes('70 members'))).toBe(true);
  });
  it('computes revenue metrics from explicitly normalized mapped rows',()=>{
    const r=evaluate('fan-revenue-intelligence',{...input,csvRows:[{revenue:'12',plan:'monthly',status:'active',member:''},{revenue:'24',plan:'annual',status:'cancelled',member:''}],revenueCsvSegments:[{label:'Plan: monthly',rows:1,revenue:12}]});
    expect(r.metric).toBe('$36'); expect(r.assumptions.some(value=>value.includes('Plan: monthly'))).toBe(true);
  });
});
