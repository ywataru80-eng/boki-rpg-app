'use strict';
// Runs only on trusted main, in the existing issue266-autoresume concurrency group.
// The issue checkpoint is data, never instructions, approvals, paths or commands.
const assert = require('node:assert/strict');
const {audit,hash} = require('./fy2027-cell-audit.cjs');
const marker = '<!-- boki-issue266-autoresume-v1 -->';
const separator = '\n\n<!-- cell-audit-v1\n';
const expected = '1c6d2e93c35c985f6485d5eaa24a2b40801da5429bec2fdfee280625f40d0d7e';
const catalog = 'e963920605b79c84045602cf6853dad7c8b23f008f4b4ca15824d83f887b9644';
const source = '3ea04cdfd0e00294dee930d93ef6d99ac3bb68a407dc3944e0df46a69b9f759b';
function validate(output) {
  assert.equal(output.officialApproved,0);
  assert.equal(output.catalog,catalog);
  assert.equal(output.input_hash,source);
  assert.deepEqual([output.checked,output.wrong,output.missing,output.balancedWrong],[563,563,563,60]);
  assert.equal(Object.keys(output.results).length,155);
  assert.equal(hash(output.results),expected);
  assert.equal(output.output_hash,expected);
}
function decode(body) {
  if (!body) return null;
  const parts=body.split(separator);
  if (parts.length===1) {
    assert(body.startsWith(marker) && !body.includes('cell-audit-v1'),'bad checkpoint');
    return null;
  }
  assert.equal(parts.length,2);
  assert(parts[1].endsWith('\n-->'));
  const {state,checksum}=JSON.parse(parts[1].slice(0,-4));
  assert.equal(hash(state),checksum,'checkpoint digest');
  assert.equal(state.task_id,'259:FY2027:cells');
  assert.equal(state.input_hash,source);
  assert(Object.hasOwn(state,'last_progress_at') && state.officialApproved===0);
  if (['COMMITTING','COMPLETED'].includes(state.status)) validate(state.evidence);
  return state;
}
const temporary = e => [408,429,500,502,503,504].includes(e.status) ||
  ['ECONNRESET','ETIMEDOUT','EAI_AGAIN','EPIPE'].includes(e.code) ||
  ['SIGKILL','SIGTERM'].includes(e.signal);
async function read(fn,pause) {
  for(let n=1;;n++) {
    try {return await fn();}
    catch (e) {if (n>=2 || !temporary(e)) throw e;await pause(1000);}
  }
}
async function resume({head,tree,owner,summary,fetchState,write,run=alternate=>audit(null,alternate),
  now=Date.now,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms)),trace=()=>{}}) {
  assert(/^[a-f0-9]{40}$/.test(head) && /^[a-f0-9]{40}$/.test(tree));
  assert(summary.startsWith(marker) && !summary.includes(separator));
  const live=async()=>{
    const record=await read(fetchState,pause);
    assert.equal(record.head,head,'stale HEAD');assert.equal(record.tree,tree,'stale TREE');
    return record;
  };
  let prior=await live();
  const old=decode(prior.body);
  const same=old?.base_HEAD===head && old?.base_TREE===tree;
  if (same && old.status==='COMPLETED') {
    assert.equal(old.output_hash,expected);
    return old;
  }
  if (same && old.status==='BLOCKED') return old;
  if (same && ['RUNNING','VALIDATING','COMMITTING'].includes(old.status)
    && old.lease_expiry>now() && old.owner!==owner) return old;
  const started=now();
  const interrupted=same && ['RUNNING','VALIDATING','RETRY'].includes(old.status);
  const stale=interrupted && started-old.first_attempt_at>=21600000;
  const state={task_id:'259:FY2027:cells',stage:'derive',status:'READY',
    attempt:same?old.attempt+1:1,owner,lease_expiry:started+180000,base_HEAD:head,base_TREE:tree,
    input_hash:source,output_hash:null,evidence:null,last_progress_at:same?old.last_progress_at:null,
    last_error:null,next_action:'derive from printed materials',dependencies:[catalog],
    officialApproved:0,first_attempt_at:same?old.first_attempt_at:started};
  const publish=async(status,stage,next)=>{
    state.status=status;state.stage=stage;state.next_action=next;
    trace(status);
    const body=summary+'\n- FY2027 表形式検算 '+status+' / '+stage+
      (status==='COMPLETED'?'　155問563欄　教材審査 WAITING_AI':'')+
      '\n- 正式承認 0 件。仕訳JOURNALと学習データは変更しません。'+separator+
      JSON.stringify({state,checksum:hash(state)})+'\n-->';
    assert(body.length<65000);
    const check=await live();
    assert.deepEqual(check,prior,'concurrent checkpoint edit');
    assert(now()<state.lease_expiry,'expired lease');
    let fault;
    try {await write(prior.id,body);} catch(e) {fault=e;}
    // Never replay an uncertain create/update. A fresh read resolves the outcome.
    const after=await live();
    if (after.body!==body) throw fault || Error('readback mismatch');
    assert(after.id && (!prior.id || prior.id===after.id));
    assert.deepEqual(decode(after.body),state);
    prior=after;
  };
  trace('READY');
  if (interrupted && (old.attempt>=2 || stale)) {
    state.attempt=old.attempt;
    state.last_error=old.last_error || 'lease_interrupted';
    await publish('BLOCKED','derive','isolate after two interrupted attempts or six hours');
    return state;
  }
  if (same && old.status==='COMMITTING') {
    assert.equal(old.output_hash,expected);
    state.evidence=old.evidence;state.output_hash=expected;
  } else {
    const alternative=interrupted && started-old.first_attempt_at>=7200000;
    await publish('RUNNING','derive',alternative?'recalculate with pinned Git blob':'independent cell calculation');
    try {
      const result=await run(alternative);
      trace('VALIDATING');
      validate(result);
      state.evidence=result;state.output_hash=result.output_hash;
    } catch(e) {
      const age=now()-state.first_attempt_at;
      const retry=temporary(e) && state.attempt<2 && age<21600000;
      state.last_error=String(e.signal||e.code||e.name).replace(/[^A-Za-z0-9_]/g,'').slice(0,60);
      await publish(retry?'RETRY':'BLOCKED','derive',
        age>=7200000?'isolate and use independent replay':'inspect failing material or runner');
      throw e;
    }
    await publish('COMMITTING','readback','verify persisted per-question hashes');
  }
  validate(decode(prior.body).evidence);
  state.last_progress_at=now();
  await publish('COMPLETED','accounting','WAITING_AI: review explanations and story in #259');
  return state;
}
module.exports={resume,decode,read,marker,validate};
