'use strict';
// Release258: atomic final-answer/receipt transaction at exam deadline.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='3c1d8c7991918aa5922b6bb5b8f8aa5aef69dbf8',GEN='reports/auto-gate/audit-locks/phase-b-generation-222.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "db77bfc19af595c1f1b8668fcf5323197c663bfecb516ee5565f36076c44cdad",
  ".github/visual/run-fy2027-full-draft.js": "0773fe1bfbd8c7c9495b533524608adb41670429dee6097960c7eda42dc1c19c",
  ".github/workflows/question-quality-ledger-audit.yml": "0bc79aab7d0f92cf4737b0a76cabfb530435c30e169b695d070c7c186a39a0ab",
  "form-a.html": "dcdc8326815cf45f95a06a63863eb0aa5efe28a4cc80d7e37248927832664f56",
  "index.html": "21c021a8d9fe4094d68a76435056143b9d2ba90d21cc5e22210656742afe4e48",
  "js/fy2027-exam-full-draft.js": "959be4bb8a23b75e9763c798cbbfec612576cabc7552d65ff546403b083cd26c",
  "pwa-release-manifest.json": "8a3de5122d7d83e59d0486908321a8d787223daf782503646f4c8e6f1a3cc6d6",
  "service-worker.js": "7a39bcf166111dec856591944c8e941ecb68879b5f5eac250c9185bc5fc34ccb",
  "tests/audit-matrix.test.js": "15dfaac05a5e9bc33f8e139d6ce5c8ce00b120a5014bbdfef4a80582e1ec2e5e",
  "tests/editorial-review-230.test.js": "73b2c665ee00da9fa8e6ced94ea13e3a00b8a84811122316872020927fda9309",
  "tests/editorial-review-232.test.js": "517c919dd808a7c46d9beb11f8e67cdb1a51cf26dd83d366b4dc97dd53935d47",
  "tests/editorial-review-233.test.js": "ceb42698930c59b8624f69dced4eb90c235ed76e771494e6fcb3868ebf83c3ca",
  "tests/editorial-review-234.test.js": "7d6e97d8dfe5d570a3d99c16d82c2cba4c5e160c5c4efb88226f22261290faee",
  "tests/fy2027-full-draft-verify-connected.cjs": "d5c370179d1250f9e8a30d13dbe9816b459adea4dc6139247a7d3e9489e7b609",
  "tests/issue161-inventory.test.js": "2f640a1366240bca6980bb046403063ff0d3c7d87f5f84366d5aa42ace29dc76",
  "tests/l039-explanation.test.js": "71028fbc1306b91b73975b3a7a126c42feacc5da4778118021509ec8cf232449",
  "tests/ledger-opening-migration.test.js": "971010e4cb359a7480aca1d52cb5e602d1472cfdca293a441b9890dc2390abc8",
  "tests/user-facing-copy-contract.test.js": "01e6ed7e85ebb20a5f679babf604c0d05b8ee6a6ccff51800196d01b0e79a621"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-221.json','scripts/validate-fy2027-full-draft-successor-257.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/fy2027-exam-draft.js','js/model.js','js/rpg.js','js/annual-storage.js','js/controller.js','js/app.js','js/view.js'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' protected bytes');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-fy2027-final-submit-successor-258.cjs'].sort(),'exact Release258 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261204-258');assert.equal(m.previousRelease,'20261201-257');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');assert.equal(m.assets['js/fy2027-exam-full-draft.js'],sha('js/fy2027-exam-full-draft.js'));assert(fs.readFileSync('index.html','utf8').includes('js/fy2027-exam-full-draft.js?v='+m.release));assert(fs.readFileSync('service-worker.js','utf8').includes("'./js/fy2027-exam-full-draft.js'"));
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,222);assert.equal(gen.predecessor.generation,221);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-full-draft-verify-full-session.cjs','tests/fy2027-full-draft-verify-connected.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');assert.equal(expectedContentRevision('20261201-257'),6);assert.equal(expectedContentRevision('20261204-258'),6);assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
console.log('RELEASE258_GEN222_ATOMIC_FINAL_SUBMIT_PASS');
