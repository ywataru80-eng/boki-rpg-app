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
function fixture(id){
  const store={items:{},getItem(k){return this.items[k]??null},setItem(k,v){this.items[k]=v;return true},removeItem(k){delete this.items[k];return true}};
  const c=Object.create(AppController.prototype),status={classList:{add(){},remove(){}},focus(){},textContent:''};
  let answer=copy(samples[id]);
  const boot=()=>{
    const model=new ProgressModel(questions,store,'p',pool),rpg=new RPGModel(store,'r');
    a(!model.storageWriteBlocked);model.state.mode='training';
    Object.assign(c,{year:'FY2026',questions,ids:Object.keys(questions),model,rpg,reviewMappings:new Map(),
      document:{getElementById:()=>status,createElement:()=>({}),querySelector:()=>null,querySelectorAll:()=>[]},
      view:{readAnswer:()=>copy(answer),result(){},updateRpg(){},renderQuestion(){},show(){},renderHint(){},showNotice(){}},
      resetCalculator(){},renderModes(){},showMode(){},displayMode(){},updateExamStatus(){}});
    c.start(id);
  };
  boot();
  return {c,store,boot,status,change(v){answer=copy(v)}};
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
a.equal(count,36);
console.log('PASS resumed hints',count,'save failures, fresh answers, exam isolation and assisted vs unaided recovery');
