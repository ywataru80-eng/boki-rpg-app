'use strict';
// Release260. Only the signed loss field, amount editing, table layout and
// L031 entry normalization change the learning experience. No grade or content migration.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='5ac51ad70c0fb4444f90bfc8babd9d763f9089bf', GEN='reports/auto-gate/audit-locks/phase-b-generation-224.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "1e43746a51c0a516564301a16add526da32deeef7d00981a3cf2c69efb4be624",
  ".github/visual/run-issue259-input.cjs": "72be4c030da2bacf9eaf2df791c8b602fba2d2a43d363c73e00c047abbf78095",
  ".github/workflows/question-quality-ledger-audit.yml": "38eb432502aa880f4262ef0ebc34d71500dc4f4b84e62a2af53ed425c461ee44",
  ".github/workflows/visual-gate.yml": "a138f44380a8032719d0b213e194907693c2590beddb7c46c18b09c41d3ff984",
  "form-a.html": "6fba173ad2eba87f5f1289e2670902d284f2f887f212ed679568ee5ec76b1ee5",
  "index.html": "e3e63dfa40329d5fe200e89388bc46e61d6f584d1b85a40b9145ad674320873a",
  "js/controller.js": "0233d67af587235b8badf29ccd1509586011b5f40ccceeb0568b9417ef36559e",
  "js/view.js": "a6d025d09e55ad008f03c75e46cd1f28dd51203f9c7cf9324fbde003b784f01e",
  "pwa-release-manifest.json": "bf5bb78b2642c36cf602e77cd934e5fb851ba2b31c0cfec5894f259c7c3e5f12",
  "scripts/fy2027-cell-audit.cjs": "df21af6ea84c6884b4fadf984f051dd473a971840c99580d9df9490a1e113421",
  "scripts/fy2027-derive-cells.py": "fe089beb1a8353d132bec1f7f52c4a5de4e547827d3b384152c2518a635aa7b7",
  "scripts/issue266-resume.cjs": "ce471ab46e384916e4897ed078514b86434d199b579470ca61dd05028ce81b6a",
  "service-worker.js": "a6a9bfa10a9a2c24e9fb9fd3419377f9531281232dbde363b1154bfe0abdd8b3",
  "tests/audit-matrix.test.js": "5632f0d12844ff8d4da8302e461849bc6813098faa47d28687e65244d1503082",
  "tests/editorial-review-230.test.js": "3bfea013b621d625a18e3d32745c0e4c7a0d6e0d64e6f0827929a23c98eed6fb",
  "tests/editorial-review-232.test.js": "7a55200aa78896c47790727cd2910bf517a2d1b8fa505ff432cd813649079cd4",
  "tests/editorial-review-233.test.js": "d7187e25c3b145d47ef31b3fb3ae739b1984828f1ef44ef1966e10206008d49c",
  "tests/editorial-review-234.test.js": "dda174e867996e9ed463915c6b66fe6a9624e199c3eb356da864cd65d481eba3",
  "tests/issue161-inventory.test.js": "e790ad196d08cb831b138cc6ac897fbd45d704fc38a02545adc530fe43ed5df3",
  "tests/issue266-resume.test.cjs": "543a7792a6880b8ddc1c62ebe18e292b8d7841fbca9b99ecb87d088da1432afa",
  "tests/l039-explanation.test.js": "7056ecd74879438d1e5ad9917557a20cf4c87b72f53c7824c37ad4ec9e1a5e4e",
  "tests/ledger-opening-migration.test.js": "57918eb43131ce12383c8191573576bdcd99c10fc7e1cecc55404d7a37fc33b3",
  "tests/user-facing-copy-contract.test.js": "bb2bf1c2087c4b3ea9eaedc887848a3f7d7253e5d2fa5f98418b6f1f605e5d39"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-input-successor-260.cjs'].sort(),'exact Release260 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-fy2027-admission-successor-259.cjs','reports/auto-gate/audit-locks/phase-b-generation-223.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261213-260');assert.equal(m.previousRelease,'20261207-259');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,224);assert.equal(g.predecessor.generation,223);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE260_GEN224_INPUT_AND_FY2027_ACCOUNTING_PASS');
