'use strict';
// Release256: annual learning/reward/role isolation, narrative, draft exam and transactional receipts.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='5f21a1646aab25ee51d8538b0355831c4da08df1',GEN='reports/auto-gate/audit-locks/phase-b-generation-220.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "1c9f573ee305eacda68d911ee883f2d3841050f116db20ecfc247ab1fc5a820a",
  ".github/workflows/question-quality-ledger-audit.yml": "5467da39e3fbae28cc270179d7fa1c585b6810da910208c8b94bcf3f748cf578",
  "data/fy2027-curriculum.js": "312d97d22a098fec3b5cb166d3da9f627b52b1dde4e46128ac4a1640e7873b2d",
  "form-a.html": "600bc51e5f3b040d5cd382e1e91738648bcff5746dd1c42c74e43873dfc190ed",
  "index.html": "ec19211319790074783ad04b2c4fa134587532d4d6d47255b38265b57e75e144",
  "js/annual-storage.js": "893094b0b4c684f5f5e554b90e85a9dad0a9c4f2a5d50910c2ec979e56599a5c",
  "js/app.js": "f0cef548e08affeeb0215d2392e72c84b4404d00d1e470cfe093a19fd02d0325",
  "js/controller.js": "15a2042eb00090c734f7ef15f7cc86e941de575f0f9e0f4544f4e8b2f99f6b2f",
  "js/fy2027-exam-draft.js": "24aab2d8825f494240ae36a15dbb873e094cd9294a69105a04d4c5057450c3fb",
  "js/model.js": "05aee60b103750cc3252a17566dc6eafb85002f1eb1716f17528fef98c1caa31",
  "js/rpg.js": "bc5827d83667060a054c59c0c76e820bafec50d3617b099d6f0604bf94ed2639",
  "package.json": "7947c3a3cfba8cfb8480e324d98ddaca906d267834760b14e49f4ac24cae0a83",
  "pwa-release-manifest.json": "e305d647ce1283a8cef43064c19773c7f2f9d19914c1431604e2db3347d35de9",
  "service-worker.js": "c716134e3b66484c3ba61b56fad48a2b9a0988341cd4906e1f860a58cc61dd70",
  "tests/audit-matrix.test.js": "f9e337db29401a26f81e0ec0cd047385cb39eddf666b23baf610713bf985de07",
  "tests/editorial-review-230.test.js": "6412551bf88fbb6074a85564e3340b9e67d0449c86ebbfd30a8ffca32a51f1d0",
  "tests/editorial-review-232.test.js": "32786219d0e85205387be25b4755648cfcc136e69c524219e62a72566d4e4b53",
  "tests/editorial-review-233.test.js": "215ce48464c26af7635173b00e940ee82f8bc5dae47b2c79d98cbaec319e09ac",
  "tests/editorial-review-234.test.js": "818403b39096e8680781e86adb9f1e0fbf199bbacc054e1cf4136bf003af7db1",
  "tests/fy2027-annual-use-and-reward-verification.cjs": "b4d046556d838e75a2daa973db68748580af2f48beb71396ecdf44bbb4ca2022",
  "tests/fy2027-editorial-candidate.test.cjs": "2dcb648f14ad52762fdc161569c326b77ae8122b96fbd1aa49c6bb1dd12a58ce",
  "tests/fy2027-exam-journal-verification.cjs": "55eb8d0692022fcc0543bb076cfd088f1f1934b61fb9f0085453cb91ced1211a",
  "tests/fy2027-exam-scene-verification.cjs": "fcbde97e3cde6b5bc9c82df3f668313e31e60b025144c61dab5844a6ccc4e3a5",
  "tests/fy2027-role-and-startup-verification.cjs": "d61581593314409ab2946ff440afbceb37b95345f211a0081866de324b2361c4",
  "tests/issue161-inventory.test.js": "004ced6cb24dc35e9a7e7f532c46f08012d4cf04c92c132268368e86d4f479fd",
  "tests/l039-explanation.test.js": "01db0e8fd9a0856ea97065749d52486191d4f8a4340dbeca0587a83339376cbc",
  "tests/learning-effectiveness-integration.test.js": "e01dbc6f15c1d4d171cc60c838c2dcc92664e453c8e22240e05bc4ded52f852f",
  "tests/ledger-opening-migration.test.js": "22970584383340ddd35ccc6d2284028d2cfb23e380d7e1ec4454c2cdb9f5fd83",
  "tests/user-facing-copy-contract.test.js": "b1b9e8556706859ad1edbb8b741b5b075e444c0102dc385a1f07cba7931dac67"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
for(const p of ['reports/auto-gate/audit-locks/phase-b-generation-219.json','scripts/validate-fy2027-navigation-successor-255.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','js/engine.js','tests/fy2027-visible-derive.cjs','tests/fy2027-fixed-authority.test.cjs'])assert(fs.readFileSync(p).equals(cp.execFileSync('git',['show',BASE+':'+p])),p+' protected bytes');
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean),untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-fy2027-exam-successor-256.cjs'].sort(),'exact Release256 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,h] of Object.entries(expected))assert.equal(sha(p),h,p+' exact successor content');
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));assert.equal(m.release,'20261201-256');assert.equal(m.previousRelease,'20261130-255');for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest hash');assert.equal(m.assets['js/fy2027-exam-draft.js'],sha('js/fy2027-exam-draft.js'));assert(fs.readFileSync('index.html','utf8').includes('js/fy2027-exam-draft.js?v='+m.release));assert(fs.readFileSync('service-worker.js','utf8').includes("'./js/fy2027-exam-draft.js'"));
const gen=JSON.parse(fs.readFileSync(GEN,'utf8'));assert.equal(gen.generation,220);assert.equal(gen.predecessor.generation,219);
const l=require('./qa/phase-b-lifecycle'),committed=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0;
const check=committed?l.verifyCurrent():l.verifyCandidate(gen);assert(check.ok,check.errors.join('; '));
for(const p of ['tests/fy2027-annual-use-and-reward-verification.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/fy2027-exam-scene-verification.cjs','tests/fy2027-exam-journal-verification.cjs'])cp.execFileSync(process.execPath,[p],{stdio:'inherit'});
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');assert.equal(expectedContentRevision('20261105-235'),5);assert.equal(expectedContentRevision('20261130-255'),6);assert.equal(expectedContentRevision('20261201-256'),6);assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
console.log('RELEASE256_GEN220_EXAM_PASS');
