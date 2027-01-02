'use strict';
// Current catalogue and genuine recorded attempts, without seeding answer keys or deadlines.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
let clock = 1900000000000;
const env = {window:{}, Date:class extends Date { static now() { return clock; } }};
for (const file of ['data/accounting-domain.js','data/questions.js','js/model.js','js/controller.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env,{filename:file});
const {ProgressModel:Model, AppController:Controller, QuestionData:questions, ExamPoolDefinition:examPool} = env.window;
let raw = null;
const storage = {getItem:()=>raw,setItem:(_,s)=>{raw=s;return true;}};
const c = Object.assign(Object.create(Controller.prototype), {questions,ids:Object.keys(questions),year:'FY2026',
  examPool,model:new Model(questions,storage),reviewMappings:new Map()});
const first = ['J051','J085','L031'], sources = ['J050','J002','J016','J004','L001'];
const ordinary = c.storyIds(), reviews = c.ids.filter(id=>questions[id].learningRole==='review');
assert.equal(ordinary.length,166); assert.equal(reviews.length,60); assert.equal(examPool.length,74);
assert.deepEqual(reviews.filter(id=>!ordinary.some(key=>questions[key].category===questions[id].category)).sort(),first);
const state = () => c.model.state;
const offers = () => {
  const before = JSON.stringify(state());
  const ids = Array.from(c.reviewIntroductionIds?.(clock) || []);
  assert.equal(JSON.stringify(state()),before,'listing must not write progress');
  return ids;
};
const record = (id,source=null,correct=true) => {
  const stage = source ? state().reviewSchedule[source].stage : null;
  assert(c.model.recordAttempt(id,correct,350,correct?'':'journal-entry',Boolean(source&&correct),clock,stage,'sure',
    {mode:state().mode,support:'none',reviewSourceId:source}));
  assert(source ? c.model.completeReview(source,correct,clock,id) : c.model.record(id,correct,clock));
};
for (const id of sources) record(id);
state().mode='review';
const interval=20*60*1000;
clock+=interval-1; assert.equal(c.reviewIds().length,0);assert.deepEqual(offers(),[]);
clock++;
const due=c.reviewIds();
assert.deepEqual(Array.from(due),['J100','J052','J066','J054','L021']);
assert.deepEqual(offers(),[]);
for (const [i,source] of sources.entries()) {
  record(due[i],source);
  assert(Model.validateBackupState(state(),questions,examPool));
  assert.deepEqual(offers(),first.slice(0,[1,1,2,2,3][i]),'offer only after every related due success');
}
assert.equal(c.modeIds().length,0,'no invented due reviews');
assert.deepEqual(Object.keys(state().reviewAssignments),[]);
const saved=raw;
const restore=()=>{raw=saved;c.model=new Model(questions,storage);assert.deepEqual(offers(),first);};
restore();
clock--; assert.deepEqual(offers(),[]);clock++;
for(const mutate of [
  ()=>{c.year='FY2027';}, ()=>{state().mode='training';}, ()=>{state().examSession={status:'RUNNING'};},
  ()=>{c.model.storageWriteBlocked=true;}, ()=>{state().learningEffectiveness.initialHistory='unknown';},
  ()=>{state().learningEffectiveness.questions.J100.reviewBindings.J050.correct.observationNumber++;},
  ()=>{state().questionContentVersions.J051='obsolete';}
]) {
  mutate();assert.deepEqual(offers(),[]);c.year='FY2026';restore();
}
state().reviewAssignments.J050={sourceQuestionId:'J050',reviewQuestionId:'J051',conceptId:questions.J050.category,
  stage:1,dueAt:state().reviewSchedule.J050.dueAt,assignedAt:clock,status:'assigned'};
c.model.refreshEvidenceIntegrity();
assert(!offers().includes('J051'));
restore();
const previous=JSON.stringify(state().reviewSchedule);
for(const [i,id] of first.entries()){
  record(id,null,false);
  assert.equal(state().attempts.at(-1).reviewSourceId,null);
  assert.equal(state().attempts.at(-1).delayedSuccess,false);
  assert.equal(state().reviewSchedule[id].dueAt,clock+interval);
  assert.deepEqual(offers(),first.slice(i+1));
}
clock+=interval-1;assert.equal(c.reviewIds().length,0);
clock++;assert.deepEqual(Array.from(c.reviewIds()),first);
for(const id of first){
  assert.equal(c.reviewMappings.get(id).sourceQuestionId,id);
  record(id,id);
  const item=state().learningEffectiveness.questions[id];
  assert.equal(item.firstAttempt.correct,false);
  assert.equal(item.delayedReview.successes,1);
  assert.equal(state().reviewSchedule[id].stage,1);
  assert.equal(c.model.currentReview(id,id,clock),null);
}
for(const key of sources)assert.deepEqual({...state().reviewSchedule[key]},JSON.parse(previous)[key]);
assert(Model.validateBackupState(state(),questions,examPool));
assert.equal(c.reviewIds().length,0);assert.deepEqual(offers(),[]);
console.log('PASS 166 story, 57 related variants, 3 distinct introductions, 74 assessment-only, timing, provenance, self-review and restore');
// A single unlocked card must not expose the two solution accounts through
// the account selector or raw statement search.
env.window.AppView={navigationPreview:q=>({category:'名前のない振込',question:'振込を確認する。'})};
c.filters={query:'仮受金',account:'',mistakes:'all'};
assert.deepEqual([...c.questionAccounts(questions.J085)],[]);
assert.deepEqual([...c.filteredIds(['J085'])],[]);
c.filters.query='J085';
assert.deepEqual([...c.filteredIds(['J085'])],['J085']);
console.log('PASS review search uses displayed wording, not the answer key');
