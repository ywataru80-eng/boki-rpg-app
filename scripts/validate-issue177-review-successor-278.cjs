'use strict';
// Release278: optional first attempts with independently scheduled review.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='06b575685b87751be945e66f713046be88f99209', GEN='reports/auto-gate/audit-locks/phase-b-generation-244.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "b9a0782f05cd3985240f484d719271ba788e194cec2c1da431cbd754276f9799",
  ".github/workflows/question-quality-ledger-audit.yml": "a1a93dfb59af1ee71b0e903a3539bd470768fc330e8275301b581c144ffb4845",
  "form-a.html": "4ce89cfd0f843c40482cf07e8c1c1d19dc10810fa24444d28ac53edcae22312d",
  "index.html": "73eeebf38d6d9a44196cb07514bb94cdea8b28cb2a731394f763482764455f8c",
  "js/controller.js": "7597acc980da3f84d358b70581e0679a97f37c174ea80319bf7d9b403428812c",
  "js/view.js": "6a94a800803e8a0d59a107c6a50ac1ba9d1e83081e4e620e467f2d0317ee98d2",
  "pwa-release-manifest.json": "7541467ddf955415694fa840a84bad895cacbe19183097893562a53ac76191b0",
  "service-worker.js": "4df7ea24d0b33ae721744e397e55c5235ac88436b9b7ec4d82b196aae4962855",
  "tests/audit-matrix.test.js": "df1de9ea37a51ed843c9caca12a3e52f8033e7a28e1c3501113c0a4e35a0fa43",
  "tests/editorial-review-230.test.js": "c2465ae1a7b7b8ef0102ace651c6be1e3f9716f9269d5c11c99b39364383753d",
  "tests/editorial-review-232.test.js": "7412559601d21c76940c1dc3ddb94e3d19c562d840cec8a72731f426eea9b054",
  "tests/editorial-review-233.test.js": "7effc19c8fee4f904e9e7486a308ea13008d57df7051d388671b6936540fd0e3",
  "tests/editorial-review-234.test.js": "0a1dad682462da1feb8738de8961cdfd63409110e643a1d0abaec1be2431acc1",
  "tests/issue161-inventory.test.js": "a878b2d8a89752b969ceb313939ea6df2e1ad951060158b076ae3a64c6ef1671",
  "tests/l039-explanation.test.js": "b9e4913522791ab4ac4a3d121180b3f1233e578bf9d314c6c9f3b03d4a179d62",
  "tests/ledger-opening-migration.test.js": "628ce653b09a2de85a6f6ed1be738265797623c8d0ff24ec72a32bdc4a4175b3",
  "tests/review-introduction-278.test.cjs": "17d960a2384079e475b8b0e0ce5c4c5d703ab915bd4c5957e93084542a350dbe",
  "tests/user-facing-copy-contract.test.js": "eb03e3b21f979dddecd7f596b4d2f027c12beb305809975cc0bb225fcce649ca"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue177-review-successor-278.cjs'].sort(),'exact Release278 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ["reports/auto-gate/audit-locks/phase-b-generation-243.json","scripts/validate-issue256-resize-successor-277.cjs","tests/learning-routes-276.test.cjs","scripts/validate-issue177-learning-successor-276.cjs","reports/auto-gate/audit-locks/phase-b-generation-242.json",".github/visual/run-explanation-p1-paths.js",".github/visual/run-worksheet-mobile.js","js/model.js","css/style.css","scripts/validate-issue256-mobile-successor-275.cjs","reports/auto-gate/audit-locks/phase-b-generation-241.json","tests/worksheet-display-275.test.cjs","scripts/validate-issue259-due-successor-274.cjs","reports/auto-gate/audit-locks/phase-b-generation-240.json","tests/due-worksheet.test.cjs","js/feedback.js","tests/resumed-hint-evidence.test.cjs","tests/issue259-tables.test.cjs","tests/issue259-resumed-amount.test.cjs","scripts/issue259/worker.cjs","scripts/issue259/github.cjs","tests/issue259-practice.test.cjs","scripts/issue259/control.py","scripts/issue259/derive.py","scripts/issue259/evidence.json","scripts/issue259/replay.py","scripts/issue259/review-queue.cjs","tests/fixtures/practice-prompts-270.json","tests/helpers/derive-practice-270.cjs","tests/fixtures/practice-prompts-268.json","tests/helpers/derive-practice-268.cjs","scripts/issue259/tables.py","scripts/issue266-resume.cjs","data/questions.js","data/accounting-oracle.js","data/accounting-domain.js","data/fy2027-curriculum.js","js/engine.js","js/rpg.js","js/app.js","js/annual-storage.js","js/fy2027-exam-full-draft.js","scripts/validate-issue259-hints-successor-273.cjs","reports/auto-gate/audit-locks/phase-b-generation-237.json"]){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20270101-278');assert.equal(m.previousRelease,'20261231-277');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,244);assert.equal(g.predecessor.generation,243);
const prior=JSON.parse(fs.readFileSync('reports/auto-gate/audit-locks/phase-b-generation-243.json','utf8'));
assert.deepEqual(Object.keys(g.productionHashes).filter(p=>g.productionHashes[p]!==prior.productionHashes[p]).sort(),["form-a.html","index.html","js/controller.js","js/view.js","pwa-release-manifest.json","service-worker.js"]);
assert.deepEqual(g.files,prior.files);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/review-introduction-278.test.cjs','tests/learning-routes-276.test.cjs','tests/worksheet-display-275.test.cjs','tests/due-worksheet.test.cjs','tests/resumed-hint-evidence.test.cjs','tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE278_GEN244_REVIEW_PASS');
