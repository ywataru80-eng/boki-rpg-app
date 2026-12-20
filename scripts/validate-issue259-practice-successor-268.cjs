'use strict';
// Release268: FY2026 practice presentation only. Preserve all historical locks and journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='a186d3acf30e7c29457a07a3992b82423583196b', GEN='reports/auto-gate/audit-locks/phase-b-generation-232.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "6b6152cb4d3ede8d6486b1a0ff1171677eb59cdfa379d9aee1874f61733ddd7f",
  ".github/visual/run-issue256-all300.js": "f1b9e06861e1fea6829a44120d9632f0c8d0f02d74ff137dca556e3358e98654",
  ".github/visual/run-issue256-story166.js": "3f3f7c78b3248da8c83d244855cded6e08965ff78e4d365c2142da4a027244b2",
  ".github/visual/run-issue256-story36.js": "4e992d615ebe1b7043bcd058dcd54027d40bc206f431f5e10cb0ccf49b355759",
  ".github/workflows/question-quality-ledger-audit.yml": "c7a87f78583c0772b7c3a95f54e636081f213b67323bd05d865de3c3fd6257bc",
  "form-a.html": "2f47971ec7f4f68a641ea08d2c0f9cd09ca7fd83628035fe850f53095d46c9c4",
  "index.html": "0dbfb15837779ad0b0dfd1750cfee0a488ced8e2d6792e26711887cf662fde59",
  "js/controller.js": "b7d602ee585042f32d2553ed1a0204576c6d4c3e8abb1c78bcc07a8ebbd4e167",
  "js/view.js": "1027483a85ef6243d5ceb1a5230744b1e8b7b0e2d84dc3dd2ff80971e6e735a1",
  "pwa-release-manifest.json": "f24edc14c20b7e81ef01bb663952d2009b3d07628c44069c26a5cc91706f93ee",
  "service-worker.js": "88024e5390dd2a55b8d23e24ac7b20d65cf0f2964819165ccf550183009c0825",
  "tests/audit-matrix.test.js": "c994ce218b590551c389985b9d422e3bcedcdb73bc1cb04f68162d21d50be875",
  "tests/editorial-review-230.test.js": "bc85b1e7c1323792b7625e19ca377e386676ce33cdee7e0091534e5fd9f96c32",
  "tests/editorial-review-232.test.js": "06208f4d1544d6d48c3f4ea8394e69ecc0eceaa855267215fe459b509137729b",
  "tests/editorial-review-233.test.js": "3dee998998f898611ec737c32fb861622446d253742a0b409657b1baa67f5fb8",
  "tests/editorial-review-234.test.js": "13f8ae4a64c59b8a48d8dc4b00acc382841ff56086078b15d93b4de524bfe444",
  "tests/fixtures/practice-prompts-268.json": "e161e23c2beee63ab547bfea7982381c7656d389567340580ab8f9c4d0dcd068",
  "tests/helpers/derive-practice-268.cjs": "2e1b860b6269c1a5b144f7349acb4d586c450d9731a913954022514c53d51695",
  "tests/issue161-inventory.test.js": "a78a93dfee30c6e6ffa37d5d4336a056f3c9f597fdc151384e13fd36b57d84b9",
  "tests/issue259-practice.test.cjs": "832e11adb1cc15b1a8a30c1fe3aeef2028f1ca009a1935a82910e5159706799a",
  "tests/l039-explanation.test.js": "d1c40d9bfc5a6ea94c214af5d59b69bf01c8511d1e6d9d4c4f60fd92cee6afe6",
  "tests/ledger-opening-migration.test.js": "1d86d8c70c425479b452722c9c29a5da0b84667e2951131521846baa89e66a2c",
  "tests/user-facing-copy-contract.test.js": "2413ecde783b20fdbf657e490bde892706b7a356720da70bd5180a6dd0854fdf"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-practice-successor-268.cjs'].sort(),'exact Release268 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['scripts/issue259/control.py','scripts/issue259/derive.py','scripts/issue259/evidence.json','scripts/issue259/replay.py','scripts/issue259/github.cjs','scripts/issue259/batch.cjs','scripts/issue259/worker.cjs','scripts/issue259/review-queue.cjs','scripts/issue259/tables.py','js/feedback.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-batch-successor-267.cjs','reports/auto-gate/audit-locks/phase-b-generation-231.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261220-268');assert.equal(m.previousRelease,'20261220-267');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,232);assert.equal(g.predecessor.generation,231);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/issue259-practice.test.cjs','tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs','tests/issue266-dispatch.test.cjs','tests/issue259-fy27-choices.test.cjs','tests/issue259-actions.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE268_GEN232_PRACTICE_PASS');
