'use strict';
// Release263. Only FY2027 account distractors may change.
// Preserve the FY2026 order, saved inputs and every answer and grade.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='afcb499a3b1e9942166380f1ecb80e8b92e8aee0', GEN='reports/auto-gate/audit-locks/phase-b-generation-227.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "602604a5650d4815c7a441464b6578802f39c4c2824a43d1569e0751bd6d63dd",
  ".github/visual/run-issue259-input.cjs": "6d96c58a557646c87ebf74ef3b19e228ef40635fff4a48ae0f1f530869fbbfab",
  ".github/workflows/question-quality-ledger-audit.yml": "60ee156f70ce45d5887c19d7b8eda85eb2824cb2c15595cd9ef09e68dd6b1bb9",
  "form-a.html": "252088998a8ea4c428eadabdc9dcaf96cc35a8963427642d400df1557ddc1087",
  "index.html": "545aecc33ac0934b3bbea95eaefd7444fab059a567d7c379d587b62e45a1aa2c",
  "js/controller.js": "3f72965e88c741ab7f5a64f7e7976ee702c854600d018a6f761bfd45fb75be64",
  "js/view.js": "34e11bdeadf9c646bbfcee67f459ce709c77580711af137fdc225a9d7cd7e941",
  "pwa-release-manifest.json": "001c75591d0ab42f5643b5ad4a18d76253bc77d818dfddeb21d7359db5ea5478",
  "service-worker.js": "ea5ab8bd8fe3317d82dbd0f6766c4486aca0eb6584b2277eb46ef106fba3a425",
  "tests/audit-matrix.test.js": "e7e6c01a86dd8c1551b80a8a1b5fc1761f11c9397c0c8addc5160bd1b47cc251",
  "tests/editorial-review-230.test.js": "7d22844200e692dfcd31500ad52f253abe0da1d3050973319110fcf49cd3ee2f",
  "tests/editorial-review-232.test.js": "8043fb46f39d37c1ac6775e725e5f9ff2f7dd0baae293e47c009afad3e599f00",
  "tests/editorial-review-233.test.js": "de4c73b6450865f1de2dc75c46dd69b780e56263f4b5699b9e8a24cfb9c7b853",
  "tests/editorial-review-234.test.js": "b4635973fd3c5a337097b974ae9d83130cc338bab41793c1acf52f13a8ff4129",
  "tests/fy2027-full-draft-verify-connected.cjs": "ae4d1ed06471186cc6249e9002247ae7badf684da37d2c726e50781362189e46",
  "tests/issue161-inventory.test.js": "ebf1be62a0a28583393b9ad0cc5980cbab584854215e1b296a8620188749c925",
  "tests/issue259-fy27-choices.test.cjs": "7ec732a9b46e70d2a2bae267d633dc6eab6391a8cc9c16c8a67d65aaf8c0b1e8",
  "tests/l039-explanation.test.js": "64018dbc8f25ba94dae35d87685ffc0a5a6913424699ec692744f51c4f9a725c",
  "tests/ledger-opening-migration.test.js": "9825e59a7287e9c43c8b7f47311704539116cdb569e35f33e915ea1e5b901be2",
  "tests/user-facing-copy-contract.test.js": "e2bb42adc3ca014c4336b794662ba047610290bcbaea0b6325fc7551cbc346a1"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-choices-successor-263.cjs'].sort(),'exact Release263 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-partial-successor-262.cjs','reports/auto-gate/audit-locks/phase-b-generation-226.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261215-263');assert.equal(m.previousRelease,'20261214-262');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,227);assert.equal(g.predecessor.generation,226);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE263_GEN227_ANNUAL_CHOICES_PASS');
