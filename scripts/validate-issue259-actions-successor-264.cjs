'use strict';
// Release264. Only the receipt workflow, replay, tests and normal version metadata change.
// No curriculum activation, answer edits or changes to the Issue 266 controller.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='f6d6e661c06dd33021c3f0cc48e75a4fea6b9b87', GEN='reports/auto-gate/audit-locks/phase-b-generation-228.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "31b98c3751d494b6b21783a51d62a7dbda91f7a88346a9469bf8f652ed6b43c6",
  ".github/workflows/question-quality-ledger-audit.yml": "31582dfaf67db915e7a91f75152ccef34ae8e43183b35076e6baac6c5abf6e60",
  "form-a.html": "321ac6fbfa54d1b9d53021b44127e11c34f197978aa8daeb941075992647e5df",
  "index.html": "222e7620dad8553d0d04852139a7ff89df08efbf9c751c1602d9650bda169627",
  "pwa-release-manifest.json": "b6cdd36f28529fa89747fcd8244f5c7cea2c9c29d4ca11a87af946ae3643534b",
  "scripts/issue259/control.py": "b983fc7b26893354a3c20ac06b5b8fe63d5131607e53da0bb4a8eba56be8edc5",
  "scripts/issue259/derive.py": "ba3e9fea658fedb8217f14e2bbb5e0ee61e356b598209a449b604b428f2121df",
  "scripts/issue259/evidence.json": "de4cda8f7c96d05421899b39468cc05f31b12ae9b5e7b806f026d24b36b99664",
  "scripts/issue259/github.cjs": "80b93f951e6814a42af65666e95dcd943ae14a18c67ae4a0982ab1c10a3283b2",
  "scripts/issue259/replay.py": "6c3b7eca4a495290228a9d717d2da92aa9631e1f8bcf267d32ba90a9dd69df71",
  "scripts/issue259/worker.cjs": "b7097996969a5463a04c01289096a0651af098f9be12f9bd489bd1e108d90956",
  "service-worker.js": "7082d3518e36da5de1387a276ebbc9e2ca33d883c2c17fccd1d09a874138d4ee",
  "tests/audit-matrix.test.js": "8bde65ca90e04bfd87e1e3d468ae63be28f8817636ed505bdd75d5fa3bda5b02",
  "tests/editorial-review-230.test.js": "3f8b514a287ed03e22625aed61171b9d24b9af6eefa6433a5c13a755987f6297",
  "tests/editorial-review-232.test.js": "e7e02bab1cb0da285c797913eed8a42d1a44499516cf147328929cada4391871",
  "tests/editorial-review-233.test.js": "339399036b231b365fa5495d6e581158f1e78df0e4eaaea57c37859b811cf177",
  "tests/editorial-review-234.test.js": "0c5706e6ac1d61f423c3659f1213ad4a8415dba5db862306d29531f6f117d281",
  "tests/issue161-inventory.test.js": "4dedd222207d62f4c4125dffa239ba20bdb5192838805a4f6c385d688b9bfd60",
  "tests/issue259-actions.test.cjs": "d459264a081462238dc8f8d9ebbd3e7a9a5fef13bd56f824747c221f4d301512",
  "tests/issue259-journey.py": "ef1cc768d00beb2ab68586aec5d0803d6daa7c60f1643cf9d617ccbf64a10187",
  "tests/l039-explanation.test.js": "837c4bc9342dce3b8ecdfef8ab567e5fb5cee62ee8ca850a0cc647b52acffa54",
  "tests/ledger-opening-migration.test.js": "0e59e9a766eea525794bd0a282d77d6243bf19aec934a415f1d510bacbe656c2",
  "tests/user-facing-copy-contract.test.js": "baa4ccd82260cf26da46fb04d97f84fa25156019262ecd6a0f546b004eef3953"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-actions-successor-264.cjs'].sort(),'exact Release264 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['js/controller.js','js/view.js','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-choices-successor-263.cjs','reports/auto-gate/audit-locks/phase-b-generation-227.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261217-264');assert.equal(m.previousRelease,'20261215-263');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,228);assert.equal(g.predecessor.generation,227);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE264_GEN228_JOURNAL_REPLAY_PASS');
