(function(root){
  'use strict';
  // An isolated, engineering-reviewed three-major-question practice contract.
  // It cannot activate FY2027 or write a learner's production storage.
  const PROFILE=Object.freeze({year:'FY2027',examProfileId:'FY2027-DRAFT-3Q-V1',scoreProfileVersion:1,questionSetVersion:'FY2027-DRAFT320-R1',durationMs:3600000,passPoints:70});
  const FORMS=Object.freeze({
    A:Object.freeze(['FY27-X-SALE-01','FY27-X-DISP-01','J128','J134','J141','L034','L037','C001']),
    B:Object.freeze(['FY27-X-SALE-02','FY27-X-DB-01','J130','J138','J145','L039','FY27-R-L042','C002']),
    C:Object.freeze(['FY27-X-DISP-02','FY27-X-DB-02','J129','J142','FY27-R-J147','L040','FY27-R-L043','C003'])
  });
  const WEIGHTS=Object.freeze([9,9,9,9,9,12,13,30]);
  const MAJORS=Object.freeze([1,1,1,1,1,2,2,3]);
  const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const keys=(v,k)=>plain(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x));
  const copy=v=>JSON.parse(JSON.stringify(v));
  const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
  const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
  const same=(a,b)=>canonical(a)===canonical(b);
  const validTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=Number.MAX_SAFE_INTEGER-PROFILE.durationMs;
  const scalar=v=>typeof v==='string'&&v.length<=200||Number.isSafeInteger(v);
  function answerAllowed(q,a){
    if(q.type==='journal')return keys(a,['debit','credit'])&&['debit','credit'].every(side=>Array.isArray(a[side])&&a[side].length<=20&&a[side].every(row=>keys(row,['account','amount'])&&typeof row.account==='string'&&row.account.length<=100&&scalar(row.amount)));
    return keys(a,['cells'])&&plain(a.cells)&&Object.keys(a.cells).every(k=>Object.hasOwn(q.answer.cells,k)&&scalar(a.cells[k]));
  }
  const filled=v=>typeof v==='number'||typeof v==='string'&&v.normalize('NFKC').trim()!=='';
  function answerStatus(q,r){
    if(!r)return 'unstarted';
    const a=r.answer;
    if(q.type==='journal'){
      const rows=[...a.debit,...a.credit];
      if(!rows.some(row=>filled(row.account)||filled(row.amount)))return 'blank';
      return a.debit.length&&a.credit.length&&rows.every(row=>filled(row.account)&&filled(row.amount))?'answered':'partial';
    }
    const count=Object.keys(q.answer.cells).filter(k=>filled(a.cells[k])).length;
    return count===0?'blank':count===Object.keys(q.answer.cells).length?'answered':'partial';
  }
  function create(catalog){
    if(!root.CurriculumRegistry?.isVerifiedDraftCatalog?.(catalog)||catalog.status!=='VERIFIED_DRAFT_NOT_APPROVED'||!root.GradingEngine?.grade||!root.AppController?.allocateExamPoints)return null;
    const questions=catalog.questions,pool=new Set(catalog.mockCandidates);
    if(Object.values(FORMS).flat().length!==new Set(Object.values(FORMS).flat()).size)return null;
    for(const ids of Object.values(FORMS))if(ids.some((id,i)=>!pool.has(id)||!questions[id]||questions[id].type!==(i<5?'journal':i<7?'ledger':'comprehensive')||(i===7&&questions[id].format!=='exam-question-3')))return null;
    function validSession(s){
      if(!keys(s,['profile','formId','ids','startedAt','endAt','answers'])||!same(s.profile,PROFILE)||!Object.hasOwn(FORMS,s.formId)||!same(s.ids,FORMS[s.formId])||!validTime(s.startedAt)||s.endAt!==s.startedAt+PROFILE.durationMs||!plain(s.answers))return false;
      return Object.entries(s.answers).every(([id,r])=>s.ids.includes(id)&&keys(r,['answer','submittedAt'])&&validTime(r.submittedAt)&&r.submittedAt>=s.startedAt&&r.submittedAt<s.endAt&&answerAllowed(questions[id],r.answer));
    }
    function start(formId,at){if(!Object.hasOwn(FORMS,formId)||!validTime(at))return null;return freeze({profile:copy(PROFILE),formId,ids:[...FORMS[formId]],startedAt:at,endAt:at+PROFILE.durationMs,answers:{}});}
    function restore(s){try{return validSession(s)?freeze(copy(s)):null;}catch(_){return null;}}
    function submit(s,id,answer,at){
      if(!validSession(s)||!s.ids.includes(id)||!validTime(at)||at<s.startedAt||at>=s.endAt||!answerAllowed(questions[id],answer)||at<(s.answers[id]?.submittedAt??s.startedAt))return null;
      return restore({...s,answers:{...s.answers,[id]:{answer:copy(answer),submittedAt:at}}});
    }
    function finish(s,at,confirmIncomplete=false){
      if(!validSession(s)||!validTime(at)||at<s.startedAt||Object.values(s.answers).some(r=>r.submittedAt>at))return null;
      const statuses=Object.fromEntries(s.ids.map(id=>[id,answerStatus(questions[id],s.answers[id])]));
      const unansweredCount=Object.values(statuses).filter(v=>v==='blank'||v==='unstarted').length;
      if(unansweredCount&&at<s.endAt&&confirmIncomplete!==true)return null;
      const finishReason=at>=s.endAt?'timeout':unansweredCount?'confirmed-incomplete':'submitted';
      const scores=Object.fromEntries(Object.entries(s.answers).map(([id,r])=>[id,root.GradingEngine.grade(questions[id],r.answer)]));
      const allocation=root.AppController.allocateExamPoints(s.ids,scores,WEIGHTS);
      const items=s.ids.map((id,i)=>({id,major:MAJORS[i],points:WEIGHTS[i],earned:allocation.displayed[i],correct:scores[id]?.correct===true,answerStatus:statuses[id],answer:s.answers[id]?.answer??null,submittedAt:s.answers[id]?.submittedAt??null}));
      const majorScores=[1,2,3].map(major=>({major,possible:items.filter(r=>r.major===major).reduce((n,r)=>n+r.points,0),earned:items.filter(r=>r.major===major).reduce((n,r)=>n+r.earned,0)}));
      return freeze({profile:copy(PROFILE),formId:s.formId,startedAt:s.startedAt,endAt:s.endAt,finishedAt:at,finishReason,durationMs:Math.min(at,s.endAt)-s.startedAt,setSignature:[...s.ids].sort().join('|'),points:allocation.points,passed:allocation.points>=PROFILE.passPoints,unansweredCount,majorScores,items:copy(items)});
    }
    function validateReceipt(r){try{
      if(!plain(r)||!Array.isArray(r.items)||!Object.hasOwn(FORMS,r.formId))return false;
      const s=start(r.formId,r.startedAt);if(!s)return false;
      const answers=Object.fromEntries(r.items.filter(x=>x.answer!==null).map(x=>[x.id,{answer:x.answer,submittedAt:x.submittedAt}]));
      const rebuilt=finish({...s,answers},r.finishedAt,r.finishReason==='confirmed-incomplete');
      return Boolean(rebuilt&&same(rebuilt,r));
    }catch(_){return false;}}
    // Single-record transactional adapter. Callers must hold the existing
    // origin-wide writer lock throughout each operation. Not yet wired to
    // production admission, backups or UI. Never writes FY2026 progress/XP.
    function openJournal(store,owns){
      if(!store||typeof store.getItem!=='function'||typeof store.setItem!=='function'||typeof owns!=='function')throw Error('draft exam storage contract');
      const KEY='boki-rpg-fy2027-draft-exam-journal-v1';
      const empty=()=>({version:1,sequence:0,lastAt:0,active:null,history:[]});
      const guard=()=>{if(owns()!==true)throw Error('writer lock required');};
      const raw=()=>{guard();const v=store.getItem(KEY);if(v!==null&&typeof v!=='string')throw Error('draft exam read');return v;};
      function valid(j){
        if(!keys(j,['version','sequence','lastAt','active','history'])||j.version!==1||!Number.isSafeInteger(j.sequence)||j.sequence<0||!validTime(j.lastAt)||!Array.isArray(j.history)||j.sequence!==j.history.length+(j.active===null?0:1))return false;
        let last=0;
        for(let i=0;i<j.history.length;i++){
          const h=j.history[i];
          if(!keys(h,['attemptId','receipt'])||h.attemptId!==i+1||!validateReceipt(h.receipt)||h.receipt.startedAt<last||h.receipt.finishedAt>j.lastAt)return false;
          last=h.receipt.finishedAt;
        }
        if(j.active===null)return true;
        const a=j.active;
        return keys(a,['attemptId','revision','session'])&&a.attemptId===j.sequence&&Number.isSafeInteger(a.revision)&&a.revision>=Object.keys(a.session?.answers||{}).length&&Boolean(restore(a.session))&&a.session.startedAt>=last&&a.session.startedAt<=j.lastAt&&Object.values(a.session.answers).every(r=>r.submittedAt<=j.lastAt);
      }
      function load(){const before=raw(),j=before===null?empty():JSON.parse(before);if(!valid(j))throw Error('invalid draft exam journal');return {before,j};}
      function change(fn){const {before,j}=load(),result=fn(j);if(!valid(j))throw Error('invalid draft exam transition');const next=JSON.stringify(j);if(before===next)return freeze(copy(result));
        if(raw()!==before)throw Error('stale draft exam journal');
        guard();try{if(store.setItem(KEY,next)===false)throw Error('draft exam write');}catch(e){if(raw()!==next)throw e;}
        if(raw()!==next)throw Error('draft exam write verification');return freeze(copy(result));
      }
      const now=(j,at)=>{if(!validTime(at))throw Error('invalid exam time');return j.lastAt=Math.max(j.lastAt,at);};
      function active(j,id,revision){const a=j.active;if(!a||a.attemptId!==id||a.revision!==revision)throw Error('stale or closed exam attempt');return a;}
      return Object.freeze({
        read(){return freeze(copy(load().j));},
        begin(form,at){return change(j=>{if(j.active!==null)throw Error('exam already running');const s=start(form,now(j,at));if(!s||!Number.isSafeInteger(j.sequence+1))throw Error('invalid exam start');j.active={attemptId:++j.sequence,revision:0,session:s};return j.active;});},
        answer(id,revision,questionId,value,at){return change(j=>{const a=active(j,id,revision),s=submit(a.session,questionId,value,now(j,at));if(!s||!Number.isSafeInteger(a.revision+1))throw Error('invalid exam answer or deadline');a.session=s;a.revision++;return a;});},
        complete(id,revision,at,{confirmIncomplete=false}={}){return change(j=>{
          const recorded=j.history.find(h=>h.attemptId===id);if(recorded)return recorded;
          const a=active(j,id,revision),receipt=finish(a.session,now(j,at),confirmIncomplete);if(!receipt)throw Error('confirm incomplete exam or wait for deadline');
          const result={attemptId:id,receipt};j.history.push(result);j.active=null;return result;
        });}
      });
    }
    return Object.freeze({profile:PROFILE,formIds:Object.freeze(Object.keys(FORMS)),start,restore,submit,finish,validateReceipt,openJournal});
  }
  root.FY2027ExamDraft=Object.freeze({create});
}(typeof window!=='undefined'?window:globalThis));
