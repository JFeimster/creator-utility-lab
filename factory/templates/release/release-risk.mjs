#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import {appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const unix=file=>String(file).replaceAll('\\','/').replace(/^\.\//,'');
const rule=file=>{
 if(/^data\/source\//.test(file)||/(?:^|\/)\.env(?:\.|$)/.test(file))return{level:'critical',browser:false,protected:true,reason:'Protected source or credential'};
 if(/^(?:\.github\/|factory\/|AGENTS\.md$|scripts\/(?:release-risk|codex-check|codex-ship|ci-release-report)|tests\/release-risk\.test)/.test(file))return{level:'critical',browser:false,reason:'Release policy or CI infrastructure'};
 if(/^(?:pnpm-lock\.yaml|pnpm-workspace\.yaml|package\.json|turbo\.json|factory\.project\.json|apps\/[^/]+\/next\.config)/.test(file))return{level:'critical',browser:false,reason:'Build/runtime configuration'};
 if(/(?:^|\/)(?:auth|login|signup|security|permission|admin|billing|payments?|checkout|stripe|webhook|secrets?|credentials?|middleware)(?:\/|\.|-|_)/i.test(file))return{level:'critical',browser:true,reason:'Security, authentication, payment, or integration'};
 if(/^tests\/e2e\//.test(file))return{level:'critical',browser:true,reason:'Browser acceptance contract'};
 if(/^packages\//.test(file))return{level:'critical',browser:/^packages\/ui\//.test(file),reason:'Shared infrastructure or business logic'};
 if(/^apps\/[^/]+\/(?:app\/(?:layout|page|globals|api)|middleware|public\/)/.test(file))return{level:'critical',browser:true,reason:'Global UI, API, or public assets'};
 if(/^data\/(?:product-registry|flash-ui-registration)\.json$/.test(file))return{level:'critical',browser:false,reason:'Canonical product registration'};
 if(/^(?:apps\/|scripts\/|tests\/|data\/|factory\/)/.test(file))return{level:'standard',browser:false,reason:'Isolated application or factory change'};
 if(/^docs\/|\.mdx?$/.test(file))return{level:'light',browser:false,reason:'Documentation'};
 return{level:'critical',browser:false,reason:'Unknown path; fail closed'};
};
export function classify(files){const paths=[...new Set(files.map(unix).filter(Boolean))];if(!paths.length)return{level:'critical',browser:false,protected:false,files:[],reasons:['No changed paths; fail closed']};const rows=paths.map(file=>({file,...rule(file)}));const rank={light:0,standard:1,critical:2};return{level:rows.reduce((a,x)=>rank[x.level]>rank[a]?x.level:a,'light'),browser:rows.some(x=>x.browser),protected:rows.some(x=>x.protected),files:paths,reasons:[...new Set(rows.map(x=>x.reason))]};}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const a=process.argv.slice(2),i=a.indexOf('--files'),b=a.indexOf('--base'),o=a.indexOf('--github-output');const files=a.includes('--full')?['.github/workflows/ci.yml']:i>=0?a.slice(i+1).filter(x=>!x.startsWith('--')):execFileSync('git',['diff','--name-only','--no-renames',`${b>=0?a[b+1]:'origin/main'}...HEAD`],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);const result=classify(files);if(o>=0)appendFileSync(a[o+1],`level=${result.level}\nbrowser=${result.browser}\nprotected=${result.protected}\n`);console.log(JSON.stringify(result,null,2));if(result.protected)process.exitCode=2;}
