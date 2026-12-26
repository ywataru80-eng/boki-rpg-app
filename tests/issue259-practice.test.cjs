'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const oldPrompts=require('./fixtures/practice-prompts-268.json');
const additions=require('./fixtures/practice-prompts-270.json');
const latest=require('./fixtures/practice-prompts-271.json');
const prompts={...oldPrompts,...additions,...latest};
const env={window:{}};
for(const file of ['data/accounting-domain.js','data/questions.js','data/accounting-oracle.js','data/fy2027-curriculum.js','js/view.js','js/engine.js'])
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env,{filename:file});
const {AppView:View,QuestionData:qs,CurriculumRegistry:R,GradingEngine:G}=env.window;
const before=JSON.stringify(qs),catalog=R.active('FY2026');
assert.equal(R.active('FY2027'),null);
const ids=new Set('J003 J008 J009 J014 J015 J016 J022 J023 J025 J028 J029 J030 J033 J035 J040 J043 J045 J046 J050 J053 J057 J058 J059 J064 J065 J066 J072 J073 J075 J078 J079 J080 J083 J085 J090 J095 J096 J100 J103 J108 J109 J114 J115 J116 J122 J123 J125 L029'.split(' '));
assert.equal(ids.size,48);
assert.equal(Object.keys(qs).length,300);
assert.equal(Object.keys(oldPrompts).length,28);
assert.equal(Object.keys(additions).length,19);
assert.equal(Object.keys({...oldPrompts,...additions}).length,47);
assert.equal(Object.keys(latest).length,45);
assert.equal(Object.keys(prompts).length,92);
const more=new Set('J001 J101 J002 J052 J102 J004 J054 J104 J005 J055 J105 J006 J056 J106 J007 J107 J010 J060 J110 J011 J061 J111 E013'.split(' '));
assert.equal(more.size,23);
assert.equal(new Set([...ids,...more]).size,71);
const derive=require('./helpers/derive-practice-270.cjs');
const rest=new Set('J012 J013 J017 J018 J019 J020 J021 J024 J026 J027 J031 J032 J034 J036 J037 J038 J039 J041 J042 J044 J047 J048 J049 J051 J062 J063 J067 J068 J069 J070 J071 J074 J076 J077 J081 J082 J084 J086 J087 J088 J089 J091 J092 J093 J094 J097 J098 J099 J112 J113 J117 J118 J119 J120 J121 J124 J126 J127 J148 J149 J150'.split(' '));
assert.equal(rest.size,61);
assert.equal(new Set([...ids,...more,...rest]).size,132);
const journals=Object.values(qs).filter(q=>q.type==='journal'&&!catalog.examPool.includes(q.id));
assert.equal(journals.length,130);
for(const q of journals)assert.notStrictEqual(View.preview(q),q,q.id+' missing practice');
for(const q of Object.values(qs)){
  const id=q.id;
  assert.strictEqual(View.preview(q,'exam'),q);
  const other={...q};assert.strictEqual(View.preview(other,'story'),other);
  const orphan={...q,id:'J999'};assert.strictEqual(View.preview(orphan,'story'),orphan);
  for(const mode of ['story','training','review','desk']){
    const preview=View.preview(q,mode);
    if(!ids.has(id)&&!more.has(id)&&!rest.has(id)){assert.strictEqual(preview,q);continue;}
    assert(!catalog.examPool.includes(id));
    assert.notEqual(preview,q);
    assert.equal(preview.question,prompts[id]??q.question,id);
    assert.deepEqual(preview.question.match(/[0-9,]+円/g),q.question.match(/[0-9,]+円/g),id);
    const elements={};
    function element(){return {textContent:'',hidden:false,append(...nodes){this.children=nodes;},remove(){this.removed=true;}};}
    const doc={getElementById:key=>elements[key]??=element(),createElement:element,querySelector:()=>null};
    const view=new View(doc),stop=new Error('before input');
    view.renderMaterials=()=>{throw stop;};
    assert.throws(()=>view.renderQuestion(q,{},mode),e=>e===stop);
    const e=key=>elements[key]?.textContent||'';
    assert.equal(e('q-text'),preview.question);
    assert.equal(e('q-category'),'第'+q.chapter+'章｜'+preview.category);
    if(mode==='story'){
      assert(e('q-context').length>=20,id);
      for(const tag of q.story.match(/〔調査 [0-9]+[/][0-9]+〕/g)||[])assert(e('q-context').includes(tag),id);
    }
    const forbidden={J012:'電子記録債務',J062:'電子記録債務',J112:'電子記録債務',
      J013:'電子記録債権',J063:'電子記録債権',J113:'電子記録債権',
      J018:'現金過不足',J068:'現金過不足',J118:'現金過不足',
      J024:'仮払金',J074:'仮払金',J124:'仮払金',J027:'借入金',J077:'借入金',J127:'借入金',
      J126:'借入金',J150:'受取手形',J001:'資本金',J101:'資本金',J010:'売掛金',J060:'売掛金',J110:'売掛金',
      J011:'買掛金',J061:'買掛金',J111:'買掛金',E013:'前払金',J016:'前受金',J028:'預り金',J078:'預り金',J030:'法定福利費',J033:'貸付金',J035:'貯蔵品',J045:'貸倒引当金繰入',
      J053:'当座預金',J083:'貸付金',J085:'仮受金',J095:'貸倒引当金繰入',J108:'仕入返品',J109:'売上返品',J125:'立替金'};
    view.renderHint(1,'FALLBACK');const first=e('hint-text');assert(!view.practiceCalculation);
    view.renderHint(2,'FALLBACK');const second=e('hint-text'),details=view.practiceCalculation;
    const third=details.children[1].textContent;
    assert.equal(new Set([first,second,third]).size,3);
    for(const item of [first,second,third])assert(item.length>=16&&!item.includes('FALLBACK'),id);
    if(forbidden[id])for(const item of [e('q-text'),e('q-category'),e('q-context'),e('q-task'),first,second,third])
      assert(!item.includes(forbidden[id]),id+' discloses '+forbidden[id]);
    assert.throws(()=>view.renderQuestion(q,{},'exam'),e=>e===stop);
    assert.equal(view.practiceHint,null);assert.equal(e('q-text'),q.question);
    assert.equal(elements['protected-learning'].hidden,true);
  }
}
const line=(account,amount)=>({account,amount});
for(const [id,d,c,n] of [['J016','現金','前受金',70000],['J085','普通預金','仮受金',30000],
  ['J108','買掛金','仕入',50000],['J109','売上','売掛金',44000],['J125','立替金','現金',38000]]){
  const grade=(a,b,amount=n)=>G.grade(qs[id],{debit:[line(a,amount)],credit:b?[line(b,amount)]:[]}).correct;
  assert(grade(d,c));assert(!grade(d,c,n+1));assert(!grade(c,d));assert(!grade(d,null));assert(!grade('未払金',c));
}
const fifo=(amount,remaining)=>G.grade(qs.L029,{cells:{r3_unitPrice:1200,r3_amount:amount,r4_amount:remaining}}).correct;
assert(fifo(25*1200,(69-25)*1200+20*1500));
assert(!fifo(20*1500+5*1200,64*1200));assert(!fifo(31500,81300));
// Solve from the displayed facts, with no access to reference answer rows.
const solve=require('./helpers/derive-practice-268.cjs');
const expected=solve(Object.fromEntries([...ids].map(id=>[id,{question:View.preview(qs[id]).question,rows:structuredClone(qs[id].table?.rows)}])));
for(const id of more){
  const q=qs[id],preview=View.preview(q);
  assert.equal(View.navigationPreview(q).question,preview.question);
  assert.equal(View.navigationPreview(q).category,preview.category);
  const result=derive({question:preview.question,materials:structuredClone(q.materials)});
  if(id==='E013'){
    const accepts=cells=>G.grade(q,{cells}).correct;
    assert(accepts(result.cells));
    for(const patch of [{debitAmount:70001,creditAmount:70001},{debitAccount:'仕入',creditAccount:'前払金'},
      {creditAccount:'普通預金'},{debitAmount:''},{creditAmount:''},{debitAccount:''},{creditAccount:''}])
      assert(!accepts({...result.cells,...patch}));
    const panel={replaceChildren(){},append(...elements){this.children=elements;}};
    const view=new View({getElementById:()=>panel,createElement:()=>({append(){}})});
    view.questionMode='training';
    for(const [cells,match] of [[{creditAccount:'普通預金'},'すでに正しい'],[{debitAccount:'仕入'},'反対側'],
      [{debitAmount:70001},'内金の額'],[{creditAccount:'現金'},'受領前']]){
      const answer={cells:{...result.cells,...cells}};
      view.renderErrorSummary(q,G.grade(q,answer),answer);
      assert(panel.children.find(node=>node.className==='practice-review')?.textContent.includes(match));
    }
  }else expected[id]=result;
}
const solveRemaining=require('./helpers/derive-practice-271.cjs');
for(const id of rest){
  const q=qs[id],displayed=View.preview(q).question;
  const result=solveRemaining(id,q.question);
  assert.equal(displayed,latest[id]??q.question);
  assert.deepEqual(displayed.match(/[0-9,]+円/g),q.question.match(/[0-9,]+円/g));
  assert.throws(()=>solveRemaining(id,q.question+'取消'));
  expected[id]=result;
}
for(const [id,entry] of Object.entries(expected)){
  const grade=answer=>G.grade(qs[id],answer).correct;
  assert(grade(entry),id);
  if(id==='L029')continue;
  assert(!grade({debit:entry.credit,credit:entry.debit}),id+' reversed');
  for(const side of ['debit','credit'])for(const [i,line] of entry[side].entries()){
    const short=structuredClone(entry);short[side].splice(i,1);assert(!grade(short),id+' missing');
    const other=structuredClone(entry);other[side][i].account=line.account==='現金'?'普通預金':'現金';
    assert(!grade(other),id+' account');
  }
  const wrong=structuredClone(entry);wrong.debit[0].amount++;wrong.credit[0].amount++;
  assert(!grade(wrong),id+' balanced wrong amount');
}
for(const [amount,match] of [['36,000','新しい在庫'],['３６，０００','新しい在庫'],['31,500','掛け直そう'],['30,000','繰越分の残数']]){
  const panel={children:[],replaceChildren(){},append(...els){this.children.push(...els);}};
  const view=new View({getElementById:()=>panel,createElement:()=>({append(){}})});
  view.questionMode='training';
  const q=qs.L029,answer={cells:{r3_unitPrice:'1,200',r3_amount:amount,r4_amount:'76,800'}};
  view.renderErrorSummary(q,G.grade(q,answer),answer);
  assert(panel.children.find(node=>node.className==='practice-review')?.textContent.includes(match));
}
assert.equal(JSON.stringify(qs),before);
for(const id of ['J048','J098','J150','J018','J020','J021','J032']){
  const panel={replaceChildren(){},append(...els){this.children=els;}};
  const view=new View({getElementById:()=>panel,createElement:()=>({append(){}})});
  const q=qs[id];
  view.questionMode='training';
  const review=change=>{
    const answer=structuredClone(expected[id]);change(answer);
    const score=G.grade(q,answer);assert(!score.correct);
    view.renderErrorSummary(q,score,answer);
    return panel.children.find(node=>node.className==='practice-review').textContent;
  };
  if(['J048','J098','J150'].includes(id)){
    assert.match(review(x=>{x.credit[0].amount++;x.debit[0].amount++;}),id==='J150'?/額面/:/期首と期末/);
    assert.match(review(x=>x.credit.pop()),/必要な行/);
  }else{
    const [account,match]={J018:['現金',/記録済み/],J020:['小口現金',/補給/],
      J021:['買掛金',/購入目的/],J032:['貯蔵品',/印紙/]}[id];
    assert.match(review(x=>{x.debit[0].account=account;}),match);
  }
}
assert.equal(JSON.stringify(qs),before);
console.log('PASS practice 300 IDs, 132 lessons, 92 exact prompts, four study modes, isolated exam and foreign objects');

// Every FY2026 non-exam journal must avoid exact answer labels on the
// dashboard and in the review queue. Never transform a foreign object.
const labeled = [], protectedOriginals = [];
for (const q of Object.values(qs)) {
  for (const mode of ['story','training','review','desk']) {
    const nav = View.navigationPreview(q,mode);
    const other = {...q};
    assert.strictEqual(View.navigationPreview(other,mode),other);
    assert.strictEqual(View.navigationPreview(q,'exam'),q);
    assert.strictEqual(View.navigationPreview(q,'unknown'),q);
    if (catalog.examPool.includes(q.id)) { assert.strictEqual(nav,q); continue; }
    const original = View.preview(q,mode);
    assert.equal(nav.question,original.question);
    if (q.type !== 'journal') { assert.equal(nav.category,original.category); continue; }
    const accounts = [...q.answer.debit,...q.answer.credit].map(r=>r.account);
    assert(nav.category && !accounts.includes(nav.category),q.id+' navigation');
    if (mode==='story' && accounts.includes(q.category)) protectedOriginals.push(q.id);
    if (!accounts.includes(original.category)) assert.equal(nav.category,original.category);
    else if (mode==='story') labeled.push(q.id);
  }
}
assert.deepEqual(labeled,[]);
assert.deepEqual(protectedOriginals.filter(id=>rest.has(id)).sort(),'J012 J013 J017 J019 J026 J031 J036 J037 J062 J063 J067 J069 J076 J081 J086 J087 J112 J113 J117 J119 J126 J148 J149'.split(' '));
assert.equal(JSON.stringify(qs),before);
console.log('PASS exact answer headings removed from 23 more practice navigation entries');
