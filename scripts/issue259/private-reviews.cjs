'use strict';
// Private instructor packets stay outside the repository. The index contains
// only opaque digests. It can link a packet to its exact source, never grant
// credit, mark a review as passed, or change the journal.
const assert=require('node:assert/strict');
const {hash}=require('../fy2027-cell-audit.cjs');
const index=require('./editorial-digests.json');
const digest=/^[a-f0-9]{64}$/;
function key(item) {
  return hash([item.id,item.usage,item.reason,item.sourceSeq,item.subjectSha256,item.evidenceSha256]);
}
function link(item) {
  if(item.usage!=='learning'||item.reason!=='editorial') return null;
  const label=key(item);
  return Object.hasOwn(index,label)&&digest.test(index[label])?index[label]:null;
}
// Call on an authenticated, replayed queue and the locally supplied packet.
// Check all indexed entries and reject substitutions or partial packets.
// Newly appended questions need separate review and remain in the queue.
function verifyPacket(queue,packet) {
  assert.equal(queue.officialApproved,0);
  const size=Object.keys(index).length;
  assert(size>0 && Object.keys(packet).length===size,'packet size');
  const linked=new Set();
  for(const item of queue.items) {
    const expected=link(item);
    if(!expected)continue;
    const row=packet[item.id];
    assert(row && row.id===item.id && row.status==='NEEDS_REVIEW' && row.type==='journal' &&
      key(row)===key(item) && hash(row)===expected,'draft not bound to this source');
    assert(!linked.has(expected),'duplicate draft');
    linked.add(expected);
  }
  assert.equal(linked.size,size,'incomplete or stale source');
  return {linked:linked.size,officialApproved:0};
}
module.exports={link,verifyPacket};
