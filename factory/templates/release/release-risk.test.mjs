import test from 'node:test';import assert from 'node:assert/strict';import{classify}from'../scripts/release-risk.mjs';
test('unknown paths are critical',()=>assert.equal(classify(['alien.file']).level,'critical'));
test('source manifests are protected',()=>assert.equal(classify(['data/source/x.json']).protected,true));
test('shared and release paths are critical',()=>{for(const p of ['packages/ui/src/index.ts','.github/workflows/ci.yml','scripts/codex-ship.ps1','apps/finance-tools/next.config.ts'])assert.equal(classify([p]).level,'critical',p)});
test('isolated route and docs retain lower risk',()=>{assert.equal(classify(['apps/finance-tools/app/tools/[id]/page.tsx']).level,'standard');assert.equal(classify(['README.md']).level,'light')});
