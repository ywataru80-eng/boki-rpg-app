'use strict';
const fs=require('fs'),http=require('http'),path=require('path');
const {chromium,webkit}=require('playwright');
const ROOT=path.resolve(__dirname,'../..');
const OUTPUT=path.join(ROOT,'artifacts','worksheet-mobile');
const viewports=[320,375,390,430];
const engines={chromium,webkit};
const evidence={status:'RUNNING',reports:[],failures:[]};
const mime={'.css':'text/css','.html':'text/html','.js':'text/javascript'};
const write=()=>{fs.mkdirSync(OUTPUT,{recursive:true});fs.writeFileSync(path.join(OUTPUT,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const relative=pathname==='/'?'.github/visual/worksheet-mobile.html':pathname.slice(1);
  const file=path.resolve(ROOT,relative);
  if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end('not found');}
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
  res.end(fs.readFileSync(file));
});
// A fitted page may still hide an input in a horizontally scrollable table.
// After D001 evidence has been captured, check all 38 fields of the separate
// three-column forms, including the widest accepted free-text account.
async function checkShortWorksheets(page) {
  return page.evaluate(() => {
    const wrap=document.getElementById('table-container');
    const v=new window.AppView(document);
    v.calculatorFirstInput=true;
    const errors=[];
    let count=0;
    for(let n=2;n<=18;n++){
      const id='D'+String(n).padStart(3,'0'), q=window.QuestionData[id];
      v.renderTable(q,{cells:{}});
      const fields=[...wrap.querySelectorAll('.table-input')];
      const bounds=wrap.getBoundingClientRect();
      if(fields.length!==q.table.inputCells.length || wrap.scrollWidth>wrap.clientWidth+1)
        errors.push(id+' container');
      for(const el of fields){
        const cell=el.dataset.cellId;
        if(id==='D007'&&cell==='contraAccount')el.value='備品減価償却累計額';
        const r=el.getBoundingClientRect();
        if(!q.table.inputCells.includes(cell)||r.width<44||r.height<44||r.left<bounds.left-1||
           r.right>bounds.right+1||el.scrollWidth>el.clientWidth+1) errors.push(id+' '+cell);
        count++;
      }
    }
    if(count!==38)errors.push('total '+count);
    return {count,errors};
  });
}

async function measure(page,width){
  return page.evaluate(width=>{
    const qs=s=>[...document.querySelectorAll(s)];
    const rect=e=>e.getBoundingClientRect();
    const materialsWrap=document.querySelector('.materials-table-wrap');
    const materialsTable=document.querySelector('.materials-table');
    const container=document.getElementById('table-container');
    const sections=qs('.worksheet-mobile-section');
    const tables=qs('.worksheet-mobile-table');
    const inputs=qs('.worksheet-mobile-input');
    const references=qs('.worksheet-mobile-reference');
    const comparisonHost=document.getElementById('visual-answer-comparison');
    const comparisonFlow=document.querySelector('.worksheet-comparison-mobile-flow');
    const comparisonSections=qs('.worksheet-comparison-mobile-section');
    const comparisonTables=qs('.worksheet-comparison-mobile-table');
    const comparisonPairs=qs('.worksheet-comparison-mobile-table .worksheet-comparison-pair');
    const calculator=document.querySelector('.calculator');
    const selected=document.querySelector('.worksheet-mobile-input.calculator-selected');
    const form=document.getElementById('question-form');
    const calculatorRect=calculator&&calculator.open?rect(calculator):null;
    const selectedRect=selected?rect(selected):null;
    return {
      width,
      pageOverflow:document.documentElement.scrollWidth>window.innerWidth+1||document.body.scrollWidth>window.innerWidth+1,
      questionText:document.getElementById('q-text')?.textContent||'',
      materialHeading:document.querySelector('#question-materials>h3')?.textContent||'',
      materialScroll:materialsWrap?materialsWrap.scrollWidth-materialsWrap.clientWidth:999,
      materialRight:materialsTable?rect(materialsTable).right:999,
      materialWrapRight:materialsWrap?rect(materialsWrap).right:0,
      adjustments:qs('.question-adjustments li').map(e=>e.textContent),
      containerScroll:container?container.scrollWidth-container.clientWidth:999,
      containerClass:container?.className||'',
      desktopWorksheetCount:qs('.eight-column-worksheet').length,
      sectionTitles:sections.map(e=>e.dataset.worksheetGroup),
      sectionCount:sections.length,
      tableCount:tables.length,
      tableFit:tables.every(table=>{const section=table.closest('.worksheet-mobile-section');return rect(table).left>=rect(section).left-1&&rect(table).right<=rect(section).right+1;}),
      inputCount:inputs.length,
      inputFit:inputs.every(input=>{const cell=input.closest('td');return rect(input).left>=rect(cell).left-1&&rect(input).right<=rect(cell).right+1&&parseFloat(getComputedStyle(input).fontSize)>=16;}),
      inputIds:inputs.map(e=>e.dataset.cellId),
      referenceCount:references.length,
      referenceLabels:references.map(e=>e.querySelector('strong')?.textContent||''),
      referenceTexts:references.map(e=>e.querySelector('p')?.textContent||''),
      comparisonHostScroll:comparisonHost?comparisonHost.scrollWidth-comparisonHost.clientWidth:999,
      comparisonFlowPresent:Boolean(comparisonFlow),
      desktopComparisonCount:qs('.worksheet-answer-comparison').length,
      comparisonSectionCount:comparisonSections.length,
      comparisonSectionTitles:comparisonSections.map(e=>e.dataset.worksheetComparisonGroup),
      comparisonTableCount:comparisonTables.length,
      comparisonTableFit:comparisonTables.every(table=>{const section=table.closest('.worksheet-comparison-mobile-section');return rect(table).left>=rect(section).left-1&&rect(table).right<=rect(section).right+1;}),
      comparisonPairFit:comparisonPairs.every(pair=>{const cell=pair.closest('td');return rect(pair).left>=rect(cell).left-1&&rect(pair).right<=rect(cell).right+1;}),
      calculatorOpen:Boolean(calculator?.open),
      calculatorContextual:Boolean(calculator?.classList.contains('calculator-contextual-float')),
      calculatorPosition:calculator?getComputedStyle(calculator).position:'',
      calculatorPlacement:calculator?.dataset?.placement||'',
      formDockActive:Boolean(form?.classList.contains('calculator-dock-active')),
      formPaddingBottom:form?parseFloat(getComputedStyle(form).paddingBottom)||0:0,
      selectedNonOverlapping:Boolean(selectedRect&&calculatorRect&&(calculatorRect.bottom<=selectedRect.top||calculatorRect.top>=selectedRect.bottom||calculatorRect.right<=selectedRect.left||calculatorRect.left>=selectedRect.right)),
      selectedAnchored:Boolean(selectedRect&&calculatorRect&&(
        calculator?.dataset?.placement==='below'
          ? Math.abs(calculatorRect.top-(selectedRect.bottom+8))<=5
          : calculator?.dataset?.placement==='above'
            ? Math.abs(calculatorRect.bottom-(selectedRect.top-8))<=5
            : false
      )),
      anchorDelta:selectedRect&&calculatorRect
        ? calculator?.dataset?.placement==='below'
          ? calculatorRect.top-(selectedRect.bottom+8)
          : calculator?.dataset?.placement==='above'
            ? calculatorRect.bottom-(selectedRect.top-8)
            : null
        : null,
      selectedTop:selectedRect?.top??null,
      selectedBottom:selectedRect?.bottom??null,
      calculatorTop:calculatorRect?.top??null,
      calculatorBottom:calculatorRect?.bottom??null,
      visualViewportTop:Number(window.visualViewport?.offsetTop||0),
      pageScrollY:Number(window.scrollY||window.pageYOffset||0),
      selectedScrollY:selectedRect?.top||0
    };
  },width);
}
// Real application, separate browser context per engine. Exercise rotation,
// a completed mock and a stale review using the same controls as a learner.
async function checkLearningRoutes(browser,base) {
  const assert = require('node:assert/strict');
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(new URL('/index.html',base).href);
    await page.waitForFunction(()=>window.App?.controller);
    await page.tap('[data-action=placement-skip]');
    await page.tap('.mode-nav [data-mode=desk]');
    await page.tap('#completion-progress summary');
    assert.equal(await page.locator('#completion-progress li').count(),8);
    assert.equal(await page.locator('#player-status[data-completed]').count(),0);
    await page.tap('.mode-nav [data-mode=training]');
    await page.tap('#training-list [data-question-id=D009]');
    await page.tap('[data-cell-id=insurance_adjustment]');
    await page.waitForSelector('.calculator.calculator-contextual-float[open]');
    for (const [width,height] of [[568,320],[844,390],[390,844]]) {
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>{
        const calc=document.querySelector('details.calculator');
        // Consecutive landscape sizes both use 'beside'. Wait for the
        // actual reposition, not just the browser's new innerWidth.
        const c=App.controller;
        return innerWidth===w && c.calculatorPositionFrame==null &&
          c.calculatorPlacement?.viewportWidth===w &&
          (w===390 ? ['above','below'] : ['beside']).includes(calc.dataset.placement);
      },width);
      if (width===390) break;
      const fit=await page.evaluate(()=>{
        const calc=document.querySelector('details.calculator'), panel=calc.getBoundingClientRect();
        const table=document.querySelector('.table-question-wrap'), inputs=[...table.querySelectorAll('.table-input')];
        return inputs.length===3 && inputs.every(input=>input.getBoundingClientRect().right<=panel.left) &&
          table.scrollWidth<=table.clientWidth+1 && calc.scrollWidth<=calc.clientWidth+1 &&
          panel.top>=0 && panel.bottom<=innerHeight+1 && panel.right<=innerWidth+1;
      });
      assert.equal(fit,true,'visible cells alongside calculator at '+width);
      await page.tap('[data-cell-id=debitAccount]');
      await page.tap('[data-cell-id=insurance_adjustment]');
      for (const key of ['AC','4','9','0','0','0']) await page.tap('[data-calc="'+key+'"]');
      await page.tap('[data-action=calc-insert]');
      assert.equal((await page.inputValue('[data-cell-id=insurance_adjustment]')).replaceAll(',',''),'49000');
    }
    // A second visualViewport callback used to expand the clamped keypad
    // over all three inputs even when the viewport had not changed.
    await page.setViewportSize({width:320,height:568});
    await page.waitForFunction(()=>innerWidth===320 && visualViewport.width===320 &&
      App.controller.calculatorPositionFrame==null && App.controller.calculatorPlacement?.viewportWidth===320);
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const duplicateResize=await page.evaluate(async()=>{
      const c=App.controller, amount=document.querySelector('[data-cell-id=insurance_adjustment]');
      const calc=document.querySelector('details.calculator');
      if(c.calculatorTarget!==amount || !calc.open)throw Error('worksheet amount must remain selected');
      scrollBy(0,amount.getBoundingClientRect().top-254);
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      const sample=keep=>{
        c.positionCalculatorNearTarget(amount,calc,keep);
        const panel=calc.getBoundingClientRect(),target=amount.getBoundingClientRect();
        const fields=[...document.querySelectorAll('#question-form .table-input')];
        return {middle:target.top>=240 && target.top<=270,
          clear:fields.length===3 && fields.every(f=>f.getBoundingClientRect().bottom<panel.top),
          bounded:panel.bottom<=innerHeight && panel.height>=120};
      };
      return [sample(false),sample(true),sample(true)];
    });
    for(const frame of duplicateResize)
      assert.deepEqual(frame,{middle:true,clear:true,bounded:true},'duplicate portrait resize');
    assert.equal((await page.inputValue('[data-cell-id=insurance_adjustment]')).replaceAll(',',''),'49000');
    await page.tap('details.calculator summary');
    const result=await page.evaluate(()=>{
      const c=App.controller,m=c.model;
      const session=c.ensureExamSession();
      c.stopExamTimer();
      if (!session.ids.includes('D013')) throw Error('expected mock worksheet');
      c.start('D013');
      c.view.applyRetryDraft(c.questions.D013,{cells:{insurance_adjustment:159000/6,insurance_expense_after:159000*5/6}});
      c.submit();
      if (!session.scores.D013?.correct || !c.finishExam(false,session.endAt,true)) throw Error('mock grade');
      const realNow=Date.now;
      try {
        const due=m.state.reviewSchedule.D013.dueAt;
        Date.now=()=>due;
        c.showMode('review');
        if (c.reviewIds().includes('D013') || c.rpgMission()?.id==='D013' ||
            m.learningContinuity().dueReviewCount || document.querySelector('#review-list [data-question-id=D013]')) throw Error('mock in review');
        c.showMode('training');
        c.start('L001');
        c.view.applyRetryDraft(c.questions.L001,{cells:{r2_balance:358000,r3_balance:331500}});
        c.submit();
        const at=m.state.reviewSchedule.L001.dueAt;
        Date.now=()=>at;
        c.showMode('review');
        const button=document.querySelector('#review-list [data-question-id=L021]');
        if (!button) throw Error('missing due variant');
        m.setDraft('L021',{cells:{r2_balance:'518000'}});
        const before=JSON.stringify([m.state.drafts,m.state.attempts,m.state.reviewSchedule,c.rpg.state]);
        Date.now=()=>at-1;
        button.click();
        return [c.currentId!=='L021',before===JSON.stringify([m.state.drafts,m.state.attempts,m.state.reviewSchedule,c.rpg.state]),
          !document.querySelector('#review-list [data-question-id=L021]')];
      } finally { Date.now=realNow; }
    });
    assert.deepEqual(result,[true,true,true]);
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
}
async function run(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/.github/visual/worksheet-mobile.html';
  write();
  try{
    for(const[name,launcher]of Object.entries(engines)){
      const browser=await launcher.launch();
      try{
        await checkLearningRoutes(browser,base);
        for(const width of viewports){
          for(const mode of ['problem','explanation']){
            const page=await browser.newPage({viewport:{width,height:900}});
            const errors=[];
            page.on('pageerror',e=>errors.push(String(e?.stack||e?.message||e)));
            try{
              const url=mode==='explanation'?base+'?view=explanation':base;
              await page.goto(url,{waitUntil:'load'});
              if(mode==='problem'){
                try{
                  await page.waitForFunction(()=>Boolean(
                    document.querySelector('.worksheet-mobile-input.calculator-selected') &&
                    document.querySelector('.calculator')?.open &&
                    document.querySelector('.calculator')?.classList.contains('calculator-contextual-float') &&
                    ['below','above'].includes(document.querySelector('.calculator')?.dataset?.placement||'')
                  ),null,{timeout:2000});
                }catch(_error){}
                await page.waitForTimeout(80);
              }else{
                await page.waitForTimeout(100);
              }
              const m=await measure(page,width);
              m.mode=mode;
              m.pageErrors=errors;
              const violations=[];
              if(mode==='problem'){
                const expectedIds=await page.evaluate(()=>window.QuestionData.D001.table.inputCells);
                if(m.pageOverflow)violations.push('PAGE_HORIZONTAL_OVERFLOW');
                if(m.materialScroll>1||m.materialRight>m.materialWrapRight+1.5)violations.push('SOURCE_TABLE_HORIZONTAL_SCROLL');
                if(m.adjustments.length!==2||!m.adjustments[0].includes('40,000円')||!m.adjustments[1].includes('60,000円'))violations.push('ADJUSTMENTS_NOT_SEPARATE');
                if(m.questionText.includes('（保険料')||!m.questionText.includes('元試算表と決算整理事項'))violations.push('QUESTION_WORDING');
                if(m.materialHeading!=='元試算表')violations.push('SOURCE_HEADING');
                if(m.containerScroll>1||!/worksheet-mobile-mode/.test(m.containerClass))violations.push('WORKSHEET_CONTAINER_SCROLL');
                if(m.desktopWorksheetCount!==0)violations.push('DESKTOP_WORKSHEET_RENDERED_ON_MOBILE');
                if(m.sectionCount!==4||m.tableCount!==4||JSON.stringify(m.sectionTitles)!==JSON.stringify(['試算表','修正記入','損益計算書','貸借対照表']))violations.push('WORKSHEET_STEP_STRUCTURE');
                if(!m.tableFit)violations.push('WORKSHEET_TABLE_OVERFLOW');
                if(!m.inputFit)violations.push('WORKSHEET_INPUT_OVERFLOW');
                if(m.inputCount!==expectedIds.length||JSON.stringify([...m.inputIds].sort())!==JSON.stringify([...expectedIds].sort()))violations.push('WORKSHEET_INPUT_IDENTITY');
                if(m.referenceCount!==4||m.referenceLabels.some(label=>label!=='ここを見る'))violations.push('WORKSHEET_REFERENCE_CUES');
                if(!m.referenceTexts[0]?.includes('元試算表')||!m.referenceTexts[1]?.includes('決算整理事項')||!m.referenceTexts[2]?.includes('売上・仕入・保険料')||!m.referenceTexts[3]?.includes('損益計算書の貸借差額'))violations.push('WORKSHEET_REFERENCE_CONTENT');
                if(!m.calculatorOpen||!m.calculatorContextual||m.calculatorPosition!=='fixed'||m.formDockActive)violations.push('WORKSHEET_CONTEXTUAL_CALCULATOR');
                if(!['below','above'].includes(m.calculatorPlacement)||!m.selectedAnchored)violations.push('WORKSHEET_CALCULATOR_NOT_ANCHORED'+JSON.stringify({placement:m.calculatorPlacement,anchorDelta:m.anchorDelta,selectedTop:m.selectedTop,selectedBottom:m.selectedBottom,calculatorTop:m.calculatorTop,calculatorBottom:m.calculatorBottom,visualViewportTop:m.visualViewportTop,pageScrollY:m.pageScrollY}));
                if(!m.selectedNonOverlapping)violations.push('WORKSHEET_SELECTED_INPUT_COVERED');
              }else{
                if(m.pageOverflow)violations.push('EXPLANATION_PAGE_HORIZONTAL_OVERFLOW');
                if(m.comparisonHostScroll>1||!m.comparisonFlowPresent||m.desktopComparisonCount!==0)violations.push('EXPLANATION_COMPARISON_HORIZONTAL_SCROLL');
                if(m.comparisonSectionCount!==4||m.comparisonTableCount!==4||JSON.stringify(m.comparisonSectionTitles)!==JSON.stringify(['試算表','修正記入','損益計算書','貸借対照表']))violations.push('EXPLANATION_COMPARISON_STRUCTURE');
                if(!m.comparisonTableFit||!m.comparisonPairFit)violations.push('EXPLANATION_COMPARISON_OVERFLOW');
                if(m.calculatorOpen||m.calculatorContextual||m.formDockActive)violations.push('EXPLANATION_HAS_ACTIVE_CALCULATOR');
              }
              if(errors.length)violations.push('PAGE_SCRIPT_ERROR');
              fs.mkdirSync(path.join(OUTPUT,name),{recursive:true});
              await page.screenshot({path:path.join(OUTPUT,name,'D001-'+mode+'-'+width+'.png'),fullPage:true});
              if(mode==='problem'){
                m.shortWorksheets=await checkShortWorksheets(page);
                if(m.shortWorksheets.errors.length)violations.push('SHORT_WORKSHEET_INPUT '+m.shortWorksheets.errors.join(', '));
              }
              evidence.reports.push({browser:name,...m,violations});
              if(violations.length)evidence.failures.push(name+'/D001/'+mode+'/'+width+': '+violations.join(','));
              write();
            }finally{await page.close();}
          }
        }
      }finally{await browser.close();}
    }
    if(evidence.failures.length)throw new Error(evidence.failures.join('\n'));
    evidence.status='PASS';write();console.log('WORKSHEET_MOBILE_VISUAL_PASS');
  }catch(error){
    evidence.status='FAIL';evidence.error=error.message;write();throw error;
  }finally{await new Promise(r=>server.close(r));}
}
run().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
