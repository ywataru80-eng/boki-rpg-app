(function(root){
  'use strict';
  // An isolated full-format successor prototype. No production catalog admission.
  // It cannot activate FY2027 or write a learner's production storage.
  const PROFILE=Object.freeze({year:'FY2027',examProfileId:'FY2027-DRAFT-3Q-FULL-V2',scoreProfileVersion:2,questionSetVersion:'FY2027-DRAFT342-FULL-R3',durationMs:3600000,passPoints:70});
  const FORMS=Object.freeze({
    A:Object.freeze(["FY27-X-SALE-01","FY27-X-DISP-01","J128","J134","J141","J131","J136","J139","J143","FY27-X-ADD-01","FY27-X-ADD-02","FY27-X-ADD-03","FY27-X-ADD-04","FY27-X-ADD-05","FY27-X-ADD-06","L034","L037","FY27-X-COMP-A"]),
    B:Object.freeze(["FY27-X-SALE-02","FY27-X-DB-01","J130","J138","J145","J133","J137","J140","J146","FY27-X-ADD-07","FY27-X-ADD-08","FY27-X-ADD-09","FY27-X-ADD-10","FY27-X-ADD-11","FY27-X-ADD-12","L039","FY27-R-L042","FY27-X-COMP-B"]),
    C:Object.freeze(["FY27-X-DISP-02","FY27-X-DB-02","J129","J142","FY27-R-J147","J132","J135","J144","FY27-X-ADD-13","FY27-X-ADD-14","FY27-X-ADD-15","FY27-X-ADD-16","FY27-X-ADD-17","FY27-X-ADD-18","FY27-X-ADD-19","L040","FY27-R-L043","FY27-X-COMP-C"])
  });
  const WEIGHTS=Object.freeze([...Array(15).fill(3),12,13,30]);
  const MAJORS=Object.freeze([...Array(15).fill(1),2,2,3]);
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
  // Normalize only valid decimal integer inputs; preserve blanks and reject malformed amounts.
  const normalizeAmount=v=>{
    if(typeof v==='number')return Number.isSafeInteger(v)&&v>=0?v:null;
    if(typeof v!=='string')return null;
    const t=v.normalize('NFKC').trim();
    if(t==='')return '';
    if(!/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)$/.test(t))return null;
    const n=Number(t.replace(/,/g,''));return Number.isSafeInteger(n)?n:null;
  };
  function normalizeAnswer(q,a){
    if(!answerAllowed(q,a))return null;
    if(q.type!=='journal'){
      const cells={};for(const [id,value] of Object.entries(a.cells)){
        if(typeof q.answer.cells[id]==='number'){
          const amount=normalizeAmount(value);if(amount===null)return null;cells[id]=amount;
        }else cells[id]=typeof value==='string'?value.normalize('NFKC').trim():value;
      }return {cells};
    }
    const result={debit:[],credit:[]};
    for(const side of ['debit','credit'])for(const row of a[side]){
      const amount=normalizeAmount(row.amount);if(amount===null)return null;
      result[side].push({account:row.account.normalize('NFKC').trim(),amount});
    }
    return result;
  }
  const filled=v=>typeof v==='number'||typeof v==='string'&&v.normalize('NFKC').trim()!=='';
  function answerStatus(q,r){
    if(!r)return 'unstarted';
    const a=r.answer;
    if(q.type==='journal'){
      const rows=[...a.debit,...a.credit];
      if(!rows.some(row=>filled(row.account)||filled(row.amount)))return 'blank';
      // This status is only exposed in the final receipt, never during the exam.
      return a.debit.length>=q.answer.debit.length&&a.credit.length>=q.answer.credit.length&&rows.every(row=>filled(row.account)&&typeof row.amount==='number'&&row.amount>0)?'answered':'partial';
    }
    const count=Object.keys(q.answer.cells).filter(k=>filled(a.cells[k])).length;
    return count===0?'blank':count===Object.keys(q.answer.cells).length?'answered':'partial';
  }
  function create(catalog){
    if(!root.CurriculumRegistry?.isVerifiedFullDraftCatalog?.(catalog)||catalog.status!=='VERIFIED_DRAFT_NOT_APPROVED'||!root.GradingEngine?.grade||!root.AppController?.allocateExamPoints)return null;
    const questions=catalog.questions,pool=new Set(catalog.mockCandidates);
    if(Object.values(FORMS).flat().length!==new Set(Object.values(FORMS).flat()).size)return null;
    for(const ids of Object.values(FORMS))if(ids.some((id,i)=>!pool.has(id)||!questions[id]||questions[id].type!==(i<15?'journal':i<17?'ledger':'comprehensive')||(i===17&&questions[id].format!=='exam-question-3')))return null;
    function validSession(s){
      if(!keys(s,['profile','formId','ids','startedAt','endAt','answers'])||!same(s.profile,PROFILE)||!Object.hasOwn(FORMS,s.formId)||!same(s.ids,FORMS[s.formId])||!validTime(s.startedAt)||s.endAt!==s.startedAt+PROFILE.durationMs||!plain(s.answers))return false;
      return Object.entries(s.answers).every(([id,r])=>{
        if(!s.ids.includes(id)||!keys(r,['answer','submittedAt'])||!validTime(r.submittedAt)||r.submittedAt<s.startedAt||r.submittedAt>=s.endAt)return false;
        const normalized=normalizeAnswer(questions[id],r.answer);
        return normalized!==null&&same(normalized,r.answer);
      });
    }
    function start(formId,at){if(!Object.hasOwn(FORMS,formId)||!validTime(at))return null;return freeze({profile:copy(PROFILE),formId,ids:[...FORMS[formId]],startedAt:at,endAt:at+PROFILE.durationMs,answers:{}});}
    function restore(s){try{return validSession(s)?freeze(copy(s)):null;}catch(_){return null;}}
    function submit(s,id,answer,at){
      if(!validSession(s)||!s.ids.includes(id)||!validTime(at)||at<s.startedAt||at>=s.endAt||!answerAllowed(questions[id],answer)||at<(s.answers[id]?.submittedAt??s.startedAt))return null;
      const normalized=normalizeAnswer(questions[id],answer);if(!normalized)return null;
      return restore({...s,answers:{...s.answers,[id]:{answer:normalized,submittedAt:at}}});
    }
    function finish(s,at,confirmIncomplete=false){
      if(!validSession(s)||!validTime(at)||at<s.startedAt||Object.values(s.answers).some(r=>r.submittedAt>at))return null;
      const statuses=Object.fromEntries(s.ids.map(id=>[id,answerStatus(questions[id],s.answers[id])]));
      const unansweredCount=Object.values(statuses).filter(v=>v==='blank'||v==='unstarted').length;
      const partialCount=Object.values(statuses).filter(v=>v==='partial').length;
      const incompleteCount=unansweredCount+partialCount;
      // Uniform confirmation for EVERY early finish: no expected-row oracle.
      if(at<s.endAt&&confirmIncomplete!==true)return null;
      const finishReason=at>=s.endAt?'timeout':incompleteCount?'confirmed-incomplete':'submitted';
      const scores=Object.fromEntries(Object.entries(s.answers).map(([id,r])=>[id,root.GradingEngine.grade(questions[id],r.answer)]));
      const allocation=root.AppController.allocateExamPoints(s.ids,scores,WEIGHTS);
      const items=s.ids.map((id,i)=>({id,major:MAJORS[i],points:WEIGHTS[i],earned:allocation.displayed[i],correct:scores[id]?.correct===true,answerStatus:statuses[id],answer:s.answers[id]?.answer??null,submittedAt:s.answers[id]?.submittedAt??null}));
      const majorScores=[1,2,3].map(major=>({major,possible:items.filter(r=>r.major===major).reduce((n,r)=>n+r.points,0),earned:items.filter(r=>r.major===major).reduce((n,r)=>n+r.earned,0)}));
      return freeze({profile:copy(PROFILE),formId:s.formId,startedAt:s.startedAt,endAt:s.endAt,finishedAt:at,finishReason,durationMs:Math.min(at,s.endAt)-s.startedAt,setSignature:[...s.ids].sort().join('|'),points:allocation.points,passed:allocation.points>=PROFILE.passPoints,unansweredCount,partialCount,majorScores,items:copy(items)});
    }
    function validateReceipt(r){try{
      if(!plain(r)||!Array.isArray(r.items)||!Object.hasOwn(FORMS,r.formId))return false;
      const s=start(r.formId,r.startedAt);if(!s)return false;
      const answers=Object.fromEntries(r.items.filter(x=>x.answer!==null).map(x=>[x.id,{answer:x.answer,submittedAt:x.submittedAt}]));
      const rebuilt=finish({...s,answers},r.finishedAt,r.finishReason!=='timeout');
      return Boolean(rebuilt&&same(rebuilt,r));
    }catch(_){return false;}}
    // Single-record transactional adapter. Callers must hold the existing
    // origin-wide writer lock throughout each operation. Not yet wired to
    // production admission, backups or UI. Never writes FY2026 progress/XP.
    function openJournal(store,owns){
      if(!store||typeof store.getItem!=='function'||typeof store.setItem!=='function'||typeof owns!=='function')throw Error('draft exam storage contract');
      const KEY='boki-rpg-fy2027-draft-exam-full-journal-v3';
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
        exportBackup(){return freeze({format:'boki-rpg-fy2027-full-exam-backup',version:1,journal:copy(load().j)});},
        importBackup(payload,{confirmRestore=false}={}){
          // This is an exam-only backup; it never replaces annual learning
          // or RPG data. Only non-destructive, validated history extension.
          if(confirmRestore!==true||!keys(payload,['format','version','journal'])||payload.format!=='boki-rpg-fy2027-full-exam-backup'||payload.version!==1||!valid(payload.journal))throw Error('invalid exam backup or confirmation');
          const incoming=copy(payload.journal);
          return change(j=>{
            if(same(j,incoming))return true;
            if(j.active!==null||incoming.lastAt<j.lastAt||incoming.history.length<j.history.length||j.history.some((h,i)=>!same(h,incoming.history[i])))throw Error('exam backup conflicts with current history');
            Object.assign(j,incoming);return true;
          });
        },
        begin(form,at){return change(j=>{if(j.active!==null)throw Error('exam already running');const s=start(form,now(j,at));if(!s||!Number.isSafeInteger(j.sequence+1))throw Error('invalid exam start');j.active={attemptId:++j.sequence,revision:0,session:s};return j.active;});},
        answer(id,revision,questionId,value,at){
          const outcome=change(j=>{const a=active(j,id,revision),observed=now(j,at);
            // Commit the observed deadline even when the attempted answer is rejected.
            if(observed>=a.session.endAt)return {deadline:true};
            const s=submit(a.session,questionId,value,observed);if(!s||!Number.isSafeInteger(a.revision+1))throw Error('invalid exam answer');a.session=s;a.revision++;return {attempt:a};
          });
          if(outcome.deadline)throw Error('invalid exam answer or deadline');return outcome.attempt;
        },
        complete(id,revision,at,{confirmIncomplete=false,finalAnswer}={}){return change(j=>{
          const recorded=j.history.find(h=>h.attemptId===id);if(recorded)return recorded;
          const a=active(j,id,revision),observed=now(j,at);let session=a.session;
          // The final answer and receipt share one journal commit. Input read at
          // or after the deadline is never admitted, even if confirmation began earlier.
          if(observed<session.endAt&&finalAnswer!==undefined){
            if(confirmIncomplete!==true)throw Error('confirm incomplete exam or wait for deadline');
            if(!keys(finalAnswer,['id','value']))throw Error('invalid exam input');
            session=submit(session,finalAnswer.id,finalAnswer.value,observed);
            if(!session)throw Error('invalid exam input');
          }
          const receipt=finish(session,observed,confirmIncomplete);if(!receipt)throw Error('confirm incomplete exam or wait for deadline');
          const result={attemptId:id,receipt};j.history.push(result);j.active=null;return result;
        });}
      });
    }
    // Shared UI controller for the verified draft only. No public route or
    // production storage ownership is granted here. Caller must hold the lock.
    function connectView(view,store,owns,clock){
      if(typeof view?.renderFullDraftExamQuestion!=='function'||typeof view?.readFullDraftExamAnswer!=='function'||typeof clock!=='function')throw Error('exam view contract');
      const journal=openJournal(store,owns);let displayed=null;
      const active=()=>{const a=journal.read().active;if(!a)throw Error('no active exam');return a;};
      const render=(a,index)=>{
        if(!Number.isSafeInteger(index)||index<0||index>=a.session.ids.length)throw Error('invalid exam position');
        const id=a.session.ids[index];if(!view.renderFullDraftExamQuestion(catalog,id,a.session.answers[id]?.answer||{}))throw Error('exam question render');
        displayed={attemptId:a.attemptId,revision:a.revision,index,id};return status(a);
      };
      // Only entered input counts here; never inspect correct answers or
      // completeness before final submission. Saved blank drafts stay unentered.
      const entered=r=>Boolean(r&&(r.answer.cells?Object.values(r.answer.cells).some(filled):[...r.answer.debit,...r.answer.credit].some(row=>filled(row.account)||filled(row.amount))));
      const status=a=>freeze({attemptId:a.attemptId,revision:a.revision,formId:a.session.formId,index:displayed?.index??0,total:a.session.ids.length,endAt:a.session.endAt,enteredIds:a.session.ids.filter(id=>entered(a.session.answers[id]))});
      const saveCurrent=()=>{
        const a=active();if(!displayed||displayed.attemptId!==a.attemptId||displayed.revision!==a.revision)throw Error('stale exam view');
        const value=view.readFullDraftExamAnswer(catalog,displayed.id);if(value===null)throw Error('invalid exam input');
        const updated=journal.answer(a.attemptId,a.revision,displayed.id,value,clock());displayed.revision=updated.revision;return updated;
      };
      function deadline(a,at){
        // Persisted clock watermark also applies after a reload.
        return Math.max(at,journal.read().lastAt)>=a.session.endAt;
      }
      return Object.freeze({
        begin(form){return render(journal.begin(form,clock()),0);},
        resume(){const a=active(),at=clock();if(deadline(a,at)){const r=journal.complete(a.attemptId,a.revision,at);displayed=null;return r;}const index=a.session.ids.findIndex(id=>!entered(a.session.answers[id]));return render(a,index<0?0:index);},
        save(){return status(saveCurrent());},
        move(index){const a=active();if(!Number.isSafeInteger(index)||index<0||index>=a.session.ids.length)throw Error('invalid exam position');return render(saveCurrent(),index);},
        complete({confirm=false}={}){
          const a=active();let at=clock(),finalAnswer;
          if(!deadline(a,at)){
            if(confirm!==true)throw Error('exam completion confirmation');
            if(!displayed||displayed.attemptId!==a.attemptId||displayed.revision!==a.revision)throw Error('stale exam view');
            finalAnswer={id:displayed.id,value:view.readFullDraftExamAnswer(catalog,displayed.id)};
            at=clock();
          }
          const r=journal.complete(a.attemptId,a.revision,at,{confirmIncomplete:confirm===true,finalAnswer});displayed=null;return r;
        },
        tick(){const a=active(),at=clock();if(!deadline(a,at))return status(a);const r=journal.complete(a.attemptId,a.revision,at);displayed=null;return r;},
        exportBackup:journal.exportBackup,
        importBackup(payload,options){const result=journal.importBackup(payload,options);displayed=null;return result;}
      });
    }
    return Object.freeze({profile:PROFILE,formIds:Object.freeze(Object.keys(FORMS)),start,restore,submit,finish,validateReceipt,openJournal,connectView});
  }
  root.FY2027ExamFullDraft=Object.freeze({create});
}(typeof window!=='undefined'?window:globalThis));
