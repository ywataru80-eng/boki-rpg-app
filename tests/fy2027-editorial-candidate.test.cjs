'use strict';
// Draft-only editorial and learning-path slice. No change to active FY2026 or FY2027 admission.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const {deriveOriginal,deriveReplacement}=require('./fy2027-visible-derive.cjs');
const BASE='5ff4aa5f6a05846c76af283b36daf752d9ec0586';
const paths=['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/engine.js','js/controller.js'];
const load=old=>{const w={},ctx={window:w,console};for(const path of paths)vm.runInNewContext(old?cp.execFileSync('git',['show',BASE+':'+path],{encoding:'utf8',maxBuffer:32*1024*1024}):fs.readFileSync(path,'utf8'),ctx,{filename:path});return w};
const w=load(false),old=load(true),R=w.CurriculumRegistry,C=w.AppController,plain=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(plain(R.active('FY2026')),plain(old.CurriculumRegistry.active('FY2026')));
assert.equal(R.active('FY2027'),null);assert.deepEqual(plain(R.officialFY2027Ids()),[]);
const ids=Object.keys(w.QuestionData).filter(id=>R.identity(id).review==='HOLD_ACCOUNTING_METHOD_INSTRUCTION');assert.equal(ids.length,30);
for(const id of ids){const d=R.inspectEditorialDraft(id),q=d.question,original=w.QuestionData[id];assert.equal(d.status,'DRAFT_REVIEW_REQUIRED');assert.equal(d.year,'FY2027');assert(q.question.startsWith('商品売買は三分法で処理する。'));assert.deepEqual(plain(q.answer),plain(original.answer));assert.equal(q.chapter,original.chapter);assert.equal(q.learningRole,original.learningRole);assert.deepEqual(plain(R.identity(id)),plain(old.CurriculumRegistry.identity(id)));assert(w.GradingEngine.grade(q,original.answer).correct);q.question='changed';assert.notEqual(R.inspectEditorialDraft(id).question.question,'changed');}
assert(R.inspectEditorialDraft('J040').question.question.includes('前期の決算確定前'));assert(R.inspectEditorialDraft('J040').question.question.includes('前期の帳簿に追加'));
assert.equal(R.inspectEditorialDraft('J001'),null);assert.equal(R.inspectEditorialDraft('__proto__'),null);assert.equal(R.inspectEditorialDraft('J019'),null);
let hints=0,results=0,accounting=0,blockedHints=0,blockedResults=0;const outcomes=new Set();
for(const id of R.candidateIds()){
 const original=R.inspectCandidate(id),d=R.inspectEditorialDraft(id),q=d.question;assert.equal(d.status,'DRAFT_REVIEW_REQUIRED');assert.equal(q.examReadiness,'NOT_APPROVED');assert.deepEqual(plain(original),plain(old.CurriculumRegistry.inspectCandidate(id)));assert.deepEqual(plain(q.answer),plain(original.answer));assert.notEqual(q.workResult,original.workResult);assert(!q.workResult.endsWith('の確認結果'));outcomes.add(q.workResult);
 const expected=(q.source?deriveOriginal:deriveReplacement)({question:q.question,materials:q.materials,table:q.table});assert.deepEqual(plain(expected),plain(q.answer));assert(w.GradingEngine.grade(q,expected).correct);accounting++;
 const received=[],narratives=[];const ctrl=Object.create(C.prototype);Object.assign(ctrl,{year:'FY2027',currentId:id,questions:{[id]:q},learningFlow:{phase:'I',hintStage:0},model:{state:{mode:'story',correctIds:[]},verifiedCorrectIds:()=>[id],isUnverified:()=>false},view:{renderHint:(stage,text)=>received.push([stage,text]),renderNarrativeResult:(scenes,opts)=>{narratives.push({scenes,opts});return !!(scenes.length&&opts.resolved)}}});
 // The annual assessment contract now reserves five replacements for the
 // independent mock. Keep validating all authored content, and strengthen the
 // runtime test: no hint or story outcome for any reserved assessment item.
 const assessment=R.isExamOnlyInYear?.('FY2027',id)===true;
 assert.equal(q.hintStages.length,2);assert(q.hintStages.every(t=>typeof t==='string'&&t.trim()));hints+=2;
 assert.equal(ctrl.showHint(2),false);assert.equal(ctrl.showHint(1.5),false);
 if(assessment){assert.equal(ctrl.showHint(1),false);assert.equal(ctrl.showHint(2),false);assert.equal(received.length,0);blockedHints+=2;}
 else {assert(ctrl.showHint(1));assert(ctrl.showHint(2));assert.deepEqual(received.map(x=>x[1]),plain(q.hintStages));}
 assert.equal(ctrl.showHint(3),false);
 ctrl.model.state.mode='exam';ctrl.learningFlow.hintStage=0;assert.equal(ctrl.showHint(1),false);assert.equal(received.length,assessment?0:2);assert.equal(ctrl.learningFlow.hintStage,0);
 ctrl.model.state.mode='story';assert.equal(ctrl.renderNarrativeResolution(q,false),false);
 if(assessment){assert.equal(ctrl.renderNarrativeResolution(q,true),false);assert.equal(narratives.at(-1).scenes.length,0);blockedResults++;}
 else {assert(ctrl.renderNarrativeResolution(q,true));assert.equal(narratives.at(-1).scenes[0].after,q.workResult);assert.equal(narratives.at(-1).scenes[0].hook,q.nextHook);}
 results++;
 ctrl.model.isUnverified=()=>true;assert.equal(ctrl.renderNarrativeResolution(q,true),false);ctrl.model.isUnverified=()=>false;ctrl.model.state.mode='exam';assert.equal(ctrl.renderNarrativeResolution(q,true),false);
 ctrl.model.state.mode='story';ctrl.year='FY2026';ctrl.learningFlow.hintStage=0;assert(ctrl.showHint(1));assert.notEqual(received.at(-1)[1],q.hintStages[0]);assert.equal(ctrl.renderNarrativeResolution(q,true),false);
}
assert.equal(outcomes.size,28);assert.equal(accounting,28);assert.equal(hints,56);assert.equal(results,28);assert.equal(blockedHints,10);assert.equal(blockedResults,5);assert(R.inspectEditorialDraft('FY27-R-L035').question.curriculumPrerequisites.includes('J009'));assert(R.inspectEditorialDraft('FY27-R-L036').question.curriculumPrerequisites.includes('J008'));
console.log(JSON.stringify({methodDrafts:30,accounting:28,authoredHints:56,workResults:28,blockedHints,blockedResults,legacyCatalog:'UNCHANGED',officialFY2027:0,modeIsolation:'PASS'}));
