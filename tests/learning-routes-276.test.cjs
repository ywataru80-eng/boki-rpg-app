'use strict';
const a = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const env = {window:{}};
for (const file of ['data/accounting-domain.js','data/questions.js','js/model.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env,{filename:file});
const {ProgressModel:Model, QuestionData:questions, ExamPoolDefinition:pool} = env.window;
const storage = {getItem:()=>null,setItem:()=>true};
const m = new Model(questions,storage);
a.equal(pool.length,74);
const now = 1900000000000;
for (const id of [...pool,'L001']) m.state.reviewSchedule[id] = {stage:0,dueAt:now};
const before = JSON.stringify(m.state);
a.equal(m.dueReviewIds(now-1).length,0);
a.equal(m.dueReviewIds(now).length,75, 'preserve raw legacy schedules');
a.deepEqual(Array.from(m.dueReviewIds(now,{studyOnly:true})),['L001']);
a.equal(m.learningContinuity(now).dueReviewCount,1);
a.equal(JSON.stringify(m.state),before);
for (const id of pool) {
  a.equal(m.reviewEligible(id),false);
  a.equal(m.currentReview(id,id,now),null);
}
const row = m.assignReview('L001','L021',now);
a.ok(row);
a.equal(m.currentReview('L001','L021',now-1),null);
a.equal(m.currentReview('L001','L021',now),row);
for (const delta of [{stage:1},{dueAt:now-1},{sourceQuestionId:'L002'},{conceptId:''},{status:'completed'},
  {reviewQuestionId:'D013'},{reviewQuestionId:'L022'}]) {
  m.state.reviewAssignments.L001 = {...row,...delta};
  a.equal(m.currentReview('L001','L021',now),null);
}
const q = {};
for (const type of ['ledger','worksheet','financial_statement','comprehensive'])
  for (let i=0;i<3;i++) q[type+i] = {type,category:type,variantGroup:i===0?'A':'B'};
const g = new Model(q,storage);
g.state.answeredIds = Object.keys(q);
g.state.correctIds = [...Object.keys(q),'ledger1'];
g.state.examHistory = [{points:70,setSignature:'a'},{points:100,setSignature:'a'},{points:69,setSignature:'b'}];
const report = (rate=.7) => {
  const prior = JSON.stringify(g.state);
  const result = g.completionProgress({skillMastery:()=>rate});
  a.equal(JSON.stringify(g.state),prior);
  return result;
};
a.equal(report().examSets,1);
a.equal(report().verified,false);
g.state.examHistory[2].points=70;
a.equal(report().verified,true);
a.equal(report(.6999).verified,false);
a.equal(report(.6999).skills[0].percent,69);
a.equal(report().practical[0].count,3);
q.ledger0.variantGroup='B';
a.equal(report().practical[0].structures,1);
a.equal(report().verified,false);
q.ledger0.variantGroup='A';
g.state.correctIds=g.state.correctIds.filter(id=>id!=='ledger2');
a.equal(report().verified,false);
console.log('PASS 74 timed items isolated, due boundary and assignment, unique sets, skills and practical breadth');
