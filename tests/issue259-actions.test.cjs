'use strict';
const assert=require('node:assert/strict');
const cp=require('node:child_process');
const fs=require('node:fs');
const {execute,transition,curriculum,hash,unpack,job,issue,path,repo,marker}=require('../scripts/issue259/worker.cjs');
const {authorized,green,proven,stable}=require('../scripts/issue259/github.cjs');
const head='a'.repeat(40),tree='b'.repeat(40), id=1338037450;
const base={id,full_name:repo};
const main={head_branch:'main',head_sha:head,head_repository:base,repository:base,event:'push',
  status:'completed',conclusion:'success'};
const runs=[[343256622,'verify'],[384762903,'question-quality-ledger-audit'],[399970948,'reader-copy-300']]
  .map(([workflow_id,name],i)=>({...main,workflow_id,path:'.github/workflows/'+name+'.yml',id:100+i,check_suite_id:i+1}));
const check=(run,name,n)=>({name,id:n,app:{id:15368},head_sha:head,check_suite:{id:run.check_suite_id},
  details_url:'https://github.com/'+repo+'/actions/runs/'+run.id+'/job/'+n,status:'completed',conclusion:'success'});
const checks=['test','ledger','issue266-review-all-300','review-all-300'].map((n,i)=>check(runs[[0,1,1,2][i]],n,i+1));
const stamp='2026-12-16T07:03:01Z';
const owner={id:315985548,login:'ywataru80-eng'};
const meta={number:259,url:issue,state:'open',labels:[{name:'autopilot-approved'}],comments:554,updated_at:stamp};
const labels=[{event:'labeled',label:meta.labels[0],actor:owner}];
const proof={head,tree,repository:id,run:101,attempt:1,workflow:384762903,path,check:12};
const runner={...runs[1],event:'schedule',run_attempt:1};
const current={...check(runner,job,12),started_at:'2026-12-16T07:02:59Z',completed_at:'2026-12-16T07:03:05Z'};
const bot={id:41898282,login:'github-actions[bot]',type:'Bot'};
const legacy={id:7746752606,body:'[STAGE v7.2] fixture',created_at:stamp,updated_at:stamp,user:owner};

function offline() {
  const view={comments:[legacy],approved:true};
  const options={now:()=>1000,pause:async()=>{},source:async()=>({packet:{catalogSha256:'test'}}),
    calculate:(_,items)=>{
      const n=items.length-1,seq=104+Math.floor(n/4);
      return {seq,officialApproved:0,task_id:'q'+seq,stage:'ABCD'[n%4],body:'stage '+n,
        nextSnapshot:'s'+(seq+1),nextChain:'c'+(seq+1),snapshot:'s'+seq,recordsSHA:'c'+seq,
        subject:'test',audit:'test',record:'r'+seq};
    }};
  const io={view,proof:{...proof},canWrite:true,load:async()=>structuredClone(view),guard:async()=>{},
    verify:async p=>{assert.equal(p.head,head);},post:async(id,body)=>{
      const c={id:id||view.comments.at(-1).id+1,body,created_at:stamp,updated_at:stamp,user:bot,
        performed_via_github_app:{id:15368},issue_url:issue};
      if(id) view.comments[view.comments.findIndex(x=>x.id===id)]=c;
      else view.comments.push(c);
      return c;
    }};
  return {io,options,view,go:()=>execute(io,options)};
}

(async()=>{
  const yaml=fs.readFileSync(path,'utf8');
  const section=yaml.split('  issue259_journal:')[1].split('  issue266_autoresume:')[0];
  assert.match(section,/group: issue259-journal\s+cancel-in-progress: false/);
  assert.match(section,/github.ref == 'refs\/heads\/main'/);
  assert(!section.includes('pull_request_target')&&!section.includes('actions: write'));
  assert(authorized(meta,labels));assert(!authorized({...meta,number:266},labels));
  assert(!authorized({...meta,labels:[{name:'autopilot-ready'}]},labels));
  assert(!authorized(meta,[{...labels[0],actor:{id:1}}]));
  green([...runs,runner],[...checks,current],head);
  for(const patch of [{conclusion:'skipped'},{status:'queued'},{app:{id:42}},{head_sha:tree}])
    assert.throws(()=>green(runs,[{...checks[0],...patch},...checks.slice(1)],head));
  assert.throws(()=>green([{...runs[0],head_branch:'preview'},...runs.slice(1)],checks,head));
  assert.throws(()=>green(runs,checks.slice(1),head));
  proven(runner,current,proof,stamp);
  for(const patch of [{head:tree},{check:42},{repository:2},{attempt:2},{path:'other'}])
    assert.throws(()=>proven(runner,current,{...proof,...patch},stamp));
  assert.throws(()=>proven(runner,current,proof,'2026-12-16T07:03:07Z'));
  const comments=Array.from({length:554},(_,n)=>({id:n+1,updated_at:'2026-12-16T07:03:00Z'}));
  stable(meta,meta,comments,comments.at(-1));
  assert.throws(()=>stable(meta,{...meta,updated_at:comments.at(-1).updated_at},comments,comments.at(-1)));
  assert.throws(()=>stable(meta,meta,comments,comments[0]));
  assert.throws(()=>unpack({...legacy,user:bot}));
  const retry={status:'RETRY',attempt:2,first_attempt_at:0};
  assert.equal(transition(retry,5000,false).stop,'RETRY');
  assert.equal(transition(retry,7200000,false).alternate,true);
  assert.equal(transition(retry,21600000,false).stop,'BLOCKED');
  let f=offline();f.view.approved=false;
  assert.equal((await f.go()).status,'DRY_RUN');assert.equal(f.view.comments.length,1);
  f=offline();f.io.canWrite=false;assert.equal((await f.go()).status,'DRY_RUN');
  f=offline();let posts=0;const send=f.io.post;
  f.io.post=async(...args)=>{const c=await send(...args);if(!args[1].startsWith(marker)&&++posts===3) throw Error('lost C');return c;};
  assert.equal((await f.go()).seq,105);assert.equal(posts,4);
  assert.equal((await f.go()).status,'ALREADY_SAVED');
  f.io.proof.run++;assert.equal((await f.go()).seq,106);
  assert.equal(f.view.comments.filter(c=>c.body.startsWith(marker)).length,1);
  f=offline();const load=f.io.load;let once=true;
  f.io.load=async()=>{if(once){once=false;throw Object.assign(Error('offline'),{code:'ECONNRESET'});}return load();};
  assert.equal((await f.go()).status,'COMPLETED');
  f=offline();let tick=0;f.options.now=()=>tick;f.io.guard=async()=>{tick=500000;};
  await assert.rejects(f.go(),/expired/);assert.equal(f.view.comments.length,1);
  f=offline();const original=f.io.post;let sent=0;
  f.io.post=async(id,body)=>{if(!body.startsWith(marker)){sent++;throw Error('unknown');}return original(id,body);};
  await assert.rejects(f.go(),/unknown outcome/);f.options.now=()=>600000;
  assert.equal((await f.go()).status,'BLOCKED');assert.equal(sent,1);
  f.io.canWrite=false;
  assert.equal((await f.go()).wouldStop,'unconfirmed POST');assert.equal(sent,1);
  f.view.approved=false;
  assert.equal((await f.go()).wouldStop,'approval missing');assert.equal(sent,1);
  f=offline();f.io.guard=async()=>{throw Error('stale main');};
  await assert.rejects(f.go(),/stale main/);assert.equal(f.view.comments.length,1);
  f=offline();let interrupted=true;
  f.io.guard=async()=>{if(interrupted&&f.view.comments.length===2) {
    interrupted=false;throw Error('pre-dispatch');
  }};
  await assert.rejects(f.go(),/pre-dispatch/);assert.equal(f.view.comments.length,2);
  assert.equal((await f.go()).seq,105);
  // PR opens after an exact intent readback. Only an explicit annotation
  // by that failed job may distinguish this case from a lost POST response.
  for (const stage of 'ABCD') {
    for (const scenario of ['ok','none','changed','twice','wrong-type','successful-job','revoked','lease','changed-body']) {
      const t=offline(), notices=[];
      const {connect}=require('../scripts/issue259/github.cjs');
      const annotations=()=>assert.fail('must paginate');
      const gh={rest:{checks:{get:async()=>({data:{...current,conclusion:scenario==='successful-job'?'success':'failure'}}),
        listAnnotations:annotations},repos:{getCommit:async()=>({data:{commit:{tree:{sha:tree}}}})}},
        paginate:async(fn,params)=>{
          assert.equal(fn,annotations);assert.equal(params.check_run_id,proof.check);return notices;
        }};
      const adapter=id=>connect({github:gh,core:{notice:message=>notices.push({message,annotation_level:'notice'})},
        context:{sha:head,eventName:'schedule',ref:'refs/heads/main',runId:id,repo:{owner:'ywataru80-eng',repo:'boki-rpg-app'}},
        env:{GITHUB_WORKFLOW_REF:repo+'/'+path+'@refs/heads/main',GITHUB_WORKFLOW_SHA:head,
          GITHUB_REPOSITORY_ID:'1338037450',GITHUB_RUN_ATTEMPT:'1'},
        lookup:async()=>({workflow_runs:[{...runner,conclusion:'failure'}]}),local:()=>tree});
      const first=await adapter(proof.run);
      first.proof.check=proof.check;
      t.io.markUnsent=first.markUnsent;
      t.io.guard=async v=>{
        const c=v.comments.find(x=>x.body.startsWith(marker));
        if(c && JSON.parse(c.body.split('\n')[1]).state.stage===stage)
          throw Object.assign(Error('PR guard'),{code:'EPR_CONFLICT'});
      };
      await assert.rejects(t.go(),/PR guard/);
      assert.equal(notices.length,1);
      assert.match(notices[0].message,/^issue259-unsent-v1-[0-9a-f]{64}$/);
      if(scenario==='none')notices.pop();
      if(scenario==='changed')notices[0].message+='1';
      if(scenario==='twice')notices.push(notices[0]);
      if(scenario==='wrong-type')notices[0].annotation_level='warning';
      const second=await adapter(proof.run+1);
      t.io.guard=async()=>{};
      t.io.proof.run++;
      t.io.confirmedUnsent=second.confirmedUnsent;
      t.io.verify=second.verify;
      t.options.now=()=>scenario==='lease'?2000:600000;
      if(scenario==='revoked')t.view.approved=false;
      if(scenario==='changed-body'){
        const calc=t.options.calculate;t.options.calculate=(...params)=>({...calc(...params),body:'changed'});
      }
      const copy=structuredClone(t.view);
      if(scenario==='changed-body')await assert.rejects(t.go(),/unsent payload changed/);
      else {
        // Later receipt checks on synthetic appends use the fixture verifier.
        const verify=t.io.verify;
        t.io.verify=async(p,when)=>p.run===proof.run?verify(p,when):assert.equal(p.run,proof.run+1);
        const result=await t.go();
        if(scenario==='ok'){
          assert.equal(result.status,'COMPLETED');assert.equal(result.seq,105);
          assert.equal(t.view.comments.length,6);continue;
        }
        assert.equal(result.status,scenario==='lease'?'RUNNING':scenario==='revoked'?'DRY_RUN':'BLOCKED');
      }
      assert.deepEqual(t.view,copy);
    }
  }
  console.log('PASS four PR interruption points, 32 negative cases');
  // The preflight uses a read-only token and never runs pull-request code.
  const pre=yaml.split('  issue259_preflight:')[1].split('  issue259_journal:')[0];
  assert(pre.includes('issues: read')&&!pre.includes(': write'));
  assert(pre.includes('github.event.workflow_run.head_sha == github.sha'));
  assert(pre.includes("github.event.workflow_run.head_branch == 'main'"));
  // Exercise the real request adapter without a token or the network.
  const {runMetadata}=require('../scripts/issue259/github.cjs');
  const prefix='GET /repos/'+repo+'/actions/';
  async function probeRuns(path,failures=[],data=runner){
    const log={requests:[],waits:[]};
    const fake={request:async(route,opts)=>{
      log.requests.push(route);
      assert.equal(opts.request.retries,0);
      assert.equal(opts.request.redirect,'error');
      if(failures.length) throw failures.shift();
      return {status:200,data};
    }};
    try{log.result=await runMetadata(fake,path,async n=>{log.waits.push(n);},()=>10000);}
    catch(e){log.error=e;}
    return log;
  }
  const denied=(headers={},status=403)=>Object.assign(Error('denied'),{status,response:{headers}});
  for(const resource of ['runs/123','runs/123/attempts/1','workflows/384762903/runs?event=schedule&branch=main&per_page=100',
      'runs?event=push&branch=main&head_sha='+head+'&per_page=100']){
    const log=await probeRuns(resource);
    assert.deepEqual(log.requests,[prefix+resource]);assert.equal(log.result,runner);
  }
  for(const bad of ['runs/123/rerun','runs/../issues','runs/123?branch=main','https://example.invalid/','runs/123/attempts/2']){
    const log=await probeRuns(bad);
    assert.equal(log.requests.length,0);assert.match(log.error.message,/unexpected metadata/);
  }
  for(const failure of [denied(),denied({},401),denied({'retry-after':'600'}),denied({'x-ratelimit-remaining':'0'}),
      denied({'x-ratelimit-remaining':'0','x-ratelimit-reset':'150'}),denied({'retry-after':'invalid'},429)]){
    const log=await probeRuns('runs/123',[failure]);
    assert.equal(log.error,failure);assert.equal(log.requests.length,1);assert.deepEqual(log.waits,[]);
  }
  for(const [failure,ms] of [[denied({'retry-after':'2'}),2000],[denied({},429),60000],
    [denied({'x-ratelimit-remaining':'0','x-ratelimit-reset':'14','retry-after':'3'}),5000],
    [denied({},503),1000]]){
    const log=await probeRuns('runs/123',[failure]);
    assert.equal(log.result,runner);assert.equal(log.requests.length,2);assert.deepEqual(log.waits,[ms]);
  }
  const unavailable=await probeRuns('runs/123',[denied({},503),denied({},503)]);
  assert.equal(unavailable.error.status,503);assert.equal(unavailable.requests.length,2);
  assert.match((await probeRuns('runs/123',[],null)).error.message,/invalid metadata/);
  console.log('ISSUE259_RUN_METADATA_PASS');
  const {connect}=require('../scripts/issue259/github.cjs');
  const args={github:{rest:{}},context:{sha:head,eventName:'workflow_run',ref:'refs/heads/main',
    runId:301,repo:{owner:'ywataru80-eng',repo:'boki-rpg-app'}},
    env:{GITHUB_WORKFLOW_SHA:head,GITHUB_WORKFLOW_REF:repo+'/'+path+'@refs/heads/main',
      GITHUB_REPOSITORY_ID:String(id),GITHUB_RUN_ATTEMPT:'1'},local:()=>tree};
  const probe=await connect(args);
  assert.equal(probe.canWrite,false);
  assert.throws(()=>probe.post(null,'forbidden'),/read only/);
  assert.equal((await connect({...args,context:{...args.context,eventName:'schedule'},
    env:{...args.env,GITHUB_RUN_ATTEMPT:'2'}})).canWrite,false);
  // Reproduce the real 9s update propagation gap at B without ignoring a
  // single second difference. Only coherent snapshots may ever be returned.
  const t0='2026-12-17T07:14:12Z',t1='2026-12-17T07:14:21Z';
  const rows=comments.map(c=>({...c,created_at:c.updated_at,body:'fixture',user:owner,issue_url:issue}));
  rows[552].updated_at=t1;
  let reads=0;
  const rest={issues:{get:()=>({data:{...meta,updated_at:reads++===0?t0:t1}}),listComments:()=>({data:rows.slice(-1)}),listEvents:()=>{}},
    repos:{getCommit:()=>({data:{sha:head,commit:{tree:{sha:tree}}}})}};
  const testIO=await connect({...args,github:{rest,paginate:async fn=>fn===rest.issues.listEvents?labels:rows},
    local:(op,name)=>op==='status'?'':name==='HEAD'?head:tree});
  await assert.rejects(testIO.load(),{code:'EAGAIN_SNAPSHOT'});
  assert.equal((await testIO.load()).updated,t1);
  assert.equal(reads,4);
  let countReads=0;
  rest.issues.get=()=>({data:{...meta,updated_at:t1,comments:countReads++===0?554:555}});
  await assert.rejects(testIO.load(),{code:'EAGAIN_SNAPSHOT'});
  await assert.rejects(testIO.load(),{code:'EAGAIN_SNAPSHOT'});
  rows.push({...rows.at(-1),id:555,updated_at:t1});
  assert.equal((await testIO.load()).comments.length,555);
  // Lose both snapshots after the B checkpoint. Durable RETRY must be bound
  // to the same lease, tip, payload and approval. Unknown sends stay blocked.
  f=offline();
  const load2=f.io.load,send2=f.io.post;let gap=0,posted=0,ticket;
  f.io.post=async(id,body)=>{
    if(!body.startsWith(marker))posted++;
    else if(!ticket && body.includes('"stage":"B"') && body.includes('"status":"COMMITTING"'))gap=2;
    return send2(id,body);
  };
  f.io.load=async()=>{
    if(gap>0){gap--;throw Object.assign(Error('issue changed'),{code:'EAGAIN_SNAPSHOT'});}
    return load2();
  };
  await assert.rejects(f.go(),e=>{ticket=e.retryTicket;return !!ticket;});
  assert.equal(posted,1);
  assert.equal(JSON.parse(f.view.comments[1].body.slice(marker.length)).state.status,'RETRY');
  f.options.retryTicket=ticket;
  f.view.updated='changed';
  await assert.rejects(f.go(),/binding lost/);
  delete f.view.updated;
  f.options.now=()=>ticket.expiry;
  await assert.rejects(f.go(),/binding lost/);
  f.options.now=()=>4000;
  assert.equal((await f.go()).seq,105);assert.equal(posted,4);
  await assert.rejects(f.go(),/binding lost/);assert.equal(posted,4);
  const {batch}=require('../scripts/issue259/batch.cjs');
  function fixture(){
    const t=offline();
    t.io.capacity=()=>({ms:550000,remaining:1000});
    t.io.successful=async()=>true;
    t.options.report=()=>({});
    t.batch=()=>batch(t.io,t.options);
    return t;
  }
  let b=fixture();
  assert.deepEqual([...yaml.matchAll(/- cron: '([^']+)'/g)].map(m=>m[1]),['17 * * * *','47 * * * *']);
  assert(yaml.split('  issue266_autoresume:')[1].includes("github.event_name == 'schedule' && github.event.schedule == '17 * * * *'"));
  const backup=fixture();
  backup.options.now=()=>Date.parse(stamp);
  assert.equal((await backup.batch()).completed.length,3);
  const saved=structuredClone(backup.view);
  backup.io.proof.run++;
  backup.options.now=()=>Date.parse('2026-12-16T07:59:59Z');
  const quiet=await backup.batch();
  assert.equal(quiet.status,'DRY_RUN');
  assert.equal(quiet.reason,'hour already served');
  assert.deepEqual(quiet.completed,[]);
  assert.deepEqual(backup.view,saved);
  backup.options.now=()=>Date.parse('2026-12-16T08:00:00Z');
  assert.deepEqual((await backup.batch()).completed.map(x=>x.seq),[108,109,110,111,112]);
  const firstThree=await b.batch();
  assert.deepEqual(firstThree.completed.map(q=>q.seq),[105,106,107]);
  assert.equal(firstThree.cap,3);
  assert.equal((await b.batch()).status,'ALREADY_SAVED');
  assert.equal(b.view.comments.length,14);
  b.io.proof.run++;
  assert.deepEqual((await b.batch()).completed.map(q=>q.seq),[108,109,110,111,112]);
  b.io.successful=async()=>false;
  b.io.proof.run++;
  assert.equal((await b.batch()).cap,3);
  b.io.proof.run++;
  b.io.proof.tree='c'.repeat(40);
  b.io.successful=async()=>true;
  assert.equal((await b.batch()).cap,3);
  for(const cause of ['time','quota']){
    b=fixture();
    b.io.capacity=()=>({ms:cause==='time' && b.view.comments.length>=6?80000:500000,
      remaining:cause==='quota' && b.view.comments.length>=6?185:950});
    assert.equal((await b.batch()).completed.length,1);
    assert.equal(b.view.comments.length,6);
  }
  b=fixture();
  const sendBatch=b.io.post;
  b.io.post=async(id,body)=>{
    if((b.view.comments.length===8 && !id))throw Error('unconfirmed');
    return sendBatch(id,body);
  };
  await assert.rejects(b.batch(),/unknown outcome/);
  assert.equal(b.view.comments.length,8);
  b.io.proof.run++;b.options.now=()=>700000;
  assert.equal((await b.batch()).status,'BLOCKED');
  b=fixture();
  b.options.report=()=>{b.view.approved=false;};
  await assert.rejects(b.batch(),/concurrent change|approval/);
  assert.equal(b.view.comments.length,6);
  b=fixture();
  const readBatch=b.io.load;
  b.io.load=async()=>{
    const v=await readBatch();
    if(v.comments[1]?.body.includes('"status":"COMPLETED"'))v.comments.at(-1).body+='!';
    return v;
  };
  await assert.rejects(b.batch());
  assert.equal(b.view.comments.length,6);
  for(const n of [1200,1423,1424]){
    const list=Array.from({length:n},(_,i)=>({id:i+1,updated_at:stamp}));
    const full={...meta,comments:n};
    const check=()=>stable(full,full,list,list.at(-1));
    if(n===1424)assert.throws(check);else check();
  }
  // The change window includes updates to the outbox, even though its id
  // predates all recent appended receipts. Two seconds of overlap are required.
  rest.issues.get=()=>({data:{...meta,updated_at:t1,comments:555}});
  const older=await testIO.load();
  let since;
  args.github={rest,paginate:async(fn,params)=>{
    if(fn===rest.issues.listEvents)return labels;
    since=params.since;
    return rows.filter(row=>Date.parse(row.updated_at)>Date.parse(since));
  }};
  args.local=(op,name)=>op==='status'?'':name==='HEAD'?head:tree;
  rows[3]={...rows[3],updated_at:t1,body:'changed outbox'};
  assert.equal((await (await connect(args)).refresh(older)).comments[3].body,'changed outbox');
  assert.equal(Date.parse(since),Date.parse(t1)-2000);
  console.log('ISSUE259_BATCH_3_5_GATES_PASS');
  for(const file of ['tests/issue259-exam-recovery.cjs','tests/review-queue.test.cjs'])
    cp.execFileSync(process.execPath,[file],{stdio:'inherit'});
  const src=await curriculum();
  cp.execFileSync('python3',['-I','-B','tests/test_tables.py'],{input:JSON.stringify(src),stdio:['pipe','inherit','inherit']});
  cp.execFileSync('python3',['-I','-B','tests/issue259-journey.py'],{input:JSON.stringify(src),stdio:['pipe','inherit','inherit']});
  console.log('ISSUE259_ACTIONS_CONTRACT_PASS',hash(src.packet.rows));
})().catch(e=>{console.error(e);process.exitCode=1;});
