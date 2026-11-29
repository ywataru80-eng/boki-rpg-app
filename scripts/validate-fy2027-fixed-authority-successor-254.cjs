'use strict';
// Release254: fixed, independently checked draft authority; no annual admission.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='465957c0333a3b4199d69b0afce17c4438809e80',GEN='reports/auto-gate/audit-locks/phase-b-generation-218.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "bce308871db189277a765522f3bc2e8d6f9303b679a30bb8ea215a76ca7988da",
  ".github/workflows/question-quality-ledger-audit.yml": "4b9a0ffc8065cd08d9beef8adb2a91068d26f8b5478e275cff7a3114132a94c5",
  "data/fy2027-curriculum.js": "6084ab0a1fe65961452ab2839d2329f9db4e5c148290ac302f7c4814fb6688c9",
  "form-a.html": "da915273a676bb8dd0e82f3ef1f36e353a1b323166fa737ec303ad6b86db4d2b",
  "index.html": "e8d67544ed9d001bad9d07e40c8d755519f942a5ccd88b9c9e41cda0c14c23a7",
  "js/model.js": "9b85b58f020c8ed9091bb1da88452119119dcf946ed6e01fbaef9c221337dad3",
  "package.json": "84c85f717880a7cd637ddcc8dcbf91541a86016c129a36269e0be0f9e9ac311f",
  "pwa-release-manifest.json": "a41da1f4a17ac5948ba023b8055b934febc951560ef4db438f8e23253994dd38",
  "service-worker.js": "e2c59a8c6ee0fac57189a6912af326717dc9672d9029a6a4fd6d06964efbd83b",
  "tests/audit-matrix.test.js": "7bc3b8c3e6ab6ac3d615dacf3ab1491615d7be70a98b094a63d8fba89f4642fe",
  "tests/editorial-review-230.test.js": "b9cb37ee64097d0ba3ff1f44fca0f1b6565419ebc60e1d46c267089ed8f292aa",
  "tests/editorial-review-232.test.js": "bdcd58115252c9b3f63284d3e2fa49cfbfc9c77081c154faf521aad8972dac6d",
  "tests/editorial-review-233.test.js": "a1458e806bdae2cb60b4851a28642ea105a146adf969d6fce037bd0a440c1e23",
  "tests/editorial-review-234.test.js": "e213a57cda7c8529e7b9912d967d1dfcdea419f9b5d9d8838419c284752882ae",
  "tests/fy2027-fixed-authority.test.cjs": "47458636e34181e268b2860bfae358f1333eae58eaa1481b7c17dad0f94dab17",
  "tests/issue161-inventory.test.js": "8c91e30bb8568ba1a43993c30e6e9debbe36acbf85beb36551272c60d46d89c9",
  "tests/l039-explanation.test.js": "de814ed57f9bdaa8eaec629d0576f5344041c8cc69976621e9883fc72bb4496f",
  "tests/ledger-opening-migration.test.js": "3293da62a702e2d96a45c9be9407a28c1aab0bb702fed46ffcdba848a6e90e90",
  "tests/user-facing-copy-contract.test.js": "7a68fb10912cd1f309b936c06f2254dfbc547a668dbdb92c747914f17f0eefe3"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-217.json','scripts/validate-fy2027-editorial-successor-253.cjs','data/questions.js','data/accounting-oracle.js','js/controller.js','js/rpg.js','js/annual-storage.js','js/engine.js','tests/fy2027-visible-derive.cjs'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' protected bytes');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-fy2027-fixed-authority-successor-254.cjs'].sort(),'exact Release254 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261129-254');assert.equal(m.previousRelease,'20261129-253');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,218);assert.equal(gen.predecessor.generation,217);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/fy2027-fixed-authority.test.cjs','tests/fy2027-editorial-candidate.test.cjs','tests/fy2027-curriculum-registry.test.cjs','tests/annual-context-candidate.test.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');assert.equal(expectedContentRevision('20261105-235'),5);assert.equal(expectedContentRevision('20261129-253'),6);assert.equal(expectedContentRevision('20261129-254'),6);assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
console.log('RELEASE254_GEN218_FIXED_AUTHORITY_PASS');
