'use strict';
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const ctx=vm.createContext({crypto:crypto.webcrypto,console,TextEncoder});vm.runInContext('window=globalThis;self=window;',ctx);
for(const p of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/model.js','js/rpg.js','js/engine.js','js/controller.js','js/view.js','js/fy2027-exam-full-draft.js'])vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:p});
const clone=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b,m)=>{assert.deepEqual(clone(a),clone(b),m);checks++};
(async()=>{
 const R=ctx.CurriculumRegistry,old=JSON.stringify(R.active('FY2026')),draft=await R.prepareFY2027FullDraftCatalog();assert(draft);
 const packet=await R.prepareFY2027AdmissionReview(draft);assert(packet,'admission review packet');
 eq(packet.rows.length,342);eq(new Set(packet.rows.map(r=>r.id)).size,342);eq(new Set(packet.rows.map(r=>r.subjectSha256)).size,342);eq(packet.rows.filter(r=>r.usage==='exam-only').length,102);eq(packet.rows.filter(r=>r.usage==='supplemental').length,2);eq(packet.rows.filter(r=>r.usage==='learning').length,238);eq(packet.officialApproved,0);eq(Object.isFrozen(packet),true);eq(Object.isFrozen(packet.rows),true);eq(Object.isFrozen(packet.rows[0]),true);
 eq(await R.prepareFY2027AdmissionReview(clone(draft)),null);eq(await R.prepareFY2027AdmissionReview(await R.prepareFY2027DraftCatalog()),null);eq(await R.prepareFY2027AdmissionReview(await R.prepareFY2027FullDraftCatalog()),packet);
 // Independent digest recalculation from runtime data, not the API's digest routine.
 const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 const sha=v=>crypto.createHash('sha256').update(canonical(v)).digest('hex');
 for(const row of packet.rows){const id=row.id,m=draft.metadata[id];eq(row.usage,draft.mockCandidates.includes(id)?'exam-only':m.usage==='supplemental-draft'?'supplemental':'learning',id);eq(row.subjectSha256,sha({year:'FY2027',id,usage:row.usage,authority:m.contentVersion||m.contentDigest,question:draft.questions[id],metadata:m,links:draft.knowledgeLinks[id],prerequisites:draft.prerequisites[id],rewardIdentity:R.rewardIdentity(id)}),id);eq(m.approved,false,id);}
 eq(packet.catalogSha256,sha(packet.rows));
 const empty={year:'FY2027',catalogSha256:packet.catalogSha256,records:[]},result=await R.matchFY2027AdmissionRecords(draft,empty);eq(result.pendingIds.length,342);eq(result.reportedPassIds,[]);
 // Deliberately synthetic fixture hashes. Matching is not proof of evidence or permission.
 const report=(r)=>({id:r.id,usage:r.usage,subjectSha256:r.subjectSha256,scope:{result:'PASS',artifactSha256:'a'.repeat(64)},accounting:{result:'PASS',artifactSha256:'b'.repeat(64)},editorial:{result:'PASS',artifactSha256:'c'.repeat(64)}});
 const full={...empty,records:packet.rows.map(report)};const all=await R.matchFY2027AdmissionRecords(draft,full);eq(all.reportedPassIds.length,342);eq(all.pendingIds,[]);eq(all.officialApproved,0);eq(R.active('FY2027'),null);eq(R.officialFY2027Ids(),[]);
 const one={...empty,records:[report(packet.rows.find(r=>r.usage==='exam-only'))]};const failed=clone(one);failed.records[0].scope.result='FAIL';eq((await R.matchFY2027AdmissionRecords(draft,failed)).reportedFailIds,[one.records[0].id]);
 for(const change of [x=>x.year='FY2026',x=>x.catalogSha256='0'.repeat(64),x=>x.records[0].id='unknown',x=>x.records[0].usage='learning',x=>x.records[0].subjectSha256='0'.repeat(64),x=>x.records.push(clone(x.records[0])),x=>delete x.records[0].scope,x=>x.records[0].scope.artifactSha256='not a hash',x=>x.records[0].scope.result='APPROVED',x=>x.records[0].approved=true,x=>x.approved=true,x=>x.records[0].scope.subjectSha256='0'.repeat(64)]){const bad=clone(one);change(bad);eq(await R.matchFY2027AdmissionRecords(draft,bad),null);}
 eq(await R.matchFY2027AdmissionRecords(clone(draft),one),null);eq(JSON.stringify(R.active('FY2026')),old);eq(R.officialFY2027Ids(),[]);eq(R.active('FY2027'),null);
 console.log(JSON.stringify({checks,reviewSubjects:342,learning:238,supplemental:2,examOnly:102,officialApproved:0,scope:'exact review subject and record matching; no evidence authentication or production activation'}));
})().catch(e=>{console.error(e);process.exitCode=1});
