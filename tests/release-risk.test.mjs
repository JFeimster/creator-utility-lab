import fs from 'node:fs';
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

test('risk routing sends isolated work direct but preserves sensitive PR gates',()=>{
 for(const f of ['README.md','docs/release.md','apps/creator-studio/app/tools/revenue-form.tsx','tests/engine.test.ts']){
  assert.notEqual(classify([f]).level,'critical',f);
 }
 for(const f of ['apps/web/app/page.tsx','apps/web/app/api/webhook/route.ts','apps/creator-studio/app/auth/login.tsx',
 'apps/web/app/payments.ts','packages/registry/src/index.ts','packages/ui/src/index.tsx',
 'packages/tool-engine/src/index.ts','pnpm-lock.yaml','.github/workflows/ci.yml']){
  assert.equal(classify([f]).level,'critical',f);
 }
});
test('beta ship uses direct main for low risk and PR for high risk without polling',()=>{
 const source=fs.readFileSync(new URL('../scripts/codex-ship.ps1',import.meta.url),'utf8');
 assert.doesNotMatch(source,/--watch|pr checks|gh run watch|--auto|required_status_checks/);
 assert.match(source,/git' @\('push','origin','HEAD:main'\)/);
 assert.match(source,/gh pr create/);
 assert.match(source,/\$highRisk/);
 assert.match(source,/RunLocalTests/);
 assert.match(source,/Invoke-Checked 'git' \(@\('add','-A','--'\) \+ \$Paths\)/);
 assert.doesNotMatch(source,/Invoke-Checked 'git' @\('add','-A'\)/);
});
test('CI validates direct pushes and produces a GitHub release report',()=>{
 const ci=fs.readFileSync(new URL('../.github/workflows/ci.yml',import.meta.url),'utf8');
 assert.match(ci,/push:\s*\n\s*branches: \[main\]/);
 assert.match(ci,/node scripts\/ci-release-report\.mjs/);
 assert.match(ci,/actions\/upload-artifact@v4/);
});
