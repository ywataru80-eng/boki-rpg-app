'use strict';
// Exercise FY2026 through the same inputs as a learner. The solver receives
// only printed material, never answer keys or authored explanations.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), cp = require('node:child_process');
const env = { window:{} };
for (const file of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/view.js','js/engine.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'), env, {filename:file});
const {AppView:View,QuestionData:bank,CurriculumRegistry:registry,GradingEngine:engine} = env.window;
const catalog = registry.active('FY2026'), before = JSON.stringify(bank);
const practice = Object.values(bank).filter(q => !catalog.examPool.includes(q.id));
const tables = practice.filter(q => q.table);
assert.equal(Object.keys(bank).length,300);
assert.equal(practice.length,226);
assert.equal(tables.length,96);
const facts = Object.fromEntries(tables.map(({id,type,question,materials,adjustments,table:{rows,inputCells}}) =>
  [id,{id,type,question,materials,adjustments,table:{rows,inputCells}}]));
const solved = JSON.parse(cp.execFileSync('python3',['-I','-B','scripts/fy2027-derive-cells.py'],{input:JSON.stringify(facts),encoding:'utf8'}));

function element() {
  return {textContent:'',children:[],append(...items){this.children.push(...items);},
    replaceChildren(...items){this.children=items;},remove(){this.removed=true;}};
}
function harness(q, mode) {
  const nodes = {};
  const node = id => nodes[id] ??= element();
  const view = new View({createElement:element, getElementById:node, querySelector:()=>null});
  const stop = new Error('before the form');
  view.renderMaterials = () => {throw stop;};
  assert.throws(() => view.renderQuestion(q,{},mode),e=>e===stop);
  return {view,node};
}
let cells = 0, wrong = 0, balanced = 0, blanks = 0, cleanups = 0;
for (const q of Object.values(bank)) {
  const {id} = q;
  for (const mode of ['story','training','review','desk']) {
    const {view,node} = harness(q,mode);
    assert.equal(Boolean(view.practiceHint),!catalog.examPool.includes(id),id + mode);
    if (!tables.includes(q)) continue;
    assert.equal(node('q-text').textContent,q.question);
    if (mode==='story' && id!=='E013' && id!=='L029') assert.equal(node('q-context').textContent,q.story);
    view.renderHint(1,'fallback');
    assert(!view.practiceCalculation);
    const first = node('hint-text').textContent;
    view.renderHint(2,'fallback');
    const optional = view.practiceCalculation;
    const hints=[first,node('hint-text').textContent,optional.children[1].textContent];
    assert.equal(new Set(hints).size,3,id);
    for (const hint of hints) {
      assert(hint.length>=16 && !hint.includes('fallback'),id + hint);
      for (const amount of Object.values(solved[id].computed).filter(n=>typeof n==='number' && n>=1000))
        assert(!hint.includes(amount.toLocaleString('ja-JP')+'円'),id+' leaked answer');
    }
    view.resetLearningSurfaces();
    assert(optional.removed && !view.practiceHint && !view.practiceCalculation);
    cleanups++;
  }
  assert.equal(harness(q,'exam').view.practiceHint,null);
  assert.equal(harness({...q},'training').view.practiceHint,null);
  if (!tables.includes(q)) continue;
  const {view,node} = harness(q,'training');
  const expected = solved[id].computed;
  const read = values => {
    view.document.querySelectorAll = selector => {
      assert.equal(selector,'.table-input');
      return Object.entries(values).map(([cellId,value])=>({dataset:{cellId},value:String(value)}));
    };
    return view.readAnswer(q);
  };
  assert(engine.grade(q,read(expected)).correct,id);
  const reason=view.practiceHint.reason;
  assert(reason.length>20,id);
  for (const n of Object.values(expected).filter(v=>Number.isInteger(v)&&v>=1000))
    assert(reason.includes(n.toLocaleString('ja-JP')),id+' reason '+n);
  function reject(values) {
    const answer=read(values), score=engine.grade(q,answer);
    assert(!score.correct,id+' accepted '+JSON.stringify(values));
    view.renderErrorSummary(q,score,answer);
    const advice=node('result-error-summary').children.find(el=>el.className==='practice-review')?.textContent;
    assert(advice?.length>=10 && !/undefined|NaN|null/.test(advice),id+' '+advice);
    return advice;
  }
  for (const [key,n] of Object.entries(expected)) {
    cells++;
    const note=reject({...expected,[key]:''}); blanks++;
    if (id!=='E013' && id!=='L029') assert.match(note,/空欄/);
    reject({...expected,[key]:typeof n==='number'?n+1:'誤記入'}); wrong++;
  }
  if (q.type==='correction') {
    reject({...expected,debitAmount:expected.debitAmount+1,creditAmount:expected.creditAmount+1});
    reject({...expected,debitAccount:expected.creditAccount,creditAccount:expected.debitAccount});
    balanced+=2;
  }
  if (q.type==='trial_balance') {
    assert.match(reject({total_debit:expected.total_debit-1,total_credit:expected.total_credit-1}),/同額/);
    const first=q.table.rows[0];
    assert(reject({...expected,total_debit:expected.total_debit-first.debit}).includes(first.account));
    balanced++;
  }
  if (q.type==='financial_statement') {
    const assets = q.table.rows.filter(r=>r.section==='資産');
    const other = q.table.rows.filter(r=>['負債','純資産'].includes(r.section));
    const left = reject({...expected,assetsTotal:expected.assetsTotal-1});
    const right = reject({...expected,liabilitiesEquityTotal:expected.liabilitiesEquityTotal-1});
    assert(left.includes(assets.length+'項目'),id+left);
    for (const row of assets) assert(left.includes(row.account),id+left);
    for (const row of other) assert(right.includes(row.account),id+right);
    view.renderHint(1,'fallback');
    view.renderHint(2,'fallback');
    const copy = left + right + node('hint-text').textContent + reason;
    const all = new Set(tables.filter(t=>t.type===q.type).flatMap(t=>t.table.rows.map(r=>r.account)));
    for (const account of all) {
      if (!q.table.rows.some(r=>r.account===account)) assert(!copy.includes(account.replace('（純額）','')),id+account);
    }
    reject(Object.fromEntries(Object.entries(expected).map(([key,n])=>[key,n+1]))); balanced++;
  }
  if (id==='D001') {
    reject({...expected,plDebit_9:expected.plDebit_9+1,plDebit_13:expected.plDebit_13-1,
      bsDebit_10:expected.bsDebit_10-1,bsCredit_13:expected.bsCredit_13-1,
      adjDebit_10:expected.adjDebit_10-1,adjCredit_9:expected.adjCredit_9-1}); balanced++;
  }
  if (id==='L021') {
    const advice = new Set([574500,348500,56500,518000,461501].map(n=>reject({...expected,r3_balance:n})));
    assert.equal(advice.size,5);
  }
  if (q.category==='商品有高帳' || q.category==='固定資産台帳') {
    const panel=element();
    view.renderKnowledgeLinks=()=>{};
    view.appendAuthoredExplanation(q,panel);
    const copy=panel.children.flatMap(el=>el.children).map(el=>el.textContent).join('');
    assert(!copy.includes('単価内訳円') && !copy.includes('使用月数を掛けて当期減価償却費'));
    if (q.explanation.includes('使用月数を掛けて当期減価償却費')) assert(copy.includes('12で割り'));
  }
}
assert.deepEqual([cells,wrong,blanks,balanced,cleanups],[258,258,258,65,384]);
assert.equal(registry.active('FY2027'),null);
assert.equal(JSON.stringify(bank),before);
console.log('PASS FY2026 226 practice, 96 tables, 4 modes, exam and foreign copies excluded', {cells,wrong,blanks,balanced,cleanups});
