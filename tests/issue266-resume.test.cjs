'use strict';
const assert=require('node:assert/strict');
const {resume,decode,read,marker}=require('../scripts/issue266-resume.cjs');
const {audit,calculationArgs}=require('../scripts/fy2027-cell-audit.cjs');
const head='a'.repeat(40),tree='b'.repeat(40);
const transient=()=>Object.assign(Error('offline'),{code:'ECONNRESET'});
const events=[];
async function test(name,fn) {await fn();events.push(name);}
function repo(output) {
  const memory={head,tree,id:1,body:marker+'\nlegacy'};
  const s={memory,runs:0,writes:0,clock:100000,events:[]};
  s.options={head,tree,summary:marker+'\nCI OK',owner:'run-1',now:()=>s.clock,
    pause:async()=>{},trace:x=>s.events.push(x),fetchState:async()=>({...memory}),
    write:async(id,body)=>{assert.equal(id,memory.id);s.writes++;memory.body=body;},
    run:async()=>{s.runs++;return structuredClone(output);}};
  s.go=overrides=>resume({...s.options,...overrides});
  return s;
}
(async()=>{
  const output=await audit();
  await test('start, durable commit, reload without progress inflation',async()=>{
    const s=repo(output),r=await s.go();assert.equal(r.status,'COMPLETED');
    assert.deepEqual(s.events,['READY','RUNNING','VALIDATING','COMMITTING','COMPLETED']);
    assert.equal(r.next_action.startsWith('WAITING_AI'),true);
    assert.deepEqual(decode(s.memory.body),r);
    s.clock+=500000;assert.deepEqual(await s.go(),r);assert.equal(s.runs,1);assert.equal(s.writes,3);
  });
  for(const at of ['RUNNING','COMMITTING','COMPLETED']) await test('lost acknowledgement '+at,async()=>{
    const s=repo(output);await s.go({write:async(...args)=>{
      await s.options.write(...args);if(decode(s.memory.body).status===at) throw transient();}});
    assert.equal(s.writes,3);assert.equal(s.runs,1);assert.equal(decode(s.memory.body).status,'COMPLETED');
  });
  for(const at of ['RUNNING','COMMITTING']) await test('restart at '+at,async()=>{
    const s=repo(output);
    await assert.rejects(s.go({fetchState:async()=>{
      if(decode(s.memory.body)?.status===at) throw Error('process stopped');
      return s.options.fetchState();}}),/process stopped/);
    const first=s.memory.body;
    await s.go({owner:'other'});assert.equal(s.memory.body,first);
    s.clock+=190000;assert.equal((await s.go({owner:'other'})).status,'COMPLETED');
    assert.equal(s.runs,1);
  });
  await test('concurrent edit',async()=>{
    const s=repo(output);
    await assert.rejects(s.go({run:async()=>{s.memory.body+='tamper';return output;}}),/concurrent/);
    assert.equal(s.writes,1);
  });
  await test('expired lease',async()=>{
    const s=repo(output);
    await assert.rejects(s.go({run:async()=>{s.clock+=200000;return output;}}),/expired/);
    assert.equal(s.writes,1);
  });
  for(const key of ['head','tree']) await test('stale '+key,async()=>{
    const s=repo(output);await assert.rejects(s.go({run:async()=>{s.memory[key]='c'.repeat(40);return output;}}),/stale/);
    assert.equal(s.writes,1);
  });
  await test('bounded reads',async()=>{
    let n=0;await assert.rejects(read(async()=>{n++;throw transient();},async()=>{}),/offline/);assert.equal(n,2);
  });
  await test('retry once then isolate',async()=>{
    const s=repo(output),run=async()=>{throw transient();};
    for(const status of ['RETRY','BLOCKED']) {
      await assert.rejects(s.go({run}),/offline/);
      assert.equal(decode(s.memory.body).status,status);
      assert.equal(decode(s.memory.body).last_progress_at,null);
    }
    assert.equal((await s.go()).status,'BLOCKED');assert.equal(s.runs,0);
  });
  for (const key of ['officialApproved','input_hash','output_hash','results']) await test('reject '+key,async()=>{
    const s=repo(output);
    const change=structuredClone(output);if(key==='results')delete change.results.C002;else change[key]=1;
    await assert.rejects(s.go({run:async()=>change}));
    assert.equal(decode(s.memory.body).status,'BLOCKED');
    assert.equal(decode(s.memory.body).last_progress_at,null);
  });
  await test('SIGKILL in Python, fresh computation in the next invocation',async()=>{
    const s=repo(output), cp=require('node:child_process');
    const kill=()=>cp.execFileSync('python3',['-I','-c','import os,signal;os.kill(os.getpid(),signal.SIGKILL)']);
    await assert.rejects(s.go({run:kill}),e=>e.signal==='SIGKILL');
    const prior=decode(s.memory.body);
    assert.equal(prior.status,'RETRY');assert.equal(prior.last_error,'SIGKILL');
    assert.equal(prior.last_progress_at,null);
    s.clock+=3600000;
    const next=await s.go({owner:'recovered',run:()=>audit()});
    assert.equal(next.attempt,2);assert.equal(next.status,'COMPLETED');
    assert.equal(next.output_hash,output.output_hash);
  });
  await test('interrupted leases are bounded, older dependency isolated',async()=>{
    for(const step of [190000,21600001]){
      const s=repo(output);
      const stop=owner=>s.go({owner,fetchState:async()=>{
        const saved=decode(s.memory.body);
        if(saved?.status==='RUNNING' && saved.owner===owner) throw Error('halt');
        return s.options.fetchState();}});
      await assert.rejects(stop('first'),/halt/);s.clock+=step;
      if(step<21600000){
        await assert.rejects(stop('second'),/halt/);s.clock+=step;
      }
      assert.equal((await s.go({owner:'other'})).status,'BLOCKED');
      assert.equal(decode(s.memory.body).attempt,step<21600000?2:1);
      assert.equal(s.runs,0);
    }
  });
  await test('missing worker restored from the pinned Git object',async()=>{
    const args=calculationArgs(false,()=>false);
    assert.deepEqual(args,calculationArgs(true));assert.equal(args[2],'-c');
    assert.deepEqual(await audit(null,true),output);
  });
  await test('two hours selects alternate route',async()=>{
    const s=repo(output);
    await assert.rejects(s.go({run:async()=>{throw transient();}}),/offline/);
    s.clock+=7200000;let selected=false;
    const done=await s.go({owner:'recovered',run:async flag=>{selected=flag;return audit(null,flag);}});
    assert.equal(selected,true);assert.equal(done.status,'COMPLETED');
  });
  await test('damaged persisted checkpoint',async()=>{
    const s=repo(output);await s.go();s.memory.body=s.memory.body.replace('"officialApproved":0','"officialApproved":1');
    await assert.rejects(s.go(),/digest/);assert.equal(s.writes,3);
  });
  console.log(JSON.stringify({passed:events.length,tests:events,source:output.input_hash,output:output.output_hash}));
})().catch(e=>{console.error(e);process.exitCode=1;});
