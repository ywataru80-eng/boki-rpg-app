'use strict';
// Only this module decides whether the next stage may be appended. All reads are
// side-effect free. A lost create response is reconciled, never blindly retried.
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {hash} = require('../fy2027-cell-audit.cjs');
const {read} = require('../issue266-resume.cjs');
const marker = '<!-- boki259-inflight-v1 -->\n';
const trailer = '\n<!-- boki259-run-v1 ';
const repo = 'ywataru80-eng/boki-rpg-app';
const path = '.github/workflows/question-quality-ledger-audit.yml';
const job = 'Issue 259 journal replay';
const issue = 'https://api.github.com/repos/'+repo+'/issues/259';
const legacy = 7746752606;
const git = (...args)=>cp.execFileSync('git',args,{encoding:'utf8'}).trim();
const sleep = ms=>new Promise(resolve=>setTimeout(resolve,ms));

async function curriculum() {
  const ctx = vm.createContext({crypto:crypto.webcrypto,console,TextEncoder});
  vm.runInContext('window=globalThis;self=window;',ctx);
  for (const file of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js',
    'data/fy2027-curriculum.js','js/model.js','js/rpg.js','js/engine.js','js/controller.js',
    'js/view.js','js/fy2027-exam-full-draft.js']) {
    vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
  }
  const registry=ctx.CurriculumRegistry;
  const draft=await registry.prepareFY2027FullDraftCatalog();
  const packet=await registry.prepareFY2027AdmissionReview(draft);
  assert.equal(registry.active('FY2027'),null);
  assert.equal(packet.officialApproved,0);
  return structuredClone({packet,questions:draft.questions});
}

function project(source,events,current,alternative=false) {
  const input=JSON.stringify({source,events,current});
  const args=['-I','-B','scripts/issue259/replay.py'];
  const options={input,encoding:'utf8',timeout:45000,maxBuffer:1024*1024};
  const files=['control.py','derive.py','evidence.json','replay.py'];
  if (alternative || files.some(f=>!fs.existsSync('scripts/issue259/'+f))) {
    // A new checkout can recover a missing local calculation file without
    // importing a script from a comment or downloading another artifact.
    const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'journal-'));
    try {
      for (const file of files) {
        fs.writeFileSync(dir+'/'+file,cp.execFileSync('git',['show','HEAD:scripts/issue259/'+file]));
      }
      args[2]=dir+'/replay.py';
      return JSON.parse(cp.execFileSync('python3',args,options));
    } finally { fs.rmSync(dir,{recursive:true,force:true}); }
  }
  return JSON.parse(cp.execFileSync('python3',args,options));
}

function bot(c) {
  assert(c.user?.id===41898282 && c.user.type==='Bot' && c.user.login==='github-actions[bot]' &&
    c.performed_via_github_app?.id===15368 && c.issue_url===issue,'untrusted publisher');
}

function unpack(c) {
  bot(c);
  assert.equal(c.created_at,c.updated_at,'edited journal');
  const parts=c.body.split(trailer);
  assert(parts.length===2 && parts[1].endsWith(' -->'),'no run proof');
  const proof=JSON.parse(parts[1].slice(0,-4));
  assert.equal(parts[1],JSON.stringify(proof)+' -->','non-canonical proof');
  assert.equal(proof.payload,hash(parts[0]),'wrong payload');
  return {id:c.id,body:parts[0],proof};
}

function checkpoint(c) {
  if(!c) return null;
  bot(c);
  const {state,checksum}=JSON.parse(c.body.slice(marker.length));
  assert.equal(hash(state),checksum,'corrupt checkpoint');
  assert.equal(state.officialApproved,0);
  assert(['COMMITTING','COMPLETED','RETRY','BLOCKED'].includes(state.status));
  return state;
}

function transition(prior, now, moved) {
  if(!prior || moved || prior.status==='COMPLETED') return {first:now,attempt:1,alternate:false};
  const age=now-prior.first_attempt_at;
  if(prior.status==='BLOCKED'||age>=21600000) return {stop:'BLOCKED'};
  if(prior.lease_expiry>now && prior.status==='COMMITTING') return {stop:'RUNNING'};
  const alternate=age>=7200000;
  const attempt=alternate&&!prior.alternate ? 1 : prior.attempt+1;
  if(attempt>2) return {stop:alternate?'BLOCKED':'RETRY'};
  return {first:prior.first_attempt_at,attempt,alternate};
}

async function execute(io,{now=Date.now,pause=sleep,calculate=project,source=curriculum}={}) {
  const {proof,canWrite}=io;
  const expiry=now()+420000;
  const live=()=>read(()=>io.load(),pause);
  let view=await live();
  const pinned=await source();
  const immutable=hash(pinned);
  const stateRow=rows=>{
    const found=rows.filter(c=>c.body.startsWith(marker));
    assert(found.length<=1,'duplicate checkpoint');
    return found[0];
  };
  const decode=async v=>{
    const events=[];
    const control=stateRow(v.comments);
    const state=checkpoint(control);
    if (state) await io.verify(state.proof,control.updated_at);
    for(const c of v.comments) {
      if(c.id<=legacy) {
        if(c.body.startsWith('[JOURNAL v1')||c.body.startsWith('[STAGE v7.2]')) events.push(c);
      } else if(c!==control) {
        const event=unpack(c);
        await io.verify(event.proof,c.created_at);
        events.push(event);
      }
    }
    assert(!events[395]||state,'checkpoint missing');
    return {events,control,state};
  };
  let {events,control,state}=await decode(view);
  const tip=()=>events.at(-1).id;
  // The mutable outbox is separate from immutable A/B/C/D. It is never an
  // authorization. A saved intent without an observable result is ambiguous.
  const moved=state && state.status!=='COMPLETED' && tip()!==state.before;
  if(state?.status==='COMPLETED') assert.equal(state.last,tip(),'untracked append');
  if(moved) {
    assert.equal(events.at(-2)?.id,state.before,'unexpected intervening stage');
    assert.equal(hash(view.comments.find(x=>x.id===tip()).body),state.output_hash,'unexpected receipt');
  }
  const plan=transition(state,now(),moved);
  const writable=canWrite && view.approved;
  let result;
  const calculateNow=()=>calculate(pinned,events,proof,!!plan.alternate);
  const preview=()=>({status:result.status==='WAITING_AI'?'WAITING_AI':'DRY_RUN',seq:result.seq,
    stage:result.stage,task:result.task_id,recordsSHA:result.recordsSHA,snapshot:result.snapshot,
    candidate:result.body?hash(result.body):null,officialApproved:0});
  const write=async(id,body,starting=()=>{})=>{
    assert(writable && body.length<59000);
    const latest=await live();
    assert.deepEqual(latest,view,'concurrent change');
    assert.equal(immutable,hash(await source()),'input changed');
    await io.guard(latest);
    assert(now()<expiry,'expired lease');
    starting();
    let ack;
    try { ack=await io.post(id,body); } catch { /* reconcile before deciding */ }
    const after=await live();
    const found=id?after.comments.find(c=>c.id===id):after.comments.at(-1);
    assert(found && found.body===body && (!ack || ack.id===found.id),'unknown outcome');
    bot(found);
    const expected=[...view.comments];
    if(id) expected[expected.findIndex(c=>c.id===id)]=found;
    else { assert(found.id>expected.at(-1).id);expected.push(found); }
    assert.deepEqual(after.comments,expected,'readback conflict');
    assert.equal(after.approved,true);
    view=after;
    return found;
  };
  const save=async s=>{
    control=await write(control?.id,marker+JSON.stringify({state:s,checksum:hash(s)}));
    state=checkpoint(control);
    assert.deepEqual(state,s);
  };
  const finish=async prior=>{
    assert.equal(result.seq,prior.seq);
    assert.equal(result.snapshot,prior.expectedSnapshot,'D snapshot');
    assert.equal(result.recordsSHA,prior.expectedChain,'D recordsSHA');
    await io.guard(view);
    await save({...prior,status:'COMPLETED',last:tip(),proof,owner:proof.run,
      last_progress_at:view.comments.find(c=>c.id===tip()).created_at,
      lease_expiry:expiry,last_error:null,next_action:result.task_id||'WAITING_AI'});
    return {status:'COMPLETED',seq:result.seq,recordsSHA:result.recordsSHA,snapshot:result.snapshot,
      task:prior.task_id,next:result.task_id,comments:events.slice(-4).map(c=>c.id),officialApproved:0};
  };
  if(writable && state?.status==='COMMITTING' && !moved) {
    // A killed process may have dispatched the POST. Never recreate that
    // intent merely because its lease expired or a read returned no match.
    return {status:now()<state.lease_expiry?'RUNNING':'BLOCKED',reason:'unconfirmed POST',stage:state.stage};
  }
  if(writable && plan.stop) return {status:plan.stop};
  try { result=calculateNow(); }
  catch(e) {
    if(!writable || moved) throw e;
    const retry=['SIGKILL','SIGTERM'].includes(e.signal)||['ENOENT','ETIMEDOUT'].includes(e.code);
    const s={task_id:'259:FY2027:replay',stage:'replay',status:retry?'RETRY':'BLOCKED',owner:proof.run,
      attempt:plan.attempt,first_attempt_at:plan.first,alternate:plan.alternate,lease_expiry:expiry,
      base_HEAD:proof.head,base_TREE:proof.tree,input_hash:immutable,output_hash:null,proof,officialApproved:0,
      evidence:tip(),before:tip(),last_progress_at:state?.last_progress_at??null,last_error:'replay_failed',
      next_action:'replay from verified source',dependencies:[pinned.packet.catalogSha256]};
    await io.guard(view);
    await save(s);
    throw e;
  }
  if(!writable) return preview();
  if(moved && state.stage==='D') return finish(state);
  if(state?.status==='COMPLETED') {
    assert.equal(result.recordsSHA,state.expectedChain);
    assert.equal(result.snapshot,state.expectedSnapshot);
    if(state.owner===proof.run) return {status:'ALREADY_SAVED',seq:result.seq};
  }
  if(!result.body) return preview();
  await io.guard(view); // Attest the live run and bind the job ID before sealing the first intent.
  const start=result.seq;
  const task=result.task_id;
  for(let index='ABCD'.indexOf(result.stage);index<4;index++) {
    assert.equal(result.stage,'ABCD'[index]);
    assert.equal(result.task_id,task);
    assert.equal(result.seq,start);
    assert.equal(result.officialApproved,0);
    const body=result.body+trailer+JSON.stringify({...proof,payload:hash(result.body)})+' -->';
    const intent={task_id:task,stage:result.stage,seq:start+1,status:'COMMITTING',
      attempt:plan.attempt,first_attempt_at:plan.first,alternate:plan.alternate,
      owner:proof.run,proof,lease_expiry:expiry,base_HEAD:proof.head,base_TREE:proof.tree,
      input_hash:immutable,output_hash:hash(body),before:tip(),expectedSnapshot:result.nextSnapshot,
      expectedChain:result.nextChain,evidence:result.record,
      last_progress_at:view.comments.find(c=>c.id===tip()).created_at,last_error:null,
      next_action:'verify '+result.stage,dependencies:[pinned.packet.catalogSha256,result.subject,result.audit],
      officialApproved:0};
    await save(intent);
    let started=false, saved;
    try {
      saved=await write(undefined,body,()=>{started=true;});
    } catch(e) {
      // Only a proven pre-dispatch failure may be marked retryable. If the
      // lease or approval disappeared, even the state update must fail closed.
      if(!started) await save({...intent,status:'RETRY',last_error:'pre_dispatch',
        next_action:'recheck the unsent stage'});
      throw e;
    }
    const reread=await decode(view);
    events=reread.events;
    assert.equal(tip(),saved.id);
    // Fresh Python interpreter and fresh SQLite per stage, including C and D.
    result=calculateNow();
    if(index===3) return finish(intent);
  }
  throw Error('unknown stage');
}

module.exports={execute,transition,project,curriculum,unpack,checkpoint,hash,git,repo,path,job,issue,marker};
