#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import {appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const unix=file=>String(file).replaceAll('\\','/').replace(/^\.\//,'');
const docs=file=>file.startsWith('docs/')||/\.mdx?$/.test(file);
const rule=file=>{
 if (/^(?:\.github\/|AGENTS\.md$|scripts\/(?:release-risk|codex-check|codex-ship)|tests\/release-risk\.test)/.test(file))return {level:'critical',browser:false,reason:'Release policy'};
 if (/^(?:\.env|vercel\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|package\.json|turbo\.json|playwright\.config|apps\/[^/]+\/next\.config)/.test(file))return {level:'critical',browser:false,reason:'Build/runtime configuration'};
 if (/^data\/source\//.test(file))return {level:'critical',browser:false,protected:true,reason:'Immutable original source'};
 if (/^packages\/(?:ai|tool-engine)\//.test(file))return {level:'critical',browser:false,reason:'Provider or deterministic business logic'};
 if (/^packages\/ui\//.test(file))return {level:'critical',browser:true,reason:'Shared UI'};
 if (/^apps\/[^/]+\/(?:app\/(?:layout|page|globals|api|auth|login|checkout|billing)|middleware|public\/)/.test(file))return {level:'critical',browser:true,reason:'Global UI, API or public assets'};
 if (/^tests\/e2e\//.test(file))return {level:'critical',browser:true,reason:'Browser acceptance'};
 if (/^(?:apps\/|packages\/|scripts\/|tests\/|data\/)/.test(file))return {level:'standard',browser:false,reason:'Source change'};
 if (docs(file))return {level:'light',browser:false,reason:'Documentation'};
 return {level:'critical',browser:false,reason:'Unknown path'};
};
export function classify(files){
 const paths=[...new Set(files.map(unix).filter(Boolean))];
 if(!paths.length)return {level:'critical',browser:true,protected:false,files:[],reasons:['No changed paths; fail closed']};
 const results=paths.map(file=>({file,...rule(file)}));
 const levels={light:0,standard:1,critical:2};
 const level=results.reduce((max,x)=>levels[x.level]>levels[max]?x.level:max,'light');
 return {level,browser:results.some(x=>x.browser),protected:results.some(x=>x.protected),files:paths,reasons:[...new Set(results.map(x=>x.reason))]};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2),i=args.indexOf('--base'),f=args.indexOf('--files'),o=args.indexOf('--github-output');
 const changed=f>=0?args.slice(f+1).filter(x=>!x.startsWith('--')):execFileSync('git',['diff','--name-only','--diff-filter=ACMRT',(i>=0?args[i+1]:'origin/main')+'...HEAD'],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
 const result=args.includes('--full')?{level:'critical',browser:true,protected:false,files:[],reasons:['Explicit full suite']}:classify(changed);
 if(o>=0)appendFileSync(args[o+1],'level='+result.level+'\nbrowser='+result.browser+'\nprotected='+result.protected+'\n');
 console.log(JSON.stringify(result,null,2));
 if(result.protected){console.error('Original source requires separate migration approval.');process.exitCode=2;}
}
