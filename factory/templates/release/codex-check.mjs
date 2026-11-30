#!/usr/bin/env node
import {spawnSync,execFileSync} from 'node:child_process';
import {classify} from './release-risk.mjs';
const a=process.argv.slice(2),i=a.indexOf('--base'),base=i<0?'origin/main':a[i+1];
const changed=execFileSync('git',['diff','--name-only','--diff-filter=ACMRT',base],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const untracked=execFileSync('git',['ls-files','--others','--exclude-standard'],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const risk=classify([...new Set([...changed,...untracked])]);console.log(`Release risk: ${risk.level}`);if(risk.protected)process.exit(2);
const run=(cmd,args)=>{const r=spawnSync(cmd,args,{stdio:'inherit',shell:process.platform==='win32'});if(r.status!==0)process.exit(r.status||1)};
run('node',['--test','tests/release-risk.test.mjs']);if(risk.level==='light')process.exit(0);
run('pnpm',['check:registry']);run('pnpm',['lint']);run('pnpm',['test']);run('pnpm',['typecheck']);run('pnpm',['build']);
