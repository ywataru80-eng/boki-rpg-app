'use strict';
// Release267. Bounded scheduled replay, table checks, review queue and exam transaction recovery.
// No curriculum activation, answer edits or changes to the Issue 266 controller.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='ab8d6a33310fb63a7ffd7f1cb626254f6b6cb906', GEN='reports/auto-gate/audit-locks/phase-b-generation-231.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "d29b08f3f358a30906a801431c49dd7f96014b74d580ece602b39ddd701bf4f4",
  ".github/workflows/question-quality-ledger-audit.yml": "c28a4becbbbbe7ba2ec5de41123cef7c0893c9605498991030ba2d5abd06b183",
  "form-a.html": "d1330bab96df704306bb4d802348511c2c5592829aaf7a55cddb63101c79c198",
  "index.html": "d22550a5af2b7863fd4189d958d10b7d9b9507c23d321e5a95f16e1dfc6f355c",
  "js/controller.js": "baa71ae4f4459d0b1ae045a7ae39646a51fdb158aef66376f963c748c76c3d21",
  "pwa-release-manifest.json": "5ff049d6ed1ff2ec1971cbe115f872c376e7408c65dd8d0211ef45cf8d9ab1e5",
  "scripts/issue259/batch.cjs": "a2bb6247423a8368971020820e5a80024dbe8ad60122bf8f9f0df735d1bd522b",
  "scripts/issue259/github.cjs": "df6b7ac0a2b331a2690802cc6117317ed78c982f3fcb8738cd559829f9f6ea70",
  "scripts/issue259/replay.py": "157c9616a4a28c9c05eb161d5f2f5f5102d142894e74097c119ed0449b6ed1df",
  "scripts/issue259/review-queue.cjs": "ea327eef1462349d8d803de91b0a4640cafb199b73053b80f6c2a84e44ed3d70",
  "scripts/issue259/tables.py": "a5b42cfcc9f78ad94e13344b99b7e53e02905a7b141b1b63b611eee762a1b3f9",
  "scripts/issue259/worker.cjs": "54c82046a8f4ba14b93d1c218dbf6149b59709463709039b0b6ddfd3013e3304",
  "service-worker.js": "c9d37f7cddccb202e23decc7fb71ce308113b55a2ed2a44a2e99dd8276597cbe",
  "tests/audit-matrix.test.js": "05008638e1c3e8e9796083d3a3cda9c366edab340e78ef0b808e8f0ebb633b4d",
  "tests/editorial-review-230.test.js": "fc04229d495734cc8fd18a0a30b268ae9c54adebb044ddb44e6cd465430a16e1",
  "tests/editorial-review-232.test.js": "9af7fd843cd2eb7217b645f6d33c4520dcfcce8101ea583629f30393657de5b7",
  "tests/editorial-review-233.test.js": "0a00feccdbd6e6631af3b19e7c4b84feddcf84d20167cb77430fc26cfdd32253",
  "tests/editorial-review-234.test.js": "ea1b820d7a51a91fee84852f69317fe7376c39ab6c1e6c7cb2b37945181c3234",
  "tests/issue161-inventory.test.js": "028301a088c5dd9210b4bffff9d2cc175f47008e98eb30957548bf47ee683511",
  "tests/issue259-actions.test.cjs": "e04b247d324f896bcd11ad3c0c570c8afe1e836062e79eec9436ad274f87d2ff",
  "tests/issue259-exam-recovery.cjs": "72a0ee188fed3909a8086f04761564a5cd415b6358d17774458bf6fb6a93a08b",
  "tests/l039-explanation.test.js": "a26e134e013d06983c45c23ef0eacec457c7cfcd7e939850453cb7aca56e82e6",
  "tests/ledger-opening-migration.test.js": "c4c5bbe7824d4e2ac107ad2efeb1230cfb44402ac5bffd5ca29ff396456a3f10",
  "tests/review-queue.test.cjs": "bb09b6a1cef7197489f82471767f0154bbebeb3b03e407d0fbebb062ae0eca2c",
  "tests/test_tables.py": "9663ecc9f583489e3eb7b392532885601053f0e9f357f9c56d6675b983b5af06",
  "tests/user-facing-copy-contract.test.js": "a195f8ea4ccfe2c2b07398fc128bef6d3966bfc880fae5b5132e56d0fc2f5bf6"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-batch-successor-267.cjs'].sort(),'exact Release267 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','js/view.js','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-metadata-successor-266.cjs','reports/auto-gate/audit-locks/phase-b-generation-230.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261220-267');assert.equal(m.previousRelease,'20261219-266');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,231);assert.equal(g.predecessor.generation,230);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE267_GEN231_BATCH_RECOVERY_PASS');
