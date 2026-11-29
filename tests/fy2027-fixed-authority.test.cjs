'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), crypto=require('node:crypto'), cp=require('node:child_process');
const {deriveOriginal,deriveReplacement}=require('./fy2027-visible-derive.cjs');
const base='465957c0333a3b4199d69b0afce17c4438809e80';
const source=fs.readFileSync('data/fy2027-curriculum.js','utf8');
const files=['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/model.js','js/engine.js'];
const load=(replacement=source,subtle=true,old=false)=>{const w={crypto:subtle?crypto.webcrypto:undefined},ctx={window:w,console,TextEncoder};for(const path of files)vm.runInNewContext(old?cp.execFileSync('git',['show',base+':'+path],{encoding:'utf8',maxBuffer:32*1024*1024}):path===files[3]?replacement:fs.readFileSync(path,'utf8'),ctx,{filename:path});return w;};
const plain=x=>JSON.parse(JSON.stringify(x));
const canon=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';
(async()=>{
const w=load(),R=w.CurriculumRegistry,M=w.ProgressModel,old=load(source,true,true);
assert.deepEqual(plain(R.active('FY2026')),plain(old.CurriculumRegistry.active('FY2026')));
assert.deepEqual(plain(M.currentContentVersions(R.active('FY2026').questions)),plain(old.ProgressModel.currentContentVersions(old.CurriculumRegistry.active('FY2026').questions)));
assert.equal(R.active('FY2027'),null);assert.equal(R.officialFY2027Ids().length,0);assert.equal(R.candidateIds().length,28);
const ids=R.authorityDraftIds(), verified={},raw={}, counts={verified:0,independent:0,mutations:0,preload:0,examOnly:0,identity:0};assert.equal(ids.length,34);assert.equal(new Set(ids).size,34);
let changedSource=source;
for(const id of ids){
 const q=R.inspectAuthorityDraft(id);raw[id]=q;const v=await R.verifyAuthorityDraft('FY2027',q);assert(v,id);assert.equal(v.status,'VERIFIED_DRAFT_NOT_APPROVED');assert.equal(v.question.examReadiness,'NOT_APPROVED');assert(Object.isFrozen(v.question)&&Object.isFrozen(v.question.answer));assert.equal(v.contentVersion,`FY2027:${id}:draft-v1:${crypto.createHash('sha256').update(canon(q)).digest('hex')}`);verified[id]=v.question;counts.verified++;
 const expected=(q.source||id.startsWith('FY27-X-')?deriveOriginal:deriveReplacement)({question:q.question,materials:q.materials,table:q.table});assert.equal(canon(expected),canon(q.answer));assert(w.GradingEngine.grade(q,expected).correct);counts.independent++;
 if(id.startsWith('FY27-X-')){assert.equal(v.usage,'exam-only-draft');assert.equal(q.storyModeAllowed,false);assert.equal(q.afterExamOnly,true);assert.equal(q.learningRole,'transfer');assert(Number.isInteger(q.difficulty));assert.equal(q.hintStages.length,0);assert.deepEqual(plain(q.curriculumPrerequisites),plain(q.knowledgeLinks.prerequisite));assert(q.curriculumPrerequisites.every(p=>ids.includes(p)));assert(q.workResult);counts.examOnly++;}
 else assert.deepEqual(plain(q),plain(old.CurriculumRegistry.inspectEditorialDraft(id).question));
 for(const mutate of [x=>x.question+='変更',x=>x.materials[0].tampered=true,x=>{if(x.type==='journal')x.answer.debit[0].amount++;else x.answer.cells[Object.keys(x.answer.cells).find(k=>typeof x.answer.cells[k]==='number')]++;},x=>x.id+='-fake',x=>x.examReadiness='APPROVED',x=>x.workResult+='変更',x=>x.contentVersion=v.contentVersion]){const m=plain(q);mutate(m);assert.equal(await R.verifyAuthorityDraft('FY2027',m),null,id);counts.mutations++;}
 assert.equal(await R.verifyAuthorityDraft('FY2026',q),null);counts.mutations++;
 // Modify a unique authored work result before the registry code is evaluated.
 const original=JSON.stringify(q.workResult);assert(changedSource.includes(original),id);changedSource=changedSource.replace(original,JSON.stringify(q.workResult+' 起動前改変'));
 const pending=R.verifyAuthorityDraft('FY2027',q);q.workResult+=' async改変';const snapshot=await pending;assert(snapshot&&snapshot.question.workResult!==q.workResult);assert.equal(R.verifiedDraftIdentity(q),null);
 assert.equal(R.verifiedDraftIdentity(v.question),v.contentVersion);assert.equal(R.verifiedDraftIdentity(plain(v.question)),null);
}
const poisoned=load(changedSource).CurriculumRegistry;
for(const id of ids){const q=poisoned.inspectAuthorityDraft(id);assert(q.workResult.endsWith('起動前改変'),id);assert.equal(await poisoned.verifyAuthorityDraft('FY2027',q),null,id);counts.preload++;}
// Reject even balanced changes to source and answer when the pinned source is different.
const q=R.inspectAuthorityDraft('FY27-X-SALE-02');q.materials[0].value='36個';q.answer.debit[0].amount=q.answer.credit[0].amount=64800;assert.equal(await R.verifyAuthorityDraft('FY2027',q),null);
const versions=M.currentContentVersions(verified);assert.equal(Object.keys(versions).length,34);for(const id of ids){assert.equal(versions[id],R.verifiedDraftIdentity(verified[id]));counts.identity++;}
assert.equal(Object.keys(M.currentContentVersions(raw)).length,0);assert.equal(Object.keys(M.currentContentVersions(verified,5)).length,0);
assert.equal(R.inspectAuthorityDraft('__proto__'),null);assert.equal(await R.verifyAuthorityDraft('FY2027',R.active('FY2026').questions.J019),null);
const noCrypto=load(source,false).CurriculumRegistry;assert.equal(await noCrypto.verifyAuthorityDraft('FY2027',noCrypto.inspectAuthorityDraft(ids[0])),null);
assert.equal(R.active('FY2027'),null);assert.equal(R.officialFY2027Ids().length,0);console.log(JSON.stringify({...counts,legacy300:'UNCHANGED',officialFY2027:0,missingCrypto:'FAIL_CLOSED',asyncMutation:'SNAPSHOT_ISOLATED'}));
})().catch(e=>{console.error(e);process.exitCode=1});
