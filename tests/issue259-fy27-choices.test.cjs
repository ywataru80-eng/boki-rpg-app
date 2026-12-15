'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const repo = process.argv[2] || process.cwd();
const ctx = vm.createContext({ console, TextEncoder, crypto:webcrypto });
vm.runInContext('window=globalThis',ctx);
for (const file of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/engine.js','js/controller.js','js/view.js']) {
  vm.runInContext(fs.readFileSync(path.join(repo,file),'utf8'),ctx,{filename:file});
}

(async () => {
  const { CurriculumRegistry:registry, AppController:controller, AppView, GradingEngine } = ctx;
  const future = await registry.prepareFY2027FullDraftCatalog();
  const current = registry.active('FY2026');
  const paper = name => name === '受取手形' || name === '支払手形';
  const view = AppView.prototype;
  const affected = new Set(), counts = {journal:0,table:0};
  let controls = 0;
  for (const q of Object.values(future.questions)) {
    const exam = future.mockCandidates.includes(q.id);
    const mode = exam ? 'exam' : 'story';
    const check = (choices, expected, previous) => {
      controls++;
      assert.equal(choices.length,5,q.id);
      assert.equal(new Set(choices).size,5,q.id);
      assert(choices.every(Boolean),q.id);
      if (choices.some(paper)) affected.add(q.id);
      for (const name of expected) assert(choices.includes(name),q.id+' '+name);
      // A different option order must never invalidate a saved in-scope choice.
      for (const name of previous) if (!paper(name)) assert(choices.includes(name),q.id+' lost '+name);
    };
    // A copied question has no registry membership. Its ID alone, including
    // the IDs shared between years, must not select a new option policy.
    const copy = {...q};
    assert(registry.navigationFor(q));
    assert.equal(registry.navigationFor(copy),null);
    if (q.type === 'journal') {
      counts.journal++;
      const all = [...q.answer.debit, ...q.answer.credit].map(line=>line.account);
      for (const side of ['debit','credit']) {
        const names = q.answer[side].map(line=>line.account);
        for (const name of names) {
          const pool = item => view.journalRowChoices(item,side,exam ? undefined : name,mode);
          check(pool(q),exam ? all : names,pool(copy));
          assert.deepEqual(pool(q),pool(q));
          if (!exam) for (const other of ['training','review']) {
            assert.deepEqual(view.journalRowChoices(q,side,name,other),pool(q));
          }
        }
      }
    } else if (q.type === 'correction' || q.format === 'journal-book') {
      const accounts = Object.entries(q.answer.cells).filter(([id])=>id.endsWith('Account')).map(([,name])=>name);
      if (!accounts.length) continue;
      counts.table++;
      for (const name of accounts) {
        const pool = item => controller.accountChoices(item,name,q.type === 'correction' ? 'story' : mode);
        check(pool(q),exam && q.format === 'journal-book' ? accounts : [name],pool(copy));
      }
    } else continue;
    assert(GradingEngine.grade(q,q.answer).correct,q.id);
  }
  assert.deepEqual(counts,{journal:187,table:22});
  assert.deepEqual([...affected],[]);
  assert(controller.accountChoices(current.questions.J004,'売掛金').includes('受取手形'));
  assert(controller.accountChoices(current.questions.E002,'買掛金').includes('支払手形'));
  assert.equal(registry.active('FY2027'),null);
  assert.equal(registry.officialFY2027Ids().length,0);
  console.log(JSON.stringify({fy2027Choices:counts,controls,affected:affected.size,approved:0}));
})().catch(error=>{ console.error(error); process.exitCode=1; });
