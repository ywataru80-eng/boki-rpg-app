'use strict';
const fs=require('fs'),http=require('http'),path=require('path');
const {chromium,webkit}=require('playwright');
const ROOT=path.resolve(__dirname,'../..');
const OUTPUT=path.join(ROOT,'artifacts','rpg-area-progression');
const engines={chromium,webkit};
const widths=[320,390,768];
const mime={'.css':'text/css','.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
const evidence={status:'RUNNING',reports:[],failures:[]};
const write=()=>{fs.mkdirSync(OUTPUT,{recursive:true});fs.writeFileSync(path.join(OUTPUT,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const relative=pathname==='/'?'index.html':pathname.slice(1);
  const file=path.resolve(ROOT,relative);
  if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end('not found');}
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
const baseProgress={
  contentRevision:3,learningSchemaVersion:1,lastLearningAt:5000,
  questionStats:{J001:{correctCount:0,incorrectCount:1,correctStreak:0,incorrectStreak:1,lastResult:false,lastAnsweredAt:5000}},
  mode:'desk',currentQuestionId:'J001',answeredIds:['J001'],correctIds:[],incorrectIds:['J001'],
  mistakeCounts:{J001:1},reviewSchedule:{},reviewAssignments:{},
  attempts:[{questionId:'J001',id:'J001',concept:'資本金・追加出資',category:'資本金・追加出資',difficulty:1,correct:false,confidence:'unsure',responseMs:1000,wrongType:'journal-entry',reviewStage:null,delayedSuccess:false,timestamp:5000,at:5000}],
  drafts:{},completed:false,placement:{completed:true,foundation:0,closing:0,startQuestionId:'J001',completedAt:1},
  examAttempt:0,examSession:null,examHistory:[],lastExamReview:null
};
const characterState={
  xp:540,rewardedIds:[],mastery:{'@skill:仕訳':{earned:8,possible:10}},
  companyHP:100,totalTransactionAmount:0,
  confidenceOutcomes:{sureCorrect:0,sureWrong:0,unsureCorrect:0,unsureWrong:0}
};
const clone=value=>JSON.parse(JSON.stringify(value));
async function inspect(page){
  return page.evaluate(()=>{
    const panel=document.querySelector('#rpg-areas');
    const cards=[...(panel?.querySelectorAll('.rpg-area-card')||[])];
    // Locate the canonical area independently of the learner-facing label.
    const areas=window.App.controller.rpgAreas();
    const matches=areas.filter(area=>area.ids.includes('J001'));
    const area=matches.length===1?matches[0]:null;
    const target=area&&cards[areas.indexOf(area)];
    return {
      text:panel?.textContent||'',
      cardCount:cards.length,
      panelOverflow:panel ? panel.scrollWidth>panel.clientWidth+1 : true,
      targetOverflow:target ? target.scrollWidth>target.clientWidth+1 : true,
      pageOverflow:document.documentElement.scrollWidth>window.innerWidth+1,
      category:area?.category,
      priorityId:area?.priorityId,
      dueCount:area?.dueCount,
      ids:area?.ids,
      title:target?.querySelector('.rpg-area-card-header strong')?.textContent,
      meter:target?.querySelector('progress')?.getAttribute('aria-label'),
      mission:target?.querySelector('[data-action="start-rpg-mission"]')?.dataset.questionId,
      targetText:target?.textContent||'',
      targetReviewCtas:target?.querySelectorAll('[data-action="mode"][data-mode="review"]').length||0,
      targetMissionCtas:target?.querySelectorAll('[data-action="start-rpg-mission"]').length||0
    };
  });
}
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';write();
  try{
    for(const[browserName,launcher]of Object.entries(engines)){
      const browser=await launcher.launch();
      try{
        for(const width of widths){
          for(const scenario of ['weak','due']){
            const page=await browser.newPage({viewport:{width,height:1100}});
            const pageErrors=[];page.on('pageerror',error=>pageErrors.push(String(error?.stack||error?.message||error)));
            try{
              const progress=clone(baseProgress);
              if(scenario==='due')progress.reviewSchedule.J001={stage:0,dueAt:1};
              await page.addInitScript(({progress,characterState})=>{
                localStorage.setItem('boki-rpg-progress-v2',JSON.stringify(progress));
                localStorage.setItem('boki-rpg-character-v1',JSON.stringify(characterState));
              },{progress,characterState});
              await page.goto(url,{waitUntil:'load'});
              await page.waitForFunction(()=>Boolean(window.App?.controller));
              const report={browser:browserName,width,scenario,...await inspect(page),pageErrors,violations:[]};
              if(!report.text.includes('攻略エリア'))report.violations.push('MISSING_AREA_HEADING');
              if(report.cardCount<1)report.violations.push('MISSING_AREA_CARDS');
              if(!report.text.includes('未着手'))report.violations.push('MISSING_UNSEEN_AREA_STATE');
              if(report.category!=='資本金・追加出資'||report.ids?.length!==1||report.ids[0]!=='J001'||
                report.dueCount!==(scenario==='due'?1:0)||report.priorityId!==(scenario==='due'?null:'J001'))report.violations.push('WRONG_AREA_IDENTITY');
              if(report.title!=='株主からの払込み'||report.meter!=='株主からの払込みの定着進捗'||
                report.targetText.includes('資本金'))report.violations.push('AREA_LABEL_OR_DISCLOSURE');
              if(!report.targetText.includes('要再戦'))report.violations.push('MISSING_WEAK_AREA_STATE');
              if(!report.targetText.includes('定着 0 /'))report.violations.push('MISSING_TRANSPARENT_PROGRESS');
              if(!report.targetText.includes('対応スキル：仕訳 80%'))report.violations.push('MISSING_SKILL_LINK');
              if(report.panelOverflow||report.targetOverflow||report.pageOverflow)report.violations.push('HORIZONTAL_OVERFLOW');
              if(scenario==='due'){
                if(report.targetReviewCtas!==1||report.targetMissionCtas!==0)report.violations.push('DUE_AREA_ROUTING');
              }else{
                if(report.mission!=='J001'||report.targetMissionCtas!==1||report.targetReviewCtas!==0)report.violations.push('WEAK_AREA_ROUTING');
              }
              if(pageErrors.length)report.violations.push('PAGE_SCRIPT_ERROR');
              evidence.reports.push(report);
              if(report.violations.length)evidence.failures.push(`${browserName}/${width}/${scenario}: ${report.violations.join(',')}`);
              fs.mkdirSync(path.join(OUTPUT,browserName),{recursive:true});
              await page.screenshot({path:path.join(OUTPUT,browserName,`${scenario}-${width}.png`),fullPage:true});
              write();
            }finally{await page.close();}
          }
        }
      }finally{await browser.close();}
    }
    if(evidence.failures.length)throw new Error(evidence.failures.join('\n'));
    evidence.status='PASS';write();console.log('RPG_AREA_PHASE4B_VISUAL_PASS');
  }catch(error){evidence.status='FAIL';evidence.error=error.message;write();throw error;}
  finally{await new Promise(resolve=>server.close(resolve));}
}
run().catch(error=>{console.error(error.stack||error);process.exitCode=1;});
