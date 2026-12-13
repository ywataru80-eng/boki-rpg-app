'use strict';
// Release261. Only compound journal choices in non-exam rows change.
// Preserve legacy drafts, exam options, the grader, and all content.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const BASE='ef01c4e535e9b70d32f65b71fccac131110ec2a2', GEN='reports/auto-gate/audit-locks/phase-b-generation-225.json';
const expected=Object.freeze({
  ".github/visual/migration-release.cjs": "22f00e62976d19cf5af567cdeac5d26293ec2144bcdaae895efe58bae6aad77d",
  ".github/visual/run-issue259-input.cjs": "8eba92955de3f974fa09a2b01bf684608da9e7a82cf074185be2503221c05527",
  ".github/workflows/question-quality-ledger-audit.yml": "e36f1b015c8179d51635bdf4427dc218aa58548887d9fb78c82f540b4f0d476a",
  "form-a.html": "878020e4dcdd33934ca127c79129cf53a59f7a053e41798d91c3ec2857842596",
  "index.html": "e8feae7a6e121f4cf47a0dd15c5fa076ca73745d4e42d6da00d917c651145802",
  "js/view.js": "b5393a9062e34a75a4cdcd4525674c1f3111295a0297a8ab0165d9436611888c",
  "pwa-release-manifest.json": "c66de2530670b5688ceae43c59c75c98b39a05f45758089a0429be94392c79f7",
  "service-worker.js": "d83b1a31f387bb1ba859c470d9d727906dd8105474ca6e29c2e2f7690118c7b9",
  "tests/audit-matrix.test.js": "f9d958d55353dd711d2ca6ecd623e6760105470cae2572c4a26b36e78b515a44",
  "tests/editorial-review-230.test.js": "d678fa68fbe2d3076c9d733c5b6c6dd38eefc50494636aee2442689daafcd0bf",
  "tests/editorial-review-232.test.js": "70f609d30fc2468ac93ec02acf83bf4dc32fa7f4a3145ea751f9b783e03f0afd",
  "tests/editorial-review-233.test.js": "12300426d4f956ff36af01b5a5de590224e9672e52dcfce3a29504ad9a8b305d",
  "tests/editorial-review-234.test.js": "2d945e2a2707c7a1c600e7a9d1ae3b87b7dcdd8ef5906f314607d5b8063fe79a",
  "tests/issue161-inventory.test.js": "8df722d1c558b4c32da6f9b23e54dd55db5ae15cdd6784c7451aad0756316bcc",
  "tests/l039-explanation.test.js": "f5ca542263f072e597cacfb4ee6cffbe6c16c506f9509a098c69824bc08a79b4",
  "tests/ledger-opening-migration.test.js": "fd7088f8564057733ae1f0badb410bfe0e9d037c38a4311336a178a08bd69340",
  "tests/user-facing-copy-contract.test.js": "99f7591188387191b9ef5777a3db04539e3b0705fa0f7f521703dc8da9efb177"
});
const git=(...a)=>cp.execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
assert.equal(cp.spawnSync('git',['merge-base','--is-ancestor',BASE,'HEAD']).status,0);
const changed=git('diff','--name-only',BASE).split('\n').filter(Boolean);
const untracked=git('ls-files','--others','--exclude-standard').split('\n').filter(p=>p&&!['node_modules/','artifacts/','historical-quality/','reports/baseline-current/'].some(prefix=>p.startsWith(prefix)));
assert.deepEqual([...new Set([...changed,...untracked])].sort(),[...Object.keys(expected),GEN,'scripts/validate-issue259-rows-successor-261.cjs'].sort(),'exact Release261 scope');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const [p,digest] of Object.entries(expected))assert.equal(sha(p),digest,p+' exact content');
for(const name of ['js/controller.js','scripts/issue266-resume.cjs','data/questions.js','data/accounting-oracle.js','data/accounting-domain.js','data/fy2027-curriculum.js','js/engine.js','js/model.js','js/rpg.js','js/app.js','js/annual-storage.js','js/fy2027-exam-full-draft.js','scripts/validate-issue259-input-successor-260.cjs','reports/auto-gate/audit-locks/phase-b-generation-224.json']){
  assert.equal(git('hash-object',name),git('rev-parse',BASE+':'+name),name+' historical bytes');
}
const m=JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8'));
assert.equal(m.release,'20261213-261');assert.equal(m.previousRelease,'20261213-260');
for(const k of ['assets','pages'])for(const [p,h] of Object.entries(m[k]))assert.equal(sha(p),h,p+' manifest');
for(const name of ['index.html','form-a.html','service-worker.js'])assert.equal(fs.readFileSync(name,'utf8').trim(),git('show',BASE+':'+name).replaceAll(m.previousRelease,m.release));
const g=JSON.parse(fs.readFileSync(GEN,'utf8'));
assert.equal(g.generation,225);assert.equal(g.predecessor.generation,224);
const l=require('./qa/phase-b-lifecycle');
const result=cp.spawnSync('git',['cat-file','-e','HEAD:'+GEN]).status===0?l.verifyCurrent():l.verifyCandidate(g);
assert(result.ok,result.errors.join('; '));
const {expectedContentRevision}=require('../.github/visual/migration-release.cjs');
assert.equal(expectedContentRevision(m.release),6);assert.equal(expectedContentRevision(m.previousRelease),6);
assert.throws(()=>expectedContentRevision('unknown'),/unrecognized release/);
for(const file of ['tests/fy2027-admission-review-contract.cjs','tests/fy2027-full-draft-verify-registry.cjs','tests/fy2027-role-and-startup-verification.cjs','tests/issue266-resume.test.cjs'])
  cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
console.log('RELEASE261_GEN225_JOURNAL_ROWS_PASS');
