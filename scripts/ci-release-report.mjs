#!/usr/bin/env node
// Post-push/PR CI report for later ChatGPT review. Never claims deployment is verified.
import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const e=process.env, event=e.RELEASE_EVENT||e.GITHUB_EVENT_NAME||'unknown';
const status=e.RELEASE_RESULT||'unknown';
let changedFiles=null;
try {
  const base=event==='push'?e.GITHUB_EVENT_BEFORE:e.REPORT_BASE_SHA;
  if(base && !/^0+$/.test(base)) {
    changedFiles=execFileSync('git',['diff','--name-only',base+'...HEAD'],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
  }
} catch { /* preserve unknown, do not fabricate passing diff checks */ }
const report={
 schemaVersion:1,
 repository:e.GITHUB_REPOSITORY||'JFeimster/creator-utility-lab',
 event,ref:e.GITHUB_REF||'',
 sha:e.RELEASE_SHA||e.GITHUB_SHA||'unknown',
 runUrl:e.RELEASE_RUN_URL||'',
 ci:{status,risk:e.RELEASE_RISK||'unknown',browserRequired:e.RELEASE_BROWSER==='true',protectedSource:e.RELEASE_PROTECTED==='true'},
 changedFiles,
 deployment:{status:'not verified',note:'Vercel deployment occurs separately from GitHub CI'},
 nextAction:status==='success'?'Review only affected live routes if useful':'Inspect failed CI step; prepare a new fix in the authorized workflow'
};
mkdirSync('artifacts',{recursive:true});
writeFileSync('artifacts/ci-release-report.json',JSON.stringify(report,null,2)+'\n');
const lines=[
 '## Creator Utility Lab — release verification',
 '| Field | Result |','|---|---|',
 '| Commit | '+report.sha+' |',
 '| Event | '+event+' |',
 '| GitHub CI | '+status+' |',
 '| Risk | '+report.ci.risk+' |',
 '| Browser expected | '+report.ci.browserRequired+' |',
 '| Production | Not checked here; Vercel deploys independently |',
 '','Artifact: creator-utility-release-report (JSON)',
 report.runUrl?'Run: '+report.runUrl:''
];
const summary=lines.join('\n')+'\n';
if(e.GITHUB_STEP_SUMMARY)appendFileSync(e.GITHUB_STEP_SUMMARY,summary);
console.log(summary);
