'use strict';
// Release277 includes the unpublished Release276 and a repeated resize regression.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='3e89f2fd922fba99b551fe7894421a07fb88b555', PARENT='bb97cc6140ff5645462a610de880edf4cb9e1ac2', GEN='reports/auto-gate/audit-locks/phase-b-generation-243.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "c78475bdfc3e1ce03e8cf5e9e8c14754336c84a2cbd68a2a12f41744fe4192bb",
  ".github/visual/run-explanation-p1-paths.js": "a751ccb11f90ec41be2216ce2674e8550cf4ff770253252d064f3d69023cf380",
  ".github/visual/run-worksheet-mobile.js": "357639ebe2c7caad63b43b5b78e5ebd3b15e4fcb3fb5d6377225462aa3052304",
  ".github/workflows/question-quality-ledger-audit.yml": "bb606dba9d9504381b1412be962d9f5af144d9e2a8f18e02de509696b027b8c6",
  "css/style.css": "41bdaf94c3ba10bf8387cd79efc2f230c0bf29ad23708bf394013f9e32f85c33",
  "form-a.html": "d11af00ff559c9ed3b000462ce511f5a8720036f0f74b223b2e56ed67ff28257",
  "index.html": "184ac510a05543afc894d8e72da1cab79794a5aea872b60d0ca32e80b050133b",
  "js/controller.js": "e3b7d3cb32d8c2624383549900162ddc413c0787a9249efee17f66046d3e7f89",
  "js/model.js": "0319464fbfc16cfc52c822c94195daa47c91f8003d8cf8f5331205dc6309bbb9",
  "js/view.js": "ed9199cc175bfd6b520474a6164bfa484f0386e38b7b17058417cb6ec00fb9ef",
  "pwa-release-manifest.json": "83ebd0c2a8872ab78aedeef1fe794a4cccd135f8ec802351e6e84a735ab1eebb",
  "reports/auto-gate/audit-locks/phase-b-generation-242.json": "13757283f2d2f962e6c7a37fa445d793ca8e89cbf73f292591ca274382fd5e81",
  "scripts/validate-issue177-learning-successor-276.cjs": "f015421def7a75242064031b9ccd73f14a121b06773f5223d550531058672104",
  "service-worker.js": "c06702da7cdacdcf1c007556e6357cb82a206e30698a9d78a61c17f9162991ec",
  "tests/audit-matrix.test.js": "b389aa0979d67e0794fa554db1b52aa5b139f11874725c3a0c02c829394f3cb5",
  "tests/editorial-review-230.test.js": "7dc42f0848b3864b3ad968ed85c1eb28bbae02be1a7df73ffd2467ff0d4fdf75",
  "tests/editorial-review-232.test.js": "2d2322e09aa53b07187123b5f8edd0ac83549fd4fede3dba69c1141a0a287802",
  "tests/editorial-review-233.test.js": "367d45fd75c08a3881ec158cbbbded6191c72b5c932c680a445f200b618d7ae5",
  "tests/editorial-review-234.test.js": "1cbdb5b667b75bc82ee6d4eff786f8357687a5ad00c3991485c799a0b43c6ee4",
  "tests/issue161-inventory.test.js": "10c19add523fe78145bb05d3e901cc4e83dc475cb10d7bde277c677960f84fdc",
  "tests/l039-explanation.test.js": "eedd5ea177963a2b203a3a1a03ba4e36791a114383397b9441bfd115cd5ba904",
  "tests/learning-routes-276.test.cjs": "c3f41c33dc5e71fc66d04881a69bf1caa1658adf7a05aade0f182b7726e54489",
  "tests/ledger-opening-migration.test.js": "a4378b14d02113eb004c143609e5b66c4da361dcf630d81ae9ff9fda8f8384b9",
  "tests/user-facing-copy-contract.test.js": "db65009ee0ed75582c25c95af825838f30ae674c307b2805ca4dc0a11101768b"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',PARENT,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-242.json','scripts/validate-issue177-learning-successor-276.cjs','tests/learning-routes-276.test.cjs','.github/visual/run-explanation-p1-paths.js','js/model.js','js/view.js','css/style.css'])
  assert.equal(git('hash-object',p),git('rev-parse',PARENT+':'+p),p+' unchanged from candidate');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue256-resize-successor-277.cjs'].sort(),'exact Release277 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ["scripts/validate-issue256-mobile-successor-275.cjs","reports/auto-gate/audit-locks/phase-b-generation-241.json","tests/worksheet-display-275.test.cjs","scripts/validate-issue259-due-successor-274.cjs","reports/auto-gate/audit-locks/phase-b-generation-240.json","tests/due-worksheet.test.cjs","js/feedback.js","tests/resumed-hint-evidence.test.cjs","tests/issue259-tables.test.cjs","tests/issue259-resumed-amount.test.cjs","scripts/issue259/worker.cjs","scripts/issue259/github.cjs","tests/issue259-practice.test.cjs","scripts/issue259/control.py","scripts/issue259/derive.py","scripts/issue259/evidence.json","scripts/issue259/replay.py","scripts/issue259/review-queue.cjs","tests/fixtures/practice-prompts-270.json","tests/helpers/derive-practice-270.cjs","tests/fixtures/practice-prompts-268.json","tests/helpers/derive-practice-268.cjs","scripts/issue259/tables.py","scripts/issue266-resume.cjs","data/questions.js","data/accounting-oracle.js","data/accounting-domain.js","data/fy2027-curriculum.js","js/engine.js","js/rpg.js","js/app.js","js/annual-storage.js","js/fy2027-exam-full-draft.js","scripts/validate-issue259-hints-successor-273.cjs","reports/auto-gate/audit-locks/phase-b-generation-237.json"]){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261231-277');assert.equal(m.previousRelease,'20261231-276');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',PARENT+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,243);assert.equal(g.predecessor.generation,242);
const prior=JSON.parse(fs.readFileSync('reports/auto-gate/audit-locks/phase-b-generation-242.json','utf8'));
assert.deepEqual(Object.keys(g.productionHashes).filter(p=>g.productionHashes[p]!==prior.productionHashes[p]).sort(),["form-a.html","index.html","js/controller.js","pwa-release-manifest.json","service-worker.js"]);
assert.deepEqual(g.files,prior.files);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/learning-routes-276.test.cjs','tests/worksheet-display-275.test.cjs','tests/due-worksheet.test.cjs','tests/resumed-hint-evidence.test.cjs','tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE277_GEN243_RESIZE_PASS');
