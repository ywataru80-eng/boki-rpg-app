'use strict';
// Release262. Partial journal amounts must survive save and timed submission.
// Keep grading, yearly datasets, and the prior Generation unchanged.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='68c431c6b9251d5862c47116332f50960496dd12', GEN='reports/auto-gate/audit-locks/phase-b-generation-226.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "552c18e08b331ec2d5f7b6dd4a575d26876156bca0d8dd979e8edf8e2d134726",
  ".github/workflows/question-quality-ledger-audit.yml": "e617b0c60e369621374f569828380e6cc64a325e03cbe7831fdca00a9b0eed3a",
  "form-a.html": "516399185dcfbff537e43a8c2c2a49bcede01e850e6e65b5202c3e40a036342d",
  "index.html": "7578535898329e2754fe21bdb124190216eb59dfe7b33963b6e789e5102603c2",
  "js/feedback.js": "b97fe3f1a8db6771ed05424090f8ea7e156f8daba87a3d78fbb9359190c0a006",
  "js/view.js": "dd363581b239a702a31a714feef65f9982f7f0b2df641753161be2833ad785a7",
  "pwa-release-manifest.json": "93fe82d2e1e9d32f0435d3d3ce6d815b925ab0029b63fd5bdad00060dc2b0f06",
  "service-worker.js": "2cf139053ae8e07160f6e515c87ef9e44b12a8c66fddacdae6fe81cd237297b2",
  "tests/app.test.js": "21f8c3a56b2907e8113f10a68fe77340304a73bb605a5baeff357fedc4284ab0",
  "tests/audit-matrix.test.js": "8bfe258814a7504025d3ca49d34613606d71aac6b8a19fdbf5b383c2f391f889",
  "tests/editorial-review-230.test.js": "cfa83769b1beb7cee064deef740d07b3deab09c6f31fd7785b7a35302850f0cf",
  "tests/editorial-review-232.test.js": "cad22f7f8f14ef19a47f3af8f7c3b222af0b1f2c277e8c777e1ab36729827021",
  "tests/editorial-review-233.test.js": "ce70e388ae0d83cf12a98171ce8595660eb40bcc9ed8c1331b11fb9dd0eff9b8",
  "tests/editorial-review-234.test.js": "fa560916b5121cb15f98fc2d06db0e816d4e59a5c15d34e8634b2402e44055a0",
  "tests/issue161-inventory.test.js": "74315e8e4354c1a3c4954e0982f7af5b7592f81119bf768a229fde0bfd7f8562",
  "tests/issue266-dispatch.test.cjs": "dffb275e12c7d96c7c6ccc1261e281dadee9e4ad33dd8c4d65c05ce2ea32da2b",
  "tests/l039-explanation.test.js": "3d165eb42305f00142a27ff7623a1aa518c4faa21d85d0b2e164a910832d9a92",
  "tests/ledger-opening-migration.test.js": "5d37e1791a2d95ae6d31edfa8b3d23149c97db836db06f01e7a64283b0b6712f",
  "tests/user-facing-copy-contract.test.js": "05803980d600b6fc2b2eed28ee1a1d318a4f9c0453a372f4f122b8cde4c4cb8e"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-partial-successor-262.cjs'].sort(),'exact Release262 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['js/controller.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-rows-successor-261.cjs','reports/auto-gate/audit-locks/phase-b-generation-225.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261214-262');assert.equal(m.previousRelease,'20261213-261');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,226);assert.equal(g.predecessor.generation,225);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE262_GEN226_PARTIAL_DRAFT_PASS');
