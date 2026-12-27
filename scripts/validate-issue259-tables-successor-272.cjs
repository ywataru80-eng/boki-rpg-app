'use strict';
// Release272: FY2026 table guidance, explanation rendering and draft amount guard. Preserve all historical locks and journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='c95d87b038d30527bae230b793b0920c6049cfd8', GEN='reports/auto-gate/audit-locks/phase-b-generation-236.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "b27ed85e0b3e9216678f75c1fec509ec2d14e27e248b7badf911e4b2db121d85",
  ".github/workflows/question-quality-ledger-audit.yml": "36b3fe3c195107f867b7d21e544ce6b98ee2034e61fccc0aecd958f269ffcde4",
  "form-a.html": "844743e1d104396f021d41f814deb3e56291d66d01b26da59ce53cf116788b05",
  "index.html": "79879bb275157cb97420f38222433c6e0ff120ae1961950a2b973a17362c5451",
  "js/controller.js": "0433a8b2d118f0d4f18c9f753352ad38ca6d3d00b828de1df5e26059e7d964bc",
  "js/view.js": "de362d556dbdc413fee4384cdb3532e7e8deed7fca67183548621291672f659d",
  "pwa-release-manifest.json": "88341946fc16426c4c671df5820c6a295e4ebfddc24d5494ced62fb32179ec10",
  "service-worker.js": "0a7dd5d0ff422e2995ab19620ec10ab554490a384c32d762dafaa1522c9549cd",
  "tests/audit-matrix.test.js": "05310c8cedb08fe7fe3ae48f40e3349469952506637193ae56f1e557f49aa9e4",
  "tests/editorial-review-230.test.js": "7431bc9b54480a80fca20ac3a5b048c96bada8c85251ff5115a348c244a2c569",
  "tests/editorial-review-232.test.js": "6611e8e0c5c1031619e55d91e9607f9a714e9b1f69b0f96fc5e9be2666912e7e",
  "tests/editorial-review-233.test.js": "860c21b493dd01f356f9189b57ee673c387a269e4c6719d93e4d0550fdd68ad7",
  "tests/editorial-review-234.test.js": "41a30cb8c04d5d7075f8231ff895fe58ab91ef6d300eb078a1e04f51af0a51cf",
  "tests/issue161-inventory.test.js": "7491fdc30728fc54b07cf347a69ff2dcb352006e72ed21674aec1de8f05ca38d",
  "tests/issue259-resumed-amount.test.cjs": "66deda9af406d352c4701b37c3e5e7ba5cbddca91480dbd932a5d33ef93fc989",
  "tests/issue259-tables.test.cjs": "fb90b2886715a0bc0c9e094265fe0c2767384a52afaf96ce817e134a424419d3",
  "tests/l039-explanation.test.js": "38feb3d8ea79d6237dd5c3acdf92e643d77a6ff92ee83894056c2fc2eed0f5f6",
  "tests/ledger-opening-migration.test.js": "7075895fd28cc3a882202a443eadcc27e1b6d402c59e499a8b1994fef8b5f3b0",
  "tests/user-facing-copy-contract.test.js": "e062a2ae033ddde3f0966a8c9c65f09e1138a89f0a5c285a29cfa7b5f0db487c"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-tables-successor-272.cjs'].sort(),'exact Release272 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/issue259/worker.cjs','scripts/issue259/github.cjs','tests/issue259-practice.test.cjs','scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/review-queue.cjs','tests/fixtures/practice-prompts-270.json','tests/helpers/derive-practice-270.cjs','tests/fixtures/practice-prompts-268.json','tests/helpers/derive-practice-268.cjs','scripts/issue259/tables.py','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-evidence-successor-271.cjs','reports/auto-gate/audit-locks/phase-b-generation-235.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261227-272');assert.equal(m.previousRelease,'20261221-271');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,236);assert.equal(g.predecessor.generation,235);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE272_GEN236_TABLES_PASS');
