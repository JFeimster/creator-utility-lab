import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const creator = read('data/source/creator-economy-products.json');
const strange = read('data/source/strange-little-tools.json');
const current = read('data/product-registry.json');
assert.equal(creator.entries.length, 7, 'Creator source manifest should contain seven products');
assert.equal(strange.entries.length, 8, 'Strange source manifest should contain eight products');
assert.equal(current.entries.length, 15, 'Registry should contain fifteen products');
const sources = new Map([...creator.entries, ...strange.entries].map(p => [p.id, p]));
for (const item of current.entries) {
  const source = sources.get(item.id);
  assert.ok(source, `Unknown product id ${item.id}`);
  for (const key of ['title', 'collectionId', 'functionalSpec', 'integrationRequirements', 'monetization', 'designThemeId', 'safety', 'sourceRequirements']) assert.deepEqual(item[key], source[key], `${item.id} must preserve ${key}`);
  assert.ok(item.localPath === `/tools/${item.id}`, `${item.id} should have a tool route`);
}
console.log('Registry matches all 15 source products and preserved source fields.');
