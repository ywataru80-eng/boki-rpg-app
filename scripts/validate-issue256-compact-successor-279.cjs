'use strict';
// Release279: preserve access to compact worksheet inputs when rotating.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='8eb1225ea39db21ea74203c2fd95d3bc933c0075', GEN='reports/auto-gate/audit-locks/phase-b-generation-245.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "5e4944f027279812a4f9d2740de96d32259ac7b6f72f7dd0e0ffe33b20d95f8b",
  ".github/workflows/question-quality-ledger-audit.yml": "7fcfc429ce1c56c45569b6679c7483b607d058914ccb9052de96b1cb986cf25e",
  "form-a.html": "6d24be8fb3e6c6c3ad00934786873cc8df2ad963e03c6086f7c643cf3967717c",
  "index.html": "fe04acf1e599943b5f41a2655fb8be5a9b5d7053e70a3cd21e68fd5b20bb0f43",
  "js/controller.js": "abc65814467a7b5018cb2e323a18dd8b7de8f0c28f954900aba40d9021e1337e",
  "pwa-release-manifest.json": "342ef22c6dc8af2153e39a4b714e20616e6d0bdffafaea504628b13a94d1dd50",
  "service-worker.js": "5e57019dacfde3e6215a07ab979761d0684579d18c2360665c3a5f5f34c84e8e",
  "tests/audit-matrix.test.js": "c875b90ca733a2b5f81a50dc259f44192d63935a8dcd9d31593cad3b53ca7c72",
  "tests/compact-worksheet-279.test.cjs": "71bdfcc5d465c559fb96a20c8310f7ffbc4876f071281ed16ea4c25e3adc1c90",
  "tests/editorial-review-230.test.js": "cfa9740bd3144efbb8037dc51443dbbb1da888a1c18ea796380d9440fadc4b39",
  "tests/editorial-review-232.test.js": "08fcae2d6600f9b7df874a52525963a6a4fc2fefee286131672cddc5a4e70fe4",
  "tests/editorial-review-233.test.js": "bd8c4ae6679b3334278a8c19a21a058b83bdd4a5293b68a2d6f54004ee599886",
  "tests/editorial-review-234.test.js": "4472296f506677f9ad7aae3b6c6d22d52e8c23be678c39f5e3d73967f7c187a5",
  "tests/issue161-inventory.test.js": "63228d78a2ded32f540a3532d221da36a689afd0be8face8e673dcb7185d3afe",
  "tests/l039-explanation.test.js": "b7844314ae2675db59a3b4ae4dc2991089832b38f12d46d9bbf3d18da6192c38",
  "tests/ledger-opening-migration.test.js": "3204a12dbd57c5b9d7a0849e52cd6835a2d490909633573efd22f49de61cd4a2",
  "tests/user-facing-copy-contract.test.js": "d4c36ef10badf0fe7aaa9a7025fe3eec41f534bba01e45e9dc17006f7693fb03"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue256-compact-successor-279.cjs'].sort(),'exact Release279 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ["reports/auto-gate/audit-locks/phase-b-generation-244.json","scripts/validate-issue177-review-successor-278.cjs","tests/review-introduction-278.test.cjs","tests/calculator-viewport.test.js",".github/visual/run-calculator-viewport.js","js/view.js","reports/auto-gate/audit-locks/phase-b-generation-243.json","scripts/validate-issue256-resize-successor-277.cjs","tests/learning-routes-276.test.cjs","scripts/validate-issue177-learning-successor-276.cjs","reports/auto-gate/audit-locks/phase-b-generation-242.json",".github/visual/run-explanation-p1-paths.js",".github/visual/run-worksheet-mobile.js","js/model.js","css/style.css","scripts/validate-issue256-mobile-successor-275.cjs","reports/auto-gate/audit-locks/phase-b-generation-241.json","tests/worksheet-display-275.test.cjs","scripts/validate-issue259-due-successor-274.cjs","reports/auto-gate/audit-locks/phase-b-generation-240.json","tests/due-worksheet.test.cjs","js/feedback.js","tests/resumed-hint-evidence.test.cjs","tests/issue259-tables.test.cjs","tests/issue259-resumed-amount.test.cjs","scripts/issue259/worker.cjs","scripts/issue259/github.cjs","tests/issue259-practice.test.cjs","scripts/issue259/control.py","scripts/issue259/derive.py","scripts/issue259/evidence.json","scripts/issue259/replay.py","scripts/issue259/review-queue.cjs","tests/fixtures/practice-prompts-270.json","tests/helpers/derive-practice-270.cjs","tests/fixtures/practice-prompts-268.json","tests/helpers/derive-practice-268.cjs","scripts/issue259/tables.py","scripts/issue266-resume.cjs","data/questions.js","data/accounting-oracle.js","data/accounting-domain.js","data/fy2027-curriculum.js","js/engine.js","js/rpg.js","js/app.js","js/annual-storage.js","js/fy2027-exam-full-draft.js","scripts/validate-issue259-hints-successor-273.cjs","reports/auto-gate/audit-locks/phase-b-generation-237.json"]){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20270102-279');assert.equal(m.previousRelease,'20270101-278');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,245);assert.equal(g.predecessor.generation,244);
const prior=JSON.parse(fs.readFileSync('reports/auto-gate/audit-locks/phase-b-generation-244.json','utf8'));
assert.deepEqual(Object.keys(g.productionHashes).filter(p=>g.productionHashes[p]!==prior.productionHashes[p]).sort(),["form-a.html","index.html","js/controller.js","pwa-release-manifest.json","service-worker.js"]);
assert.deepEqual(g.files,prior.files);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/compact-worksheet-279.test.cjs','tests/calculator-viewport.test.js','tests/review-introduction-278.test.cjs','tests/learning-routes-276.test.cjs','tests/worksheet-display-275.test.cjs','tests/due-worksheet.test.cjs','tests/resumed-hint-evidence.test.cjs','tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE279_GEN245_COMPACT_PASS');
