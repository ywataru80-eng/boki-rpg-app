'use strict';
// Release275: fit three-column forms without changing the source questions.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='1069c5cebdd3177bebbffc55e23c508fa4993c54', GEN='reports/auto-gate/audit-locks/phase-b-generation-241.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "dde06a9e2549541180405c31d2296024abc0a3ba0666d264da2467ea7ff73973",
  ".github/visual/run-worksheet-mobile.js": "00af0183681c23ff8adfc6636655cccf3c1245e0120a6ecb588b5cec6b202a50",
  ".github/workflows/question-quality-ledger-audit.yml": "2db2238fda59338d8930721602757d5fdacb9c3186c5412a18c2bdab39a2dcbf",
  "css/style.css": "9b52a50e5552049b1c72b2d794a8e94ef914c637c7321c949df58bd9a99a42d8",
  "form-a.html": "0548f22fd74c3410b7747eefb8fac5763803f3b8594afe0d2cf5fcb508b7abf4",
  "index.html": "51dca4d7aec8e974ce928d7c4e07961f9de9530f27b344ffe647cd4d1bf84ae3",
  "pwa-release-manifest.json": "f0a168aa9773d4cc77873797d3a595ba22287d18621326b147ea0e0c18472460",
  "service-worker.js": "5a67a93f2477cee2f2e72eff53faa5c73f8a068b60e36b7823d3fb7778271e29",
  "tests/audit-matrix.test.js": "23222fc12a1390a82f920c526e0853091dc62a82ff3f0a0fdffa753301f4d618",
  "tests/editorial-review-230.test.js": "f2fe2a47cb1e12ee6aa21ba22782985db074bc2d5f860d42af04626674c4afb4",
  "tests/editorial-review-232.test.js": "a3f079c3f5e58ef3984be265b9c4ab6ee09dea7d24cc8e0de5f9bdf47bec6798",
  "tests/editorial-review-233.test.js": "a1c604bb83d9b6128fdc317fcae54b663b6817efd889bfd4712c83cc679db06d",
  "tests/editorial-review-234.test.js": "1a8bca85531576dc5006ccabaccd6b9ecde118d59b396ca147c62e7751f1f032",
  "tests/issue161-inventory.test.js": "f5afa1da70f0efc358829ea64d539d4927de10a0d910988a7cbc28fa7b00aa59",
  "tests/l039-explanation.test.js": "5a6d5a4e0160e66ca8599f770a0ef9ebde0ba2e58536c9600748a6fd7790a55e",
  "tests/ledger-opening-migration.test.js": "f4258237453a446a63634ed39568cf851b1670a5cb28063da5004192158f2f70",
  "tests/user-facing-copy-contract.test.js": "336517acf04ef6ff956f0ba0964d78c5a88a3f4ba5bbd92ea577fc805762fa07",
  "tests/worksheet-display-275.test.cjs": "15beaec9a70dec7af50571e97e743fa7298cf734557220256899c3036ec55c13"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue256-mobile-successor-275.cjs'].sort(),'exact Release275 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/validate-issue259-due-successor-274.cjs','reports/auto-gate/audit-locks/phase-b-generation-240.json','tests/due-worksheet.test.cjs','js/controller.js','js/feedback.js','js/view.js','tests/resumed-hint-evidence.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-resumed-amount.test.cjs','scripts/issue259/worker.cjs','scripts/issue259/github.cjs','tests/issue259-practice.test.cjs','scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/review-queue.cjs','tests/fixtures/practice-prompts-270.json','tests/helpers/derive-practice-270.cjs','tests/fixtures/practice-prompts-268.json','tests/helpers/derive-practice-268.cjs','scripts/issue259/tables.py','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-hints-successor-273.cjs','reports/auto-gate/audit-locks/phase-b-generation-237.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261230-275');assert.equal(m.previousRelease,'20261229-274');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,241);assert.equal(g.predecessor.generation,240);
const prior=JSON.parse(fs.readFileSync('reports/auto-gate/audit-locks/phase-b-generation-240.json','utf8'));
assert.deepEqual(Object.keys(g.productionHashes).filter(p=>g.productionHashes[p]!==prior.productionHashes[p]).sort(),["css/style.css","form-a.html","index.html","pwa-release-manifest.json","service-worker.js"]);
assert.deepEqual(g.files,prior.files);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/worksheet-display-275.test.cjs','tests/due-worksheet.test.cjs','tests/resumed-hint-evidence.test.cjs','tests/issue259-resumed-amount.test.cjs','tests/issue259-tables.test.cjs','tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE275_GEN241_MOBILE_PASS');
