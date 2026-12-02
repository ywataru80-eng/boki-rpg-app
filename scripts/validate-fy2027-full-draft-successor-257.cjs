'use strict';
// Release257: verified full draft catalog, R3 engine, guarded form bridge and exam-only backup.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='33020443a8c47adcf391f8e18b3b82b3adfa1cfe',GEN='reports/auto-gate/audit-locks/phase-b-generation-221.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "33bd15d93a47e73617def31a2b1f736c9bb552e96e79bf9b7d46f23949bb52e4",
  ".github/visual/run-fy2027-full-draft.js": "2cdb85e70918262d195dab9519cdc99b28654e3b2b9f8054559efead052c932d",
  ".github/workflows/question-quality-ledger-audit.yml": "74decff14d61700690789c5cb51b2159f18c50b7c1706836d4ff1b97e4d2c6d0",
  ".github/workflows/visual-gate.yml": "e5caba59ed49de0c7ac8bde1823431785d3cd7a0e9f7a56483485563f2cdcbbf",
  "data/fy2027-curriculum.js": "5bb511dc462c0de9d72aa4fb7f83d1cc33274750744ba8b5bbce5b7f97efcf56",
  "form-a.html": "30a1cd6acf48657456f096f874c6fbd4da46a9ce8661d5c26028c9d130247367",
  "index.html": "98b9daa56bc9144da277143d7e5e2b0549aad29ee850dc8ffc27854196d60c29",
  "js/fy2027-exam-full-draft.js": "cbe68990d15a75e00461141e2cf7909c2defc970d989e2f4555f6379812744a1",
  "js/view.js": "6d368271f3ba3cba53dc4aff9a1da6eaa16af3197959ecc4a8e995dc2039174a",
  "package.json": "a03ae90c95e5111c5db5998eb7da7266bd9fc373496e7874e9a01cccb2e63a6c",
  "pwa-release-manifest.json": "a9c9fc9cb652d36a51f14bbf34cc32ee2d5bac4074325318d9d49e90b4a6d2f2",
  "service-worker.js": "40ae084b7e81a520f74f903968da6d5b806931c7e15f44bfed102579ef7a206f",
  "tests/audit-matrix.test.js": "874ca6445f33ff44af5782c38f3d711335483731c87a05e0d9c65efb57e373cf",
  "tests/editorial-review-230.test.js": "d6735bb5d9ca9373903f139027edd63a07ab3f907b0770ee1afe9c13c4ddb862",
  "tests/editorial-review-232.test.js": "8a5cbe3bf7da88d0f69eef7a4c5ca53157b14e4037dadd21b3abb291baa240dc",
  "tests/editorial-review-233.test.js": "717d31fb0b6209c1bf8949efe7787008cf9b3abc5f6d5d9d891afe66d6480ebf",
  "tests/editorial-review-234.test.js": "1094f81b82c7de761729863234c3eaf409bd23ca4d1a3fd36e2b9bbeae77bd12",
  "tests/fy2027-full-draft-verify-connected.cjs": "2615884c35a31b63a00a74b844d7601af0a15bc8eadbc57c8eb80511827e5a25",
  "tests/fy2027-full-draft-verify-full-session.cjs": "77a419dec4911930eb30757952d343da0d6965aa5925fd791faba56b5210d948",
  "tests/fy2027-full-draft-verify-registry.cjs": "d4d2af8653b3d56c7aab33ab8f5f2d92e109ff8961a1e777cc117ac9e859279b",
  "tests/issue161-inventory.test.js": "47e87e59192ab10e96f9879c28428c6395fcbed2c92c1b3e8754773b752cbe93",
  "tests/l039-explanation.test.js": "b4906bc3633eea346920f470ac8b16ec788e7d52a48d342198607e95c05a706f",
  "tests/ledger-opening-migration.test.js": "262baa7375833ef6576f42bfe6e75de487395466ad5abdee01a04ca22e4c606e",
  "tests/user-facing-copy-contract.test.js": "9280f9c95e1dc29d9a19d587bdb88593462769007ec8fdedc12b1c122884545d"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-220.json','scripts/validate-fy2027-exam-successor-256.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','js/engine.js','js/fy2027-exam-draft.js','js/model.js','js/rpg.js','js/annual-storage.js','js/controller.js','js/app.js'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' protected bytes');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-fy2027-full-draft-successor-257.cjs'].sort(),'exact Release257 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261201-257');assert.equal(m.previousRelease,'20261201-256');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');assert.equal(m.assets['js/fy2027-exam-full-draft.js'],sha('js/fy2027-exam-full-draft.js'));assert(fs.readFileSync('index.html','utf8').includes('js/fy2027-exam-full-draft.js?v='+m.release));assert(fs.readFileSync('service-worker.js','utf8').includes("'./js/fy2027-exam-full-draft.js'"));
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,221);assert.equal(gen.predecessor.generation,220);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-full-draft-verify-full-session.cjs','tests/fy2027-full-draft-verify-connected.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');assert.equal(expectedContentRevision('20261201-256'),6);assert.equal(expectedContentRevision('20261201-257'),6);assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
console.log('RELEASE257_GEN221_FULL_DRAFT_PASS');
