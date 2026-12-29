'use strict';
// Exercise the actual controller and view in memory. No storage, network or UI mocks for grading.
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const env={window:{}};
for(const file of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/controller.js','js/view.js','js/engine.js']){
 const js=fs.readFileSync(file,'utf8');
 vm.runInNewContext(js,env,{filename:file});
}
const {AppController,AppView,QuestionData:q,GradingEngine:engine,CurriculumRegistry:registry}=env.window;
const pool=registry.active('FY2026').examPool;
const review=Object.keys(q).filter(k=>q[k].learningRole==='review'),opened=[];
a.equal(review.length,60);a.equal(pool.length,74);a.equal(registry.active('FY2027'),null);
let assigned=[],checks=0,leak=0,allowed=0,unassigned=0,exam=0;
const app=Object.assign(Object.create(AppController.prototype),{
 questions:q,examPool:pool,year:'FY2026',model:{state:{placement:{},mode:'story'},migrateLegacyPlacement(){}},
 view:{updateRpg(){}},bindEvents(){},populateAccountFilter(){},renderModes(){},hasActiveExamSession(){return false},
 showMode(mode){this.model.state.mode=mode},start(id){opened.push(id)},offerResume(){},
 isExamExpired(){return false},modeIds(){return assigned}
});
function enter(questionId,mode){a.equal(opened.length,0);app.init({mode,questionId});checks++;return opened.pop()}
for(const [n,id] of review.entries()){
 assigned=[];for(const m of [undefined,'story','training','review','desk','invalid'])if(enter(id,m))leak++;
 assigned=[review[(n+1)%review.length]];if(enter(id,'review'))unassigned++;
 assigned=[id];a.equal(enter(id,'review'),id);allowed++;
 for(const other of ['story','training','desk'])a.equal(enter(id,other),undefined);
}
a.equal(leak,0);a.equal(unassigned,0);
// An ordinary source is eligible in review only if it is the assigned ID.
// Otherwise it could bypass the assigned variant and advance its schedule.
const sources=Object.keys(q).filter(id=>!pool.includes(id)&&!review.includes(id));
a.equal(sources.length,166);
for (const id of sources) {
  assigned=[];a.equal(enter(id,'review'),undefined);
  assigned=['L021'];a.equal(enter(id,'review'),undefined);
  assigned=[id];a.equal(enter(id,'review'),id);
  a.equal(enter(id,'story'),id);
}

for(const id of pool)for(const m of [undefined,'story','training','review','desk','invalid']){a.equal(enter(id,m),undefined);exam++}
a.equal(enter('J001','story'),'J001');a.equal(enter('L001','training'),'L001');
app.model.state.examSession={ids:[pool[0]]};assigned=[pool[0]];
a.equal(enter(pool[0],'review'),pool[0]);a.equal(enter(review[0],'review'),undefined);
const cases=[
 ['D003',{insurance_adjustment:32250,debitAccount:'前払保険料'},{debitAccount:'前払費用'}],
 ['D007',{equipment_book_value_after:225600,contraAccount:'減価償却累計額'},{contraAccount:'備品減価償却累計額'}],
 ['D009',{insurance_adjustment:49000,debitAccount:'前払保険料',creditAccount:'保険料'},{debitAccount:'前払費用',creditAccount:'支払保険料'}]];
let accepted=0,wrong=0,drafts=0;
for(const [id,correct,changes] of cases){
  const item=q[id], grade=x=>engine.grade(item,x).correct;
  function read(v,mode='training',draft=false,question=item){
   const inputs=Object.entries(v).map(([cellId,x])=>({dataset:{cellId},value:String(x)}));
   const view=Object.assign(Object.create(AppView.prototype),{
   questionMode:mode,document:{querySelectorAll(sel){a.equal(sel,'.table-input');return inputs}}
  });
  const answer=view.readAnswer(question,{draft});
  const expected=JSON.stringify(Object.fromEntries(inputs.map(i=>[i.dataset.cellId,i.value])));
  a.equal(JSON.stringify(answer.cells),expected);
  const result=draft?answer:view.worksheetAnswerForGrading(question,answer);
  a.equal(JSON.stringify(answer.cells),expected);
  return result;
  }
  a(grade(read(correct)));
  const aliases=Object.entries(changes);
  for(let bits=1;bits<2**aliases.length;bits++){
   const v={...correct,...Object.fromEntries(aliases.filter((_,i)=>bits&(1<<i)))};
   if(grade(read(v)))accepted++;
   const raw=JSON.stringify(Object.fromEntries(Object.entries(v).map(([k,x])=>[k,String(x)])));
   for(const result of [read(v,'story',true),read(v,'exam'),read(v,'review',true),read(v,'training',false,structuredClone(item))]){
    a.equal(JSON.stringify(result.cells),raw);drafts++;
   }
   for(const [key,x] of Object.entries(v))for(let bad of ['',typeof x==='number'?x+1:'仮払金','前受収益',String(x)+'等']){
    a(!grade(read({...v,[key]:bad})));wrong++;
   }
  }
}
a.equal(accepted,5);a.equal(exam,444);a.equal(allowed,60);a.equal(wrong,52);a.equal(drafts,20);
console.log('PASS due review selection and worksheet accounts',{checks,leak,allowed,unassigned,exam,accepted,wrong,drafts});

// Grading uses a copy. Both the structured and fallback explanations see
// the student's original answer, including accepted, noncanonical spellings.
const feedback=require('../js/feedback.js'),explanation=require('../js/explanation-model.js');
let checked=0;
for(const [id,canonical,spellings] of cases){
 const item=q[id],view=Object.assign(Object.create(AppView.prototype),{questionMode:'training'});
 const amount=Object.keys(canonical).find(k=>typeof canonical[k]==='number');
 const accountKeys=Object.keys(spellings);
 function check(values,misses){
  const cells=Object.freeze(Object.fromEntries(Object.entries(values).map(([key,v])=>[key,String(v)])));
  const answer=Object.freeze({cells});
  const score=engine.grade(item,view.worksheetAnswerForGrading(item,answer));
  a.deepEqual(Array.from(score.details.filter(d=>!d.correct),d=>d.cellId).sort(),misses.slice().sort());
  const model=explanation.build(item,answer,score);
  const labels=misses.map(k=>item.table.inputMetadata[k].label).sort();
  for(const list of [feedback.diagnoseWrongAnswer(item,answer,score),model.fallback.diagnostics,model.mistakes]){
   a.equal(list.length,labels.length,id+' '+list.map(m=>m.reason).join(' / '));
   for(const label of labels)a(list.some(m=>m.title.includes(label)),id+' '+label);
   for(const m of list)a(!m.title.includes('訂正仕訳'),id+' '+m.title);
  }
  const retry=AppController.tableRetryDraft(answer,score.details);
  for(const [key,v] of Object.entries(cells))a.equal(retry.cells[key],misses.includes(key)?'':v);
  checked++;
 }
 for(let mask=1;mask<2**accountKeys.length;mask++){
  const selected=Object.fromEntries(accountKeys.filter((_,i)=>mask&(1<<i)).map(k=>[k,spellings[k]]));
  const v={...canonical,...selected};
  check(v,[]);
  for(const bad of [canonical[amount]+1,'',0])check({...v,[amount]:bad},[amount]);
  for(const k of accountKeys){
   check({...v,[k]:'仮払金'},[k]);
   check({...v,[k]:'',[amount]:0},[k,amount]);
  }
 }
 // Legacy callers can lack per-cell grading information.
 const missing=feedback.diagnoseWrongAnswer(item,{cells:{...canonical,[amount]:0}},{correct:false});
 a.equal(missing.length,1);a(missing[0].title.includes(item.table.inputMetadata[amount].label));
}
a.equal(checked,36);
console.log('PASS worksheet diagnosis, original answers and retry cells',{checked});

// The two suggestions and the desk are not explicit "start over" actions.
// Keep a saved answer and its hint history, even if another ID is current.
const node=tag=>({tag,dataset:{},children:[],append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items}});
const buttons=el=>[...(el.tag==='button'?[el]:[]),...el.children.flatMap(buttons)];
const panels={'story-recommendations':node('section'),'training-recommendations':node('section'),'rpg-mission':node('section')};
const saved=Object.freeze({cells:{r2_balance:'1,234',r3_balance:''},usedHintStage:2});
const state={mode:'desk',currentQuestionId:'J001',drafts:{L001:saved}};
const advice=Object.assign(Object.create(AppController.prototype),{
 year:'FY2026',questions:q,document:{getElementById:id=>panels[id],createElement:node},
 model:{state,save(){return true},dueReviewIds(){return []},priorityStudyIds(){return ['L001','L002']},
   studyPriority(){return {tier:5,reasons:[]}},learningMastery(){return {state:'未着手'}}},
 storyIds(){return ['L001','L002']},learningIds(){return ['L001','L002']},rpg:{level:1,role:'経理見習い'},
 start(id,options){a.equal(options.fresh,id!=='L001');if(options.fresh)delete state.drafts[id]}
});
for(const mode of ['story','training']){
 a(advice.renderStudyRecommendations(mode));
 const [resume,first]=buttons(panels[mode+'-recommendations']);
 a.equal(resume.dataset.questionId,'L001');a.notEqual(resume.dataset.startFresh,'true');a.match(resume.textContent,/続き/);
 a.equal(first.dataset.questionId,'L002');a.equal(first.dataset.startFresh,'true');
}
a(advice.renderRpgMission());a.match(buttons(panels['rpg-mission'])[0].textContent,/続き/);
a(advice.startRpgMission('L001'));a(advice.startRpgMission('L002'));
a.equal(state.drafts.L001,saved);a.equal(advice.startRpgMission(pool[0]),false);
console.log('PASS preserve saved answers in both recommendations and the RPG mission');
