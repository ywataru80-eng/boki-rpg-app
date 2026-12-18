'use strict';
// Release266. Only the receipt workflow, replay, tests and normal version metadata change.
// No curriculum activation, answer edits or changes to the Issue 266 controller.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='815f8798e4ce6fec8a12a55eddb416eca6ce3fb0', GEN='reports/auto-gate/audit-locks/phase-b-generation-230.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "3b4f5a9b2092a78afa8e1521513ce86c005cdec3e8af5c807709729484cd766b",
  ".github/workflows/question-quality-ledger-audit.yml": "5788736f41aa10ddd1f094c763d376344c15c752369376eeb3946732b808f587",
  "form-a.html": "95c89cf024c36b305b9ee6129db5cfb6ab65544ef12a88713f2502582e676f88",
  "index.html": "307d789bd7bdf4ee97389aacb880744c6421ca3b6ee82586cf0c612143469604",
  "pwa-release-manifest.json": "2d57b35bfc0a1750066204b43bfa7d8e7915dd4d16e043cf42312c8f0791798b",
  "scripts/issue259/github.cjs": "c0af5613eb9e072a4925023fbf71bf69db97a80e2d866a8d2c6b2e7da577d863",
  "service-worker.js": "6cd1f4624e1f80fae1bea98cf9967bfb9fff167db15d17da7cce5face899a1f3",
  "tests/audit-matrix.test.js": "e8bacca2cf4d5b630c5602a4012902172f4ed063294671dea6c2c05d95990be7",
  "tests/editorial-review-230.test.js": "23e6c080f4382bf75ebf5af55d6f0ddbe7cf4276db074b4e8a15b918b7324a32",
  "tests/editorial-review-232.test.js": "c3af187f3537e1a4df6f93984102d4bb2c2df49376379fb463e299825bfcfe8c",
  "tests/editorial-review-233.test.js": "31b2ea55d2d37fbf7b8539dc125a362f7fd8466c0750bd253a361a015d8d9ba7",
  "tests/editorial-review-234.test.js": "23c0d5d72c7b8fa47641be4cb19fca309a8698a72bcd9c0d9c922a92dc90f7ed",
  "tests/issue161-inventory.test.js": "54b585842f903fa407703b4b261f40bb1cd452d02e4e575e401a4921e8405c8a",
  "tests/issue259-actions.test.cjs": "64977b1f9d4bc9e423b933b71daf63a4c325c5d2bb992bfe8c267a70b57374d8",
  "tests/l039-explanation.test.js": "3c34fb4d8f50c93f4782f577ddf17899fc717d0d7e5b887c286beecc0d1221d7",
  "tests/ledger-opening-migration.test.js": "9da041b46e11ff23739c021e165290b72837a297014724674962b8e6e1e01ac2",
  "tests/user-facing-copy-contract.test.js": "f36e888275f794bbd156eb89252f081dc334535565445cdbb638db471f084722"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-metadata-successor-266.cjs'].sort(),'exact Release266 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/issue259/worker.cjs','scripts/issue259/replay.py','scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','js/controller.js','js/view.js','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-recovery-successor-265.cjs','reports/auto-gate/audit-locks/phase-b-generation-229.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261219-266');assert.equal(m.previousRelease,'20261217-265');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,230);assert.equal(g.predecessor.generation,229);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE266_GEN230_METADATA_READ_PASS');
