#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';

const args = process.argv.slice(2);
const arg = (name, fallback) => { const i = args.indexOf(name); return i < 0 ? fallback : args[i + 1]; };
const has = name => args.includes(name);
const fail = message => { console.error(`Factory: ${message}`); process.exit(1); };
const configFile = path.resolve(arg('--config', ''));
if (!arg('--config')) fail('Pass --config <json>.');
let config;
try { config = JSON.parse(fs.readFileSync(configFile, 'utf8')); } catch (error) { fail(`Cannot read configuration: ${error.message}`); }

function validateConfig(c) {
  const errors=[];
  if (c.schemaVersion!==1) errors.push('schemaVersion must be 1');
  if (!c.project || !c.project.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.project.slug||'')) errors.push('project requires a name and lowercase hyphenated slug');
  if (!/^[\w.-]+\/[\w.-]+$/.test(c.project?.githubRepository||'')) errors.push('project.githubRepository must be owner/repository');
  if (!['local','remote'].includes(c.sourceRepository?.mode)) errors.push('sourceRepository.mode must be local or remote');
  if (!c.sourceRepository?.owner || !c.sourceRepository?.repo || !c.sourceRepository?.ref || !c.sourceRepository?.registryPath) errors.push('sourceRepository requires owner, repo, ref and registryPath');
  if (!Array.isArray(c.collections)||!c.collections.length) errors.push('collections must be a nonempty array');
  if (!Array.isArray(c.applications)||!c.applications.length) errors.push('applications must be a nonempty array');
  const appIds=new Set(), collectionIds=new Set(), roots=new Set(), ports=new Set();
  for (const app of c.applications||[]) {
    if(roots.has(app.root)||ports.has(app.port)) errors.push('Duplicate application root or port'); roots.add(app.root); ports.add(app.port);
    if (appIds.has(app.id)) errors.push(`duplicate application id: ${app.id}`); appIds.add(app.id);
    if (!app.id || !app.name || !/^apps\/[a-z0-9-]+$/.test(app.root||'')) errors.push(`invalid application definition: ${app.id||'(missing id)'}`);
    if (!Number.isInteger(app.port)||app.port<1024||app.port>65535) errors.push(`invalid port for application ${app.id}`);
  }
  for (const collection of c.collections||[]) {
    if (collectionIds.has(collection.id)) errors.push(`duplicate collection id: ${collection.id}`); collectionIds.add(collection.id);
    if (!collection.id || !collection.themeId) errors.push(`incomplete collection definition: ${collection.id||'(missing id)'}`);
    if (!appIds.has(collection.applicationId)) errors.push(`collection ${collection.id} assigns unknown application ${collection.applicationId}`);
  }
  if (c.releasePolicy!=='fast-beta') errors.push('releasePolicy must be fast-beta');
  return errors;
}
const configErrors=validateConfig(config);
if(configErrors.length) fail(`Invalid configuration:\n- ${configErrors.join('\n- ')}`);
const schemaFile=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../schemas/project-config.schema.json');
const schema=JSON.parse(fs.readFileSync(schemaFile,'utf8'));
function validateSchema(value,definition,where='$') {
  const issues=[];
  if(definition.const!==undefined&&value!==definition.const)issues.push(`${where} must equal ${definition.const}`);
  if(definition.enum&&!definition.enum.includes(value))issues.push(`${where} must be one of ${definition.enum.join(', ')}`);
  const types={object:v=>v!==null&&typeof v==='object'&&!Array.isArray(v),array:Array.isArray,string:v=>typeof v==='string',integer:Number.isInteger};
  if(definition.type&&!(types[definition.type]?.(value)))return [`${where} must be ${definition.type}`];
  if(typeof value==='string') {if(definition.minLength&&value.length<definition.minLength)issues.push(`${where} is too short`);if(definition.pattern&&!new RegExp(definition.pattern).test(value))issues.push(`${where} has an invalid format`);}
  if(typeof value==='number') {if(definition.minimum!==undefined&&value<definition.minimum)issues.push(`${where} is below minimum`);if(definition.maximum!==undefined&&value>definition.maximum)issues.push(`${where} is above maximum`);}
  if(Array.isArray(value)) {if(definition.minItems&&value.length<definition.minItems)issues.push(`${where} has too few items`);if(definition.items)value.forEach((item,i)=>issues.push(...validateSchema(item,definition.items,`${where}[${i}]`)));}
  if(definition.type==='object'&&value&&typeof value==='object'&&!Array.isArray(value)) {
    for(const key of definition.required||[])if(!(key in value))issues.push(`${where}.${key} is required`);
    for(const [key,item]of Object.entries(value)) {if(!definition.properties?.[key]){if(definition.additionalProperties===false)issues.push(`${where}.${key} is not allowed`);}else issues.push(...validateSchema(item,definition.properties[key],`${where}.${key}`));}
  }
  return issues;
}
const schemaErrors=validateSchema(config,schema);
if(schemaErrors.length)fail(`Configuration schema errors:\n- ${schemaErrors.join('\n- ')}`);

const safeName = arg('--name', config.project.name);
const slug = safeName===config.project.name ? config.project.slug : safeName.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
if(!slug) fail('Project name override does not produce a valid slug.');
const base=path.resolve(arg('--target-base',path.join(os.homedir(),'OneDrive','Desktop','Sites')));
const target=path.resolve(base,slug),relativeTarget=path.relative(base,target);
if(!relativeTarget || relativeTarget.startsWith('..') || path.isAbsolute(relativeTarget)) fail('Target must be a child of --target-base.');
if(fs.existsSync(target)) fail(`Destination already exists; refusing overwrite: ${target}`);

// Record inherited repositories and create a nested local Git root at the new target only.
const inheritedGitRoots=[];
for(let current=base; ; current=path.dirname(current)) {
  if(fs.existsSync(path.join(current,'.git'))) inheritedGitRoots.push(current);
  if(path.dirname(current)===current) break;
}

const baseUrl=`https://raw.githubusercontent.com/${config.sourceRepository.owner}/${config.sourceRepository.repo}/${encodeURIComponent(config.sourceRepository.ref)}/`;
async function readSource(sourcePath) {
  if(path.isAbsolute(sourcePath)||sourcePath.split(/[\\/]/).includes('..')) throw new Error(`Unsafe source path: ${sourcePath}`);
  if(config.sourceRepository.mode==='local') {
    const localRoot=arg('--source-root',path.dirname(configFile));
    const resolvedRoot=fs.realpathSync(path.resolve(localRoot)),resolved=fs.realpathSync(path.resolve(resolvedRoot,sourcePath));
    const relative=path.relative(resolvedRoot,resolved);
    if(!relative||relative.startsWith('..')||path.isAbsolute(relative)) throw new Error(`Local source escapes source root: ${sourcePath}`);
    return fs.readFileSync(resolved);
  }
  const response=await fetch(new URL(sourcePath,baseUrl));
  if(!response.ok) throw new Error(`Source retrieval failed (${response.status}) for ${sourcePath}`);
  return Buffer.from(await response.arrayBuffer());
}
let registry, themeRegistry, registryBytes, themeBytes, manifests=[];
function registeredTitle(data,id){return data.collections?.find(x=>x.id===id)?.title||id;}
try {
  registryBytes=await readSource(config.sourceRepository.registryPath);
  registry=JSON.parse(registryBytes.toString('utf8'));
  const themePath='data/transferable-design-themes.json';
  themeBytes=await readSource(themePath);
  themeRegistry=JSON.parse(themeBytes.toString('utf8'));
  const registered=new Map((registry.collections||[]).map(item=>[item.id,item]));
  const themes=new Set((themeRegistry.themes||[]).map(item=>item.id));
  const productIds=new Set();
  for(const collection of config.collections) {
    const sourceRef=registered.get(collection.id);
    if(!sourceRef) throw new Error(`Collection ${collection.id} is absent from ${config.sourceRepository.registryPath}`);
    const sourcePath=collection.sourcePath||String(sourceRef.dataPath||'').replace(/^\//,'');
    if(sourcePath!==String(sourceRef.dataPath||'').replace(/^\//,'')) throw new Error(`Configured source path for ${collection.id} does not match registered dataPath ${sourceRef.dataPath}`);
    const bytes=await readSource(sourcePath);
    const entries=JSON.parse(bytes.toString('utf8'));
    const products=entries.entries||entries.products||entries.tools;
    if(!Array.isArray(products)) throw new Error(`Unrecognized manifest structure for ${collection.id}`);
    if(entries.id && entries.id!==collection.id) throw new Error(`Manifest ID mismatch for ${collection.id}: received ${entries.id}`);
    const themeId=collection.themeId;
    if(!themes.has(themeId)&&(!collection.localThemeExtension||collection.localThemeExtension.id!==themeId)) throw new Error(`Theme ${themeId} is not in the canonical registry and has no matching local extension.`);
    for(const product of products) {
      if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.id||'')||!product.title) throw new Error(`Entry missing id/title in ${collection.id}`);
      if(productIds.has(product.id)) throw new Error(`Duplicate product ID: ${product.id}`);
      productIds.add(product.id);
    }
    manifests.push({collection,sourcePath,bytes,manifest:entries,products,themeId});
  }
} catch(error) { fail(error.message); }

const apps=config.applications;
const normalized=manifests.flatMap(({collection,products,themeId,sourcePath})=>products.map(p=>({
  ...p,collectionId:collection.id,applicationId:collection.applicationId,factoryThemeId:themeId,sourceManifestPath:sourcePath,
  route:`/tools/${p.id}`, factoryImplementationStatus:p.status==='functional-prototype'?'source-prototype-reuse-pending':'unimplemented-shell'
})));
const appAssignments=new Set(apps.map(x=>x.id));
if(normalized.some(p=>!appAssignments.has(p.applicationId))) fail('Registry includes an invalid application assignment.');
const files=new Map();
const put=(name,content)=>files.set(name,content);
const json=value=>JSON.stringify(value,null,2)+'\n';
put('package.json',json({name:slug,private:true,packageManager:'pnpm@12.3.4',scripts:{dev:'turbo dev',build:'turbo build',lint:'turbo lint',typecheck:'turbo typecheck',test:'node --test tests/*.test.mjs', 'check:registry':'node scripts/check-registry.mjs'},devDependencies:{turbo:'^2.5.0',typescript:'^5.8.0',next:'^15.5.0',react:'^19.0.0','react-dom':'^19.0.0','@types/node':'^22.0.0','@types/react':'^19.0.0','@types/react-dom':'^19.0.0',eslint:'^9.35.0','@eslint/eslintrc':'^3.3.1','eslint-config-next':'^15.5.0'}}));
put('eslint.config.mjs',`import { FlatCompat } from '@eslint/eslintrc';\nimport { fileURLToPath } from 'node:url';\nconst compat=new FlatCompat({baseDirectory:fileURLToPath(new URL('.',import.meta.url))});\nexport default [{ignores:['**/.next/**','**/node_modules/**','**/next-env.d.ts']},...compat.extends('next/core-web-vitals','next/typescript'),{rules:{'@next/next/no-html-link-for-pages':'off'}}];\n`);
put('pnpm-workspace.yaml','packages:\n  - "apps/*"\n  - "packages/*"\nallowBuilds:\n  esbuild: true\n');
put('turbo.json',json({$schema:'https://turbo.build/schema.json',tasks:{build:{dependsOn:['^build'],outputs:['.next/**','!.next/cache/**']},dev:{cache:false,persistent:true},lint:{dependsOn:['^lint']},typecheck:{dependsOn:['^typecheck']}}}));
put('tsconfig.json',json({compilerOptions:{target:'ES2022',lib:['dom','dom.iterable','es2022'],allowJs:false,skipLibCheck:true,strict:true,noEmit:true,esModuleInterop:true,module:'esnext',moduleResolution:'bundler',resolveJsonModule:true,jsx:'preserve',incremental:true,plugins:[{name:'next'}]},include:['**/*.ts','**/*.tsx','.next/types/**/*.ts'],exclude:['node_modules']}));
put('factory.project.json',json({schemaVersion:1,project:{name:safeName,slug,githubRepository:config.project.githubRepository},applications:apps,integrations:config.integrations||[],productionDestinations:null,repositoryAuthorized:false}));
put('data/source/collections-registry.json',registryBytes);
const generatedThemeRegistry=structuredClone(themeRegistry);
for(const item of manifests) if(item.collection.localThemeExtension) generatedThemeRegistry.themes.push(item.collection.localThemeExtension);
put('data/source/transferable-design-themes.json',themeBytes);
put('data/themes.json',json(generatedThemeRegistry));
for(const item of manifests) put(`data/source/${item.sourcePath.replace(/^data\//,'')}`,item.bytes);
put('data/product-registry.json',json({schema:'flash-ui-product-factory/v1',sourceRepository:`https://github.com/${config.sourceRepository.owner}/${config.sourceRepository.repo}`,sourceRef:config.sourceRepository.ref,retrievedAt:new Date().toISOString(),sourceCollections:manifests.map(x=>({id:x.collection.id,path:x.sourcePath})),entries:normalized}));
put('data/flash-ui-registration.json',json({schema:'flash-ui-registration/v1',sourceRepository:config.project.githubRepository,products:normalized.map(p=>({id:p.id,collectionId:p.collectionId,repository:config.project.githubRepository,applicationId:p.applicationId,route:p.route,productionDestination:null,implementationStatus:p.factoryImplementationStatus,verified:false}))}));
put('packages/registry/src/index.ts',`import data from '../../../data/product-registry.json';\nexport interface Product { id:string; title:string; description?:string; collectionId:string; applicationId:string; factoryThemeId:string; route:string; factoryImplementationStatus:string; functionalSpec?:{workflow?:unknown;inputs?:unknown}; }\nexport const products:Product[]=data.entries;\nexport function workflowRequirements(product:Product):string[]{const spec=product.functionalSpec;const values=Array.isArray(spec?.workflow)?spec.workflow:Array.isArray(spec?.inputs)?spec.inputs:[];return values.map(value=>typeof value==='string'?value:JSON.stringify(value)).filter((value):value is string=>typeof value==='string');}\nexport const getProduct=(id:string)=>products.find(item=>item.id===id);\n`);
put('packages/themes/src/index.ts',`import data from '../../../data/themes.json';\nexport const themes=data.themes;\nexport const getTheme=(id:string)=>themes.find(theme=>theme.id===id);\n`);
put('packages/ui/src/index.tsx',`import type { ReactNode } from 'react';\nexport function ResultPanel({children}:{children:ReactNode}){return <section aria-live="polite" className="result-panel">{children}</section>}\n`);
put('packages/tool-engine/src/index.ts',`export type Evaluation<I=unknown,O=unknown>=(input:I)=>O;\n// Product-specific calculations belong in their own modules and require documented assumptions.\n`);
put('packages/ai/src/index.ts',`export interface AiProvider { generate(input:unknown):Promise<unknown> }\n// No provider is configured. Implementations must remain server-side and opt-in.\n`);
for(const pkg of ['ui','registry','themes','tool-engine','ai']) put(`packages/${pkg}/package.json`,json({name:`@${slug}/${pkg}`,version:'0.1.0',private:true,exports:{'.':pkg==='ui'?'./src/index.tsx':'./src/index.ts'}}));
put('scripts/check-registry.mjs',`import fs from 'node:fs';\nconst data=JSON.parse(fs.readFileSync('data/product-registry.json','utf8'));const ids=new Set();for(const p of data.entries){if(ids.has(p.id))throw Error('duplicate product '+p.id);ids.add(p.id);if(!p.applicationId||!p.route.startsWith('/tools/'))throw Error('invalid route assignment '+p.id)}console.log('Registry valid:',ids.size,'products');\n`);
for(const app of apps) {
  const root=app.root;
  const sections=manifests.filter(x=>x.collection.applicationId===app.id).map(x=>({id:x.collection.id,title:registeredTitle(registry,x.collection.id)}));
  put(`${root}/package.json`,json({name:`@${slug}/${app.id}`,private:true,scripts:{dev:`next dev -p ${app.port}`,build:'next build',lint:'eslint .',typecheck:'tsc --noEmit'},dependencies:{next:'^15.5.0',react:'^19.0.0','react-dom':'^19.0.0',[`@${slug}/registry`]: 'workspace:*', [`@${slug}/ui`]: 'workspace:*',[`@${slug}/themes`]: 'workspace:*'}}));
  put(`${root}/tsconfig.json`,json({extends:'../../tsconfig.json',compilerOptions:{incremental:true,plugins:[{name:'next'}]},include:['next-env.d.ts','**/*.ts','**/*.tsx','.next/types/**/*.ts'],exclude:['node_modules']}));
  put(`${root}/next.config.ts`,`import type { NextConfig } from 'next';\nconst config:NextConfig={transpilePackages:${JSON.stringify([`@${slug}/registry`,`@${slug}/ui`,`@${slug}/themes`])}};export default config;\n`);
  put(`${root}/app/globals.css`,`*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;background:#f7f8f7;color:#1a2025}main{max-width:1100px;margin:auto;padding:48px 24px}a{color:inherit}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}.card,.result-panel{padding:20px;border:1px solid #dfe4e3;border-radius:14px;background:white}button,input{font:inherit;padding:10px}button{cursor:pointer}\n`);
  put(`${root}/app/layout.tsx`,`import './globals.css';import type {ReactNode} from 'react';export const metadata={title:${JSON.stringify(app.name)},description:${JSON.stringify(config.project.description||app.name)}};export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body>{children}</body></html>}\n`);
  put(`${root}/app/page.tsx`,`import {products} from '@${slug}/registry';const sections=${JSON.stringify(sections)};export default function Page(){const items=products.filter(p=>p.applicationId===${JSON.stringify(app.id)});return <main><p>{${JSON.stringify(config.project.name)}}</p><h1>{${JSON.stringify(app.name)}}</h1><p>{${JSON.stringify(config.project.description||'Explore the imported product concepts. Generated routes are not functioning tools.')}}</p>{sections.map(section=><section key={section.id}><h2>{section.title}</h2><div className="grid">{items.filter(p=>p.collectionId===section.id).map(p=><a className="card" href={p.route} key={p.id}><h3>{p.title}</h3><p>{p.description}</p><small>{p.factoryImplementationStatus==='source-prototype-reuse-pending'?'Existing source prototype · reuse review required':'Implementation shell · not a functioning product'}</small></a>)}</div></section>)}</main>}\n`);
  put(`${root}/app/tools/[id]/page.tsx`,`import {notFound} from 'next/navigation';import {products,workflowRequirements} from '@${slug}/registry';export function generateStaticParams(){return products.filter(p=>p.applicationId===${JSON.stringify(app.id)}).map(p=>({id:p.id}))}export default async function ProductPage({params}:{params:Promise<{id:string}>}){const {id}=await params;const p=products.find(x=>x.id===id&&x.applicationId===${JSON.stringify(app.id)});if(!p)notFound();return <main><a href="/">← All tools</a><p>{p.collectionId}</p><h1>{p.title}</h1><p>{p.description}</p><section className="card"><strong>{p.factoryImplementationStatus==='source-prototype-reuse-pending'?'Source prototype available for review':'Implementation shell'}</strong><p>This generated route is scaffolding, not a completed calculator or live integration. Implement the source specification before presenting it as functional.</p><h2>Workflow requirements</h2><ul>{workflowRequirements(p).map((item,index)=><li key={index}>{item}</li>)}</ul><p>Theme reference: {p.factoryThemeId}. Inputs remain in this browser unless an explicitly authorized integration is implemented.</p></section></main>}\n`);
}
put('CODEX_BUILD_PROMPT.md',`# ${safeName}: implementation brief\n\n## Objective\nImplement the imported products as useful, reviewable tools using this generated monorepo foundation. Do not recreate the scaffold.\n\n## Source and assignments\nSee \`data/product-registry.json\` and exact read-only originals in \`data/source/\`. ${apps.map(a=>`Application \`${a.id}\` at \`${a.root}\` owns its assigned products.`).join(' ')}\n\nOriginal IDs in this batch: ${normalized.map(p=>p.id).join(', ')}. Source entries contain the original titles, workflows, inputs, outputs, requirements and safety copy.\n\n## Priorities\n1. Review each original functional specification and preserve its constraints.\n2. Reuse source-backed functioning prototypes where listed as \`source-prototype-reuse-pending\`; verify formulas, assumptions and behavior before porting.\n3. Implement actual local workflows, validation, inspectable results, scenario save/copy/export where appropriate, and visible assumptions.\n4. Use \`packages/ui\`, \`packages/registry\`, \`packages/themes\`, \`packages/tool-engine\` and \`packages/ai\` only where useful.\n5. Keep provider connections optional and server-side; no live integration is implied by a concept manifest.\n\n## Visual direction\nUse the referenced theme IDs in each source entry, preserve accessible contrast, keyboard operation and responsive layouts. Product-specific visual identity may vary by app.\n\n## Acceptance\nEvery implemented product has deterministic valid-input behavior, clear invalid-input feedback, visible assumptions and limitations, responsive accessible UI, source-preserving identifiers and no unapproved external writes. Scaffolding must not be labeled a functioning tool.\n\n## Release\nRead \`AGENTS.md\` and follow its Fast Beta Release OS. Shared, security, financial transaction, API, build and release changes use a PR.\n`);
put('README.md',`# ${safeName}\n\nGenerated foundation for ${config.project.description||safeName}. See \`CODEX_BUILD_PROMPT.md\` for the implementation handoff and \`AGENTS.md\` for release policy.\n\n- Apps: ${apps.map(a=>`${a.id} (${a.root}, port ${a.port})`).join(', ')}\n- Imported products: ${normalized.length}\n- Source manifests: \`data/source/\` (preserve originals)\n- Install with pnpm, then run \`pnpm dev\`. Generated routes are scaffolding until implemented.\n`);
put('AGENTS.md',`# ${safeName} — Fast Beta Release OS\n\n**Build → classify → stage intended files → push or PR → exit.**\n\n## Architecture\n${apps.map(a=>`- ${a.name}: \`${a.root}\` (port ${a.port}); deployment project name is a proposal until verified.`).join('\n')}\n- Shared packages: packages/ui, packages/tool-engine, packages/registry, packages/themes, packages/ai.\n- Canonical product registry: data/product-registry.json; imported read-only sources: data/source/.\n- Never claim generated shells, simulated behavior or unconfigured provider interfaces are functioning integrations.\n\n## Bootstrap boundary\nThis generated local workspace has no authorized remote by default. Before established shipping, an owner must create/configure the intended GitHub repository, verify its identity, explicitly authorize the initial bootstrap (which may include reviewed imported source manifests), and set \`repositoryAuthorized:true\` in factory.project.json. Do not run the normal shipping script before that configuration. Bootstrap is a separately reviewed initial publication; source manifests remain protected from routine release scripts thereafter.\n\n## Established release workflow\n1. Inspect current branch, root, remote and worktree. Preserve unrelated changes.\n2. Classify exact changed files with \`node scripts/release-risk.mjs --files ...\`.\n3. Stage exact task-owned files only. No \`git add -A\` or directories.\n4. Light/standard risk uses a fast-forward direct-main push only when authorized and synchronized. Critical risk uses a feature branch and PR; no automatic merge.\n5. No force pushes, credential exposure, unauthorized external side effects, CI polling, Vercel polling or routine local test suite unless requested.\n6. Direct-main production deployment may begin before CI completes. CI and deployment status remain pending at handoff.\n7. After ambiguous external-operation failures, inspect remote state read-only before retrying.\n\nCritical risk includes shared packages, authentication/permissions, security, payments/billing, APIs, global routes/navigation, runtime/build configuration, GitHub Actions, release infrastructure and unknown paths. The generated classifier is conservative; do not weaken it. Protected source manifests and credential files cannot be included in routine shipping.\n`);
put('data/source/README.md','Original retrieved Flash UI manifests are immutable inputs. Do not edit or include them in routine releases. Preserve the registry ref and retrieval metadata in the product registry.\n');
put('.gitignore','node_modules\n.next\n.turbo\n.env*\n!.env.example\n');

const templateRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../templates/release');
for(const name of ['codex-ship.ps1','release-risk.mjs','codex-check.mjs','ci-release-report.mjs','ci.yml','release-risk.test.mjs']) {
 const p=path.join(templateRoot,name); if(fs.existsSync(p)) put(name==='ci.yml'?'.github/workflows/ci.yml':name==='release-risk.test.mjs'?'tests/release-risk.test.mjs':`scripts/${name}`,fs.readFileSync(p,'utf8').replaceAll('{{PROJECT_SLUG}}',slug).replaceAll('{{GITHUB_REPOSITORY}}',config.project.githubRepository).replaceAll('{{RELEASE_REPORT_NAME}}',`${slug}-release-report`));
}

if(has('--dry-run')) {
 console.log(JSON.stringify({target,project:safeName,applications:apps.map(a=>({id:a.id,root:a.root,port:a.port})),products:normalized.length,files:[...files.keys()].sort(),inheritedGitRoots,localGitInitialization:'target-only',publication:'none',deployment:'none'},null,2));
 process.exit(0);
}
fs.mkdirSync(base,{recursive:true});
if(fs.existsSync(target))fail(`Destination appeared during validation; refusing overwrite: ${target}`);
fs.mkdirSync(target,{recursive:false});
for(const [name,content] of files) {const destination=path.join(target,name);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,content);}
const git=await import('node:child_process');
const gitInit=git.spawnSync('git',['init','--initial-branch=main',target],{encoding:'utf8'});
if(gitInit.status!==0)fail(`Generated files are present, but local Git initialization failed: ${gitInit.stderr||gitInit.error}`);
console.log(JSON.stringify({target,project:safeName,products:normalized.length,files:files.size,inheritedGitRoots,localGitRoot:target,remote:null,publication:'none',deployment:'none'},null,2));
