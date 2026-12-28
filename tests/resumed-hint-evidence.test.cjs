'use strict';
// Use the real FY2026 model, controller and grader. All writes are in memory.
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const ProgressModel=require('../js/model'),RPGModel=require('../js/rpg'),GradingEngine=require('../js/engine');
const env={window:{ProgressModel,RPGModel,GradingEngine},console};
for(const file of ['data/accounting-domain.js','data/questions.js','js/controller.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env,{filename:file});
const {QuestionData:questions,ExamPoolDefinition:pool,AppController}=env.window;
const copy=x=>JSON.parse(JSON.stringify(x));
const samples={
  J001:{debit:[{account:'現金',amount:3000000}],credit:[{account:'資本金',amount:3000000}]},
  L001:{cells:{r2_balance:358000,r3_balance:331500}}
};
function fixture(id,legacy=false){
  const store={items:{},getItem(k){return this.items[k]??null},setItem(k,v){this.items[k]=v;return true},removeItem(k){delete this.items[k];return true}};
  if(legacy){
    const old={exports:{}};
    const text=require('node:child_process').execFileSync('git',['show','d6da732f57e8a46717f67620b5a2761caa685872:js/model.js'],{encoding:'utf8'});
    vm.runInNewContext(text,{module:old,console});
    const v8=new old.exports(questions,store,'p',pool);
    a(v8.setDraft(id,copy(samples[id])));a.equal(v8.state.learningEvidenceIntegrity.schemaVersion,8);
  }
  const notices=[];
  const c=Object.create(AppController.prototype),status={classList:{add(){},remove(){}},focus(){},textContent:''};
  let answer=copy(samples[id]);
  const boot=(autoStart=true)=>{
    const model=new ProgressModel(questions,store,'p',pool),rpg=new RPGModel(store,'r');
    a(!model.storageWriteBlocked);model.state.mode='training';
    Object.assign(c,{year:'FY2026',questions,ids:Object.keys(questions),model,rpg,reviewMappings:new Map(),
      document:{getElementById:()=>status,createElement:()=>({}),querySelector:()=>null,querySelectorAll:()=>[]},
      view:{readAnswer:()=>copy(answer),result(){},updateRpg(){},renderQuestion(){},show(){},renderHint(){},showNotice(_,option){notices.push(option)}},
      resetCalculator(){},renderModes(){},showMode(){},displayMode(){},updateExamStatus(){}});
    if(autoStart)c.start(id);
  };
  boot();
  return {c,store,boot,status,notices,change(v){answer=copy(v)}};
}
let count=0;
for(const id of Object.keys(samples)){
  for(const stage of [0,1,2])for(const order of ['only','before','after'])for(const fresh of [false,true]){
    const {c,boot,status}=fixture(id);
    if(order==='before')a(c.saveDraft(false));
    for(let i=1;i<=stage;i++)a(c.showHint(i));
    if(order==='after')a(c.saveDraft(false));
    a.equal(c.model.state.attempts.length,0);a.equal(c.rpg.state.xp,0);boot();
    if(stage)a.match(status.textContent,new RegExp('ヒント'+stage));
    if(fresh){c.start(id,{fresh:true});a.equal(status.textContent,'')}
    a.equal(c.learningFlow.hintStage,0);a.equal(c.showHint(2),false);
    if(!fresh&&stage===2){a(c.showHint(1));a(c.saveDraft(false));boot()}
    c.submit();
    const item=c.model.state.attempts.at(-1),want=fresh||!stage?'none':'hint-'+stage;
    a(item?.correct,id);a.equal(item.support,want);
    a.equal(c.model.state.learningEffectiveness.questions[id].firstAttempt.support,want);
    a.equal(c.model.state.drafts[id],undefined);a.equal(c.model.state.attempts.length,1);
    boot();c.submit();a.equal(c.model.state.attempts.at(-1).support,'none');
    a.equal(c.rpg.state.rewardedIds.filter(v=>v===id).length,1);count++;
  }
  const {c,boot,store,status}=fixture(id);a(c.saveDraft(false));
  const draft=copy(c.model.state.drafts[id]);
  const save=store.setItem;store.setItem=()=>false;a(c.showHint(1));a.match(status.textContent,/保存できません/);
  store.setItem=save;a(c.saveDraft(false));boot();
  a.deepEqual(copy(c.model.state.drafts[id]),{...draft,usedHintStage:1});
  a(c.showHint(1));a(c.showHint(2));
  c.start(id==='J001'?'L001':'J001');a(!c.learningFlow.usedHintStage);
  c.start(id);a.equal(c.learningFlow.usedHintStage,2);
  const before=JSON.stringify(store.items);c.model.state.mode='exam';
  a.equal(c.showHint(1),false);a.equal(JSON.stringify(store.items),before);
}
for(const id of Object.keys(samples)){
  const {c,boot,change}=fixture(id);
  const wrong=copy(samples[id]);
  if(id==='L001')wrong.cells.r3_balance+=1;
  else {wrong.debit[0].amount+=1;wrong.credit[0].amount+=1;}
  change(wrong);c.submit();a.equal(c.model.state.attempts.at(-1).correct,false);
  const counts=()=>{
    const [e]=Object.values(c.model.learningEffectivenessForQuestion(id).misconceptionStats);
    return [e.occurrences,e.recoveredCount,e.assistedRecoveredCount,e.pending];
  };
  a.deepEqual(counts(),[1,0,0,true]);boot();change(samples[id]);
  a(c.showHint(1));a(c.saveDraft(false));boot();c.submit();
  a.deepEqual(counts(),[1,0,1,true]);boot();c.submit();a.deepEqual(counts(),[1,1,1,false]);
  const xp=c.rpg.state.xp;boot();a.deepEqual(counts(),[1,1,1,false]);a.equal(c.rpg.state.xp,xp);
}
// Approving a v8 draft and saving an answer are distinct writes.
for (const id of Object.keys(samples)) for (const failedKey of ['p:pending-answer-v1','r',null]) {
  const {c,boot,store,notices}=fixture(id,true);
  a(c.model.isUnverified('drafts',id));a(c.showHint(1));a(c.showHint(2));boot();
  a(c.model.isUnverified('drafts',id));a.equal(c.submit(),false);
  a.equal(notices.at(-1).title,'途中入力の確認');
  const write=store.setItem;
  store.setItem=function(key,value){return key===failedKey?false:write.call(this,key,value)};
  notices.at(-1).onConfirm();store.setItem=write;
  if (failedKey) {
    a.equal(c.model.state.attempts.length,0);a.equal(c.rpg.state.xp,0);
    a.equal(JSON.parse(store.items.p).drafts[id].usedHintStage,2);
    boot();a(!c.model.isUnverified('drafts',id));c.submit();
  }
  a.equal(c.model.state.attempts.length,1);
  a.equal(c.model.state.attempts[0].support,'hint-2');
  a.equal(c.rpg.state.rewardedIds.filter(key=>key===id).length,1);
}
// Resume a new draft of an answered question through the real notice.
for(const [id,mode,next] of [['J001','story','J002'],['L001','training','L002']]){
  const {c,boot,change,notices}=fixture(id);
  const wrong=copy(samples[id]);c.model.state.mode=mode;
  if(id==='L001')wrong.cells.r2_balance-=1;
  else {wrong.debit[0].amount-=1;wrong.credit[0].amount-=1}
  change(wrong);c.submit();a.equal(c.model.state.attempts.at(-1).correct,false);
  a.equal(c.resumeCandidate(mode),next);
  c.start(id,{fresh:true});change(samples[id]);a(c.saveDraft(false));
  a.equal(c.resumeCandidate(mode),id);
  a(c.showHint(1));a(c.showHint(2));boot(false);
  c.model.state.mode=mode;c.offerResume();
  a.equal(notices.at(-1).title,'前回の続き');notices.at(-1).onConfirm();
  a.equal(c.currentId,id);a.equal(c.learningFlow.usedHintStage,2);
  c.submit();a.equal(c.model.state.attempts.at(-1).support,'hint-2');
  a.equal(c.resumeCandidate(mode),next);
  a.equal(c.resumeCandidate('exam'),null);
}
a.equal(count,36);
console.log('PASS resumed hints',count,'save failures, fresh answers, exam isolation and assisted vs unaided recovery');
// Exercise the initial route from a placed learner's profile. The URL parser
// supplies a candidate ID, never permission to turn a mock item into practice.
{
  const opened=[];
  const app=Object.assign(Object.create(AppController.prototype),{
    questions,examPool:pool,year:'FY2026',model:{state:{placement:{},mode:'story'},migrateLegacyPlacement(){}},
    view:{updateRpg(){}},bindEvents(){},populateAccountFilter(){},renderModes(){},hasActiveExamSession(){return false},
    showMode(mode){this.model.state.mode=mode},start(id){opened.push(id)},offerResume(){},
    isExamExpired(){return false},modeIds(){return [pool[0]]}
  });
  a.equal(pool.length,74);
  for(const questionId of pool)for(const mode of [undefined,'story','training','review','desk','invalid']){
    app.init({mode,questionId});a.equal(opened.length,0);
  }
  for(const questionId of ['J001','L001']){app.init({mode:'story',questionId});a.equal(opened.pop(),questionId)}
  app.model.state.examSession={ids:[pool[0]]};
  app.init({mode:'story',questionId:pool[1]});a.equal(opened.length,0);
  app.init({mode:'story',questionId:pool[0]});a.equal(opened.pop(),pool[0]);
  app.init({mode:'training',questionId:'J001'});a.equal(opened.length,0);
  console.log('PASS 444 mock route exclusions, ordinary links, pending mock precedence and membership');
}
