'use strict';
// Release270: Hourly receipt, private review projection and FY2026 practice. Preserve all historical locks and journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='593dcf02a6e55ea6e7d7d58a7db065bf0eda0447', GEN='reports/auto-gate/audit-locks/phase-b-generation-234.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "b354f3df2cc8534f04bc2155028e8bc0ad3ab226cba95cc8a9377b009e81630a",
  ".github/visual/run-issue256-all300.js": "95c3c3044e9133ff83297dba691095c07d306204852b444e53b543877dceb89f",
  ".github/visual/run-issue256-story166.js": "41ac43fa33bb7f24f75c2b7e633c42fa9388fa97de7a85218eea68b156e9330d",
  ".github/visual/run-issue256-story36.js": "3fab73b0eb1f0e03531583d9551e7675c0369811fe5b6f4b03324b94a7574b8e",
  ".github/visual/run-rpg-area-progression.js": "13fffe55a3e661d47bf7de0c5179d882f9ef1c2d9a1d542ab1f8b3cd9b5b1641",
  ".github/workflows/question-quality-ledger-audit.yml": "17e0134cc9dcb1ce2c66963f58b4be70331bbd3a26e2c201456aa730116beacf",
  "form-a.html": "2bf9dbeb08f6234cc2f13c779d4039c316ba9d5d8bc63aa4222d730cf81ff8cf",
  "index.html": "6d52ae7520d7fc02dd30687208a488a82b8b95f6c9885abf3da349f40714d5c7",
  "js/view.js": "942e3e7ad6a09df98c21bc73fb15c15544782123df3cbd4c83a837126e3a531d",
  "pwa-release-manifest.json": "084810a9680dd4ab97470d61795c1de840505b8d59ce6b6553d0e2360c676224",
  "scripts/issue259/review-queue.cjs": "3660924cb79e999ded880cefcad7d9ed732baa00c12077223b086f4b5de3e5ca",
  "scripts/issue259/worker.cjs": "d842b4cf5b0079b838f8176e87bf1fb35720ea13666c63a6f6f5a2e3909017c8",
  "service-worker.js": "b671d94e0b549131ec973a080d0ca7a9194c936bea005d13df35a958bb8da66b",
  "tests/audit-matrix.test.js": "0d7e3c07b7f7b02f6accd477a830cd924e66e5569a505e78ba2384a8952cc680",
  "tests/editorial-review-230.test.js": "7cbdc5228234735afa7c46970e44c12463a56f8be403f821e420802590499278",
  "tests/editorial-review-232.test.js": "2356c3bdf20c24d4de6633bdff56d32f842bb8789cce4ead0c4c29b244d3d53d",
  "tests/editorial-review-233.test.js": "7d9f97a17a3322237c77d8406933ce75adb7e79d5c7e52206737b1b67fea5d51",
  "tests/editorial-review-234.test.js": "222571661af90f1292c79fc9e5d2d6a47d0801e56647cf2756d8ab7895a65155",
  "tests/fixtures/practice-prompts-270.json": "61f4445d4ff35e12c5746ecd3b53bb650cd9e45fec336433457f4eef45099675",
  "tests/helpers/derive-practice-270.cjs": "d48742d2a683b6c80817e6bad465d6182d7aff6b8e07fcb84c5bdd70964a025b",
  "tests/issue161-inventory.test.js": "6406e40fb90966cb844f69afb855b9f7137075998d4ec5079d01a3fe92701750",
  "tests/issue259-actions.test.cjs": "30f9199ed219359c4e1af07e997e07dda72c3d5c7bf329e1017f4f9ff644894f",
  "tests/issue259-practice.test.cjs": "a4c7d6b42f91eadbe6291bfc485b66f7c96020d8cb4690aa18020207f207c3f5",
  "tests/l039-explanation.test.js": "61b7a97694b495bc97e561c7590273ef6bc409456308a4572f597fd3569fbb4a",
  "tests/ledger-opening-migration.test.js": "a5bf3c0eee0b523e435881985bd6d100c37fe961eac3f73e0b3a44f93e237e7f",
  "tests/review-queue.test.cjs": "aa8431aad4b1dbadea36d487828c1028c1f24c80a49530162b2bb9a9df88adfe",
  "tests/user-facing-copy-contract.test.js": "f6e5bb3fa9eb3c742cacd137b5bbab240137ff134a6ad30223db747272d6df07"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-review-successor-270.cjs'].sort(),'exact Release270 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/github.cjs','scripts/issue259/batch.cjs','js/controller.js','tests/fixtures/practice-prompts-268.json','tests/helpers/derive-practice-268.cjs','scripts/issue259/tables.py','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-navigation-successor-269.cjs','reports/auto-gate/audit-locks/phase-b-generation-233.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261221-270');assert.equal(m.previousRelease,'20261220-269');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,234);assert.equal(g.predecessor.generation,233);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE270_GEN234_REVIEW_PASS');
