#!/usr/bin/env node
import {spawnSync,execFileSync} from 'node:child_process';
import {classify} from './release-risk.mjs';
const args=process.argv.slice(2),i=args.indexOf('--base'),base=i<0?'origin/main':args[i+1];
const changed=execFileSync('git',['diff','--name-only','--diff-filter=ACMRT',base],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const untracked=execFileSync('git',['ls-files','--others','--exclude-standard'],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const risk=classify([...new Set([...changed,...untracked])]);
console.log('Release risk: '+risk.level+', browser='+risk.browser);
if(risk.protected){console.error('Original source requires provenance review.');process.exit(2);}
function run(command,args){
 console.log('> '+command+' '+args.join(' '));
 const result=spawnSync(command,args,{stdio:'inherit',shell:process.platform==='win32'});
 if(result.status!==0)process.exit(result.status||1);
}
run('node',['--test','tests/release-risk.test.mjs']);
if(risk.level==='light'){console.log('Documentation-only validation complete.');process.exit(0);}
run('pnpm',['check:registry']);run('pnpm',['lint']);run('pnpm',['test']);run('pnpm',['typecheck']);run('pnpm',['build']);
console.log('Local checks passed. CI handles risk-based browser verification.');
