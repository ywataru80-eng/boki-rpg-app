'use strict';
// Independent edge probes for the FY2026 UI. The page uses its own ephemeral local origin.
const edges=async (page,touch,evidence)=>{
  const results=[];
  const test=(name,actual,expected)=>results.push({name,actual,expected,pass:JSON.stringify(actual)===JSON.stringify(expected)});
  const start=id=>page.evaluate(id=>App.controller.start(id,{fresh:true}),id);
  const target=key=>page.locator('#question-form [data-cell-id="'+key+'"]');
  const result=async f=>f.evaluate(e=>[e.value,e.checkValidity()]);
  const canonical=async () =>page.evaluate(()=>{const c=App.controller,q=c.questions[c.currentId];return c.view.readAnswer(q);});
  await start('C002');
  const net=target('netIncome'),regular=target('cashAfter');
  const calc=async(f,digits)=>{
    if(touch)await f.tap();else await f.click();
    if(!await page.locator('.calculator').evaluate(e=>e.open))await page.locator('.calculator summary').click();
    for(const key of ['AC',...digits,'＝'])await page.locator('[data-action="calc"][data-calc="'+key+'"]').click();
    await page.locator('[data-action="calc-insert"]').click();
    return result(f);
  };
  if(!touch){
    for(const [v,expected] of [['−３８２，０００',['-382,000',true]],['－382000',['-382,000',true]],['-382,000',['-382,000',true]],['-',['-',false]],['--10',['--10',false]],['-3,82000',['-3,82000',false]],['-0.5',['-0.5',false]],['12,34',['12,34',false]],['1e3',['1e3',false]],['+123',['+123',false]],['0',['0',true]]]){
      await net.fill(v);
      test('signed replacement '+v,await result(net),expected);
    }
    await regular.fill('-500');
    test('negative refused in unsigned cash',await result(regular),['-500',false]);
    await regular.fill('');
    await net.fill('');
    await net.pressSequentially('-382000');
    test('negative keyboard',await result(net),['-382,000',true]);
    await net.press('Backspace');
    test('backspace',await result(net),['-38,200',true]);
    await net.press('0');
    test('append',await result(net),['-382,000',true]);
    await net.evaluate(e=>e.setSelectionRange(2,4));
    await net.press('7');
    test('replace middle',await result(net),['-37,000',true]);
    await net.evaluate(e=>e.setSelectionRange(0,1));
    await net.press('Delete');
    test('remove sign',await result(net),['37,000',true]);
    await net.fill('');
    await net.pressSequentially('-382000');
    await page.evaluate(()=>App.controller.saveDraft(false));
    await page.reload();
    await page.waitForFunction(()=>window.App?.controller);
    if(await page.locator("#app-notice-dialog").isVisible())await page.locator("#app-notice-confirm").click();
    await page.evaluate(()=>App.controller.start('C002'));
    test('localStorage resume signed',await result(net),['-382,000',true]);
    await start('J001');
    const journal=page.locator('.debit-amount').first();
    await journal.pressSequentially('3000000');
    test('journal positive typing',await result(journal),['3,000,000',true]);
    await journal.fill('-30');
    test('journal negative refused',await result(journal),['-30',false]);
    await start('C002');
  }
  test('unsigned calculator denied',await calc(regular,'0−1'),['',true]);
  test('signed calculator accepted',await calc(net,'0−382000'),['-382,000',true]);
  test('signed persists', (await canonical()).cells.netIncome,'-382,000');
  await start('L039');
  test('zero carry',await calc(target('nextBalance'),'0'),['0',true]);
  await start('C003');
  test('zero loss',await calc(target('saleLoss'),'0'),['0',true]);
  await start('L031');
  const field=target('balancePrinciple');
  if(await field.evaluate(e=>e.type)==='text'){
    await field.fill('一致する');
    await page.evaluate(()=>App.controller.saveDraft(false));
    await page.reload();
    await page.waitForFunction(()=>window.App?.controller);
    if(await page.locator('#app-notice-dialog').isVisible())await page.locator('#app-notice-confirm').click();
    await page.evaluate(()=>App.controller.start('L031'));
    test('keep the typed wording in a draft',await field.inputValue(),'一致する');
    for(const [k,v] of Object.entries(evidence.results.L031.computed))if(k!=='balancePrinciple')await target(k).fill(v);
    for(const term of ['一致','一致する','一致します。','等しい','同額','同額になる','一致しない','不一致','一致しません','同額ではない','一致するとは限らない','必ずしも一致するわけではない','','一致。']){
      await field.fill(term);
      const score=await page.evaluate(()=>{const c=App.controller,q=c.questions.L031;return GradingEngine.grade(q,c.view.readAnswer(q)).correct});
      test('L031 '+term,score,['一致','一致する','一致します。','等しい','同額','同額になる','一致。'].includes(term));
    }
  }
  return results;
};
// Test only the internal FY2027 draft render/answer path. Never activate it or attach it to student history.
const catalogue=(page,evidence)=>page.evaluate(async rows=>{
  const catalog=await CurriculumRegistry.prepareFY2027FullDraftCatalog();
  if(!catalog||CurriculumRegistry.active('FY2027')!==null)throw Error('approval boundary');
  const view=new AppView(document);
  const result={count:0,cells:0,mismatches:{},alignment:{},errors:{},examples:{},invalid:[]};
  for(const [id,values] of Object.entries(rows)){
    const q=catalog.questions[id];
    try {
      view.renderQuestion(q,{},'exam');
      const controls=[...document.querySelectorAll('.table-input')];
      if(JSON.stringify(controls.map(x=>x.dataset.cellId).sort())!==JSON.stringify(Object.keys(values).sort()))throw Error('field inventory');
      for(const input of controls){
        const v=values[input.dataset.cellId];
        input.value=String(v);
        if(!input.checkValidity())result.invalid.push([id,input.dataset.cellId,input.validationMessage]);
        result.cells++;
      }
      const res=GradingEngine.grade(q,view.readAnswer(q));
      if(!res.correct)result.mismatches[id]=res.details.filter(x=>!x.correct);
      const table=document.querySelector('#table-container table.answer-table');
      if(table&&q.table.columns.every(k=>Object.hasOwn(q.table.rows[0],k))){
        for(const [rowIndex,row] of Array.from(table.tBodies[0].rows).entries()){
          const source=q.table.rows[rowIndex];
          for(const [j,cell] of Array.from(row.cells).entries()){
            const column=q.table.columns[j],v=source[column];
            let correct;
            if(v==='入力') correct=!!cell.querySelector('.table-input');
            else if(v===null)correct=!cell.querySelector('.table-input') && ['','—'].includes(cell.textContent);
            else if(typeof v==='number')correct=cell.textContent===v.toLocaleString('ja-JP');
            else correct=cell.textContent===view.tableLabel(v);
            if(!correct)(result.alignment[id]??=[]).push({row:rowIndex,column,expected:v,actual:cell.querySelector('.table-input')?'入力':cell.textContent});
          }
        }
      }
      if(id.startsWith('FY27-')&&table)result.examples[id]={columns:Array.from(table.tHead.rows[0].cells,c=>c.textContent),firstRow:Array.from(table.tBodies[0].rows[0].cells,c=>c.querySelector('.table-input')?.dataset.cellId||c.textContent)};
      result.count++;
    } catch(e){result.errors[id]=String(e);}
  }
  result.approved=CurriculumRegistry.officialFY2027Ids().length;
  result.active=CurriculumRegistry.active('FY2027')!==null;
  if(result.active||result.approved)throw Error('activation');
  return result;
},Object.fromEntries(Object.entries(evidence.results).map(([k,v])=>[k,v.computed])));

// Cross-check each compound side against the same order-insensitive grader.
// No submission or persistence on the student account.
const journalOrders = page => page.evaluate(async () => {
  const draft = await CurriculumRegistry.prepareFY2027FullDraftCatalog();
  const view = new AppView(document);
  const save = () => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
  const initial = save(), counters = [];
  // Saved wrong answers predate the removal of paper-note distractors.
  for (const [id, selector, value] of [
    ['J096', '.credit-account', '受取手形'],
    ['E002', '[data-cell-id="debitAccount"]', '支払手形'],
    ['FY27-X-ADD-07', '.debit-account', '受取手形']
  ]) {
    const q = draft.questions[id], saved = structuredClone(q.answer);
    const exam = draft.mockCandidates.includes(id);
    const side = selector === '.credit-account' ? 'credit' : 'debit';
    if (saved.cells) saved.cells.debitAccount = value;
    else saved[side][0].account = value;
    if (exam) view.renderFullDraftExamQuestion(draft, id, saved);
    else view.renderQuestion(q, saved, 'story');
    const field = document.querySelector((saved.cells ? '#table-container ' : '#journal-container ') + selector);
    const options = Array.from(field.options).filter(o => o.value && !o.disabled);
    const answer = exam ? view.readFullDraftExamAnswer(draft, id) : view.readAnswer(q);
    const read = saved.cells ? answer.cells.debitAccount : answer[side][0].account;
    if (field.value !== value || read !== value || !field.selectedOptions[0].hidden ||
        options.length !== 5 || options.some(o => /^(受取|支払)手形$/.test(o.value)) ||
        GradingEngine.grade(q, answer).correct) throw Error(id + ' legacy account');
  }
  const permutations = a => a.length < 2 ? [a] :
    a.flatMap((x, i) => permutations(a.filter((_, j) => i !== j)).map(tail => [x, ...tail]));
  const sides = ['debit', 'credit'];
  for (const [year, bank] of [['FY2026', QuestionData], ['FY2027', draft.questions]]) {
    for (const mode of ['story', 'training', 'review', 'exam']) {
      let count = 0, restored = 0;
      for (const q of Object.values(bank)) {
        if (q.type !== 'journal' || (year === 'FY2027' && mode !== 'exam' && draft.mockCandidates.includes(q.id))) continue;
        if (q.answer.debit.length + q.answer.credit.length < 3) continue;
        const check = ok => { if (!ok) throw Error([year, mode, q.id, 'journal row choices'].join(' ')); };
        function inspect(side, row) {
          const field = document.querySelectorAll('.' + side + '-account')[row];
          const options = Array.from(field.options, o => o.value).filter(Boolean);
          check(!field.disabled && options.length === 5 && new Set(options).size === 5);
          check(q.answer[side].every(line => options.includes(line.account)));
          if (mode === 'exam') check(JSON.stringify(options) === JSON.stringify(AppController.accountChoices(q, undefined, 'exam')));
          return field;
        }
        view.renderQuestion(q, {}, mode);
        for (const side of sides) q.answer[side].forEach((_, i) => inspect(side, i));
        for (const debit of permutations(q.answer.debit)) for (const credit of permutations(q.answer.credit)) {
          const ordered = {debit, credit};
          view.renderQuestion(q, ordered, mode);
          check(GradingEngine.grade(q, view.readAnswer(q)).correct);
          const wrong = structuredClone(ordered);
          wrong.debit[0].amount++; wrong.credit[0].amount++;
          check(!GradingEngine.grade(q, wrong).correct);
          count++;
        }
        if (mode === 'exam') continue;
        for (const side of sides) {
          // A previous release dropped all earlier unanswered lines on save.
          for (const line of q.answer[side].slice(1)) {
            for (const account of AppController.accountChoices(q, line.account, mode)) {
              const compact = {[side]: [{account, amount: 6000}]};
              view.renderQuestion(q, compact, mode);
              check(inspect(side, 0).value === account);
              const reread = view.readAnswer(q)[side];
              check(reread.length === 1 && reread[0].amount === 6000 && reread[0].account === account);
            }
          }
          if (q.answer[side].length > 1) {
            view.renderQuestion(q, {[side]: [{account: 'unlisted-account', amount: 1}]}, mode);
            check(inspect(side, 0).value === '');
          }
        }
        for (let index = 0; index < 5; index++) {
          const saved = {};
          for (const side of sides) saved[side] = q.answer[side].map(line => ({
            account: AppController.accountChoices(q, line.account, mode)[index], amount: line.amount
          }));
          view.renderQuestion(q, saved, mode);
          for (const side of sides) saved[side].forEach((line, i) => {
            check(inspect(side, i).value === line.account);
            restored++;
          });
        }
      }
      counters.push([count, restored]);
    }
  }
  if (initial !== save() || CurriculumRegistry.active('FY2027')) throw Error('unexpected student state change');
  return counters;
});

const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const {audit}=require('../../scripts/fy2027-cell-audit.cjs');
const root=path.resolve(__dirname,'../..');
const server=http.createServer((req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname;
  const name=route==='/'?'/index.html':route;
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+'/')||!/^\/(index\.html|form-a\.html|service-worker\.js|manifest\.webmanifest|pwa-release-manifest\.json|(css|js|icons|data)\/[^/]+)$/.test(name)
      ||!fs.existsSync(file)||!fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.setHeader('content-type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  const evidence={};await audit(data=>{evidence.results=data;});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try {
    browser=await chromium.launch(process.env.BROWSER_BIN?{executablePath:process.env.BROWSER_BIN}:{});
    for(const [width,touch] of [[1280,false],[390,true]]){
      const page=await browser.newPage({viewport:{width,height:900},hasTouch:touch,isMobile:touch});
      const errors=[];page.on('pageerror',e=>errors.push(String(e)));
      await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?year=FY2026');
      await page.waitForFunction(()=>window.App?.controller);
      const tests=await edges(page,touch,evidence);
      assert.equal(tests.length,touch?20:40);
      assert.deepEqual(tests.filter(x=>!x.pass),[]);
      await page.evaluate(()=>App.controller.start('C002',{fresh:true}));
      if(!touch){
        for(const [k,v] of Object.entries(evidence.results.C002.computed)){
          const f=page.locator('#question-form [data-cell-id="'+k+'"]');
          await f.fill('');await f.pressSequentially(String(v));
        }
        const result=await page.evaluate(()=>{
          const c=App.controller,q=c.questions.C002,form=document.getElementById('question-form');
          let submitted=false;form.addEventListener('submit',()=>{submitted=true;},{capture:true,once:true});
          const correct=GradingEngine.grade(q,c.view.readAnswer(q)).correct;
          form.requestSubmit();return {correct,submitted};
        });
        assert.deepEqual(result,{correct:true,submitted:true});
      }
      const r=await catalogue(page,evidence);
      assert.deepEqual([r.count,r.cells,r.approved,r.active],[155,563,0,false]);
      assert.deepEqual([r.alignment,r.invalid,r.errors,r.mismatches,errors],[{},[],{},{},[]]);
      for (const id of ['FY27-C001','FY27-C002','FY27-R-L042','FY27-R-L043']) assert(r.examples[id]);
      console.log(JSON.stringify({browser:browser.version(),width,edges:tests.length,cells:r.cells,approved:r.approved}));
      const orders = await journalOrders(page);
      assert.deepEqual(orders, [[116,575],[116,575],[116,575],[116,0],[122,615],[122,615],[122,615],[156,0]]);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({width, orders}));
      await page.close();
    }
  }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
