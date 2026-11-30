'use strict';
// Release255: draft catalog navigation, learning/score/reward isolation. No annual admission.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='718f8c4d7c85c89c329dbafd826146e7580ca65a',GEN='reports/auto-gate/audit-locks/phase-b-generation-219.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "a45c4f872dfeeac0d4d8d5a5b7339042d54e812e9df669a27b66e11bd981479c",
  ".github/workflows/question-quality-ledger-audit.yml": "4a0c3de19ae5afe2d9fd80cdb70d93ede09886f0e2f6a52c4f4924bf17e9c642",
  "data/fy2027-curriculum.js": "3efbc7be853e253822c27ef777a40071a4585d46f0109dd930a0b2f7fa3aa0b3",
  "form-a.html": "5712e311408f452f9f546a97f7ce5a89698ae3a7739455fa2dde66215544ed19",
  "index.html": "11b06168faab4a1ed164c4e3008c0f82a9188a759b5797b7bc948dd9862903d9",
  "js/controller.js": "3570d55913ec4e523439877a77f658ec0457b89e3e8973629349c6d2ff7bdf4f",
  "js/model.js": "22a731be3391ea84b0f21a859224704772d03f0e9d0926280de666608bce4958",
  "js/rpg.js": "78851a8c9b48506456d04ca6b41ea4800958978af47df45cfea98cd44f4eb21f",
  "js/view.js": "0061af927f4719c2d2a06cdd031f5cc20df61cc525d55d9570c7f619032ec652",
  "package.json": "ed9278375885d29327bf99e4c8daec050e6eb3281c55792d5a9440abfd9b990d",
  "pwa-release-manifest.json": "681320711c6b34e2ceb7d6028ffd70726e51592612f97ec264d9463c07e0433a",
  "service-worker.js": "513a71b3fc946afc3d3b05cabb3a87d8d1e27e4c59c15c7ca1620ad4a5f1b0ee",
  "tests/audit-matrix.test.js": "01cdbc751fafea910788724f8e8c6ab2ea4792bb836ce2329df91ca4114d282a",
  "tests/editorial-review-230.test.js": "a9783b89b373625b76b1869eb1015248bbc42c2e278aa4378de122db4fa23177",
  "tests/editorial-review-232.test.js": "aeb5ff40eba81e4e3e2173cf2e5e2d6b2e156515364c9fe00b25118a1024a303",
  "tests/editorial-review-233.test.js": "fc939ccfa0b5488dbb209273689e364da9d6aaa81765ed93ad343d111d1c9cdc",
  "tests/editorial-review-234.test.js": "52e8fee39bb6cb3e094a634bf156c5c036d5dcb3e21b8bb44038897463d12ab7",
  "tests/fy2027-editorial-identity-verification.cjs": "3760fd1364d9f23fc7cd266984ee45a10a412c70c6ccdaa77aa73f14a303332f",
  "tests/fy2027-integrated-draft-catalog-verification.cjs": "f3d5fb0a77d6cbe3f3931a0909d75478b1b1538f85ddbd327b3390cba1b510ed",
  "tests/fy2027-learning-boundary-verification.cjs": "637bc0d2222b60f0a8ef577486f4bbbdae17ad39fc6a3f203c2fee5adf503760",
  "tests/fy2027-navigation-score-verification.cjs": "379b0b08a9252c24e3b71883cc7672aaa12c5067647109ff8466f2ff780925aa",
  "tests/fy2027-score-reward-boundary-verification.cjs": "c13617e8b2865c7317e08148040d57861c2b59cc2688d084e094f7340201ea9d",
  "tests/issue161-inventory.test.js": "4cf4c17a3045cc1a79746a8411ace025aab212ee7aefe3a90be0a4339698ea6f",
  "tests/l039-explanation.test.js": "35bbcf7c37171d6f538a9602e268825115b0ae9b36bc9a8ccb9473dc632bb911",
  "tests/ledger-opening-migration.test.js": "781bd6286353a44d5f93b74e4155e67e3ca603151044d654d06619b4776f0464",
  "tests/user-facing-copy-contract.test.js": "ba4dc3e9b2748ae11ea6d3469faae384706f2a9f04feff7fb57558c2ce4a4869"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-218.json','scripts/validate-fy2027-fixed-authority-successor-254.cjs','data/questions.js','data/accounting-oracle.js','js/annual-storage.js','js/engine.js','js/app.js','tests/fy2027-visible-derive.cjs','tests/fy2027-fixed-authority.test.cjs'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' protected bytes');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-fy2027-navigation-successor-255.cjs'].sort(),'exact Release255 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261130-255');assert.equal(m.previousRelease,'20261129-254');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,219);assert.equal(gen.predecessor.generation,218);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/fy2027-navigation-score-verification.cjs','tests/fy2027-integrated-draft-catalog-verification.cjs','tests/fy2027-learning-boundary-verification.cjs','tests/fy2027-editorial-identity-verification.cjs','tests/fy2027-score-reward-boundary-verification.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');assert.equal(expectedContentRevision('20261105-235'),5);assert.equal(expectedContentRevision('20261129-254'),6);assert.equal(expectedContentRevision('20261130-255'),6);assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
console.log('RELEASE255_GEN219_NAVIGATION_PASS');
