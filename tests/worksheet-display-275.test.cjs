'use strict';
// The mobile rules are narrowly keyed to the three-column check sheets.
// Fail on a new match, a changed column or a lost input, including mock forms.
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const env={window:{}};
for(const file of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/view.js']){
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env,{filename:file});
}
const {AppView:view,QuestionData:questions,CurriculumRegistry:registry}=env.window;
a.equal(Object.keys(questions).length,300);
a.equal(registry.active('FY2027'),null);
const pool=registry.active('FY2026').examPool;
a.equal(pool.length,74);
const ids=Array.from({length:17},(_,n)=>'D'+String(n+2).padStart(3,'0'));
const cols=['確認事項','確認する資料','あなたの記入'];
const selected=Object.values(questions).filter(q=>q.type==='worksheet'&&q.table?.columns?.some(c=>cols.includes(c)));
a.deepEqual(selected.map(q=>q.id).sort(),ids);
a.deepEqual(ids.filter(id=>pool.includes(id)),ids.slice(11));
let fields=0;
for(const q of selected){
  a.deepEqual(Array.from(q.table.columns),cols);
  a.equal(q.table.rows.length,q.table.inputCells.length);
  for(const row of q.table.rows) a.equal(row.after,'入力');
  fields+=q.table.inputCells.length;
  for(const mode of ['story','training','review','desk','exam']){
    const actual=view.navigationPreview(q,mode);
    a.equal(actual.question,q.question);
    a.equal(actual.category,q.category);
  }
}
a.equal(fields,38);
console.log('PASS 17 three-column worksheets, 38 fields, original prompts, 11 practice and 6 exam-only');
