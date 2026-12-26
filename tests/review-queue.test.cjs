'use strict';
const assert=require('node:assert/strict');
const {hash}=require(process.cwd()+'/scripts/fy2027-cell-audit.cjs');
const {build}=require('../scripts/issue259/review-queue.cjs');

const archive='289ec7fe6bd5a2bb940412a254a07fea87ad71968b4bbd25b77df4cb05ea2fea';
const catalog='e963920605b79c84045602cf6853dad7c8b23f008f4b4ca15824d83f887b9644';
const comments=[];
let seq=0,prev=archive;
function append(id,options={}){
  const evidence={id,subjectSha256:hash(id),usage:options.usage||'learning',
    accounting:{result:'PASS',actual:{answer:'SECRET'}},editorial:{result:'NEEDS_REVIEW',notes:'SECRET'},
    scope:{result:'PASS'},...options};
  const row={schema:'boki-review-journal-v1',baseZipSha256:archive,catalogSha256:catalog,
    evidence,evidenceSha256:hash(evidence),prev,seq:++seq};
  prev=hash(row);
  comments.push({body:'[JOURNAL v1 '+id+']\n```json\n'+JSON.stringify({...row,recordSha256:prev})+'\n```'});
  return evidence;
}

const initial=build([]);
assert.deepEqual([initial.reviewed,initial.needsReview,initial.pending],[16,5,321]);
assert(initial.items.every(i=>i.proposed_edit && i.sourceSeq===0));
// A correction must disappear if the subject is in the exam pool, a
// table, or the evidence identifies an earlier accounting/scope problem.
for(const [patch,expected] of [[{},true],[{usage:'exam-only'},false],[{usage:'supplemental'},false],
  [{accounting:{result:'FAIL'}},false],[{scope:{result:'PENDING'}},false],
  [{accounting:{result:'PASS',actual:{cells:['SECRET']}}},false]]){
  seq=0;prev=archive;comments.length=0;
  append('J102',patch);
  const task=build(comments).items.find(t=>t.id==='J102');
  assert.equal(!!task.proposed_edit,expected);
  if(expected)assert(task.proposed_edit.includes('入金票'));
}
seq=0;prev=archive;comments.length=0;
const first=append('J085');
append('J101');
append('FY27-X-ADD-19',{scope:{result:'NEEDS_REVIEW'}});
append('J120',{accounting:{result:'FAIL'}});
append('J140',{usage:'exam-only'});
const report=build(comments);
assert.equal(report.next.id,'FY27-X-ADD-19');
assert.deepEqual(report.items.slice(0,4).map(i=>i.reason),['scope','accounting','disclosure','premise']);
assert.equal(report.byReason.exam,1);
assert.equal(report.items[2].task_id,'259:FY2027:review:J085:'+hash(first));
assert.equal(report.items[2].subjectSha256,hash('J085'));
assert.equal(report.items[2].evidenceSha256,hash(first));
assert(!JSON.stringify(report).includes('SECRET'));
assert.deepEqual(build(comments),report);
assert.throws(()=>build([{body:comments[0].body.replace('J085"','J088"')}]),/review chain/);
assert.throws(()=>build([{body:'[JOURNAL v1 X]\n```json bad'}]),/malformed/);

while(seq<104)append('X'+seq,{editorial:{result:'PASS'}});
const old=build(comments);
append('C004',{accounting:{result:'PASS',actual:{cells:['SECRET']}},scope:{result:'NEEDS_REVIEW'}});
assert.deepEqual(build(comments),old);
const d='[STAGE v7.2] D=REPLAY_VERIFIED id=C004 seq=105 recordSha256='+prev+' state=OK';
assert.throws(()=>build([...comments,{body:d.replace('C004','C005')}]),/receipt/);
comments.push({body:d});
const after=build(comments);
assert.deepEqual([after.seq,after.reviewed,after.needsReview,after.pending,after.officialApproved],[105,115,11,216,0]);
assert.equal(after.byReason.table_scope,1);
assert.equal(after.items.find(i=>i.id==='C004').proposed_edit,null);
assert(!JSON.stringify(after).includes('SECRET'));
assert.deepEqual(after.items.find(i=>i.id==='J085'),report.items[2]);
append('C004');
comments.push({body:'[STAGE v7.2] D=REPLAY_VERIFIED id=C004 seq=106 recordSha256='+prev+' state=OK'});
assert.throws(()=>build(comments),/review ID/);
console.log('PASS #259 review queue, receipts, evidence binding and redaction');

// Only opaque source and proposal digests may be checked in.
const digestIndex=require('../scripts/issue259/editorial-digests.json');
const {link,verifyPacket}=require('../scripts/issue259/private-reviews.cjs');
const digests=Object.entries(digestIndex);
assert.equal(digests.length,70);
assert.equal(new Set(Object.values(digestIndex)).size,digests.length);
for(const pair of digests)for(const hash of pair)assert.match(hash,/^[a-f0-9]{64}$/);
assert(after.items.every(row=>link(row)===null));
assert.throws(()=>verifyPacket(after,{}),/packet size/);
assert.throws(()=>verifyPacket(after,Object.fromEntries(digests)),/incomplete or stale/);
console.log('PASS draft index is opaque and cannot authorize a different subject');
