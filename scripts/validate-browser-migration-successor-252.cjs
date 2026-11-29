'use strict';
// Release252: strict browser migration release authority.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='f3fcb575298ed14c50d445f0ffc747103ff447aa',GEN='reports/auto-gate/audit-locks/phase-b-generation-216.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "e8739159eb4634c1a08c2cb3cc236e3ceef661ba38d53376b35fbfc74c79c419",
  ".github/visual/run-content-progress-migration.js": "bbf0fff05fd0095c11fe0a242ba85ed3168d6f5af4ff2f6c57d39247500b2e06",
  ".github/workflows/question-quality-ledger-audit.yml": "5bb079a008532e403c47f502cee2c7f341bfe5da5308dfd249d3d5186662dd33",
  "form-a.html": "89ba8bd9559c60eff3f26ef8aef56a03d85627a8f34aa37fce250deca4dce929",
  "index.html": "57cad1e579db410f07c6db514367e6d28e5c78b9928023ecc94cb610bdc24af3",
  "pwa-release-manifest.json": "06e3aa08f49101f069e3ba5cb8d793dc7f052496cce9b0a587edc58039d8f431",
  "service-worker.js": "42221ac68167b9bf315fd443caceef61be40ccd4d4040dccb7d0765459b79c3c",
  "tests/audit-matrix.test.js": "36d120ebc037114b918418e034396c5087b0c78b01a96695482ce40519ad88de",
  "tests/editorial-review-230.test.js": "f53b2c119b68b4fb07eb39d6c40eec5c42d9da4108954276d7498bb52c40ef97",
  "tests/editorial-review-232.test.js": "b7f4a901fb9f4ab112b8f930b42bcaa112edc7b638e9b2b1542d78d71298e3fe",
  "tests/editorial-review-233.test.js": "7ab5860f9414bd2474df17085a6f22831c67051e4338e3087db6e7b93b745e08",
  "tests/editorial-review-234.test.js": "a820bc37ffcc054c7fae27ade6ce80858bc25462e2d06094f741666ce23a0897",
  "tests/issue161-inventory.test.js": "7ac14db1628385e9fb6b3fd56cc8f5510a6f81c0f39416859f3e3ed888c3ef98",
  "tests/l039-explanation.test.js": "3719afaee0c28fa141c76f31aeb64892681c1c047c20f6c711377a413f780720",
  "tests/ledger-opening-migration.test.js": "7554a66790036b4df0c4f948b3749a49937ed9892bceb0b563749fc4e2875398",
  "tests/user-facing-copy-contract.test.js": "79daafd2ab05694d423014fbf0548533fdc270ec273b3fa850a6129c241c251b"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-215.json','scripts/validate-annual-context-successor-251.cjs'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' historical bytes');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-browser-migration-successor-252.cjs'].sort(),'exact Release252 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261129-252');assert.equal(m.previousRelease,'20261128-251');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,216);assert.equal(gen.predecessor.generation,215);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/annual-context-candidate.test.cjs','tests/annual-storage-lifecycle.test.cjs','tests/annual-storage.test.cjs','tests/annual-storage-integration.test.cjs','tests/fy2027-curriculum-registry.test.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision('20261105-235'),5);
for(const r of ['20261107-236','20261128-250','20261128-251','20261129-252'])assert.equal(expectedContentRevision(r),6);
for(const r of ['20261129-253','unknown',null,252])assert.throws(()=>expectedContentRevision(r),/unrecognized release/);
console.log('RELEASE252_GEN216_BROWSER_MIGRATION_PASS');
