'use strict';
// Release274: FY2026 due review selection and worksheet feedback and saved practice answers. Preserve all historical locks and journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='332c72f0d61c839d5f1a2803472e47752a46301e', GEN='reports/auto-gate/audit-locks/phase-b-generation-240.json';
const expected=Object.freeze({
  "tests/form-a.browser.test.js": "f3ce503673be5cd6eee1d0aa69b7fd1ac288156d93f618c9ab38f072b217215b",
  ".github/workflows/visual-gate.yml": "71b966b6238e8aa36ca50116980b42359185bf283b6d05571cdc599a7af48c34",
  ".github/visual/migration-release.cjs": "60f7b69bc15fd8bd8bbfcacac886ca6eff46e74e94dc48461c6871e8a943b344",
  ".github/workflows/question-quality-ledger-audit.yml": "b9ae2ff0d6ec2cb02806f89809ba4cee7fc14bf5b1a8f830f52b2945a4910c31",
  "form-a.html": "34c0d3a54aa8615b6919e891592ea61799cb88ee2c64ad381200f684d7cfb0c0",
  "index.html": "4e363eb1c74347f59eb9fb6051c2c4e2abb714427ad3866821d4deceb69d83e0",
  "js/controller.js": "cb0e7b64312fac70cc0fba53f663da167a59247f1f4a6cdcd666093256e6b578",
  "js/feedback.js": "867a5a6f2c54d191d4a4ab9a7a8bcedd0e2a60674c09e0844476630c84b6bcad",
  "reports/auto-gate/audit-locks/phase-b-generation-238.json": "5a4ff47aa5dc1e0453817d0074580d6d968946525ad1f98bca9dc17e500c5d33",
  "reports/auto-gate/audit-locks/phase-b-generation-239.json": "c8cef4feb322284be1e5ba3af224ac8dc88fafe65400601c5c98861cc953851b",
  "js/view.js": "b429c29095ff857d37b58e6356b19e0fcd70a681f585c80e26b928e4c7f7390e",
  "pwa-release-manifest.json": "c5980ceda052c88780a1dd7512be2ed303e9b7d63f6e2decedf3bc7c75811229",
  "service-worker.js": "945cdbc460ae68f6474ab0ad71dedba8a7044edadd95699e2b7c2b423818c2b5",
  "tests/audit-matrix.test.js": "3eb148ddb3ba8315223e546a1634ce2e09d61f699776df401ca4a288b05300ec",
  "tests/due-worksheet.test.cjs": "fb9a0bc2783260ea452cb6b9ec06df6ae53a7fdc68b2c148ee22eb1f8c7fe816",
  "tests/editorial-review-230.test.js": "f7d7ad2280b18db621cac1a877c4140a18769c3afbd163fcb14310c2de550527",
  "tests/editorial-review-232.test.js": "f847ed793e05c70ef1df171c50cd48bf7c90d8026a496e3d13c427f26cd51c37",
  "tests/editorial-review-233.test.js": "4539a8621425ed127190b6f1b2fd08f4f8680984bc47a72a89707df55bed369b",
  "tests/editorial-review-234.test.js": "8e24cd9866128d3bafb760cb5d619185f60cc1da97580453557a8cfce8adeebb",
  "tests/issue161-inventory.test.js": "c3bbdb96947ac2239d21dfbe733e9d15f66563e3e29094e59a8233d53fd2ab5b",
  "tests/l039-explanation.test.js": "ec25ac02c25b22d96cf349ebc9353bb8b170aa705b70aef68b997e0cc845d046",
  "tests/ledger-opening-migration.test.js": "4a7fac7e3a87d0c39a0b50a9ab57b38a610dc45c2eec9be3a1d0a44db0d62d0e",
  "tests/user-facing-copy-contract.test.js": "a39f34bcc7df96d6ed4960e6a3da193865ba95838e7fdcf3c68c425ec84b5004"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-due-successor-274.cjs'].sort(),'exact Release274 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['tests/resumed-hint-evidence.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-resumed-amount.test.cjs','scripts/issue259/worker.cjs','scripts/issue259/github.cjs','tests/issue259-practice.test.cjs','scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/review-queue.cjs','tests/fixtures/practice-prompts-270.json','tests/helpers/derive-practice-270.cjs','tests/fixtures/practice-prompts-268.json','tests/helpers/derive-practice-268.cjs','scripts/issue259/tables.py','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-hints-successor-273.cjs','reports/auto-gate/audit-locks/phase-b-generation-237.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261229-274');assert.equal(m.previousRelease,'20261228-273');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,240);assert.equal(g.predecessor.generation,239);
const feedback=JSON.parse(fs.readFileSync('reports/auto-gate/audit-locks/phase-b-generation-239.json','utf8'));
assert.equal(feedback.generation,239);assert.equal(feedback.predecessor.generation,238);
assert.deepEqual(Object.keys(g.productionHashes).filter(p=>g.productionHashes[p]!==feedback.productionHashes[p]),['js/controller.js','pwa-release-manifest.json']);
assert.deepEqual(g.files,feedback.files);
const prior=JSON.parse(fs.readFileSync('reports/auto-gate/audit-locks/phase-b-generation-238.json','utf8'));
assert.equal(prior.generation,238);assert.equal(prior.predecessor.generation,237);
assert.deepEqual(Object.keys(feedback.productionHashes).filter(p=>feedback.productionHashes[p]!==prior.productionHashes[p]),['js/feedback.js','pwa-release-manifest.json']);
assert.deepEqual(feedback.files,prior.files);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/due-worksheet.test.cjs','tests/resumed-hint-evidence.test.cjs','tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE274_GEN240_DUE_PASS');
