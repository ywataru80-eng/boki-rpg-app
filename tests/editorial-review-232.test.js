'use strict';
// Release232 / Generation186: evidence-aligned Chapter 4; preserve all 300 runtime questions.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),vm=require('node:vm');
const BASE='61c06adf3b6a7d59b7cb54a9b74bcc0ddc519dba',domain=fs.readFileSync('data/accounting-domain.js','utf8');
const load=src=>{const scope={window:{},console};vm.runInNewContext(domain,scope);scope.AccountingDomain=scope.window.AccountingDomain;vm.runInNewContext(src,scope);return scope.window;};
const prev=load(cp.execFileSync('git',['show',BASE+':data/questions.js'],{encoding:'utf8',maxBuffer:16*1024*1024}));
const successor=['20261103-234','20261105-235','20261107-236','20261115-237','20261116-238','20261119-239','20261123-240','20261123-241','20261126-242','20261126-243','20261126-244','20261126-245','20261126-246','20261126-247','20261127-248','20261127-249','20261128-250','20261128-251','20261129-252','20261129-253','20261129-254','20261130-255','20261201-256','20261201-257','20261204-258','20261207-259','20261213-260','20261213-261','20261214-262','20261215-263','20261217-264','20261217-265','20261219-266','20261220-267','20261220-268','20261220-269','20261221-270','20261221-271','20261227-272','20261228-273','20261229-274','20261230-275','20261231-276','20261231-277','20270101-278','20270102-279'].includes(JSON.parse(fs.readFileSync('pwa-release-manifest.json','utf8')).release);
const documentedSource=successor?cp.execFileSync('git',['show','c3689f0529e10519c71073acf6d75ec75bdd253a:data/questions.js'],{encoding:'utf8',maxBuffer:16*1024*1024}):fs.readFileSync('data/questions.js','utf8');
const current=load(documentedSource);
const ids=Object.keys(prev.QuestionData).sort();assert.equal(ids.length,300);assert.deepEqual(Object.keys(current.QuestionData).sort(),ids);
for(const id of ids)assert.equal(JSON.stringify(current.QuestionData[id]),JSON.stringify(prev.QuestionData[id]),id+' runtime must remain completely immutable');
assert.equal(current.AnchorScenes.length,36);
for(const old of prev.AnchorScenes){const cur=current.AnchorScenes.find(scene=>scene.sceneId===old.sceneId);assert(cur,old.sceneId);
 const fields=Object.keys(old).filter(key=>JSON.stringify(old[key])!==JSON.stringify(cur[key])).sort();
 assert.deepEqual(fields,old.sceneId==='CH04-REVERSAL'?['before','hook']:[],old.sceneId+' changed fields');
}
const scene=current.AnchorScenes.find(x=>x.sceneId==='CH04-REVERSAL');
assert(/一部.*判明/.test(scene.before)&&/残る差額.*証明しません/.test(scene.before));
assert(/原因未判明.*調査を続けます/.test(scene.hook));
assert([...scene.before].length<=120&&[...scene.hook].length<=100,'mobile surface limits');
for(const id of ['J017','J018','J020','J117','J118','J120'])assert.equal(JSON.stringify(current.QuestionData[id].answer),JSON.stringify(prev.QuestionData[id].answer));
const boss=current.AnchorScenes.find(x=>x.sceneId==='CH04-BOSS');
assert(/原因未判明/.test(boss.before),'BOSS must keep the shortage unresolved');
console.log('RELEASE232_GEN186_CH4_NARRATIVE_PASS: 300 questions immutable, one anchor corrected');
