'use strict';
// Release271: Scoped pre-dispatch recovery, private evidence and FY2026 practice. Preserve all historical locks and journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='02f2a725afc2f903d34900c3c2fe76de384145af', GEN='reports/auto-gate/audit-locks/phase-b-generation-235.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "286c235bd4ee2bc17756dfc3e775a5d68646e34591f414e4c681d9dd90b95278",
  ".github/visual/run-issue256-all300.js": "0eba9251845876bc6f2a699615c66de8702b0bc5c4ccedcb069bf9a8d9553855",
  ".github/visual/run-issue256-story166.js": "a5c37b6899c0793bbe2e22ad118eaaa4bfbc440314886194169dc9e962b34db4",
  ".github/visual/run-issue256-story36.js": "531fb6b3383f87c65491fa3cef4444ca1e1e30847bce75e6a4eff48594c0f05f",
  ".github/workflows/question-quality-ledger-audit.yml": "edee578962a18e893b077c7c81ed62d21a1f04d6864312da6f8b5c63d76c0861",
  "form-a.html": "e77e0ffa0330c8792e183e376308d9c5ed4e549398d296e0871acb22d3861701",
  "index.html": "d20359b49ecaa9080a24fb86bffbee70d592293d4748773b8c28bfb511593dcc",
  "js/view.js": "15c291930dc315d9a18d53fe7387c9b3a95740771606d1deaad1799fce7b27e0",
  "pwa-release-manifest.json": "8fcd48efce4b59bc51bca18b58c6bf7f3c998f34d84a624c18c9a1d350b6fddc",
  "scripts/issue259/batch.cjs": "1c44084127ab694caa972f433441a66fab66770ca2fd8f8b3f216d44fd6377da",
  "scripts/issue259/editorial-digests.json": "519ae6684a049722707710d4ce4655d979bc8da31b9ce9d7b5d74e3bbb13ae5b",
  "scripts/issue259/github.cjs": "b73c00832a449495419076608affb35115783969626b7b5197d9e57eda2bdf83",
  "scripts/issue259/private-reviews.cjs": "b3e25c951f2a7bc41c856da5bca75c69fef47c6266671ed248bb73ea46152f7d",
  "scripts/issue259/worker.cjs": "f5b291c48e809101a66fdb14695adb1ead7e94daef7b129c471e24e28eb0253e",
  "service-worker.js": "c35e73c4bf613e9c6ebe2356c083014979a9281cdf82d28bac973ee756e49f12",
  "tests/audit-matrix.test.js": "e6a6014751f7a71fe1b858479e85039018a0fbd95d8ac6631ce65d354ba7124f",
  "tests/editorial-review-230.test.js": "3a3bbe64b918c65b60ae3ed398b83e3b4c132c7d55725faeeea1ae00da6b47b5",
  "tests/editorial-review-232.test.js": "f1c82e3aa0426eafeeca0e2f0ff6ca256b35564ef41af3317d8cedba970f7f4b",
  "tests/editorial-review-233.test.js": "88bf887f906e733405a13bfd4e410f4d2cafc47430595e4784c3c088f3301631",
  "tests/editorial-review-234.test.js": "21d293b420336d28875d2bbf573b0b63a609de924861b56e646890ed3a3a9bac",
  "tests/fixtures/practice-prompts-271.json": "888c57526f0682623035e4b951b5515d1e66ee30ad9574d18a6878d205b32523",
  "tests/helpers/derive-practice-271.cjs": "e4e6f0d9541482f4d6cfb5638e79195650f39d7d1d4cec2e8bda99f72c5c3def",
  "tests/issue161-inventory.test.js": "8f315b67cad090394b163af7dd4025a614a3cc559608622afcb2021f8d7c6f55",
  "tests/issue259-actions.test.cjs": "6a926c6052635283edb30afcd75cbc0195687f7bef139c4a3d03e020baa03179",
  "tests/issue259-practice.test.cjs": "7a2622bb485e62aa2e26776f12cdba6fa3ad01b56bfaee51ecc04e878b92d801",
  "tests/l039-explanation.test.js": "89bb5b817e3717a4c5b09f2fa71d5e5ce691c9c46d8b7e0defa2afa4afede730",
  "tests/ledger-opening-migration.test.js": "89217e4641e40d516666a4df66f5331448b51905a1690a48388d65b9cea10a96",
  "tests/review-queue.test.cjs": "ae2ffdad339bd67819596cdef1ee001d80f9403f1dff3ed79030b32e59791231",
  "tests/user-facing-copy-contract.test.js": "3b847cfeeefdbcefe524c4face2ee4cc5f154e7926eaebaf579f49f1ee3aeb8e"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-evidence-successor-271.cjs'].sort(),'exact Release271 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/review-queue.cjs','tests/fixtures/practice-prompts-270.json','tests/helpers/derive-practice-270.cjs','js/controller.js','tests/fixtures/practice-prompts-268.json','tests/helpers/derive-practice-268.cjs','scripts/issue259/tables.py','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-review-successor-270.cjs','reports/auto-gate/audit-locks/phase-b-generation-234.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261221-271');assert.equal(m.previousRelease,'20261221-270');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,235);assert.equal(g.predecessor.generation,234);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE271_GEN235_EVIDENCE_PASS');
