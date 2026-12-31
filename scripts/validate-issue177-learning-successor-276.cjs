'use strict';
// Release276: respect assessment boundaries, show graduation evidence and keep inputs visible.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='3e89f2fd922fba99b551fe7894421a07fb88b555', GEN='reports/auto-gate/audit-locks/phase-b-generation-242.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "5cf0e4843d5c32de2546346afd178f2bc9351a2c180832cb64ce4f2fa9ed9b1e",
  ".github/visual/run-explanation-p1-paths.js": "a751ccb11f90ec41be2216ce2674e8550cf4ff770253252d064f3d69023cf380",
  ".github/visual/run-worksheet-mobile.js": "494e5c67bfe9d82a6cbf3ff5ce77c9d096d26112d0283346248b814a35fba89e",
  ".github/workflows/question-quality-ledger-audit.yml": "2477b7a2768493b59762d01beacee93e639325f8ca4dcc423d828987c093c059",
  "css/style.css": "41bdaf94c3ba10bf8387cd79efc2f230c0bf29ad23708bf394013f9e32f85c33",
  "form-a.html": "42a591add461b5e7bf47275f7515220cf9b8d9f65857c49234fcdf7863d6035e",
  "index.html": "42aa2d4e7e0bf256b9ea7dd401bb72d587f79fb063523d2cdd5c1004cb3e7b64",
  "js/controller.js": "a4071259a2589c836744642f261784e6a9e98c845fb15689ac0759456a3e1747",
  "js/model.js": "0319464fbfc16cfc52c822c94195daa47c91f8003d8cf8f5331205dc6309bbb9",
  "js/view.js": "ed9199cc175bfd6b520474a6164bfa484f0386e38b7b17058417cb6ec00fb9ef",
  "pwa-release-manifest.json": "c88da5e56baa5bc961eba74d537feaa66560315176ec522d6da63dbbadda5c12",
  "service-worker.js": "6614b5fbcef2477d5784e3fe515b8a0a6fec9617ed0eaa5091f2caa698c9fd9f",
  "tests/audit-matrix.test.js": "d7bd641adebc94b830a86dea7cc11e3c39b3ad352683dc8a562a5d2df0026df0",
  "tests/editorial-review-230.test.js": "ab9d9b0d36e6045291379d037db2f5cf0d44a7c4b9cf5522e26da034d0fedab3",
  "tests/editorial-review-232.test.js": "ec7776a3d17dfaeea6e408ab27fe88c842486efde5db40e972f27417aa122c4a",
  "tests/editorial-review-233.test.js": "7e5363c744c0d18c52ab526685eb50db649a4934ba0c2c5614d3227b09ba42d2",
  "tests/editorial-review-234.test.js": "85a1f9ee82a00860ef673b2a541b43dcb626887d25797bc7a018d7b193e894f3",
  "tests/issue161-inventory.test.js": "f46facc9f8e5c16de5c23574b7dbacf18b6a096a483213f755c2672a2ed043ec",
  "tests/l039-explanation.test.js": "df9fd818ade5afb630d62ea880bf67b745bffde84691597abf864097049ceec0",
  "tests/learning-routes-276.test.cjs": "c3f41c33dc5e71fc66d04881a69bf1caa1658adf7a05aade0f182b7726e54489",
  "tests/ledger-opening-migration.test.js": "b1b13efd42986b485ef7f09cbc94d2f8d468e86e133326e30d5cb30cf947c027",
  "tests/user-facing-copy-contract.test.js": "164d4060007b523e124431d5b7da3eb7ddb0c955433a7ce93930b16102340860"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue177-learning-successor-276.cjs'].sort(),'exact Release276 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ["scripts/validate-issue256-mobile-successor-275.cjs","reports/auto-gate/audit-locks/phase-b-generation-241.json","tests/worksheet-display-275.test.cjs","scripts/validate-issue259-due-successor-274.cjs","reports/auto-gate/audit-locks/phase-b-generation-240.json","tests/due-worksheet.test.cjs","js/feedback.js","tests/resumed-hint-evidence.test.cjs","tests/issue259-tables.test.cjs","tests/issue259-resumed-amount.test.cjs","scripts/issue259/worker.cjs","scripts/issue259/github.cjs","tests/issue259-practice.test.cjs","scripts/issue259/control.py","scripts/issue259/derive.py","scripts/issue259/evidence.json","scripts/issue259/replay.py","scripts/issue259/review-queue.cjs","tests/fixtures/practice-prompts-270.json","tests/helpers/derive-practice-270.cjs","tests/fixtures/practice-prompts-268.json","tests/helpers/derive-practice-268.cjs","scripts/issue259/tables.py","scripts/issue266-resume.cjs","data/questions.js","data/accounting-oracle.js","data/accounting-domain.js","data/fy2027-curriculum.js","js/engine.js","js/rpg.js","js/app.js","js/annual-storage.js","js/fy2027-exam-full-draft.js","scripts/validate-issue259-hints-successor-273.cjs","reports/auto-gate/audit-locks/phase-b-generation-237.json"]){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261231-276');assert.equal(m.previousRelease,'20261230-275');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,242);assert.equal(g.predecessor.generation,241);
const prior=JSON.parse(fs.readFileSync('reports/auto-gate/audit-locks/phase-b-generation-241.json','utf8'));
assert.deepEqual(Object.keys(g.productionHashes).filter(p=>g.productionHashes[p]!==prior.productionHashes[p]).sort(),["css/style.css","form-a.html","index.html","js/controller.js","js/model.js","js/view.js","pwa-release-manifest.json","service-worker.js"]);
assert.deepEqual(g.files,prior.files);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/learning-routes-276.test.cjs','tests/worksheet-display-275.test.cjs','tests/due-worksheet.test.cjs','tests/resumed-hint-evidence.test.cjs','tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE276_GEN242_LEARNING_PASS');
