import test from 'node:test';
import assert from 'node:assert/strict';
import {classify} from '../scripts/release-risk.mjs';
test('docs only are light',()=>assert.equal(classify(['README.md','docs/guide.md']).level,'light'));
test('unknown paths fail closed',()=>{assert.equal(classify(['unknown.xyz']).level,'critical');assert.equal(classify([]).browser,true);});
test('source manifests are protected',()=>{const r=classify(['data/source/products.json']);assert.equal(r.protected,true);});
test('local app code requires deterministic checks',()=>{assert.equal(classify(['apps/creator-studio/app/tools/calculator.tsx']).level,'standard');});
test('global UI and shared UI demand browser',()=>{
 for(const file of ['apps/web/app/page.tsx','apps/strange-tools/app/layout.tsx','packages/ui/src/index.ts','tests/e2e/products.spec.ts']){
  const r=classify([file]);assert.equal(r.level,'critical',file);assert.equal(r.browser,true,file);
 }
});
test('provider and calculation core are critical without browser',()=>{
 const r=classify(['packages/tool-engine/src/core.ts','packages/ai/index.ts']);assert.equal(r.level,'critical');assert.equal(r.browser,false);
});
test('release infrastructure cannot pass as docs',()=>{
 for(const file of ['.github/workflows/ci.yml','AGENTS.md','scripts/codex-ship.ps1','pnpm-lock.yaml'])
  assert.equal(classify([file]).level,'critical',file);
});
