'use strict';
// REG-EXAM-1220-03. Simulate faults around a FY2026 exam
// commit. Storage, clock, question order and presentation use test doubles.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
let now;
const w = vm.createContext({console, Date:class extends Date {static now(){return now;}}});
vm.runInContext('window=globalThis; self=window;',w);
for (const file of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js',
  'data/fy2027-curriculum.js','js/model.js','js/rpg.js','js/engine.js','js/feedback.js',
  'js/explanation-formulas.js','js/explanation-model.js','js/view.js','js/controller.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),w,{filename:file});
const {ProgressModel, RPGModel, AppController, AppView, QuestionData:q, ExamPoolDefinition:pool} = w;
const ids=Array.from(pool).slice(0,15);
assert.deepEqual(ids.slice(0,2),['J128','J129']);
const right={debit:[{account:'給料',amount:440000}],credit:[
  {account:'所得税預り金',amount:20000},{account:'社会保険料預り金',amount:50000},
  {account:'普通預金',amount:440000-20000-50000}]};
// Both sides balance, but the remittance of withheld tax is not a new expense.
const wrong={debit:[{account:'給料',amount:40000}],credit:[{account:'普通預金',amount:40000}]};
class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.classList={add(){},remove(){}};}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(){}
  focus(){}
}
function fixture(store) {
  const elements=new Map();
  const document={body:new Element('body'),querySelector:()=>null,createElement:tag=>new Element(tag),
    getElementById(id){if(!elements.has(id)) elements.set(id,new Element('div'));return elements.get(id);}};
  const view=new AppView(document);
  Object.assign(view,{setAnswerMode(){},showNotice(){},show(){},renderQuestion(){},renderAchievement(){},
    readAnswer(question){assert(ids.slice(0,2).includes(question.id));return question.id===ids[0]?right:wrong;},
    answerReviewBlock:()=>new Element('section'),renderExamReviewExplanation:()=>new Element('section'),renderAccountNature(){}});
  const model=new ProgressModel(q,store,'p',pool),rpg=new RPGModel(store,'r');
  return Object.assign(Object.create(AppController.prototype),{model,rpg,questions:q,document,view,
    year:'FY2026',examTimerId:null,buildExamIds:()=>ids.slice(),resetCalculator(){}});
}
function verifyReview(c) {
  const s=c.model.state, review=s.lastExamReview;
  assert.equal(s.examSession,null);
  assert.equal(s.examAttempt,1);
  assert.equal(s.examHistory.length,1);
  for(const summary of [s.examHistory[0],review]){
    assert.equal(summary.points,9);
    assert.equal(summary.unansweredCount,13);
    assert.equal(summary.passed,false);
  }
  assert.equal(review.items.length,15);
  assert.equal(review.items[0].correct,true);
  assert.equal(review.items[1].correct,false);
  assert.deepEqual(structuredClone(review.items[1].answer),wrong);
  assert.deepEqual(Array.from(s.incorrectIds),[ids[1]]);
  assert.deepEqual(Array.from(c.rpg.state.rewardedIds),[ids[0]]);
  assert.equal(c.rpg.state.xp,20*q[ids[0]].difficulty);
  assert.equal(c.rpg.state.totalTransactionAmount,440000);
  assert(ProgressModel.validateBackupState(s,q,pool));
  assert(RPGModel.validateBackupState(c.rpg.state));
  const diagnostics=[], render=c.view.renderDiagnostics.bind(c.view);
  c.view.renderDiagnostics=(question,answer,score)=>{
    diagnostics.push(question.id);return render(question,answer,score);
  };
  c.view.examResult(review,q,s.examHistory);
  const rows=c.document.getElementById('explanation').children.filter(e=>e.tagName==='details');
  assert.equal(rows.length,15);
  assert.deepEqual(diagnostics,[ids[1]]);
  for(let i=2;i<15;i++){
    assert.equal(review.items[i].answer,null);
    assert.equal(s.mistakeCounts[ids[i]]||0,0);
    assert(!s.answeredIds.includes(ids[i]));
    assert(rows[i].children[0].textContent.includes('未回答'));
  }
}
for(const mode of ['acknowledgement','rollback','unreadable','render']) {
  now=100000;
  const data=new Map(),pending='p:pending-answer-v1';
  let armed=false,cut=false;
  const store={
    getItem(k){
      if(cut&&armed&&mode==='unreadable'&&k==='p') throw Error('ambiguous commit');
      return data.get(k)??null;
    },
    setItem(k,v){data.set(k,v);return true;},
    removeItem(k){
      if(!cut&&armed&&k===pending&&mode==='rollback'){
        cut=true;throw Error('storage commit failed before removal');
      }
      data.delete(k);
      if(armed&&k===pending&&['acknowledgement','unreadable'].includes(mode)){
        cut=true;throw Error('receipt lost after storage commit');
      }
      return true;
    }
  };
  const a=fixture(store);
  assert(a.model.save());a.rpg.save();
  const session=a.ensureExamSession(now);
  assert(session);
  a.start(ids[0]);a.submit();a.submit();
  assert.equal(session.scores[ids[0]].correct,true);
  assert.equal(session.scores[ids[1]].correct,false);
  assert.equal(a.unansweredExamIds().length,13);
  assert.equal(a.rpg.state.xp,0);
  assert.equal(a.model.state.examHistory.length,0);
  now=session.endAt;
  armed=true;
  if(mode==='render'){
    a.view.examResult=()=>{cut=true;throw Error('result not displayed');};
    assert.throws(()=>a.finishExam(true,now),/result not displayed/);
  }else if(mode==='acknowledgement'){
    assert.equal(a.finishExam(true,now),true);
    assert.equal(a.model.state.examHistory.length,1);
    assert(a.model.save());
  }else{
    assert.equal(a.finishExam(true,now),false);
    if(mode==='unreadable'){
      assert.equal(a.model.storageWriteBlocked,true);
      assert.equal(a.model.save(),false);
      assert.equal(a.rpg.save(),false);
    }else{
      assert.equal(JSON.parse(data.get('p')).examHistory.length,0);
      assert.equal(JSON.parse(data.get('r')).xp,0);
      assert(!data.has(pending));
      assert.equal(a.finishExam(true,now),true);
    }
  }
  assert(cut);
  armed=false;
  assert(!data.has(pending));
  const committed=JSON.stringify(Array.from(data));
  assert.equal(JSON.parse(data.get('p')).examHistory.length,1);
  const b=fixture(store);
  verifyReview(b);
  assert.equal(b.finishExam(true,now+1),false);
  b.updateExamStatus(now+2);
  assert.equal(b.finishExam(false,now+3,true),false);
  assert.equal(JSON.stringify(Array.from(data)),committed);
  verifyReview(fixture(store));
  console.log('REG-EXAM-1220-03 PASS',mode,'9 points, 13 unanswered, 1 diagnosis, 1 history, 1 reward');
}
