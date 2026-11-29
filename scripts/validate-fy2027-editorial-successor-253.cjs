'use strict';
// Release253: FY2027 draft editorial overlay and protected learning-path integration.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='5ff4aa5f6a05846c76af283b36daf752d9ec0586',GEN='reports/auto-gate/audit-locks/phase-b-generation-217.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "c618ad24d4cc21e535ad0be84c697a0540ebcd431f084d0f882b2ef749e6641e",
  ".github/workflows/question-quality-ledger-audit.yml": "3d9f02cb85b9ccd591397ce6e5c59e9f66028b2000ff149c947d7a707f0ea7bf",
  "data/fy2027-curriculum.js": "8807a625be4f92d97bc313780da795fb1f07dec0845aeeefa210c6d3a3ac752d",
  "form-a.html": "bdc64e78667eb429acceb99e3de02a02dbd08643f7622bfc899a1201e74571d9",
  "index.html": "0e97f7eb335c0c486cac1592820c3777be30398cd6a718cbee36b7716e03a05b",
  "js/controller.js": "ec26c730f21145efb20552a2e79246b197b93147810cd77e33c0a660f03e05f9",
  "package.json": "7480af38b7fbea809b2648f00bb96ca432587bcf4a6f0760cc3bc54fa835e608",
  "pwa-release-manifest.json": "4f7aa82df75430c2dff597fbaefe058790be0d9b29d8f514c3e8b848339824c2",
  "service-worker.js": "a2dd81e42d9a6eee713b5602412e87f097f3f3384d7bea46c9a51fdd2b657cf4",
  "tests/audit-matrix.test.js": "ba36eef79a68b93a5ddfeb31fb92c9b6660574db8722cd7855b2e91ad6cf2c55",
  "tests/editorial-review-230.test.js": "205df8e604a593ad6d6dfd58f6400f08152c0a47dcd627242bd0a4a26e1e6795",
  "tests/editorial-review-232.test.js": "150bd78ec6f0bcc13a3dea4cf8ba90ff10a489ff61b0122ccd51a72b180aaedd",
  "tests/editorial-review-233.test.js": "2dba4a82fa04de31dff85a6151d789574e27140d6769aed8824adc4092045393",
  "tests/editorial-review-234.test.js": "f87c30d776e1502663a02b494d88a440119a7f0e67d236b8a5d4eed5af909b56",
  "tests/fy2027-editorial-candidate.test.cjs": "c2676d29999ecac4bacba96b15a144789749d7db1a299c368f3c95cfb251b87a",
  "tests/issue161-inventory.test.js": "4c83dc1774ceec3622ff7d5a49b83c666187536c0daa83ecd8a1ff956c46ea50",
  "tests/l039-explanation.test.js": "300d2997b897339c2b77670ef91fa10c06282934c87108ae4064c72869892685",
  "tests/ledger-opening-migration.test.js": "f9f22c4b8fbda92094aade281bb90c9a929603e67614310614c2e58d79b4d200",
  "tests/user-facing-copy-contract.test.js": "dae4c3bca49b64e5bbb54b8f4ecc99a43552be72baa19e7e36bfe493d30949cc"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-216.json','scripts/validate-browser-migration-successor-252.cjs','data/questions.js','data/accounting-oracle.js','js/model.js','js/rpg.js','js/annual-storage.js','js/engine.js'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' protected bytes');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-fy2027-editorial-successor-253.cjs'].sort(),'exact Release253 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261129-253');assert.equal(m.previousRelease,'20261129-252');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,217);assert.equal(gen.predecessor.generation,216);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/fy2027-editorial-candidate.test.cjs','tests/fy2027-curriculum-registry.test.cjs','tests/annual-context-candidate.test.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');assert.equal(expectedContentRevision('20261105-235'),5);assert.equal(expectedContentRevision('20261129-252'),6);assert.equal(expectedContentRevision('20261129-253'),6);assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
console.log('RELEASE253_GEN217_FY2027_EDITORIAL_PASS');
