'use strict';
// Only this module decides whether the next stage may be appended. All reads are
// side-effect free. A lost create response is reconciled, never blindly retried.
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {hash} = require('../fy2027-cell-audit.cjs');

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
  const files=['control.py','derive.py','evidence.json','replay.py','tables.py'];
  if (alternative || !fs.existsSync('scripts/fy2027-derive-cells.py') || files.some(f=>!fs.existsSync('scripts/issue259/'+f))) {
    // A new checkout can recover a missing local calculation file without
    // importing a script from a comment or downloading another artifact.
    const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'journal-'));
    try {
      fs.mkdirSync(dir+'/issue259');
      fs.writeFileSync(dir+'/fy2027-derive-cells.py',cp.execFileSync('git',['show','HEAD:scripts/fy2027-derive-cells.py']));
      for (const file of files) {
        fs.writeFileSync(dir+'/issue259/'+file,cp.execFileSync('git',['show','HEAD:scripts/issue259/'+file]));
      }
      args[2]=dir+'/issue259/replay.py';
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

// Incident 49998806749 / job 154119820559 failed at worker.cjs:222
// (await save(intent)), BEFORE the B create at :225. Only this exact,
// reviewed pre-dispatch snapshot is safe to resume across the old lease.
// No generic inference from age, absence of a comment, or failed job status.
function knownUnsent(control,last,state,sourceHash,now) {
  return control?.id===7798291647 && control.updated_at==='2026-12-17T07:14:21Z' &&
    control.created_at==='2026-12-17T07:14:03Z' &&
    hash(control.body)==='562d6173c606890f05f78b94a3690b7f0f6d04c2eda423d1e4f9061e0c6d53e4' &&
    last?.id===7798294749 && last.created_at==='2026-12-17T07:14:11Z' &&
    hash(last.body)==='39bb5b195bea1c3a2c41b6f972229ab22f74861b9464f8803840134df0e5ef3d' &&
    sourceHash===state.input_hash && now>=state.lease_expiry;
}

// Two reads total per operation, including a stale read immediately after
// mutation. A retry never replays a POST or accepts a partial page.
async function snapshot(load,pause,validate=v=>v) {
  for(let n=0;n<2;n++){
    try { return validate(await load()); }
    catch(e){
      if(n || !(e.code==='EAGAIN_SNAPSHOT' || ['ECONNRESET','ETIMEDOUT','EAI_AGAIN','EPIPE'].includes(e.code) ||
        [408,429,500,502,503,504].includes(e.status))) throw e;
      await pause(2500);
    }
  }
}

async function execute(io,{now=Date.now,pause=sleep,calculate=project,source=curriculum,retryTicket=null,continuation=null}={}) {
  const {proof,canWrite}=io;
  const expiry=retryTicket?retryTicket.expiry:now()+420000;
  const live=validate=>snapshot(()=>io.load(),pause,validate);
  let view=await live();
  if(continuation) assert(!retryTicket && canWrite && view.approved && hash(view)===continuation.digest,
    'changed between questions');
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
  if(continuation) assert(state?.status==='COMPLETED' && state.owner===proof.run &&
    state.seq===continuation.seq && state.last===continuation.last && state.last===tip() &&
    state.expectedChain===continuation.recordsSHA && state.expectedSnapshot===continuation.snapshot &&
    state.base_HEAD===proof.head && state.base_TREE===proof.tree && state.input_hash===immutable,
    'continuation mismatch');
  if(retryTicket){
    assert(canWrite && view.approved && state?.status==='RETRY' && state.last_error==='pre_dispatch' &&
      state.owner===proof.run && state.before===tip() && state.input_hash===immutable &&
      now()<expiry && state.lease_expiry===expiry && hash(view)===retryTicket.digest,'retry binding lost');
  }
  // The mutable outbox is separate from immutable A/B/C/D. It is never an
  // authorization. A saved intent without an observable result is ambiguous.
  const moved=state && state.status!=='COMPLETED' && tip()!==state.before;
  if(state?.status==='COMPLETED') assert.equal(state.last,tip(),'untracked append');
  if(moved) {
    assert.equal(events.at(-2)?.id,state.before,'unexpected intervening stage');
    assert.equal(hash(view.comments.find(x=>x.id===tip()).body),state.output_hash,'unexpected receipt');
  }
  const recovered=state?.status==='COMMITTING' && !moved && view.comments.length===556 &&
    knownUnsent(control,view.comments.at(-1),state,immutable,now());
  const plan=transition(recovered?null:state,now(),moved);
  // Only an explicit pre-dispatch proof can resolve an unmoved outbox.
  // Keep ordinary retry, lease and age limits, including the two-attempt cap.
  const attested=!!(view.approved && !recovered && !moved && !plan.stop &&
    state?.status==='COMMITTING' && state.owner===state.proof.run &&
    state.base_HEAD===state.proof.head && state.base_TREE===state.proof.tree &&
    state.owner!==proof.run && state.input_hash===immutable && now()>=state.lease_expiry &&
    await io.confirmedUnsent?.(control,state));
  const writable=canWrite && view.approved;
  const uncertain=state?.status==='COMMITTING' && !moved && !recovered && !attested;
  const wouldStop=!view.approved?'approval missing':uncertain?'unconfirmed POST':plan.stop;
  let result;
  const calculateNow=()=>calculate(pinned,events,proof,!!plan.alternate);
  const preview=()=>({status:result.status==='WAITING_AI'?'WAITING_AI':'DRY_RUN',seq:result.seq,
    stage:result.stage,task:result.task_id,recordsSHA:result.recordsSHA,snapshot:result.snapshot,
    wouldStop,resume:recovered?'verified-unsent-B':attested?'verified-unsent-PR':undefined,candidate:result.body?hash(result.body):null,officialApproved:0});
  const write=async(id,body,starting=()=>{})=>{
    assert(writable && body.length<59000);
    if(!io.refresh)assert.deepEqual(await live(),view,'concurrent change');
    assert.equal(immutable,hash(await source()),'input changed');
    await io.guard(view);
    assert(now()<expiry,'expired lease');
    starting();
    let ack;
    try { ack=await io.post(id,body); } catch { /* reconcile before deciding */ }
    // Read the complete history for both C and D. Intermediate writes
    // use the inclusive change window, retaining the same exact-body checks.
    const full=!io.refresh || (!id && ['C','D'].includes(result.stage));
    const after=await snapshot(()=>full?io.load():io.refresh(view),pause,candidate=>{
      // An exact copy of the pre-write list may be a stale replica.
      // Any other difference must pass the full receipt checks below.
      if(candidate.approved && hash(candidate.comments)===hash(view.comments))
        throw Object.assign(Error('unknown outcome'),{code:'EAGAIN_SNAPSHOT'});
      return candidate;
    });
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
  if(writable && uncertain) {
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
  if(attested){
    // Reconstruct the old request even when the PR changed main between
    // runs. A different input, stage or body invalidates the receipt.
    const prior=calculate(pinned,events,state.proof,!!plan.alternate);
    assert(prior.body && prior.task_id===state.task_id && prior.stage===state.stage &&
      prior.seq+1===state.seq && prior.record===state.evidence &&
      prior.nextChain===state.expectedChain && prior.nextSnapshot===state.expectedSnapshot &&
      result.task_id===prior.task_id && result.seq===prior.seq && result.stage===prior.stage,
      'unsent replay mismatch');
    const body=prior.body+trailer+JSON.stringify({...state.proof,payload:hash(prior.body)})+' -->';
    assert.equal(hash(body),state.output_hash,'unsent payload changed');
  }
  if(recovered){
    assert(result.seq===104 && result.stage==='B' && result.task_id===state.task_id &&
      result.record===state.evidence && result.nextChain===state.expectedChain &&
      result.nextSnapshot===state.expectedSnapshot,'recovery replay mismatch');
    assert.equal(hash(result.body+trailer+JSON.stringify({...state.proof,payload:hash(result.body)})+' -->'),
      state.output_hash,'B payload changed');
  }
  if(!writable) return preview();
  if(moved && state.stage==='D') return finish(state);
  if(state?.status==='COMPLETED') {
    assert.equal(result.recordsSHA,state.expectedChain);
    assert.equal(result.snapshot,state.expectedSnapshot);
    if(continuation) assert(result.seq===state.seq && result.task_id===continuation.next &&
      result.stage==='A','wrong next task');
    if(!continuation && state.owner===proof.run) return {status:'ALREADY_SAVED',seq:result.seq};
    // The first run to finish a question serves this clock hour. Only
    // compare the authenticated tip after replay, even across releases.
    // A continuation inside that run retains the normal 3/5 limit. An
    // interrupted question still follows the reconciliation path above.
    if(!continuation && result.body) {
      const receipt=view.comments.find(c=>c.id===tip()).created_at;
      assert.equal(state.last_progress_at,receipt,'D timestamp changed');
      const time=Date.parse(receipt);
      assert(Number.isFinite(time),'invalid D timestamp');
      if(Math.floor(time/3600000)===Math.floor(now()/3600000))
        return {...preview(),reason:'hour already served'};
    }
  }
  if(!result.body) return preview();
  if(result.seq>=166) {
    const audit=await require('../fy2027-cell-audit.cjs').audit();
    assert(audit.output_hash==='1c6d2e93c35c985f6485d5eaa24a2b40801da5429bec2fdfee280625f40d0d7e' &&
      audit.checked===563 && audit.officialApproved===0,'table grading check');
  }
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
    let started=false, saved;
    try {
      await save(intent);
      saved=await write(undefined,body,()=>{started=true;});
    } catch(e) {
      // Only a proven pre-dispatch failure may be marked retryable. If the
      // lease or approval disappeared, even the state update must fail closed.
      if(!started && e.code==='EPR_CONFLICT' && control &&
          control.body===marker+JSON.stringify({state:intent,checksum:hash(intent)})){
        // The exact intent was read back, but the last guard refused the
        // create. Emit the notice and terminate without another issue write.
        io.markUnsent?.(control);
        throw e;
      }
      if(!started){
        // This stack has not called createComment for the stage. If the
        // intent itself was written but its readback failed, adopt it only
        // after verifying the exact expected single change and authorization.
        const fresh=await live();
        const row=stateRow(fresh.comments);
        if(row && row.body===marker+JSON.stringify({state:intent,checksum:hash(intent)})){
          bot(row);
          const expected=[...view.comments];
          if(control){
            assert.equal(row.id,control.id);
            expected[expected.findIndex(c=>c.id===control.id)]=row;
          }else expected.push(row);
          assert.deepEqual(fresh.comments,expected,'pre-dispatch conflict');
          assert(fresh.approved);
          await io.verify(intent.proof,row.updated_at);
          control=row;
          view=fresh;
          await save({...intent,status:'RETRY',last_error:'pre_dispatch',
            next_action:'recheck the unsent stage'});
          if(plan.attempt===1 && now()<expiry && e.code==='EAGAIN_SNAPSHOT')
            e.retryTicket={digest:hash(view),expiry};
        }
      }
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

module.exports={execute,snapshot,transition,project,curriculum,unpack,checkpoint,hash,git,repo,path,job,issue,marker};
