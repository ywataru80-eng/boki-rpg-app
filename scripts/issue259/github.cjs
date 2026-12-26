'use strict';
// All authenticated operations use the existing checkpoint permission set.
// Only public run metadata is requested. No personal token, no
// actions:write, no access to private workflow logs or artifacts.
const assert = require('node:assert/strict');
const {batch}=require('./batch.cjs');
const {snapshot,git,repo,path,job,issue,hash} = require('./worker.cjs');
const root='https://github.com/'+repo+'/actions/runs/';
const identifier=1338037450;
const workflow=384762903;
const approved='autopilot-approved';
const positive=x=>Number.isSafeInteger(x)&&x>0;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const required=[
  [343256622,'.github/workflows/verify.yml',['test']],
  [384762903,path,['ledger','issue266-review-all-300']],
  [399970948,'.github/workflows/reader-copy-300.yml',['review-all-300']]
];
function runIsMain(run,head,event) {
  return run?.head_sha===head && run.event===event && run.head_branch==='main' &&
    run.head_repository?.id===identifier && run.repository?.id===identifier &&
    run.repository.full_name===repo && run.head_repository.full_name===repo;
}
function matches(check,run,name) {
  return check.name===name && check.app?.id===15368 && check.head_sha===run.head_sha &&
    check.check_suite?.id===run.check_suite_id && positive(check.id) &&
    check.details_url===root+run.id+'/job/'+check.id;
}
function green(runs,checks,head) {
  for(const [id,file,names] of required) {
    const latest=runs.filter(r=>runIsMain(r,head,'push')&&r.workflow_id===id&&r.path===file)
      .sort((a,b)=>b.id-a.id)[0];
    assert(latest && latest.status==='completed' && latest.conclusion==='success','missing or failed main '+file);
    for (const name of names) {
      const check=checks.filter(c=>matches(c,latest,name)).sort((a,b)=>b.id-a.id)[0];
      assert(check?.status==='completed' && check.conclusion==='success','required check '+name);
    }
  }
}
function authorized(meta,events) {
  const changes=events.filter(x=>['labeled','unlabeled'].includes(x.event)&&x.label?.name===approved);
  const last=changes.at(-1);
  return meta.number===259 && meta.state==='open' && meta.labels.some(l=>l.name===approved) &&
    last?.event==='labeled' && last.actor?.id===315985548 && last.actor?.login==='ywataru80-eng';
}
// The authenticated GitHub client already supplied to this job can read
// public run metadata. Never construct a request from an Issue URL or retry
// a denial using a different identity.
async function runMetadata(github,resource,pause=wait,now=Date.now) {
  assert(/^(?:runs\/[1-9]\d*(?:\/attempts\/1)?|workflows\/384762903\/runs\?event=schedule&branch=main&per_page=100|runs\?event=push&branch=main&head_sha=[0-9a-f]{40}&per_page=100)$/.test(resource),
    'unexpected metadata path');
  for(let attempt=1;attempt<=2;attempt++){
    try {
      const result=await github.request('GET /repos/'+repo+'/actions/'+resource,
        {request:{retries:0,redirect:'error',signal:AbortSignal.timeout(12000)}});
      assert(result.status===200 && result.data && typeof result.data==='object','invalid metadata response');
      return result.data;
    } catch(e) {
      const status=e.status;
      const headers=e.response?.headers||{};
      const limited=headers['x-ratelimit-remaining']==='0';
      const after=headers['retry-after'];
      const transient=[408,429,500,502,503,504].includes(status) ||
        (!status && ['ECONNRESET','ETIMEDOUT','EAI_AGAIN','EPIPE'].includes(e.code));
      if(attempt===2 || !(transient || (status===403 && (limited || after!==undefined))))throw e;
      let delay=status===429 && after===undefined && !limited?60000:1000;
      if(after!==undefined) delay=Math.max(delay,Number(after)*1000);
      if(limited) delay=Math.max(delay,Number(headers['x-ratelimit-reset'])*1000-now()+1000);
      // Do not overrun the lease or sleep through a long quota reset.
      if(!Number.isSafeInteger(delay) || delay>60000)throw e;
      await pause(delay);
    }
  }
}
function metadata(m) {
  assert.equal(m.number,259);
  assert(m.url===issue && m.state==='open' && !m.pull_request && Number.isSafeInteger(m.comments) &&
    m.comments>=554 && m.comments<=554+1+4*(342-21-104));
  return [m.comments,m.updated_at,m.labels.map(l=>l.name).sort()];
}
function normalize(c) {
  const {id,user,issue_url,body,created_at,updated_at,performed_via_github_app}=c;
  assert(positive(id)&&issue_url===issue && typeof body==='string' && user?.id &&
    Date.parse(created_at)<=Date.parse(updated_at),'unverified comment');
  return {id,user:{id:user.id,type:user.type,login:user.login},issue_url,body,created_at,updated_at,
    performed_via_github_app:{id:performed_via_github_app?.id||null}};
}
function stable(before,after,comments,last) {
  assert.deepEqual(metadata(before),metadata(after),'issue changed');
  assert.equal(before.comments,comments.length);
  assert(comments.every((x,i)=>!i||x.id>comments[i-1].id),'unordered or duplicate');
  assert.deepEqual(comments.at(-1),last,'tip changed');
  assert(Date.parse(last.updated_at)<=Date.parse(after.updated_at),'issue older than tip');
}
function proven(run,check,proof,stamp) {
  assert(positive(proof.run)&&positive(proof.check)&&proof.repository===identifier &&
    proof.workflow===workflow && proof.path===path && proof.attempt===1 &&
    run.id===proof.run && run.workflow_id===workflow && run.path===path && run.run_attempt===1 &&
    runIsMain(run,proof.head,'schedule') && matches(check,run,job) && check.id===proof.check,
    'untrusted workflow or job');
  const time=Date.parse(stamp);
  const started=Date.parse(check.started_at);
  assert(started<=time && time<=started+10*60000 &&
    (check.completed_at?time<=Date.parse(check.completed_at):check.status==='in_progress'),'comment outside job');
}

// Bind the pre-dispatch receipt to one exact bot-authored outbox update.
// No issue text or course content is logged.
function unsentReceipt(c) {
  return 'issue259-unsent-v1-' + hash([c.id,c.created_at,c.updated_at,c.body]);
}

async function connect({github,context,core,env=process.env,lookup=resource=>runMetadata(github,resource),local=git}) {
  const {owner,repo:name}=context.repo;
  const args={owner,repo:name};
  const {issues,checks,repos,pulls}=github.rest;
  let remaining=Infinity,deadline=Date.now()+570000;
  const request=async(fn,options)=>{
    const r=await fn({...args,...options});
    const left=Number(r.headers?.['x-ratelimit-remaining']);
    if(Number.isSafeInteger(left)) remaining=Math.min(remaining,left);
    return r.data;
  };
  const pages=(fn,options)=>github.paginate(fn,{...args,...options,per_page:100});
  const head=context.sha,tree=local('rev-parse','HEAD^{tree}');
  assert(owner+'/'+name===repo && context.ref==='refs/heads/main' && env.GITHUB_WORKFLOW_SHA===head &&
    env.GITHUB_WORKFLOW_REF===repo+'/'+path+'@refs/heads/main' && env.GITHUB_REPOSITORY_ID===String(identifier) &&
    ['schedule','workflow_dispatch','workflow_run'].includes(context.eventName),'trusted main only');
  const checkHead=async()=>{
    const h=await request(repos.getCommit,{ref:'main',per_page:1});
    assert(h.sha===head && h.commit.tree.sha===tree && local('rev-parse','HEAD')===head &&
      local('rev-parse','HEAD^{tree}')===tree && !local('status','--porcelain'),'stale main or modified checkout');
  };
  const records=new Map(), verified=new Map();
  const currentId=Number(context.runId);
  const canWrite=context.eventName==='schedule' && env.GITHUB_RUN_ATTEMPT==='1';
  const proof={repository:identifier,workflow,path,head,tree,run:currentId,attempt:1};
  const getMeta=()=>request(issues.get,{issue_number:259});
  const events=()=>pages(issues.listEvents,{issue_number:259});
  const tip=n=>request(issues.listComments,{issue_number:259,per_page:1,page:n}).then(a=>{
    assert.equal(a.length,1);return normalize(a[0]);
  });
  const allChecks=()=>pages(checks.listForRef,{ref:head,filter:'all'});
  const current=async checkRows=>{
    const run=await lookup('runs/'+currentId);
    const active=checkRows.filter(c=>matches(c,run,job)&&c.status==='in_progress');
    assert(run.status==='in_progress' && active.length===1,'job not running');
    if(!proof.check) proof.check=active[0].id;
    proven(run,active[0],proof,new Date().toISOString());
    deadline=Math.min(deadline,Date.parse(active[0].started_at)+570000);
    assert(Date.now()<deadline,'job time exhausted');
    records.set(currentId,run);
    verified.set(proof.check,active[0]);
  };
  const read=async previous=>{
    // Since is exclusive and second-granular. Overlap the last two seconds
    // and reconcile by comment id, including edits to the older outbox.
    const since=previous?new Date(Date.parse(previous.updated)-2000).toISOString():null;
    const before=await getMeta();
    metadata(before);
    if(!previous)await checkHead();
    const [list,history]=await Promise.all([pages(issues.listComments,{issue_number:259,...(since?{since}:{})}),events()]);
    const changes=list.map(normalize);
    assert.equal(new Set(changes.map(c=>c.id)).size,changes.length,'duplicate page');
    let comments=changes;
    if(previous){
      const current=new Map(previous.comments.map(c=>[c.id,c]));
      for(const c of changes)current.set(c.id,c);
      comments=[...current.values()];
    }
    const [last,after]=await Promise.all([tip(before.comments),getMeta()]);
    // Never accept different timestamps. A just-written checkpoint can be
    // visible before its parent issue catches up. Discard this entire snapshot
    // and let the bounded read helper take a second, independent sample.
    const a=metadata(before), b=metadata(after);
    if(JSON.stringify(a[2])===JSON.stringify(b[2]) &&
       (a[0]!==b[0] || comments.length!==b[0] || a[1]!==b[1] || comments.some(c=>Date.parse(c.updated_at)>Date.parse(b[1])))) {
      throw Object.assign(Error('issue changed while reading'),{code:'EAGAIN_SNAPSHOT'});
    }
    stable(before,after,comments,last);
    if(!previous)await checkHead();
    return {comments,approved:authorized(after,history),updated:after.updated_at};
  };
  let listed=false;
  const verify=async(p,stamp)=>{
    assert(positive(p.run)&&positive(p.check)&&/^[0-9a-f]{40}$/.test(p.head),'invalid proof');
    if(!listed && !records.has(p.run)) {
      listed=true;
      // One paged schedule lookup serves the entire historical replay.
      const list=await lookup('workflows/'+workflow+'/runs?event=schedule&branch=main&per_page=100');
      for (const run of list.workflow_runs) records.set(run.id,run);
    }
    if(!records.has(p.run)) records.set(p.run,await lookup('runs/'+p.run));
    if(records.get(p.run).run_attempt!==1)
      records.set(p.run,await lookup('runs/'+p.run+'/attempts/1'));
    if(!verified.has(p.check)) verified.set(p.check,await request(checks.get,{check_run_id:p.check}));
    proven(records.get(p.run),verified.get(p.check),p,stamp);
    if(!verified.has(p.head)) verified.set(p.head,(await request(repos.getCommit,{ref:p.head,per_page:1})).commit.tree.sha);
    assert.equal(verified.get(p.head),p.tree,'run tree');
  };
  const guard=async view=>{
    assert(canWrite && view.approved,'approval missing');
    const [runs,checkRows,open]=await Promise.all([
      lookup('runs?event=push&branch=main&head_sha='+head+'&per_page=100'),allChecks(),
      pages(pulls.list,{state:'open'})]);
    assert.equal(runs.total_count,runs.workflow_runs.length,'incomplete push history');
    green(runs.workflow_runs,checkRows,head);
    if(open.some(pr=>pr.base?.ref==='main'))
      throw Object.assign(Error('concurrent production PR'),{code:'EPR_CONFLICT'});
    await current(checkRows);
    const latest=await snapshot(()=>read(view),wait);
    assert.deepEqual(latest,view,'approval, receipt or history changed');
    await checkHead();
  };
  const post=(id,body)=>{
    assert(canWrite && proof.check,'read only');
    assert(Date.now()<deadline,'job time exhausted');
    // Disable transport retries on non-idempotent calls, even for gateway errors.
    const requestOptions={request:{retries:0}};
    return id ? request(issues.updateComment,{comment_id:id,body,...requestOptions}) :
      request(issues.createComment,{issue_number:259,body,...requestOptions});
  };
  const successful=async p=>{
    const run=await lookup('runs/'+p.run);
    const check=verified.get(p.check);
    return run.id===p.run && run.workflow_id===workflow && run.path===path &&
      runIsMain(run,head,'schedule') && run.run_attempt===1 && run.status==='completed' &&
      run.conclusion==='success' && check?.status==='completed' && check.conclusion==='success' &&
      matches(check,run,job);
  };
  const capacity=()=>({remaining,ms:deadline-Date.now()});
  // Only the issuing failed schedule's own check can supply this notice.
  // verify() has already checked the bot, commit, tree, suite and job window.
  const confirmedUnsent=async (control,state)=>{
    const p=state.proof,prior=records.get(p.run),check=verified.get(p.check);
    if(!prior || !check || prior.id===currentId || prior.run_attempt!==1 ||
       prior.status!=='completed' || prior.conclusion!=='failure' ||
       check.status!=='completed' || check.conclusion!=='failure' ||
       !matches(check,prior,job) || verified.get(p.head)!==p.tree) return false;
    proven(prior,check,p,control.updated_at);
    const notices=await pages(checks.listAnnotations,{check_run_id:p.check});
    const markers=notices.filter(a=>a.annotation_level==='notice' &&
      typeof a.message==='string' && a.message.startsWith('issue259-unsent-v1-'));
    return markers.length===1 && markers[0].message===unsentReceipt(control);
  };
  const markUnsent=control=>{
    assert(canWrite && proof.check,'read only');
    core.notice(unsentReceipt(control),{file:'scripts/issue259/worker.cjs',startLine:1});
  };
  return {canWrite,proof,load:()=>read(),refresh:read,verify,guard,post,capacity,successful,
    markUnsent,confirmedUnsent};
}

async function run(args) {
  const io=await connect(args);
  const result=await batch(io,{log:x=>args.core.info(JSON.stringify(x))});
  args.core.info(JSON.stringify(result));
  if(args.context.eventName==='workflow_run' && result.wouldStop)
    args.core.setFailed('Journal cannot advance: '+result.wouldStop);
  if(io.canWrite && result.wouldStop) args.core.setFailed('Journal cannot advance: '+result.wouldStop);
  if(['BLOCKED','RETRY','RUNNING'].includes(result.status)) args.core.setFailed('Journal '+result.status);
  return result;
}
module.exports={run,connect,runMetadata,authorized,green,stable,proven,normalize};
