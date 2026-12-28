'use strict';
// Release273: FY2026 hint evidence on resumed answers. Preserve all historical locks and journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='65502a1f40562aafad36e6df7fb6fa656a0b74cf', GEN='reports/auto-gate/audit-locks/phase-b-generation-237.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "3e85a5d961a947777ccf2767a984be656905dd61b3c236459efd609e0e7438e5",
  ".github/workflows/question-quality-ledger-audit.yml": "c88c81e8c17db708e843a2eaff810c5c9ea444bf870bdf4615acea45ac1c970d",
  "form-a.html": "99127fce80a96f2e321f17b40fb0fb904f0b0a5a1bd76e853acbde86fb2a352c",
  "index.html": "351319f6d5a00871a485ad20c4cc6245728a1324d170dd13c2e502428b96cf2f",
  "js/controller.js": "62a37d67aeeb1a289f62684c602ef40324a1b7aa4f47ccd1c2b231809d6c4476",
  "pwa-release-manifest.json": "cccaec74a07509b5127ff2ba4329c3b76b7eac2cd21383dd68c26f0c7a1c066c",
  "service-worker.js": "139c2c0f38761ce9c14589040ae715662ecd1d5dc349ddb5dab3c62fbca3ffe0",
  "tests/audit-matrix.test.js": "c0631785511db094c92c2b8317c0d187e0f22822aa6aa51eea030b722f3813b5",
  "tests/editorial-review-230.test.js": "c58451ab1e468d8323316baf353a5259205e5d270bc640dfaccd0b60329d0d41",
  "tests/editorial-review-232.test.js": "e162dd46c9d989713ac5a2b9b246cc16889c2d032115469b3c9c680a7c52c56c",
  "tests/editorial-review-233.test.js": "c54f04ec0a65fcebd11ff199115b354f6cb1936efa5c4d5e7b935b13cfb5a811",
  "tests/editorial-review-234.test.js": "42890b49b845fd93a0c4935a860c1a94905684fa3c72de7bb4d5961b067781d3",
  "tests/issue161-inventory.test.js": "916db2f8e57e103ac6e40105294eb6a71b95f9a34f34072fa905e295bbd91b49",
  "tests/l039-explanation.test.js": "4cddbdfa708c7ea46d7ae11caaa166dd220924a6ac47990c28713f9100ccf970",
  "tests/ledger-opening-migration.test.js": "b25876808f037d994bb42cbe9cdae1334718d531269b992deee6c6f1c039475c",
  "tests/resumed-hint-evidence.test.cjs": "61911bd77112bcb1975c115815eda9587c851c222d97371c776f389f94b78ed2",
  "tests/user-facing-copy-contract.test.js": "3a9cc2c5878e3ecd64d9e00e8872f316c9e58e2208620e4d9cfbc8a7952b8daa"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-hints-successor-273.cjs'].sort(),'exact Release273 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['js/view.js','tests/issue259-tables.test.cjs','tests/issue259-resumed-amount.test.cjs','scripts/issue259/worker.cjs','scripts/issue259/github.cjs','tests/issue259-practice.test.cjs','scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/review-queue.cjs','tests/fixtures/practice-prompts-270.json','tests/helpers/derive-practice-270.cjs','tests/fixtures/practice-prompts-268.json','tests/helpers/derive-practice-268.cjs','scripts/issue259/tables.py','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-tables-successor-272.cjs','reports/auto-gate/audit-locks/phase-b-generation-236.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261228-273');assert.equal(m.previousRelease,'20261227-272');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,237);assert.equal(g.predecessor.generation,236);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/resumed-hint-evidence.test.cjs','tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE273_GEN237_HINTS_PASS');
