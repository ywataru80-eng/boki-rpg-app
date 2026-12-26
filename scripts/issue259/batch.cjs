'use strict';
const assert=require('node:assert/strict');
const {execute,snapshot,unpack,checkpoint,hash,marker}=require('./worker.cjs');
const {build}=require('./review-queue.cjs');

function stateOf(view) {
  return checkpoint(view.comments.find(c=>c.body.startsWith(marker)));
}

// Only a different, successful scheduled job on this exact revision, whose
// last three complete groups have all been authenticated and replayed, counts.
async function limit(io,view,replay) {
  const s=stateOf(view);
  if(!s || s.status!=='COMPLETED' || s.owner===io.proof.run || s.base_HEAD!==io.proof.head ||
    s.base_TREE!==io.proof.tree || s.last!==view.comments.at(-1).id || s.seq!==replay.seq ||
    s.expectedChain!==replay.recordsSHA || s.expectedSnapshot!==replay.snapshot || s.seq<107) return 3;
  const tail=view.comments.slice(-12);
  if(tail.length!==12 || tail.some(c=>c.id<=7746752606 || c.body.startsWith(marker)))return 3;
  for(const c of tail){
    const {proof:p}=unpack(c);
    if(p.run!==s.owner || p.check!==s.proof.check || p.head!==io.proof.head ||
      p.tree!==io.proof.tree || p.attempt!==1)return 3;
  }
  return await io.successful(s.proof)?5:3;
}

function totals(view,seq){
  const q=build(view.comments);
  assert.equal(q.seq,seq,'unverified review queue');
  const {link}=require('./private-reviews.cjs');
  const linkedDrafts=q.items.filter(link).length;
  return {reviewed:q.reviewed,needsReview:q.needsReview,pending:q.pending,byReason:q.byReason,
    linkedDrafts,unlinkedEditorial:(q.byReason.editorial||0)-linkedDrafts};
}

async function batch(io,options={}) {
  const {log=()=>{},pause=ms=>new Promise(r=>setTimeout(r,ms)),now=Date.now,report=totals}=options;
  const read=()=>snapshot(()=>io.load(),pause);
  const replay=view=>execute({...io,canWrite:false,load:async()=>view},{...options,continuation:null,retryTicket:null});
  if(!io.canWrite)return execute(io,options);
  let view=await read();
  if(!view.approved)return replay(view);
  let cap=3,continuation=null,done=[],last,minimumMs=120000,minimumReads=220;
  const prior=stateOf(view);
  const recovering=prior && prior.status!=='COMPLETED';
  if(!recovering && prior?.base_HEAD===io.proof.head)cap=await limit(io,view,await replay(view));
  const summary=reason=>({...last,cap,completed:done,stop:reason});
  while(done.length<cap){
    const start=now(),before=io.capacity();
    if(before.ms<minimumMs || before.remaining<minimumReads){
      if(!last)return {status:'RETRY',reason:'insufficient job time or quota',completed:done,cap};
      return summary('time or quota reserve');
    }
    // Only the first load may reuse this full snapshot. Pre-write guards
    // and all reconciliation reads must contact the repository afresh.
    let first=true;
    const worker={...io,load:async()=>{if(!first)return io.load();first=false;return view;}};
    try {last=await execute(worker,{...options,continuation});}
    catch(e){
      if(!e.retryTicket)throw e;
      await pause(2500);
      last=await execute(io,{...options,continuation:null,retryTicket:e.retryTicket});
    }
    if(last.status!=='COMPLETED')return summary(last.status);
    view=await read();
    const restored=await replay(view);
    const s=stateOf(view);
    assert(view.approved && s?.status==='COMPLETED' && s.owner===io.proof.run && s.seq===last.seq &&
      s.last===last.comments.at(-1) && s.last===view.comments.at(-1).id && s.task_id===last.task &&
      restored.seq===last.seq && restored.task===last.next && restored.stage==='A' &&
      restored.recordsSHA===last.recordsSHA && restored.snapshot===last.snapshot &&
      s.expectedChain===last.recordsSHA && s.expectedSnapshot===last.snapshot,'fresh recovery failed');
    done.push({seq:last.seq,id:last.task,d:s.last});
    log({...last,cap,counts:report(view,last.seq)});
    if(!last.next)return summary('WAITING_AI');
    if(recovering)return summary('reconciled interrupted question');
    continuation={seq:last.seq,last:s.last,next:last.next,digest:hash(view),
      recordsSHA:last.recordsSHA,snapshot:last.snapshot};
    minimumMs=Math.max(minimumMs,Math.ceil((now()-start)*1.5));
    const after=io.capacity();
    if(Number.isFinite(before.remaining))minimumReads=Math.max(minimumReads,before.remaining-after.remaining+25);
  }
  return summary('cap');
}
module.exports={batch,limit};
