'use strict';
// Release265. Only the receipt workflow, replay, tests and normal version metadata change.
// No curriculum activation, answer edits or changes to the Issue 266 controller.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='3f2b53d69e184538f86f7c026f64a4b6812f7fd5', GEN='reports/auto-gate/audit-locks/phase-b-generation-229.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "68b9c50a3151e81e7b57a604211b5de831a8991976daebf3a669a4312d335e39",
  ".github/workflows/question-quality-ledger-audit.yml": "80cdb31e2e7cab45f4628377bc6aace3995e1423dabefebc6e5a178a89cf51c8",
  "form-a.html": "745a36da5a6b96468b7b45c5e0c3e7836677bfe7c0a13acaa2068b4f020034a8",
  "index.html": "f09efcf17209b8645946c37c86dbc6f14895878c21c922cbf9e0ad8522b56949",
  "pwa-release-manifest.json": "2e5e053523a09a63cab4829d8dda8a0d5b01d9c39d99e10c1b8a6db746892ec3",
  "scripts/issue259/github.cjs": "98e1cc881bcffbd80aad94f8cc12cf6be0da7056b57723cd71a43f28f1394eb0",
  "scripts/issue259/worker.cjs": "6debd4105806f57e8710154daf8742ea7d529ccf9e7bbbe3b63fc67b0f2d0a99",
  "service-worker.js": "4a04ecdc881a73da9f690b8fd4e1c553b0e447bcbe05936263d798b652c562cc",
  "tests/audit-matrix.test.js": "309d016b7901cecc8411dff810d75b133dbcedfab7dbc011d838ab2a3113e006",
  "tests/editorial-review-230.test.js": "5bde1ba20f29b52031dbd61bf5d15b99ea4b2aea4aa5bf9e669f867305d9ed52",
  "tests/editorial-review-232.test.js": "9400d1358e510328d668653f353eea94f2ae95e75468731c939edbcb2e0ac6e6",
  "tests/editorial-review-233.test.js": "6cee89723d9a96a007cf6ba45e6a7134d174f4738177daf3560a6e35f4355712",
  "tests/editorial-review-234.test.js": "b4a5896c83c8c081371685c9f88d3f5e937f86b1e2f752d10899953c8b1f34d0",
  "tests/issue161-inventory.test.js": "cb68c745cadcbab26b00c31c3a71f030253d42ba50eff9e0783feb16855b78db",
  "tests/issue259-actions.test.cjs": "94f93748d82bfc8d7a9234ac1d50b6132b49f2034a1dab058e74c5de182f3f45",
  "tests/l039-explanation.test.js": "602d44900f4f4117d9a232705e196f5348faeb4f2166dcaced9eafff57f056da",
  "tests/ledger-opening-migration.test.js": "988fe1456d031c38471095c3b18e7b9d87348537a34370fdc948b1b1a619a515",
  "tests/user-facing-copy-contract.test.js": "10781aee22e7db3701c5148ebdfc345b02d31f7f84af96663019652a65675cc4"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-recovery-successor-265.cjs'].sort(),'exact Release265 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['js/controller.js','js/view.js','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-actions-successor-264.cjs','reports/auto-gate/audit-locks/phase-b-generation-228.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261217-265');assert.equal(m.previousRelease,'20261217-264');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,229);assert.equal(g.predecessor.generation,228);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE265_GEN229_JOURNAL_RECOVERY_PASS');
