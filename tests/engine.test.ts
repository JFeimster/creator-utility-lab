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
describe('website roast audience and recommendations',()=>{
  const roast=(description:string,audienceType='Busy founders',cta='Book a free intro call',proof='')=>evaluate('website-roast-machine',{...input,name:'Homepage',description,audienceType,cta,proof});
  it('recognizes the supplied Busy founders phrase in the page copy',()=>{
    const r=roast('We help busy founders launch a useful website in a weekend.');
    expect(r.details?.find(x=>x.label==='Audience')?.value).toBe('Explicitly mentioned');
    expect(r.summary).toContain('names Busy founders');
  });
  it('normalizes case and punctuation for an exact audience phrase',()=>expect(roast('For BUSY, FOUNDERS: launch with confidence.').details?.find(x=>x.label==='Audience')?.value).toBe('Explicitly mentioned'));
  it('labels limited keyword evidence as inferred instead of explicit',()=>expect(roast('We help founders launch with confidence.').details?.find(x=>x.label==='Audience')?.value).toBe('Related term only'));
  it('does not pass an audience merely because it was supplied separately',()=>expect(roast('Launch a useful website in a weekend.').details?.find(x=>x.label==='Audience')?.value).toBe('Not clearly mentioned'));
  it('reports a missing audience',()=>expect(roast('Launch a useful website in a weekend.','').details?.find(x=>x.label==='Audience')?.value).toBe('Not supplied'));
  it('does not treat generic prepositions as an audience',()=>expect(roast('A website for launch.','Busy founders').details?.find(x=>x.label==='Audience')?.value).toBe('Not clearly mentioned'));
  it('flags copy that explicitly excludes the separately supplied audience',()=>{
    const r=roast('This service is not for busy founders.','Busy founders');
    expect(r.details?.find(x=>x.label==='Audience')?.value).toBe('Contradicted in copy');
    expect(r.steps).toContain('Resolve the conflict between the supplied target audience and language that excludes them.');
  });
  it('uses failed checks for recommendations and recognizes all passed signals',()=>{
    const passed=roast('Busy founders launch a useful website in a weekend.','Busy founders','Book a free intro call','Three verified customer case studies.');
    expect(passed.steps).toContain('Keep the audience, outcome, action, and proof together in the first screen.');
    const failed=roast('A website for launch.','Busy founders','Book a free intro call','');
    expect(failed.steps).toContain('Name or clarify the intended audience in the copy.');
    expect(failed.steps).not.toContain('Add a clear action visitors can take.');
  });
  it('handles empty copy through normal input validation',()=>expect(()=>roast('')).toThrow());
  it('does not claim user-supplied proof was verified',()=>expect(roast('Busy founders launch a useful website in a weekend.','Busy founders','Book now','We have results').details?.find(x=>x.label==='Proof point')?.value).toBe('User supplied · unverified'));
});
