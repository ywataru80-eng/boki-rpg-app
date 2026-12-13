'use strict';
// Inputs sent to the independent Python calculation exclude answers and teaching text.
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const canonical = x => x === null || typeof x !== 'object' ? JSON.stringify(x) :
  Array.isArray(x) ? '[' + x.map(canonical).join(',') + ']' :
  '{' + Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',') + '}';
const hash = x => crypto.createHash('sha256').update(canonical(x)).digest('hex');
const CATALOG = 'e963920605b79c84045602cf6853dad7c8b23f008f4b4ca15824d83f887b9644';
const SOURCE = '3ea04cdfd0e00294dee930d93ef6d99ac3bb68a407dc3944e0df46a69b9f759b';
// The same reviewed source must be used after checkout loss or an interrupted pipe.
// A pinned Git blob is available even in a shallow checkout. No Issue text is executed.
const program='scripts/fy2027-derive-cells.py';
const blob='1a6ed0a1924e6affa4154c401ead2a11350e69a0';
const pythonHash='fe089beb1a8353d132bec1f7f52c4a5de4e547827d3b384152c2518a635aa7b7';
function calculationArgs(useBlob=false,exists=fs.existsSync) {
  const fallback=useBlob || !exists(program);
  const bytes=fallback ? cp.execFileSync('git',['cat-file','blob',blob]) : fs.readFileSync(program);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),pythonHash,'calculation source');
  return fallback ? ['-I','-B','-c',bytes.toString('utf8')] : ['-I','-B',program];
}
async function audit(onDerived, useBlob=false) {
  const ctx = vm.createContext({crypto:crypto.webcrypto, console, TextEncoder});
  vm.runInContext('window=globalThis;self=window;',ctx);
  for (const p of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js',
    'data/fy2027-curriculum.js','js/model.js','js/rpg.js','js/engine.js','js/controller.js',
    'js/view.js','js/fy2027-exam-full-draft.js']) vm.runInContext(fs.readFileSync(p,'utf8'),ctx,{filename:p});
  const registry=ctx.CurriculumRegistry;
  const draft=await registry.prepareFY2027FullDraftCatalog();
  const packet=await registry.prepareFY2027AdmissionReview(draft);
  assert.equal(packet.rows.length,342);
  assert.equal(packet.officialApproved,0);
  assert.equal(registry.active('FY2027'), null);
  assert.equal(packet.catalogSha256,CATALOG);
  assert.equal(hash(packet.rows),CATALOG);
  const questions=draft.questions;
  const inputs={};
  for (const id of Object.keys(questions).sort()) {
    const q=questions[id];
    if (!q.answer.cells) continue;
    inputs[id]=Object.fromEntries(['id','type','question','materials','adjustments','table']
      .filter(k=>Object.hasOwn(q,k)).map(k=>[k,q[k]]));
  }
  assert.equal(Object.keys(inputs).length,155);
  assert.equal(hash(inputs),SOURCE);
  const computed=JSON.parse(cp.execFileSync('python3',calculationArgs(useBlob),{
    input:JSON.stringify(inputs),encoding:'utf8',timeout:30000,maxBuffer:8*1024*1024}));
  assert.deepEqual(Object.keys(computed),Object.keys(inputs));
  const results={}, errors={};
  let checked=0, wrong=0, missing=0, balancedWrong=0;
  for (const [id,rec] of Object.entries(computed)) {
    try {
      const q=questions[id];
      assert(rec.computed && rec.formula && rec.terms);
      // Use the learner's actual input path for text equivalence, not a second grading policy.
      const fields=Object.entries(rec.computed).map(([cellId,v])=>({dataset:{cellId},value:String(v)}));
      const view=new ctx.AppView({querySelectorAll:s=>{assert.equal(s,'.table-input');return fields;}});
      const answer=view.readAnswer(q);
      const score=cells=>ctx.GradingEngine.grade(q,{cells});
      assert.equal(hash(Object.keys(answer.cells).sort()),hash(Object.keys(q.answer.cells).sort()));
      assert.equal(score(answer.cells).correct,true,'independent answer rejected');
      assert.equal(score(q.answer.cells).correct,true,'canonical rejected');
      for (const [k,v] of Object.entries(rec.computed)) {
        const mutant={...answer.cells,[k]:typeof v==='number'?v+1:'誤回答'};
        assert.equal(score(mutant).correct,false); wrong++;
        delete mutant[k]; assert.equal(score(mutant).correct,false); missing++;
        checked++;
      }
      if (['trial_balance','correction'].includes(q.type)) {
        const mutant=Object.fromEntries(Object.entries(rec.computed).map(([k,v])=>[k,typeof v==='number'?v+1:v]));
        assert.equal(score(mutant).correct,false); balancedWrong++;
      }
      results[id]=[hash(inputs[id]),hash(rec)];
    } catch (e) { errors[id]=String(e.message).slice(0,120); }
  }
  if (Object.keys(errors).length) throw Error(JSON.stringify({errors,verified:Object.keys(results)}));
  assert.deepEqual([checked,wrong,missing,balancedWrong],[563,563,563,60]);
  assert.equal(registry.officialFY2027Ids().length,0);
  if (onDerived) onDerived(computed);
  return {catalog:CATALOG,input_hash:SOURCE,output_hash:hash(results),results,
    checked,wrong,missing,balancedWrong,officialApproved:0};
}
module.exports={audit,hash,calculationArgs};
if (require.main===module) audit().then(r=>{
  if (process.argv[2]) fs.writeFileSync(process.argv[2],JSON.stringify(r));
  const {results,...counts}=r;
  console.log(JSON.stringify({...counts,questions:Object.keys(results).length}));
}).catch(e=>{console.error(e);process.exitCode=1;});
