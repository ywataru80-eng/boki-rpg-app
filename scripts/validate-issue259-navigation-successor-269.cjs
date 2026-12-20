'use strict';
// Release269: FY2026 practice presentation only. Preserve all historical locks and journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='caaa4dd702c31130c8c6feec0a2228ebacbd58d2', GEN='reports/auto-gate/audit-locks/phase-b-generation-233.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "3abd24f49b3e7d8d908181241a71601576e7dbe2d86f467a76f30e9c49c050f3",
  ".github/workflows/question-quality-ledger-audit.yml": "767f09247d8539e0bc1b7ff4ce3e4d6878a5af765877e81b75f99320406041dc",
  "form-a.html": "962e7f240b506bbf00d7606c451b221f0ba4c7c72e531acfcbf982bfe6e02c15",
  "index.html": "b17e35147b1b1e577920e159425eff83d871e67e978a879ecec2cac831036bb0",
  "js/controller.js": "79a80c27adac40111332f5c795fb443dfad9ccbe56defae47810729182f24bdf",
  "js/view.js": "15a1e0d502d68dca2ccc6febf881024d9d50bb185a737673b34bc63b01c7bd02",
  "pwa-release-manifest.json": "9cb8803ea54510fb6c3146530a6525bd086ade211c3b3c54078675938f54ca3c",
  "service-worker.js": "6c8f4a5d876f42041a347583e37e485afdfaa16c8781d981faad435ee0009b25",
  "tests/audit-matrix.test.js": "0d1c65d8da509eb8578fc745d598e1e42ad878f63fc4e996b6641478cc28e80b",
  "tests/editorial-review-230.test.js": "ca34daf9dbd02cc7ab4dd26cdb7847a8f9537422895aa98f44989aae9dd5f6ee",
  "tests/editorial-review-232.test.js": "0363bcdb9bdc1817f3dba7805478c251343431476f4e1aed4ee4abbe0ac392be",
  "tests/editorial-review-233.test.js": "5239b97492b7a716e124e6aa664a771f0c26c28110df5cc0b45fbb60f795ad07",
  "tests/editorial-review-234.test.js": "483d3895bed9648241c49929b908c797ed79e9f745b0455110216ea7af681ea7",
  "tests/issue161-inventory.test.js": "4ba7c805e6b78e0d0e51f5151bc365149d2a4a5cd498721bda3762a77b0e5c49",
  "tests/issue259-practice.test.cjs": "5cf70dadea549e74447bd0577c0416fc7c1d6cbfe16df81e6f583bdff6e22f7d",
  "tests/l039-explanation.test.js": "699ca4225f07c024de6b2f25c6e2b7e8ff900cee231aae30d4d4fa86ecdf085b",
  "tests/ledger-opening-migration.test.js": "c7f44131717c5eba4e27e1dff9b7e36bd4ab7ec21f3043ed4d76d46388dcc0c6",
  "tests/user-facing-copy-contract.test.js": "79e9021a8d91d51a5bbf4d826423fcb13def654258c02e7596ad931f702eef3e"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-navigation-successor-269.cjs'].sort(),'exact Release269 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/github.cjs','scripts/issue259/batch.cjs','scripts/issue259/worker.cjs','scripts/issue259/review-queue.cjs','scripts/issue259/tables.py','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-practice-successor-268.cjs','reports/auto-gate/audit-locks/phase-b-generation-232.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261220-269');assert.equal(m.previousRelease,'20261220-268');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,233);assert.equal(g.predecessor.generation,232);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE269_GEN233_NAVIGATION_PASS');
