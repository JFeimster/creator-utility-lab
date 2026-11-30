import { describe,it,expect } from 'vitest';
import { evaluate } from '../packages/tool-engine/src/index';
import registry from '../data/product-registry.json';
const input={name:'Test product',description:'A useful offer for an audience',audience:1000,price:25,conversion:2,cost:100,hours:5};
describe('local tool coverage',()=>{for(const p of registry.entries){it(p.id,()=>{const r=evaluate(p.id,input);expect(r.headline.length).toBeGreaterThan(3);expect(r.steps.length).toBeGreaterThan(0);expect(r.assumptions.length).toBeGreaterThan(0)})}it('rejects empty input',()=>expect(()=>evaluate(registry.entries[0].id,{...input,description:''})).toThrow())});
