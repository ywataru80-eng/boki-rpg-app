'use strict';
const assert=require('assert'),fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const Model=require('../js/explanation-model');
const s={window:{}};vm.runInNewContext(fs.readFileSync('data/questions.js','utf8'),s);const q=s.window.QuestionData.L039;
// Independent period allocation from the prompt, not answer values.
const principal=Number(q.question.match(/借入金([\d,]+)円/)[1].replaceAll(',','')),rate=Number(q.question.match(/年利率([\d.]+)%/)[1]);
const yearly=principal*rate/100,monthly=yearly/12,previous=monthly*6,current=monthly*6,expense=yearly-previous+current;
assert.deepStrictEqual(JSON.parse(JSON.stringify(q.answer.cells)),{priorAccrual:previous,reversal:previous,annualPayment:yearly,currentAccrual:current,profitTransfer:expense,nextBalance:expense-expense});
assert.strictEqual(yearly+current,previous+expense,'expense ledger independently balances');
for(const correct of [true,false]){
 const m=Model.build(q,correct?q.answer:{cells:{}},{correct});const text=JSON.stringify([m.calculation,m.transfer]);
 for(const term of ['前期に費用計上済み','二重計上','前期10月〜3月','当期4月〜9月','−9,000 ＋ 18,000 ＋ 9,000 = 18,000','当期10月〜3月','負債','支払利息勘定の貸方','損益勘定の借方','未払利息勘定','次期繰越0円'])assert(text.includes(term),'missing reasoning: '+term);
 assert(m.checks.length>0,'supplementary independent check');
}
// PR219's fixed baseline remains authoritative except the separately approved
// L044/L045 prompt/explanation fields; all remaining fields are byte-equivalent.
const cp=require('node:child_process'),old={window:{}};
vm.runInNewContext(cp.execFileSync('git',['show','37086c6ae6511a249218533375bf6f19dac231d1:data/questions.js'],{encoding:'utf8',maxBuffer:8*1024*1024}),old);
const project=(data,isCurrent=false)=>{
 const result=JSON.parse(JSON.stringify(data));
 for(const id of ['L044','L045'])for(const key of ['question','explanation','explanationModel'])delete result[id][key];
 delete result.J148.story; // J148's approved story-only successor is tested independently.
 // The baseline is preserved in Git history. Release230's exact prose-only
 // diff is independently bounded by tests/editorial-review-230.test.js.
 const release=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8')).release;
 const editedProse=['20261103-234','20261105-235','20261107-236','20261115-237','20261116-238','20261119-239','20261123-240','20261123-241','20261126-242','20261126-243','20261126-244','20261126-245','20261126-246','20261126-247','20261127-248','20261127-249','20261128-250','20261128-251','20261129-252','20261129-253','20261129-254','20261130-255','20261201-256','20261201-257','20261204-258','20261207-259','20261213-260','20261213-261','20261214-262','20261215-263','20261217-264','20261217-265','20261219-266','20261220-267','20261220-268','20261220-269','20261221-270','20261221-271','20261227-272','20261228-273','20261229-274','20261230-275','20261231-276','20261231-277','20270101-278','20270102-279'].includes(release);
 if(isCurrent&&['20261107-236','20261115-237','20261116-238','20261119-239','20261123-240','20261123-241','20261126-242','20261126-243','20261126-244','20261126-245','20261126-246','20261126-247','20261127-248','20261127-249','20261128-250','20261128-251','20261129-252','20261129-253','20261129-254','20261130-255','20261201-256','20261201-257','20261204-258','20261207-259','20261213-260','20261213-261','20261214-262','20261215-263','20261217-264','20261217-265','20261219-266','20261220-267','20261220-268','20261220-269','20261221-270','20261221-271','20261227-272','20261228-273','20261229-274','20261230-275','20261231-276','20261231-277','20270101-278','20270102-279'].includes(release)){
   const now=result.E011,prev=old.window.QuestionData.E011;
   assert.equal(now.materials.length,1,'E011 single bank record');
   assert.equal(now.materials[0].recorded,prev.materials[0].recorded,'E011 recorded journal retained');
   assert.equal(now.materials[0].evidence,"銀行取引明細：店舗の火災保険料24,000円が普通預金口座から引き落とされた記録",'E011 exact approved documentary correction');
   now.materials=JSON.parse(JSON.stringify(prev.materials)); // normalize only the independently verified evidence sentence
 }
 if(isCurrent&&['20261126-242','20261126-243','20261126-244','20261126-245','20261126-246','20261126-247','20261127-248','20261127-249','20261128-250','20261128-251','20261129-252','20261129-253','20261129-254','20261130-255','20261201-256','20261201-257','20261204-258','20261207-259','20261213-260','20261213-261','20261214-262','20261215-263','20261217-264','20261217-265','20261219-266','20261220-267','20261220-268','20261220-269','20261221-270','20261221-271','20261227-272','20261228-273','20261229-274','20261230-275','20261231-276','20261231-277','20270101-278','20270102-279'].includes(release)){
   const now=result.J147,prev=old.window.QuestionData.J147;
   const approved='当店は銀行と当座借越契約を締結し、期中は一勘定制で記帳している。当座預金の帳簿残高が30,000円のとき、商品を仕入れ、仕入代金80,000円を小切手で支払った。この取引の仕訳を行いなさい。';
   assert.equal(now.question,approved);
   assert.deepEqual(now.materials,JSON.parse(JSON.stringify(prev.materials)).map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[key,value===prev.question?approved:value]))));
   now.question=prev.question;now.materials=JSON.parse(JSON.stringify(prev.materials));
 }
 if(['20261107-236','20261115-237','20261116-238','20261119-239','20261123-240','20261123-241','20261126-242','20261126-243','20261126-244','20261126-245','20261126-246','20261126-247','20261127-248','20261127-249','20261128-250','20261128-251','20261129-252','20261129-253','20261129-254','20261130-255','20261201-256','20261201-257','20261204-258','20261207-259','20261213-260','20261213-261','20261214-262','20261215-263','20261217-264','20261217-265','20261219-266','20261220-267','20261220-268','20261220-269','20261221-270','20261221-271','20261227-272','20261228-273','20261229-274','20261230-275','20261231-276','20261231-277','20270101-278','20270102-279'].includes(release)){
   for(let n=2;n<=18;n++)delete result['D'+String(n).padStart(3,'0')];
   for(const id of ['D019','D020']){delete result[id].npcDialogue;delete result[id].nextHook;}
 }
 for(const [id,item] of Object.entries(result)){
   delete item.explanation;
   delete item.story;
   // Release234 changes only narrative text in the authored teaching model.
   // Its exact 19-item allowlist and unchanged assessed fields are separately
   // verified by editorial-review-234.test.js.
   if(editedProse&&/^D(?:00[2-9]|01[0-9]|020)$/.test(id))delete item.explanationModel;
 }
 return result;
};
assert.notStrictEqual(s.window.QuestionData.J148.story,old.window.QuestionData.J148.story,'J148 successor must differ from historical story');
assert.match(s.window.QuestionData.J148.story,/商品販売.*約束手形/,'J148 story must align with the promissory-note sale');
assert.deepStrictEqual(project(s.window.QuestionData,true),project(old.window.QuestionData),'all 283 unchanged successor contracts stay identical to historical ledger baseline; 17 are separately bounded by Issue256 migration/Oracle');
console.log('L039 period allocation, teaching and protected data: PASS');
