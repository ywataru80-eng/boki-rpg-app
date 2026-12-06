'use strict';
// Release259: FY2027 admission review subjects and non-authorizing evidence matching.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='ad1712eac1cf421e1ad84d04738c909413c16b03',GEN='reports/auto-gate/audit-locks/phase-b-generation-223.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "f5cf780809d39bbad6c447b11b34729f7c2880e8f15635d7019a3734634a6599",
  ".github/visual/run-fy2027-full-draft.js": "9d69217835bb2e803c29e47a6d5e11674dc0c4cc922a9018d47ce3dd1f7c2709",
  ".github/workflows/question-quality-ledger-audit.yml": "c7577056cbb5a1dcc7af7a762b580ddf59ac296fb7543d6746040401f817d509",
  "data/fy2027-curriculum.js": "0529ca296009cd7841e031f88dceedcc2b05fb869decac3dda3bfbc6fc5d608d",
  "form-a.html": "410d7ce009fd8730359d5da49eeedfe3f82157958b9eb2d0e6233201ba2f505e",
  "index.html": "340e57a94a3700b822e2e6054577e9a39b08f10830b15b9eadf027e5d4bfbfa1",
  "pwa-release-manifest.json": "0ccedbe4f54b2afd120a99654cd6bfd27886f4f9ab237884c9071d547b1ad351",
  "service-worker.js": "8024c2e2a7c1bc3ea87513d10bd383e0f537e39831920f5f6d2859ece8bb3f3c",
  "tests/audit-matrix.test.js": "3e2872fc331cd4478b7caa61016455c4707867ac5e92a5ae7561ab26cd2cb88d",
  "tests/editorial-review-230.test.js": "39d150922828cdb5625f11bd1665c417c18221b944e6d09cc8a8a4bd44bc08bb",
  "tests/editorial-review-232.test.js": "7a2cb5aac19d4553326759dc29b3695f43a78ab5da04fb74d5bc9d82cc934dce",
  "tests/editorial-review-233.test.js": "19d95a7d78fc458d9ef75838a00567565a84fa30563bf7ab11767d825eec66cd",
  "tests/editorial-review-234.test.js": "ad3c86b18237b48e73728785e191b133fe2b20b25ce6aa713ace4e1f3a1339a4",
  "tests/fy2027-admission-review-contract.cjs": "5dcabbb73e805207aa63cd20a5fedccb04f7e71a3bc1dda39de1b7acc6e54da0",
  "tests/issue161-inventory.test.js": "5f7c81612148d681b68027e2a825ca243eaf461f7fb4e1cc59ec4e5f1d76bc6c",
  "tests/l039-explanation.test.js": "3bf262bacafe76816f724d27fb17953db28496697f269d952df54148e10796c3",
  "tests/ledger-opening-migration.test.js": "9586aeea98f71c642c5cc757e8414c262d9011c797c32cef6d163807ce876fc8",
  "tests/user-facing-copy-contract.test.js": "85e9d7ad10a19fae2b53d018e7a7c39484c17c750a7ac9012df35122d313c41b"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-222.json','scripts/validate-fy2027-final-submit-successor-258.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','js/engine.js','js/fy2027-exam-draft.js','js/fy2027-exam-full-draft.js','js/model.js','js/rpg.js','js/annual-storage.js','js/controller.js','js/app.js','js/view.js'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' protected bytes');
const current=fs.readFileSync('data/fy2027-curriculum.js','utf8'),prior=cp.execFileSync('git',['show',BASE+':data/fy2027-curriculum.js'],{encoding:'utf8'});
const start=current.indexOf('  // Admission review is deliberately separate from activation.'),end=current.indexOf('  // No caller-supplied approval list, URL, clock or saved flag can activate FY2027.');
assert(start>=0&&end>start);assert.equal((current.slice(0,start)+current.slice(end)).replace('    prepareFY2027AdmissionReview, matchFY2027AdmissionRecords,\n',''),prior,'only admission review API added; original authorities preserved');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-fy2027-admission-successor-259.cjs'].sort(),'exact Release259 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261207-259');assert.equal(m.previousRelease,'20261204-258');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');assert(fs.readFileSync('index.html','utf8').includes('data/fy2027-curriculum.js?v='+m.release));
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,223);assert.equal(gen.predecessor.generation,222);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');assert.equal(expectedContentRevision('20261204-258'),6);assert.equal(expectedContentRevision('20261207-259'),6);assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
console.log('RELEASE259_GEN223_ADMISSION_REVIEW_CONTRACT_PASS');
