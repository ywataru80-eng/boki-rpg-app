'use strict';
// Exercise the checked-in main checkpoint step without a GitHub connection.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const cp = require('node:child_process');
const vm = require('node:vm');
const yaml = fs.readFileSync('.github/workflows/question-quality-ledger-audit.yml', 'utf8');
assert.match(yaml, /workflow_run:\s+workflows: \[verify\]\s+branches: \[main\]\s+types: \[completed\]/);
assert.match(yaml, /group: issue266-autoresume\s+cancel-in-progress: false/);
const job = yaml.split('  issue266_autoresume:')[1];
assert.match(job, /github.event.workflow_run.head_sha == github.sha/);
assert.match(job, /persist-credentials: false/);
const script = job.split('          script: |\n')[1];
const step = vm.runInThisContext('(async (context, github, core, require) => {\n' + script + '\n})');
const sha = cp.execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim();
const tree = cp.execFileSync('git', ['rev-parse','HEAD^{tree}'], {encoding:'utf8'}).trim();
const trigger = {event:'push', conclusion:'success', head_branch:'main', head_sha:sha,
  head_repository:{full_name:'owner/repo'}, path:'.github/workflows/verify.yml'};
const settings = {repo:{owner:'owner',repo:'repo'}, sha, runId:1, eventName:'workflow_run',payload:{workflow_run:trigger}};
const comments = [];
let writes = 0, approved = true, pending = true;
const api = {rest:{
  git:{getRef:async()=>({data:{object:{sha}}})},
  repos:{getCommit:async()=>({data:{sha,commit:{tree:{sha:tree}}}})},
  pulls:{list:async()=>({data:[]})},
  checks:{listForRef:async({check_name:name})=>({data:{check_runs:[
    {id:1,name,status:'completed',conclusion:'success'},
    {id:2,name,status:pending && name==='test'?'in_progress':'completed',conclusion:pending && name==='test'?null:'success'}
  ]}})},
  issues:{get:async()=>({data:{state:'open',labels:approved?[{name:'autopilot-approved'}]:[]}}),
    createComment:async({issue_number,body})=>{
      assert.equal(issue_number,266); assert.equal(comments.length,0); writes++;
      comments.push({id:1,body,user:{login:'github-actions[bot]'}});
    },
    updateComment:async({owner,repo,comment_id,body})=>{
      assert.equal(owner,"owner");assert.equal(repo,"repo");assert.equal(comment_id,comments[0].id);writes++;comments[0].body=body;
    }}
},paginate:async()=>structuredClone(comments)};
const trace=[];
const run=context=>step(context,api,{info:s=>trace.push(s),setFailed:s=>assert.fail(s)},
  mod=>mod==='./scripts/issue266-resume.cjs'?require('../scripts/issue266-resume.cjs'):require(mod));
(async()=>{
  const rejected=[{event:'pull_request'},{conclusion:'failure'},{head_branch:'other'},
    {head_sha:'0'.repeat(40)},{head_repository:{full_name:'other/repo'}},{path:'different.yml'}];
  for (const change of rejected) {
    await assert.rejects(run({...settings,payload:{workflow_run:{...trigger,...change}}}),/Untrusted or stale/);
  }
  await run(settings); assert(trace.some(s=>s.includes('main_ci_not_green')));
  pending=false;approved=false;await run(settings);approved=true;
  await run({...settings,eventName:'workflow_dispatch',payload:{inputs:{dry_run:'true'}}});
  assert.equal(writes,0);
  await run(settings);assert.equal(writes,3);
  const {decode}=require('../scripts/issue266-resume.cjs');
  const state=decode(comments[0].body);
  assert.equal(state.status,'COMPLETED');assert.equal(state.base_HEAD,sha);
  assert.equal(state.base_TREE,tree);assert.equal(state.officialApproved,0);
  await run({...settings,eventName:'schedule',payload:{}});
  assert.equal(writes,3);assert.deepEqual(decode(comments[0].body),state);
  console.log('ISSUE266_DISPATCH_PASS: 6 untrusted/stale, pending, opt-out, dry run, verify completion, schedule replay');
})().catch(e=>{console.error(e);process.exitCode=1;});
