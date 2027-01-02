(function (root) {
  'use strict';
  const normalizeNumber = value => String(value ?? '')
    .replace(/[０-９]/g, digit => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/，/g, ',');
  const validAmountText = value => value === '' || /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value);
  const textSignature = text => {
    let hash = 2166136261;
    for (let index=0; index<text.length; index++) hash = Math.imul(hash ^ text.charCodeAt(index),16777619) >>> 0;
    return hash.toString(16).padStart(8,'0');
  };
  const transactionSignature = value => textSignature(JSON.stringify([value.schemaVersion,value.progressKey,value.characterKey,value.progress,value.character]));
  const progressKey='boki-rpg-progress-v3',characterKey='boki-rpg-character-v2';
  const legacyKeys=['boki-rpg-progress-v2','boki-rpg-character-v1','boki-rpg-progress-v2:pending-answer-v1'];
  const legacySignatureKey=progressKey+':legacy-source-v1';
  const futureProgressKey=progressKey+':FY2027';
  const futureInitializedKey=futureProgressKey+':initialized-v1';
  const primaryKey=key=>key===progressKey||key===characterKey||key===futureProgressKey;
  const storageSessions = new WeakMap();
  // Only alter learner-facing previews. Admission, search, assessment and
  // progress use the unchanged catalog and account categories.
  const preview = (question, mode) => root.AppView?.navigationPreview?.(question, mode) ?? question;
  const reloadCommitted=(status,message)=>{
    if(status){status.classList.remove('storage-error');status.textContent=message+'画面を再読み込みします。';}
    try { if(typeof root.location?.reload!=='function')throw Error('reload unavailable');root.location.reload(); }
    catch(_){if(status)status.textContent=message+'画面を手動で再読み込みしてください。再読み込みまで保存は停止しています。';}
    return true;
  };
  const getStorage = (questions,examPool,year='FY2026') => {
    const reportFailure = () => root.dispatchEvent?.(new Event('boki-storage-error'));
    try {
      const storage = root.localStorage;
      if (!storage) { queueMicrotask(reportFailure); return null; }
      const ownership = root.App?.storageOwnership;
      let writable = true,namespaceReady=false,retired=false,blocked=false,busy=false,onRetire=null,expectedFutureMarker=null;
      const owned = () => (!ownership || ownership.active) && !retired && !blocked;
      const canWrite = () => {
        if(!owned()||!writable||busy)return false;
        if(namespaceReady){try{
          const marker=storage.getItem(futureInitializedKey),slot=storage.getItem(futureProgressKey);
          if(storage.getItem(progressKey)===null||storage.getItem(characterKey)===null||marker!==expectedFutureMarker||
            (marker==='1'&&slot===null)||(marker===null&&slot!==null)){block();return false;}
        }catch(_){block();return false;}}
        return true;
      };
      const block = () => { blocked=true; writable=false; onRetire?.(); reportFailure(); };
      const retire = () => { retired=true; writable=false; onRetire?.(); };
      const restoreRaw=(key,value)=>{if(!owned())return false;try{if(value===null&&primaryKey(key))storage.setItem(key,'null');else if(value===null)storage.removeItem(key);else storage.setItem(key,value);return true;}catch(_){return false;}};
      const adapter = {
        progressKey:year==='FY2027'?futureProgressKey:progressKey,characterKey,resetKeys:[progressKey,characterKey],
        getItem(key) { const result=this.readItem(key);return result.ok?result.value:null; },
        hasItem(key) { return owned()&&storage.getItem(key)!==null; },
        readItem(key) {
          if (!owned()) return {ok:false,value:null};
          try {
            const value=storage.getItem(key);
            if(namespaceReady&&primaryKey(key)&&value===null)return {ok:false,value:null};
            return {ok:true,value:primaryKey(key)&&(value==='null'||root.AnnualStorage?.intentionalEmpty(key,value))?null:value};
          } catch (_) { return {ok:false,value:null}; }
        },
        // Transactions must preserve the exact intentional-empty marker on rollback.
        readTransactionItem(key) {
          const result=this.readItem(key);if(!result.ok)return result;
          try{const raw=storage.getItem(key);return root.AnnualStorage?.intentionalEmpty(key,raw)?{ok:true,value:raw}:result;}catch(_){return {ok:false,value:null};}
        },
        setItem(key, value) {
          if (!canWrite()) return false;
          try { storage.setItem(key, value); return true; }
          catch (_) { writable = false; reportFailure(); return false; }
        },
        removeItem(key) { return canWrite() && restoreRaw(key,null); },
        restoreItem(key, value) { return canWrite() && restoreRaw(key,value); },
        legacyChanged() {
          if(!owned()||!writable||!namespaceReady)return false;
          try { const values=legacyKeys.map(key=>storage.getItem(key));return values.some(value=>value!==null)&&storage.getItem(legacySignatureKey)!==textSignature(JSON.stringify(values)); }
          catch(_){return false;}
        }
      };
      // The recovery capability stays private; only a verified answer journal
      // may use it after a failed forward write. No stale/blocked heap can use it.
      const recovery={readItem:k=>adapter.readItem(k),readTransactionItem:k=>adapter.readTransactionItem(k),hasItem:k=>adapter.hasItem(k),restoreItem:restoreRaw,removeItem:k=>restoreRaw(k,null)};
      storageSessions.set(adapter,{recover(p,c){
        if(!owned()||!(p===progressKey||(p===futureProgressKey&&root.CurriculumRegistry?.active('FY2027')))||c!==characterKey)return false;
        const pending=adapter.readItem(p+':pending-answer-v1');
        const ok=Controller.recoverAnswerTransaction(recovery,p,c);
        if(!ok)block();else if(pending.ok&&pending.value!==null&&pending.value!=='')writable=true;
        return ok;
      },retire,block,active:()=>canWrite(),onRetire:fn=>{onRetire=fn;}});
      // No model may load until all known answer/annual journals have been
      // reconciled under the existing origin-wide lock. Future curricula remain
      // closed until their registry approves them; do not overwrite their data.
      const annual=root.AnnualStorage?.create({
        getItem(key){if(!owned())throw Error('storage owner');return storage.getItem(key);},
        setItem(key,value){if(!owned()||!writable)return false;storage.setItem(key,value);return true;},
        removeItem(key){if(!owned()||!writable)return false;storage.removeItem(key);return true;}
      },{owns:owned,yearAllowed:year=>!!root.CurriculumRegistry?.active(year),
        // The controller's trusted catalog is authoritative for its own store,
        // including explicitly namespaced Foundation fixtures. Never use a backup's catalog.
        validateProgress:(year,value)=>{const c=year==='FY2026'&&adapter.progressKey===progressKey?{questions,examPool}:root.CurriculumRegistry?.active(year);return !!c&&root.ProgressModel.validateBackupState(value,c.questions,c.examPool);},
        validateCharacter:value=>root.RPGModel.validateBackupState(value),
        recoverAnswer:year=>Controller.recoverAnswerTransaction(adapter,year==='FY2026'?progressKey:futureProgressKey,characterKey),
        futureSlotRequired:()=>storage.getItem(futureInitializedKey)==='1',futureMarkerKey:futureInitializedKey});
      let annualReady=false;
      try { annualReady=!!annual&&annual.recover()&&
        (!!root.CurriculumRegistry?.active('FY2027')||storage.getItem(futureProgressKey)===null);
        if(annualReady&&[progressKey,characterKey].some(key=>root.AnnualStorage.intentionalEmpty(key,storage.getItem(key))))annual.snapshot();
        if(annualReady){const marker=storage.getItem(futureInitializedKey),slot=storage.getItem(futureProgressKey);
          if(marker!==null&&(marker!=='1'||slot===null))annualReady=false;
          if(annualReady&&slot!==null)annual.snapshot();
        } } catch (_) { annualReady=false; }
      if (!annualReady || !Controller.initializeStorageNamespace(adapter,root.App?.storageMigrationSnapshot||Controller.captureStorageNamespace())) {
        blocked=true; writable = false; adapter.readItem = () => ({ok:false,value:null}); adapter.getItem = () => null; queueMicrotask(reportFailure);
      } else {
        try {const slot=storage.getItem(futureProgressKey),marker=storage.getItem(futureInitializedKey);
          if(root.CurriculumRegistry?.active('FY2027')&&(year==='FY2027'||slot!==null)){
            // Keep an explicit empty old-year slot when future-only answers earn shared XP.
            if(year==='FY2027'||slot!==null&&marker===null)annual.initializeFuture();
            if(storage.getItem(futureInitializedKey)!=='1')throw Error('future slot marker');
          }
        }catch(_){block();adapter.readItem=()=>({ok:false,value:null});adapter.getItem=()=>null;return adapter;}
        expectedFutureMarker=storage.getItem(futureInitializedKey);
        const run=(name,args,mutates)=>{
          if(!canWrite())throw Error('storage session unavailable');
          busy=true;
          try { const result=annual[name](...args);if(mutates&&result===true)retire();return result; }
          catch(error){
            // A rejected input is harmless only if the complete current store
            // still validates. An unresolved transaction must never resume.
            try{annual.snapshot();}catch(_){block();}
            throw error;
          } finally {busy=false;}
        };
        adapter.annualStorage=Object.freeze(Object.fromEntries(['snapshot','recover','exportV2','importV2','importV1','resetYear','resetAll'].map(name=>[name,(...args)=>run(name,args,['importV2','importV1','resetYear','resetAll'].includes(name))])));
        namespaceReady=true;queueMicrotask(()=>{if(adapter.legacyChanged())root.dispatchEvent?.(new Event('boki-legacy-storage-conflict'));}); }
      return adapter;
    } catch (_) { queueMicrotask(reportFailure); return null; }
  };
  // 同じ会計的性質の科目を先に提示し、単なる見た目の5択ではなく識別学習にする。
  const JOURNAL_GROUPS = [
    ['現金','普通預金','当座預金','小口現金','現金過不足'],
    ['売掛金','受取手形','電子記録債権','未収入金','未収収益','クレジット売掛金'],
    ['買掛金','支払手形','電子記録債務','未払金','未払費用','借入金'],
    ['仕入','売上','繰越商品','仕入返品','売上返品'],
    ['旅費交通費','通信費','水道光熱費','消耗品費','支払家賃','租税公課'],
    ['備品','減価償却費','減価償却累計額','固定資産売却損','固定資産売却益'],
    ['資本金','繰越利益剰余金','損益','受取利息','償却債権取立益'],
    // FY2027-only concepts: appended groups avoid reordering accepted 2026 options.
    ['商品','売上原価','仕入','繰越商品','売上'],
    ['固定資産除却損','固定資産売却損','固定資産売却益','減価償却費','備品']
  ];
  // These FY2026 Review items have no same-category Story source. Related
  // work may open a first attempt, never an assignment or a retention receipt.
  const REVIEW_INTRODUCTIONS = [
    {id:'J051', sources:['J050'], prompt:'利益を振り替えた後、株主への配当を決めました。決議と支払いを分けて考えましょう。'},
    {id:'J085', sources:['J002','J016'], prompt:'入金通知が届きました。商品の内金だと分かる場合と、理由が分からない場合を比べましょう。'},
    {id:'L031', sources:['J004','L001'], prompt:'手元のお金と、仕入先に支払う義務。増えたときと減ったときの記入場所を確かめましょう。'}
  ];
  const EXAM_DURATION_MS = 60 * 60 * 1000;
  const EXAM_POINTS = Object.freeze([9, 9, 9, 9, 9, 5, 5, 5, 5, 6, 6, 6, 6, 6, 5]);
  class Controller {
    // Integer allocations are display-only; the stored total keeps the existing
    // rounded sum of raw weighted ratios. This makes row/topic totals agree with
    // the 100-point result without changing 2026 exam grades or old history.
    static allocateExamPoints(ids, scores, weights = EXAM_POINTS) {
      if (!Array.isArray(ids) || !Array.isArray(weights) || ids.length !== weights.length ||
          !ids.length || new Set(ids).size !== ids.length) throw new TypeError('Invalid exam scoring contract');
      const raw = ids.map((id, index) => {
        const weight = weights[index], ratio = scores?.[id]?.ratio ?? 0;
        if (!Number.isSafeInteger(weight) || weight <= 0 ||
            !Number.isFinite(ratio) || ratio < 0 || ratio > 1) throw new TypeError('Invalid exam score');
        return ratio * weight;
      });
      if (weights.reduce((sum, weight) => sum + weight, 0) !== 100) throw new TypeError('Invalid exam score total');
      const points = Math.round(raw.reduce((sum, score) => sum + score, 0));
      const displayed = raw.map(Math.floor);
      let remaining = points - displayed.reduce((sum, score) => sum + score, 0);
      const indices = raw.map((_, index) => index).sort((left, right) => {
        const difference = (raw[right] - displayed[right]) - (raw[left] - displayed[left]);
        return Math.abs(difference) < 1e-9 ? left - right : difference;
      });
      for (const index of indices) {
        if (!remaining) break;
        if (displayed[index] < weights[index]) { displayed[index]++; remaining--; }
      }
      if (remaining || displayed.some((value, index) => value < 0 || value > weights[index]))
        throw new Error('Exam score display allocation failed');
      return { points, displayed };
    }
    constructor(document, questions, examPool = root.ExamPoolDefinition, year='FY2026') {
      if(year==='FY2027'){const catalog=root.CurriculumRegistry?.active(year);if(!catalog)throw Error('Approved curriculum unavailable');questions=catalog.questions;examPool=catalog.examPool;}
      else if(year!=='FY2026'||Object.keys(questions).some(id=>id.startsWith('FY27-')))throw Error('Curriculum year mismatch');
      this.year=year;
      this.document = document; this.questions = questions; this.ids = Object.keys(questions); this.examPool = Array.isArray(examPool) ? Object.freeze([...examPool]) : null; this.view = new root.AppView(document);
      const storage = getStorage(questions,this.examPool,year);
      this.model = new root.ProgressModel(questions, storage,storage?.progressKey,examPool); this.rpg = new root.RPGModel(storage,storage?.characterKey,year); this.currentId = null; this.questionStartedAt = null; this.reviewSourceId = null; this.reviewMappings = new Map(); this.expression = '0'; this.calculatorTarget = null; this.examTimerId = null;
      storageSessions.get(storage)?.onRetire(()=>{this.model.storageWriteBlocked=true;this.stopExamTimer();});
      this.calculator = { accumulator: null, operator: null, waitingForOperand: false, lastOperator: null, lastOperand: null };
      this.calculatorPositionFrame = null;
      this.filters = { query: '', account: '', mistakes: 'all' };
      this.submitting = false;
      this.learningFlow = null;
      // 問題データは起動中不変なので、300問の監査は初期化時に一度だけ行う。
      this.semanticAudit = root.validateSemanticQuestionData(this.questions);
    }
    static captureStorageNamespace() {
      const storage=root.localStorage;
      if([progressKey,characterKey,progressKey+':pending-answer-v1'].some(key=>storage.getItem(key)!==null))return {kind:'current'};
      return {kind:'legacy',values:legacyKeys.map(key=>storage.getItem(key))};
    }
    static initializeStorageNamespace(storage,snapshot) {
      const io=Controller.prototype;
      if(!Controller.recoverAnswerTransaction(storage,progressKey,characterKey))return false;
      const present=[progressKey,characterKey].map(key=>storage.hasItem(key));
      if(present.some(Boolean)){
        const pair=[progressKey,characterKey].map(key=>io.storageRead(storage,key));
        return present.every(Boolean)&&pair.every(item=>item.ok)&&
          (root.AnnualStorage?.intentionalEmpty(progressKey,pair[0].value)||root.AnnualStorage?.intentionalEmpty(characterKey,pair[1].value)||!(pair[0].value===null&&pair[1].value!==null));
      }
      if(snapshot?.kind!=='legacy'||snapshot.values.length!==legacyKeys.length)return false;
      const raw=legacyKeys.map(key=>io.storageRead(storage,key));
      if(raw.some((item,index)=>!item.ok||item.value!==snapshot.values[index]))return false;
      // Recover old before-images in memory. The old release's physical keys
      // remain untouched, even if a suspended old heap later resumes writing.
      const values=Object.fromEntries(legacyKeys.map((key,index)=>[key,snapshot.values[index]]));
      const memory={getItem:key=>values[key]??null,setItem(key,value){values[key]=value;},removeItem(key){delete values[key];}};
      if(!Controller.recoverAnswerTransaction(memory,legacyKeys[0],legacyKeys[1]))return false;
      const progress=values[legacyKeys[0]]??null,character=values[legacyKeys[1]]??null;
      if(progress===null&&character!==null)return false;
      try { for(const rawValue of [progress,character])if(rawValue!==null){const value=JSON.parse(rawValue);if(!value||typeof value!=='object'||Array.isArray(value))return false;} }
      catch(_){return false;}
      const pending={schemaVersion:1,progressKey,characterKey,progress,character};
      if(!io.storageWrite(storage,legacySignatureKey,textSignature(JSON.stringify(snapshot.values)))||
          !io.storageWrite(storage,progressKey+':pending-answer-v1',JSON.stringify({...pending,signature:transactionSignature(pending)})))return false;
      return Controller.recoverAnswerTransaction(storage,progressKey,characterKey)&&[progressKey,characterKey].every(key=>storage.hasItem(key));
    }
    narrativeScenesForQuestion(question) {
      if (this.model?.state?.mode !== 'story' || !question) return [];
      const anchors = this.year === 'FY2027'
        ? root.CurriculumRegistry?.scenesForCatalog?.(this.questions) || [] : root.AnchorScenes || [];
      return anchors.filter(scene =>
        scene?.chapter === question.chapter && scene?.referenceQuestionId === question.id
      );
    }
    epilogueFactsForScene(scene) {
      if (scene?.epilogue !== true || !Array.isArray(scene.epilogueFacts)) return [];
      // Answer keys alone do not prove the learner has verified the work.
      const verified = new Set(this.model?.verifiedCorrectIds?.() || this.model?.state?.correctIds || []);
      return scene.epilogueFacts.map(fact => {
        if (!verified.has(fact.questionId) || this.model?.isUnverified?.('correctIds', fact.questionId) === true) return null;
        let value = this.questions?.[fact.questionId]?.answer;
        for (const key of fact.answerPath || []) value = value?.[key];
        return Number.isFinite(value)
          ? { label:fact.label, value, sourceQuestionId:fact.questionId }
          : null;
      }).filter(Boolean);
    }
    renderNarrativeResolution(question, resolved = false) {
      const mode = this.model?.state?.mode;
      if (mode !== 'story' || Controller.prototype.isAnnualExamOnly.call(this,question?.id)) {
        this.view?.renderNarrativeResult?.([], { mode:mode || 'training', resolved:false, epilogueFacts:[] });
        return false;
      }
      let scenes = Controller.prototype.narrativeScenesForQuestion.call(this, question);
      if (!scenes.length && this.year === 'FY2027' && question?.id?.startsWith('FY27-') && this.questions?.[question.id] === question &&
          typeof question.workResult === 'string' && question.workResult.trim() && typeof question.nextHook === 'string' && question.nextHook.trim()) {
        scenes = [{sceneId:`${question.id}:work-result`,beat:'OPEN',after:question.workResult,hook:question.nextHook}];
      }
      const epilogueScene = scenes.find(scene => scene.epilogue === true);
      const verified = new Set(this.model?.verifiedCorrectIds?.() || this.model?.state?.correctIds || []);
      const isResolved = resolved === true && Boolean(question?.id) && verified.has(question.id) &&
        this.model?.isUnverified?.('correctIds', question.id) !== true;
      return this.view?.renderNarrativeResult?.(
        scenes,
        {
          mode,
          resolved:isResolved,
          epilogueFacts:isResolved && epilogueScene
            ? Controller.prototype.epilogueFactsForScene.call(this, epilogueScene)
            : []
        }
      ) || false;
    }
    static retiredPaperAccount(question, name) {
      // The registry tracks issued FY2027 objects. IDs are shared with FY2026.
      return (name === '受取手形' || name === '支払手形') &&
        Boolean(root.CurriculumRegistry?.navigationFor?.(question));
    }
    static accountChoices(question, correct, mode = 'story') {
      const all = [...new Set(Object.values(root.QuestionData).filter(q => q.type === 'journal').flatMap(q => [...q.answer.debit, ...q.answer.credit].map(item => item.account)))];
      if (mode === 'exam') {
        const required = question.type === 'journal'
          ? [...new Set(['debit', 'credit'].flatMap(side => (question.answer?.[side] || []).map(item => item.account)).filter(Boolean))]
          : question.format === 'journal-book'
            ? [...new Set(Object.entries(question.answer?.cells || {}).filter(([key]) => /^[dc]\d+Account$/.test(key)).map(([, account]) => account).filter(Boolean))]
            : [correct].filter(Boolean);
        const related = [...new Set(required.flatMap(account => JOURNAL_GROUPS.find(group => group.includes(account)) || []))];
        const seed = `${question.id}:exam`;
        const distractors = Controller.seededShuffle([...new Set([...related, ...all])].filter(name => !required.includes(name)), seed);
        // Filter after shuffling to retain every other option in existing drafts.
        const eligible = distractors.filter(name => !Controller.retiredPaperAccount(question, name));
        return Controller.seededShuffle([...required, ...eligible].slice(0, 5), seed);
      }
      const related = JOURNAL_GROUPS.find(group => group.includes(correct)) || [];
      const seed = `${question.id}:${correct}`;
      const eligible = [...new Set([correct, ...related, ...all])]
        .filter(name => name === correct || !Controller.retiredPaperAccount(question, name));
      const choices = Controller.seededShuffle(eligible.slice(0, 5), seed);
      const current = choices.indexOf(correct); const target = Controller.hash(seed) % choices.length;
      [choices[current], choices[target]] = [choices[target], choices[current]];
      return choices;
    }
    static hash(text) {
      let hash = 2166136261;
      for (const char of String(text)) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619); }
      return hash >>> 0;
    }
    static seededShuffle(values, seed) {
      const shuffled = [...values]; let state = Controller.hash(seed) || 0x9e3779b9;
      const random = () => { state += 0x6d2b79f5; let value = state; value = Math.imul(value ^ value >>> 15, value | 1); value ^= value + Math.imul(value ^ value >>> 7, value | 61); return ((value ^ value >>> 14) >>> 0) / 4294967296; };
      for (let index = shuffled.length - 1; index > 0; index -= 1) { const target = Math.floor(random() * (index + 1)); [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]]; }
      return shuffled;
    }
    init(route = {}) {
      this.bindEvents(); this.populateAccountFilter(); this.renderModes(); this.view.updateRpg(this.rpg);
      this.model.migrateLegacyPlacement();
      if (!this.model.state.placement) { this.showPlacement(); return; }
      const routeMode = ['story', 'training', 'review', 'exam', 'desk'].includes(route.mode) ? route.mode : null;
      const explicitQuestion = typeof route.questionId === 'string' && this.questions[route.questionId];
      const savedMode = ['story', 'training', 'review', 'desk'].includes(this.model.state.mode) ? this.model.state.mode : 'story';
      const requestedMode = routeMode || (explicitQuestion ? 'story' : savedMode);
      // A durable saved exam, including an expired one, must be handled
      // before a requested route. New eligibility must not strand old work.
      const pendingExam = this.model.state.examSession != null;
      const mode = pendingExam || this.hasActiveExamSession() ? 'exam' : requestedMode;
      if (this.showMode(mode) === false) return;
      if (pendingExam && (this.model.state.examSession == null || this.isExamExpired?.())) return;
      // The initial URL is user-supplied. Apply the same mock exclusion as
      // learningIds before start() can display or persist a transfer item.
      if (explicitQuestion && mode !== 'exam' && this.year === 'FY2026' &&
          Controller.prototype.examCandidateIds.call(this).includes(route.questionId)) return;
      // A saved URL may outlive a review assignment. Use the same due
      // selection as the review list, including the assigned variant ID.
      if (explicitQuestion && this.year === 'FY2026' && mode !== 'exam') {
        if (mode === 'review') {
          if (!this.modeIds().includes(route.questionId)) return;
        } else if (this.questions[route.questionId].learningRole === 'review') return;
      }
      if (explicitQuestion && this.questions[route.questionId] && (mode !== 'exam' || this.modeIds().includes(route.questionId))) { this.start(route.questionId); return; }
      if (!routeMode && !explicitQuestion) this.offerResume(mode);
    }
    bindEvents() {
      this.document.addEventListener('click', event => {
        const calculatorInput = event.target.closest?.('.amount-input[readonly]:not(:disabled)');
        if (calculatorInput) this.selectCalculatorTarget(calculatorInput);
        const action = event.target.closest('[data-action]'); if (!action) return;
      const handlers = { mode: () => this.showMode(action.dataset.mode), start: () => this.start(action.dataset.questionId || this.modeIds()[0], { fresh:action.dataset.startFresh === 'true' }), next: () => this.next(), save: () => this.saveDraft(true), 'hint-1': () => this.showHint(1), 'hint-2': () => this.showHint(2), 'coaching-retry': () => this.beginCoachingRetry(), 'coaching-retry-result': () => this.beginCoachingRetry(), 'reveal-answer': () => this.revealAnswer(), 'open-settings': () => this.openSettings(), 'backup-export': () => this.exportBackup(), 'reset-learning-data': () => this.requestFullReset(), 'reset-year-learning-data':()=>this.requestYearReset(), 'switch-year':()=>this.requestYearSwitch(action.dataset.year), 'tax-calculate': () => this.calculateTax(), 'open-log-analysis': () => this.openLogAnalysis(), 'start-rpg-mission': () => this.startRpgMission(action.dataset.questionId), 'start-boss': () => this.startBoss(action.dataset.boss), 'finish-exam': () => this.finishExam(false), 'exam-home': () => this.leaveExamResult('story'), 'exam-review': () => this.leaveExamResult('review'), 'exam-retry': () => this.retryExam(), 'placement-retake': () => { this.model.resetPlacement(); this.showPlacement(); }, 'placement-skip': () => this.skipPlacement(), calc: () => this.calcKey(action.dataset.calc), 'calc-insert': () => this.insertCalculatorResult(false), 'filter-reset': () => this.resetFilters(), 'retry-mode': () => this.restartAfterGameOver(false), 'review-game-over': () => this.restartAfterGameOver(true), 'open-related': () => this.openRelated(action.dataset.questionId) };
        if (action.dataset.action === 'review-introduction')
          return this.start(action.dataset.questionId, {introduction:true});
        if (handlers[action.dataset.action]) handlers[action.dataset.action]();
      });
      // Only regroup separators already present before a single keyboard edit.
      // A paste or replacement must still pass the complete amount grammar.
      this.amountEdits = new WeakMap();
      this.document.addEventListener('beforeinput', event => {
        const field = event.target;
        if (!field.matches?.('.amount-input')) return;
        this.amountEdits.delete(field);
        if (event.isComposing || field.readOnly) return;
        const editingDigit = event.inputType === 'insertText' && /^[0-9０-９]$/.test(event.data);
        const deleting = ['deleteContentBackward', 'deleteContentForward'].includes(event.inputType);
        if (!editingDigit && !deleting) return;
        const old = normalizeNumber(field.value);
        const magnitude = field.dataset.signedAmount === 'true' ? old.replace(/^-/, '') : old;
        if (magnitude.includes(',') && validAmountText(magnitude)) this.amountEdits.set(field, event.inputType);
      });
      this.document.addEventListener('input', event => { if (event.target.matches('.amount-input')) this.formatAmount(event.target, event); if (event.target.matches('.amount-input, .table-text-input')) this.saveDraft(false); });
      this.document.addEventListener('focusin', event => {
        if (!event.target.matches('.amount-input:not(:disabled)')) return;
        if (event.target.readOnly && this.view?.calculatorFirstInput) return;
        this.selectCalculatorTarget(event.target);
      });
      const calculatorPanel = this.document.querySelector?.('.calculator');
      const resizeCalculator = () => {
        if (this.calculatorPositionFrame != null) root.cancelAnimationFrame?.(this.calculatorPositionFrame);
        this.calculatorPositionFrame = root.requestAnimationFrame(() => {
          this.calculatorPositionFrame = null;
          const target = this.calculatorTarget;
          if (!calculatorPanel?.open || !calculatorPanel.classList?.contains?.('calculator-contextual-float') ||
              !target || target.disabled || !this.document.body.contains(target)) return;
          // Reflow only: selecting again would discard an in-progress calculation.
          this.positionCalculatorNearTarget(target, calculatorPanel, true);
        });
      };
      root.addEventListener?.('resize', resizeCalculator);
      root.visualViewport?.addEventListener?.('resize', resizeCalculator);
      calculatorPanel?.addEventListener?.('toggle', () => {
        const active = Boolean(calculatorPanel.open && calculatorPanel.classList?.contains?.('calculator-contextual-float'));
        if (!active) {
          this.calculatorPlacement = null;
          calculatorPanel.classList?.remove?.('calculator-contextual-float');
          calculatorPanel.classList?.remove?.('calculator-placement-above');
          calculatorPanel.style?.removeProperty?.('left');
          calculatorPanel.style?.removeProperty?.('top');
          calculatorPanel.style?.removeProperty?.('width');
          calculatorPanel.style?.removeProperty?.('max-height');
          this.document.getElementById('question-form')?.classList?.remove?.('calculator-workspace-active');
          if (calculatorPanel.dataset) delete calculatorPanel.dataset.placement;
        }
      });
      this.document.addEventListener('change', event => { if (event.target.matches('.journal-row select, .correction-row select, .journal-book-account')) { this.view.updateSelectTitle(event.target); this.saveDraft(false); } });
      this.document.getElementById('filter-query').addEventListener('input', event => { this.filters.query = event.target.value; this.renderModes(); });
      ['filter-account', 'filter-mistakes'].forEach(id => this.document.getElementById(id).addEventListener('change', event => { this.filters[id === 'filter-account' ? 'account' : 'mistakes'] = event.target.value; this.renderModes(); }));
      this.document.getElementById('question-form').addEventListener('submit', event => {
        event.preventDefault();
        this.submit();
      });
      this.document.getElementById('placement-form').addEventListener('submit', event => { event.preventDefault(); this.finishPlacement(); });
      this.document.getElementById('backup-import')?.addEventListener('change', event => {const file=event.target.files?.[0];event.target.value='';if(file)this.requestBackupImport(file);});
      root.addEventListener?.('boki-storage-error', () => { const warning = this.document.getElementById('storage-warning'); if (warning) warning.hidden = false; });
      const legacyNotice=()=>{
        if(!this.model.storage?.legacyChanged?.())return;
        const warning=this.document.getElementById('storage-warning');
        if(warning){warning.textContent='以前の版の保存データに変更が見つかりました。この画面の記録は保護されています。古い画面を閉じ、必要なら古い画面でもバックアップを保存してください。';warning.hidden=false;}
      };
      root.addEventListener?.('boki-legacy-storage-conflict',legacyNotice);
      root.addEventListener?.('storage',event=>{if(event.key===null||legacyKeys.includes(event.key))legacyNotice();});
    }
    openSettings() {
      const yearLabel=this.document.getElementById('learning-year-label');if(yearLabel)yearLabel.textContent=`学習中：${this.year?.slice(2)||'2026'}年度`;
      const other=this.year==='FY2027'?'FY2026':'FY2027',switcher=this.document.getElementById('learning-year-switch');
      if(switcher?.dataset){switcher.hidden=!root.CurriculumRegistry?.active(other);switcher.dataset.year=other;switcher.textContent=`${other.slice(2)}年度に切り替える`;}
      const migration = this.document.getElementById('content-migration-status');
      if (migration) {
        migration.hidden = !Object.keys(this.model.state.contentMigrationArchive?.questions || {}).length && !this.model.state.legacyProvenance;
        migration.textContent = migration.hidden ? '' : '内容を更新した問題の以前の成績・入力は、このJSONバックアップに保管されています。現在の習熟度には、更新後の内容と確認できた回答だけを使用します。';
        if (this.model.state.legacyProvenance) migration.textContent += ' 旧版で整合性を確認できない情報は未検証として保持しています。不正と判定した情報ではありません。原本はJSONバックアップに含まれます。途中入力は回答時に確認し、未検証の成績は新しい進捗判定に使用しません。';
      }
      const dialog = this.document.getElementById('settings-dialog');
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    }
    closeSettings() {
      const dialog = this.document.getElementById('settings-dialog');
      if (!dialog) return;
      if (typeof dialog.close === 'function' && dialog.open) dialog.close(); else dialog.removeAttribute('open');
    }
    requestYearSwitch(year) {
      if(!['FY2026','FY2027'].includes(year)||year===this.year||!root.CurriculumRegistry?.active(year)||this.model.storageWriteBlocked)return false;
      if(this.model.state.examSession){this.closeSettings();return this.view.showNotice('進行中の模試を終了してから年度を切り替えてください。',{title:'模試が進行中です'});}
      this.closeSettings();return this.view.showNotice(`${year.slice(2)}年度の教材に切り替えます。現在の年度の記録とキャラクターの成長は残ります。`,{title:'学習年度を切り替えますか？',cancelLabel:'戻る',confirmLabel:'切り替える',onCancel:()=>this.openSettings(),onConfirm:()=>this.switchYear(year)});
    }
    switchYear(year){
      if(!['FY2026','FY2027'].includes(year)||year===this.year||!root.CurriculumRegistry?.active(year)||this.model.storageWriteBlocked||this.model.state.examSession)return false;
      const session=storageSessions.get(this.model.storage);if(!session?.active())return false;
      try{const target=new URL(root.location.href);target.searchParams.set('year',year);target.searchParams.delete('mode');target.searchParams.delete('question');this.model.storage.annualStorage.snapshot();session.retire();root.location.assign(target.href);return true;}
      catch(_){const status=this.document.getElementById('backup-status');if(status){status.textContent=this.model.storageWriteBlocked?'年度切替を完了できませんでした。画面を再読み込みしてください。':'年度切替の前に保存状態を確認できませんでした。';status.classList.add('storage-error');}this.openSettings();return false;}
    }
    requestBackupImport(file) {
      this.closeSettings();
      return this.view.showNotice('バックアップの内容で保存済みの学習記録とキャラクターを置き換えます。現在の記録が必要な場合は先に書き出してください。', {title:'バックアップを復元しますか？',cancelLabel:'戻る',confirmLabel:'復元する',onCancel:()=>this.openSettings(),onConfirm:async()=>{if(await this.importBackup(file,{confirmReplaceAll:true})===false)this.openSettings();}});
    }
    requestYearReset() {
      this.closeSettings();
      return this.view.showNotice(`${this.year.slice(2)}年度の回答・復習・模試の記録だけを初期化します。他年度の記録と獲得済みの経験値・役職・報酬は残ります。`,{title:'この年度の学習記録を初期化しますか？',cancelLabel:'戻る',confirmLabel:'初期化する',onCancel:()=>this.openSettings(),onConfirm:()=>this.resetYearLearningData()});
    }
    resetYearLearningData() {
      const status=this.document.getElementById('backup-status');
      try {if(this.model.storage?.annualStorage?.resetYear(this.year,{confirm:true})!==true)throw Error('year reset');return reloadCommitted(status,'この年度の学習記録を初期化しました。');}
      catch(_){if(status){status.textContent='初期化できませんでした。保存状態を確認してください。';status.classList.add('storage-error');}this.openSettings();return false;}
    }
    requestFullReset() {
      this.closeSettings();
      return this.view.showNotice('すべての年度の学習進捗・回答履歴・復習予定・経験値・役職を初期化します。元に戻せません。旧版の画面に残る記録は削除しません。必要な場合は先にJSONバックアップを書き出してください。', {
        title:'学習データを初期化しますか？',
        cancelLabel:'戻る',
        confirmLabel:'初期化する',
        onConfirm:() => this.resetLearningData()
      });
    }
    resetLearningData() {
      const status = this.document.getElementById('backup-status');
      if(this.model.storage?.annualStorage){try{if(this.model.storage.annualStorage.resetAll({confirm:true})!==true)throw Error('all reset');return reloadCommitted(status,'学習データを初期化しました。');}catch(_){if(status){status.textContent='初期化できませんでした。保存状態を確認してください。';status.classList.add('storage-error');}this.openSettings();return false;}}
      const recovered = this.model.storage !== this.rpg.storage || Controller.recoverAnswerTransaction(this.model.storage,this.model.key,this.rpg.key);
      const targets=this.model.storage===this.rpg.storage&&this.model.storage?.resetKeys
        ? this.model.storage.resetKeys.map(key=>({storage:this.model.storage,key}))
        : [{storage:this.model.storage,key:this.model.key},{storage:this.rpg.storage,key:this.rpg.key}];
      const snapshots=targets.map(item=>({...item,...this.storageRead(item.storage,item.key)}));
      if (!recovered || snapshots.some(item=>!item.ok)) {
        if (status) { status.textContent = '保存データを安全に確認できないため、初期化しませんでした。'; status.classList.add('storage-error'); }
        this.openSettings(); return false;
      }
      // Keep the current pair recoverable if the document closes during reset.
      // The legacy namespace is read-only: its uncooperative writers cannot be
      // protected by a snapshot rollback or a non-atomic compare-and-restore.
      const journalKey=this.model.storage===this.rpg.storage&&this.model.storage?.resetKeys?this.model.key+':pending-answer-v1':null;
      const pending={schemaVersion:1,progressKey:this.model.key,characterKey:this.rpg.key,
        progress:snapshots[0].value,character:snapshots[1].value};
      const prepared=!journalKey||this.storageWrite(this.model.storage,journalKey,JSON.stringify({...pending,signature:transactionSignature(pending)}));
      if (!prepared || !snapshots.every(item=>this.storageRemove(item.storage,item.key)) ||
          (journalKey&&!this.storageRemove(this.model.storage,journalKey))) {
        const session=storageSessions.get(this.model.storage);
        const restored=session&&journalKey?Controller.recoverAnswerTransaction(this.model.storage,this.model.key,this.rpg.key)&&snapshots.every(item=>{const now=this.storageRead(item.storage,item.key);return now.ok&&now.value===item.value;}):snapshots.map(item=>this.storageRestore(item.storage,item.key,item.value)).every(Boolean);
        if(restored&&journalKey&&!session)this.storageRemove(this.model.storage,journalKey);
        if(!restored)session?.block();
        if (status) {
          status.textContent = restored
            ? '初期化できなかったため、元の学習データへ戻しました。'
            : '初期化に失敗し、元の保存状態も完全には戻せませんでした。JSONバックアップがある場合は復元してください。';
          status.classList.add('storage-error');
        }
        this.openSettings(); return false;
      }
      storageSessions.get(this.model.storage)?.retire();
      return reloadCommitted(status,'学習データを初期化しました。');
    }
    calculateTax() {
      if (this.rpg.level < 5) return false;
      const input = this.document.getElementById('tax-base');
      const base = Number(normalizeNumber(input.value).replace(/,/g, ''));
      const output = this.document.getElementById('tax-result');
      if (!Number.isFinite(base) || base < 0) { output.textContent = '0以上の金額を入力してください。'; return false; }
      output.textContent = `税込 ${Math.round(base * 1.1).toLocaleString('ja-JP')}円（消費税 ${Math.round(base * .1).toLocaleString('ja-JP')}円）`;
      return true;
    }
    openLogAnalysis() {
      if (this.rpg.level < 10) return false;
      const panel = this.document.getElementById('log-analysis'); panel.hidden = false;
      const percent = metric => metric?.attempts ? `${Math.round(metric.accuracy * 100)}%` : '未回答';
      const evidence = metric => metric?.attempts ? `${metric.correctCount}/${metric.attempts}` : '回答なし';
      const make = (tag, className, text) => {
        const node = this.document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
      };

      panel.replaceChildren();
      panel.append(
        make('h4', 'log-analysis-title', '学習ログ分析'),
        make('p', 'log-analysis-note', '累積はこれまでの全回答、直近5回は最近の回答だけを集計しています。')
      );

      if (Object.keys(this.model.state.contentMigrationArchive?.questions || {}).length) {
        const recheck = (this.model.state.contentRecheckIds || []).map(id => this.questions[id]?.category).filter(Boolean);
        panel.append(make('p', 'log-analysis-note content-migration-note',
          '内容を更新した問題の以前の成績・入力は、バックアップ内に保管しています。現在の習熟度には、更新後の内容と確認できた回答だけを使用します。' +
          (recheck.length ? ` 再確認が必要：${recheck.join('、')}。` : '')));
      }

      const summary = make('div', 'learning-metric-grid');
      const overall = this.model.overallAccuracy();
      const recent = this.model.recentAccuracy({ limit:5 });
      [
        ['全体正答率（累積）', percent(overall), evidence(overall)],
        ['直近5回の正答率', percent(recent), evidence(recent)]
      ].forEach(([label, value, detail]) => {
        const card = make('section', 'learning-metric-card');
        card.append(make('small', '', label), make('strong', '', value), make('span', '', detail));
        summary.append(card);
      });
      panel.append(summary);

      const categories = [...new Set(Object.values(this.questions).map(question => question.category).filter(Boolean))]
        .map(category => ({ category, metric:this.model.categoryAccuracy(category) }))
        .filter(item => item.metric.attempts > 0)
        .sort((a,b) => a.category.localeCompare(b.category, 'ja'));
      const categorySection = make('section', 'log-analysis-section');
      categorySection.append(make('h5', '', '分野別正答率（累積）'));
      if (!categories.length) categorySection.append(make('p', 'analysis-empty', 'まだ回答データがありません。'));
      else {
        const list = make('div', 'learning-analysis-list');
        categories.forEach(({ category, metric }) => {
          const row = make('div', 'learning-analysis-item');
          row.append(make('strong', '', category), make('span', '', `${percent(metric)}（${evidence(metric)}）`));
          list.append(row);
        });
        categorySection.append(list);
      }
      panel.append(categorySection);

      const answered = Object.keys(this.model.state.questionStats || {})
        .map(id => ({ id, question:this.questions[id], mastery:this.model.learningMastery(id), recent:this.model.recentAccuracy({ questionId:id, limit:5 }) }))
        .filter(item => item.question && item.mastery?.attempts > 0)
        .sort((a,b) => b.mastery.lastAnsweredAt - a.mastery.lastAnsweredAt || a.id.localeCompare(b.id));
      const problemSection = make('section', 'log-analysis-section');
      problemSection.append(make('h5', '', `問題別の習熟度（回答済み${answered.length}問）`));
      if (!answered.length) problemSection.append(make('p', 'analysis-empty', '問題に回答すると、ここに累積成績と習熟度が表示されます。'));
      else {
        const list = make('div', 'learning-problem-list');
        answered.forEach(({ id, question, mastery, recent:recentMetric }) => {
          const card = make('article', 'learning-problem-card');
          const header = make('div', 'learning-problem-heading');
          header.append(make('strong', '', `${id}｜${question.category || '未分類'}`), make('span', 'mastery-state', mastery.state));
          const metrics = make('div', 'learning-problem-metrics');
          metrics.append(
            make('span', '', `累積 ${percent(mastery)}（${evidence(mastery)}）`),
            make('span', '', `直近5回 ${percent(recentMetric)}（${evidence(recentMetric)}）`),
            make('span', '', `最終結果 ${mastery.lastResult === true ? '正解' : mastery.lastResult === false ? '誤答' : '未回答'}`),
            make('span', '', `連続 正解${mastery.correctStreak}回 / 誤答${mastery.incorrectStreak}回`),
            make('span', '', `習熟度 ${mastery.state}（指標 ${mastery.score}/100）`)
          );
          card.append(header, metrics); list.append(card);
        });
        problemSection.append(list);
      }
      panel.append(problemSection);
      return true;
    }
    startBoss(kind) {
      const required = kind === 'annual' ? 30 : 20;
      if (this.rpg.level < required) return false;
      const types = kind === 'annual' ? ['comprehensive', 'financial_statement'] : ['worksheet', 'trial_balance'];
      const id = this.learningIds().filter(id => types.includes(this.questions[id].type)).sort((a,b) => (this.questions[b].difficulty || 0) - (this.questions[a].difficulty || 0))[0];
      if (!id) return false;
      this.model.state.mode = 'story'; this.model.save(); this.start(id); return true;
    }
    exportBackup() {
      if (this.model.storageWriteBlocked) { this.document.getElementById('backup-status').textContent='保存状態を安全に読み取れないため、書き出しませんでした。'; return false; }
      let payload;
      try {payload=this.model.storage?.annualStorage?this.model.storage.annualStorage.exportV2():{format:'boki-rpg-backup',version:1,exportedAt:new Date().toISOString(),progress:this.model.state,character:this.rpg.state};}
      catch(_){this.document.getElementById('backup-status').textContent='保存状態を安全に読み取れないため、書き出しませんでした。';return false;}
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type:'application/json' });
      const link = this.document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `boki-rpg-backup-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(link.href);
      this.document.getElementById('backup-status').textContent = 'バックアップを書き出しました。'; return true;
    }
    async importBackup(file,{confirmReplaceAll=false}={}) {
      const status = this.document.getElementById('backup-status');
      try {
        const payload = JSON.parse(await file.text());
        if(payload?.version===2){if(!confirmReplaceAll||this.model.storage?.annualStorage?.importV2(payload,{confirmReplaceAll:true})!==true)throw Error('annual restore');return reloadCommitted(status,'バックアップを復元しました。');}
        if(this.year==='FY2027')throw Error('legacy backup requires FY2026 context');
        if (payload?.format !== 'boki-rpg-backup' || payload.version !== 1 || !root.ProgressModel.validateBackupState(payload.progress, this.questions, this.model.examPool) || !root.RPGModel.validateBackupState(payload.character)) throw new Error('invalid');
        if (this.model.storage === this.rpg.storage && !Controller.recoverAnswerTransaction(this.model.storage,this.model.key,this.rpg.key)) throw new Error('pending-answer');
        if(this.model.storage?.annualStorage&&this.model.storage.annualStorage.snapshot().FY2027!==null)throw Error('legacy backup cannot replace shared character');
        const prepared = root.ProgressModel.prepareBackupState(payload.progress, this.questions, this.model.examPool);
        if (!prepared) throw new Error('invalid-progress-migration');
        if(storageSessions.has(this.model.storage)&&!root.AnnualStorage.compatiblePair(prepared,payload.character))throw Error('backup reward mismatch');
        const progressValue = JSON.stringify(prepared); const characterValue = JSON.stringify(payload.character);
        const progressSnapshot = this.storageRead(this.model.storage, this.model.key); const characterSnapshot = this.storageRead(this.rpg.storage, this.rpg.key);
        if (!progressSnapshot.ok || !characterSnapshot.ok) throw new Error('storage-read');
        // Production uses the existing durable pair journal, understood by the
        // previous release too. A crash during backup import cannot leave a new
        // progress record paired with the old character. Do not invent a journal
        // for independent stores used by the isolated migration harnesses.
        const store=this.model.storage, durable=store===this.rpg.storage&&Array.isArray(store?.resetKeys);
        const journalKey=durable?this.model.key+':pending-answer-v1':null;
        if(durable){
          const pending={schemaVersion:1,progressKey:this.model.key,characterKey:this.rpg.key,progress:progressSnapshot.value,character:characterSnapshot.value};
          if(!this.storageWrite(store,journalKey,JSON.stringify({...pending,signature:transactionSignature(pending)}))){
            if(!Controller.recoverAnswerTransaction(store,this.model.key,this.rpg.key)){this.model.storageWriteBlocked=true;this.rpg.save=()=>false;}
            throw Error('backup journal');
          }
        }
        let forwardFailed = false;
        if (!this.storageWrite(this.model.storage, this.model.key, progressValue)) forwardFailed = true;
        else if (!this.storageWrite(this.rpg.storage, this.rpg.key, characterValue)) forwardFailed = true;
        else if(durable&&!this.storageRemove(store,journalKey)){
          const journal=this.storageRead(store,journalKey),p=this.storageRead(store,this.model.key),c=this.storageRead(store,this.rpg.key);
          forwardFailed=!(journal.ok&&journal.value===null&&p.ok&&p.value===progressValue&&c.ok&&c.value===characterValue);
        }
        if (forwardFailed) {
          const restored=durable?Controller.recoverAnswerTransaction(store,this.model.key,this.rpg.key):
            [this.storageRestore(this.model.storage,this.model.key,progressSnapshot.value),this.storageRestore(this.rpg.storage,this.rpg.key,characterSnapshot.value)].every(Boolean);
          const p=this.storageRead(this.model.storage,this.model.key),c=this.storageRead(this.rpg.storage,this.rpg.key);
          if (!restored||!p.ok||!c.ok||p.value!==progressSnapshot.value||c.value!==characterSnapshot.value) { storageSessions.get(store)?.block(); this.model.storageWriteBlocked=true;this.rpg.save=()=>false;const error = new Error('rollback'); error.rollbackFailed = true; throw error; }
          throw new Error('storage');
        }
        storageSessions.get(store)?.retire();
        return reloadCommitted(status,'バックアップを復元しました。');
      } catch (error) { status.textContent = error.rollbackFailed ? '復元に失敗し、元の保存状態も完全には戻せませんでした。保存データが不整合な可能性があります。画面は再読み込みしていません。' : '復元できませんでした。このアプリで保存したバックアップファイルを選んでください。画面は再読み込みしていません。'; status.classList.add('storage-error'); return false; }
    }
    static recoverAnswerTransaction(storage, progressKey = 'boki-rpg-progress-v2', characterKey = 'boki-rpg-character-v1') {
      const session=storageSessions.get(storage);if(session)return session.recover(progressKey,characterKey);
      const io = Controller.prototype, key = `${progressKey}:pending-answer-v1`, read = io.storageRead(storage, key);
      if (!read.ok) return false;
      if (read.value === null || read.value === '') return true;
      try {
        const value = JSON.parse(read.value);
        if (!value || Object.keys(value).length !== 6 || value.schemaVersion !== 1 || value.signature !== transactionSignature(value) || value.progressKey !== progressKey || value.characterKey !== characterKey ||
            !['progress','character'].every(name => value[name] === null || typeof value[name] === 'string')) return false;
        // Before-images stay durable until both keys have been restored. A failed
        // rollback therefore remains recoverable on the next launch.
        for (const [name, target] of [['progress',progressKey],['character',characterKey]]) {
          const current = io.storageRead(storage, target);
          if (!current.ok || ((current.value !== value[name] || (storage.hasItem&&!storage.hasItem(target))) && !io.storageRestore(storage, target, value[name]))) return false;
        }
        return typeof storage?.removeItem === 'function' ? io.storageRemove(storage,key) : io.storageWrite(storage,key,'');
      } catch (_) { return false; }
    }
    learningTransaction(operation) {
      const model = this.model, rpg = this.rpg, io = Controller.prototype;
      // Lightweight callers without persistence use the same state operation.
      // The application always supplies both concrete model keys and one store.
      if (!model.key || !rpg.key) return operation() !== false;
      const storage = model.storage;
      if (!root.ProgressModel.validateBackupState(model.state,this.questions,model.examPool)) return false;
      if (!storage || storage !== rpg.storage || model.storageWriteBlocked || rpg.storageWriteBlocked || (storageSessions.has(storage)&&!storageSessions.get(storage).active()) ||
          !Controller.recoverAnswerTransaction(storage,model.key,rpg.key)) return false;
      const progress = io.storageRead(storage,model.key), character = io.storageRead(storage,rpg.key);
      if (!progress.ok || !character.ok) return false;
      const oldProgress = JSON.parse(JSON.stringify(model.state)), oldCharacter = JSON.parse(JSON.stringify(rpg.state)), completed = rpg.progressCompleted;
      const restoreMemory = () => { model.state=oldProgress; rpg.state=oldCharacter; rpg.progressCompleted=completed; };
      const saves = [model,rpg].map(object => ({object,own:Object.hasOwn(object,'save'),save:object.save}));
      let staged = false;
      try {
        model.save = rpg.save = () => true;
        staged = operation() !== false && root.ProgressModel.validateBackupState(model.state,this.questions,model.examPool) &&
          root.RPGModel.validateBackupState(rpg.state);
      } catch (_) { staged = false; }
      finally { for (const item of saves) { if(item.own)item.object.save=item.save;else delete item.object.save; } }
      if (!staged) { restoreMemory(); return false; }
      const key = `${model.key}:pending-answer-v1`;
      const pending = {schemaVersion:1,progressKey:model.key,characterKey:rpg.key,progress:progress.value,character:character.value};
      const journal = JSON.stringify({...pending,signature:transactionSignature(pending)});
      const nextProgress = JSON.stringify(model.state), nextCharacter = JSON.stringify(rpg.state);
      if (!io.storageWrite(storage,key,journal)) { restoreMemory(); return false; }
      const written = io.storageWrite(storage,model.key,nextProgress) && io.storageWrite(storage,rpg.key,nextCharacter);
      const committed = written && (typeof storage.removeItem === 'function' ? io.storageRemove(storage,key) : io.storageWrite(storage,key,''));
      if (committed) return true;
      let recovered = Controller.recoverAnswerTransaction(storage,model.key,rpg.key);
      // A journal removal can succeed even if the caller loses the acknowledgement.
      // After recovery accept only a verified pair. Block stale in-memory saves if ambiguous.
      if (written && recovered) {
        const p = io.storageRead(storage,model.key), c = io.storageRead(storage,rpg.key);
        if (p.ok && c.ok && p.value === nextProgress && c.value === nextCharacter) return true;
        recovered = p.ok && c.ok && p.value === progress.value && c.value === character.value;
      }
      restoreMemory();
      if (!recovered) { storageSessions.get(storage)?.block(); model.storageWriteBlocked = true; rpg.save = () => false; }
      return false;
    }
    storageRead(storage, key) { if (typeof storage?.readTransactionItem === 'function') return storage.readTransactionItem(key); if (typeof storage?.readItem === 'function') return storage.readItem(key); try { return storage?.getItem ? { ok:true, value:storage.getItem(key) } : { ok:false, value:null }; } catch (_) { return { ok:false, value:null }; } }
    storageWrite(storage, key, value) { try { return Boolean(storage?.setItem) && storage.setItem(key, value) !== false; } catch (_) { return false; } }
    storageRemove(storage, key) { try { return Boolean(storage?.removeItem) && storage.removeItem(key) !== false; } catch (_) { return false; } }
    storageRestore(storage, key, value) { try { if (typeof storage?.restoreItem === 'function') return storage.restoreItem(key, value) !== false; return value === null ? Boolean(storage?.removeItem) && storage.removeItem(key) !== false : Boolean(storage?.setItem) && storage.setItem(key, value) !== false; } catch (_) { return false; } }
    showPlacement() { this.stopExamTimer(); this.document.body?.classList?.add('placement-active'); this.view.show('view-placement'); this.document.getElementById('question-filters').hidden = true; this.document.querySelector('.mode-nav').hidden = true; }
    skipPlacement() {
      const first = this.storyIds()[0] || this.ids[0];
      if (!first) return false;
      this.model.completePlacement({ foundation:0, closing:0 });
      this.model.state.currentQuestionId = first; this.model.save();
      this.document.querySelector('.mode-nav').hidden = false; this.renderModes(); this.showMode('story'); return true;
    }
    openRelated(id) {
      if (!this.questions[id] || Controller.prototype.isAnnualExamOnly.call(this,id) || this.examCandidateIds().includes(id) || this.questions[id].learningRole === 'review') return false;
      this.model.state.mode = 'training'; this.model.save(); this.renderModes(); this.start(id); return true;
    }
    openExamPrerequisite(id) {
      if (!this.questions[id] || !this.examPrerequisiteIds().includes(id)) return false;
      if (this.showMode('story') === false) return false;
      this.start(id); return true;
    }
    finishPlacement() {
      const form = this.document.getElementById('placement-form');
      const unanswered = [...form.querySelectorAll('fieldset')].some(fieldset => !fieldset.querySelector('input:checked'));
      const status = this.document.getElementById('placement-status');
      if (unanswered) { status.textContent = `全${form.querySelectorAll('fieldset').length}問に回答してください。`; return null; }
      const answers = [...form.querySelectorAll('input:checked')];
      const score = domain => { const selected = answers.filter(input => input.closest('fieldset').dataset.domain === domain); return Math.round(selected.filter(input => input.value === 'correct').length / selected.length * 100); };
      const scores = { foundation:score('foundation'), closing:score('closing') };
      const startId = this.model.completePlacement(scores);
      if (!startId) return null;
      this.document.body?.classList?.remove('placement-active');
      this.document.querySelector('.mode-nav').hidden = false; this.renderModes(); this.start(startId); return startId;
    }
    hasActiveExamSession(now = Date.now()) {
      const session = this.model.state.examSession;
      return Boolean(
        session &&
        (session.status || 'RUNNING') === 'RUNNING' &&
        !this.isExamExpired(now, session)
      );
    }
    showMode(mode) {
      if(mode==='exam'&&this.year==='FY2027'){this.view.showNotice('2027年度の模試は準備中です。基礎演習は利用できます。',{title:'2027年度の模試について'});return false;}
      if (mode !== 'exam' && this.hasActiveExamSession()) {
        this.view.showNotice('模試中は他のモードへ移動できません。先に試験を終了して採点してください。', { title:'模試を継続中です' });
        return false;
      }
      // Eligibility gates a new attempt, not a valid persisted attempt.
      // ensureExamSession still validates the complete saved session.
      if (mode === 'exam' && this.model.state.examSession == null) {
        const unmet = this.unmetExamPrerequisites();
        if (unmet.length) {
          const items = unmet.map(id => ({
            id,
            label:preview(this.questions[id])?.category || id,
            detail:preview(this.questions[id])?.question || ''
          }));
          const legacyNotice = unmet.some(id => this.model.isUnverified?.('correctIds',id))
            ? ' 旧版の正答記録は保持されていますが、一部は確認できないため、その問題の回答で進捗を再確認します。' : '';
          this.view.showNotice(`模試の前に基礎演習を完了してください（残り${unmet.length}問）。下の未完了問題から進められます。${legacyNotice}`, {
            title:'模試を開始できません',
            items,
            itemActionLabel:'この問題を解く',
            onItemSelect:item => this.openExamPrerequisite(item.id)
          });
          return false;
        }
      }
      if (mode === 'exam') {
        if (!this.ensureExamSession()) {
          this.view.showNotice('模試を開始できませんでした。保存済みの回答は保持されています。保存状態を確認してから再度お試しください。', {title:'模試を保存できません'});
          return false;
        }
      } else {
        this.model.state.mode = mode;
        this.stopExamTimer();
        this.model.save();
      }
      return Controller.prototype.displayMode.call(this,mode);
    }
    displayMode(mode) {
      this.document.body?.classList?.remove('placement-active');
      if (mode === 'exam') this.clearOrdinaryFilters();
      this.renderModes();
      this.view.show(`view-${mode}`); this.document.getElementById('question-filters').hidden = mode === 'exam' || mode === 'desk';
      this.document.body?.classList?.toggle('exam-active', mode === 'exam');
      this.document.querySelectorAll('[data-action="mode"]').forEach(button => button.setAttribute('aria-current', button.dataset.mode === mode ? 'page' : 'false'));
      if (mode === 'exam') { this.updateExamStatus(); this.startExamTimer(true); }
      return true;
    }
    leaveExamResult(mode) { this.currentId = null; this.showMode(mode); this.renderModes(); }
    retryExam(now = Date.now()) {
      // Finished sessions already cleared their drafts. An old unsigned result
      // list must not authorize deleting inputs saved since that exam ended.
      if (this.unmetExamPrerequisites().length) {
        this.view.showNotice('模試の前に基礎演習を完了してください。', {title:'模試を開始できません'});
        return false;
      }
      const session = this.ensureExamSession(now,true);
      if (!session) {
        this.view.showNotice('新しい模試を保存できませんでした。前の回答は保持されています。保存状態を確認してから再度お試しください。', {title:'模試を保存できません'});
        return false;
      }
      this.currentId = null;
      this.displayMode('exam');
      if (this.model.state.examSession === session && !this.isExamExpired() && session.ids[0]) this.start(session.ids[0], {persistedExamSession:session});
      return session;
    }
    buildExamIds() {
      if (this.year === 'FY2027') return []; // No approved FY2027 exam profile yet.
      const quota = { journal: 5, ledger: 2, trial_balance: 2, correction: 2, worksheet: 2, financial_statement: 1, comprehensive: 1 };
      const attempt = Number(this.model.state.examAttempt || 0);
      const semanticAudit = this.semanticAudit || root.validateSemanticQuestionData(this.questions);
      const eligible = new Set(semanticAudit.eligibleIds);
      return Object.entries(quota).flatMap(([type, count]) => {
        const pool = this.examCandidateIds().filter(id => this.questions[id].type === type && eligible.has(id));
        if (pool.length < count) throw new Error(`独立Semantic監査済みの${type}転移問題が不足しています`);
        // Walk the explicit pool in quota-sized windows. Twenty audited attempts cover
        // every candidate while pools larger than 2×quota cannot collapse to A/B sets.
        const start = (attempt * count) % pool.length;
        return Array.from({ length:count }, (_, index) => pool[(start + index) % pool.length]);
      });
    }
    examCandidateIds() {
      const contract = this.examPool ?? (Array.isArray(root.ExamPoolDefinition) ? root.ExamPoolDefinition : []);
      const seen = new Set();
      return contract.filter(id => !seen.has(id) && seen.add(id) && this.questions[id]?.learningRole === 'transfer');
    }
    examPrerequisiteIds() {
      return [...new Set(this.examCandidateIds().flatMap(id => root.CurriculumRegistry?.navigationFor?.(this.questions[id])?.prerequisites ?? this.questions[id].curriculumPrerequisites ?? []))]
        .filter(id => this.questions[id] && ['core', 'drill'].includes(this.questions[id].learningRole));
    }
    unmetExamPrerequisites() {
      const correct = new Set(this.model.verifiedCorrectIds?.() || this.model.state.correctIds || []);
      return this.examPrerequisiteIds().filter(id => !correct.has(id));
    }
    // FY2027 exam-only content must never enter a learning route, even when
    // the mock pool is absent or an old save names that question directly.
    isAnnualExamOnly(id) {
      const q = this.questions?.[id];
      return this.year === 'FY2027' && Boolean(q && (root.CurriculumRegistry?.isExamOnly?.(id) || root.CurriculumRegistry?.isExamOnlyInYear?.('FY2027',id)));
    }
    learningIds() {
      const exam = new Set(this.examCandidateIds());
      const roleOrder = { core:0, drill:1, reinforcement:2, transfer:3 };
      return this.ids.map((id, index) => ({ id, index }))
        .filter(({ id }) => this.questions[id].learningRole !== 'review' && !exam.has(id) && !Controller.prototype.isAnnualExamOnly.call(this,id))
        // Keep the authored chapter sequence while making the Core -> Drill
        // progression deterministic within a chapter. Transfer-only assessment
        // variants remain isolated by the explicit exam contract above.
        .sort((left, right) => this.questions[left.id].chapter - this.questions[right.id].chapter ||
          (roleOrder[this.questions[left.id].learningRole] ?? 2) - (roleOrder[this.questions[right.id].learningRole] ?? 2) || left.index - right.index)
        .map(item => item.id);
    }
    storyIds() {
      const flow = { journal: 0, ledger: 1, trial_balance: 2, correction: 3, worksheet: 4, financial_statement: 5, comprehensive: 6 };
      return this.learningIds().map((id, index) => ({ id, index })).sort((left, right) => {
        const a = this.questions[left.id]; const b = this.questions[right.id];
        return a.chapter - b.chapter || flow[a.type] - flow[b.type] || left.index - right.index;
      }).map(item => item.id).filter(id=>this.year!=='FY2027' || root.CurriculumRegistry?.navigationFor?.(this.questions[id])?.usage!=='supplemental-draft');
    }
    reviewIntroductionIds(now = Date.now()) {
      const model = this.model, s = model?.state;
      if (this.year !== 'FY2026' || s?.mode !== 'review' || s.examSession || model.storageWriteBlocked ||
          !Number.isSafeInteger(now) || now < 0 || s.learningEffectiveness?.initialHistory !== 'complete' ||
          model.questions !== this.questions || !root.ProgressModel.validateBackupState(s,this.questions,model.examPool)) return [];
      // Backup validation checks both sides of the receipt, its category and
      // any retained observation. A correctIds entry by itself proves too little.
      const correct = new Set(model.verifiedCorrectIds());
      const evidence = s.learningEffectiveness.questions;
      const passed = id => {
        const delayed = evidence[id]?.delayedReview, receipt = delayed?.receipts.correct;
        return correct.has(id) && ['core','drill'].includes(this.questions[id]?.learningRole) &&
          this.questions[id] === root.QuestionData?.[id] && !model.isUnverified('reviewSchedule',id) &&
          delayed?.successes > 0 && receipt?.sourceId === id && receipt.at === delayed.lastAt &&
          receipt.at <= now && s.reviewSchedule[id]?.stage !== 0;
      };
      return REVIEW_INTRODUCTIONS.filter(({id,sources}) => {
        const q = this.questions[id];
        return q?.learningRole === 'review' && q === root.QuestionData?.[id] && model.reviewEligible(id) &&
          !s.answeredIds.includes(id) && !s.reviewSchedule[id] && !evidence[id]?.observedAttempts &&
          !s.contentMigrationArchive.questions[id] && !s.contentRecheckIds.includes(id) && !model.isUnverified('drafts',id) &&
          !Object.values(s.reviewAssignments).some(row => row.reviewQuestionId === id || row.sourceQuestionId === id) &&
          sources.every(passed);
      }).map(item => item.id);
    }
    renderReviewOptions(ids, dueCount) {
      const host = this.document.getElementById('view-review');
      if (!host || this.year !== 'FY2026') return 0;
      this.document.getElementById('review-options')?.remove();
      if (this.model.state.mode !== 'review' || this.model.state.examSession) return 0;
      const make = (tag, text, style) => {
        const node = this.document.createElement(tag);
        if (text) node.textContent = text;
        if (style) node.className = style;
        return node;
      };
      const panel = make('div');
      panel.id = 'review-options';
      if (!dueCount) {
        const upcoming = Object.entries(this.model.state.reviewSchedule)
          .filter(([key]) => this.model.reviewEligible(key) && !this.model.isUnverified('reviewSchedule',key))
          .map(([,row]) => row.dueAt).sort((a,b) => a-b)[0];
        if (Number.isFinite(upcoming)) {
          const refresh = make('button','復習の一覧を更新');
          refresh.type = 'button';
          refresh.dataset.action = 'mode';
          refresh.dataset.mode = 'review';
          panel.append(make('p','次の復習は' + new Date(upcoming).toLocaleString('ja-JP') + 'からです。時間になったら一覧を更新してください。'), refresh);
        } else if (!ids.length) {
          panel.append(make('p','いま復習する問題はありません。ストーリーやトレーニングで初めて解いた問題は、20分後から復習できます。'));
        }
      }
      // Search only the displayed card. An answer must not be discoverable
      // by narrowing the account selector to one unlocked introduction.
      const query = this.filters.query.trim().toLocaleLowerCase('ja');
      const visible = this.filters.account || this.filters.mistakes !== 'all' ? [] : ids.filter(id => {
        const {prompt} = REVIEW_INTRODUCTIONS.find(item => item.id === id);
        return [id,preview(this.questions[id],'review').category,prompt]
          .some(value => value.toLocaleLowerCase('ja').includes(query));
      });
      if (visible.length) {
        const section = make('section',null,'study-recommendations');
        section.id = 'first-review-cases';
        const list = make('div',null,'study-recommendation-list');
        section.append(make('h3','関連する問題に初挑戦'), make('p','復習を終えた人向けの任意の問題です。初回の解答を記録し、20分後からこの問題を復習できます。'), list);
        for (const {id,prompt} of REVIEW_INTRODUCTIONS) {
          if (!visible.includes(id)) continue;
          const card = make('article',null,'study-recommendation-card');
          const copy = make('div',null,'study-recommendation-copy');
          copy.append(make('strong',id+'｜'+preview(this.questions[id],'review').category), make('p',prompt,'study-recommendation-question'));
          const button = make('button',this.model.state.drafts[id] ? '続きから解く' : '取り組む');
          button.type = 'button';
          button.dataset.action = 'review-introduction';
          button.dataset.questionId = id;
          card.append(copy,button);
          list.append(card);
        }
        panel.append(section);
      }
      host.append(panel);
      return visible.length;
    }
    reviewIds() {
      const due = this.model.dueReviewIds(Date.now(), {studyOnly:true}).filter(id => !Controller.prototype.isAnnualExamOnly.call(this,id));
      this.reviewMappings = new Map();
      if (due.length) return due.map(sourceId => {
        const source = this.questions[sourceId];
        const stage = this.model.state.reviewSchedule[sourceId]?.stage || 0;
        const existing = this.model.state.reviewAssignments?.[sourceId];
        const scheduledIds = new Set(Object.keys(this.model.state.reviewSchedule));
        const assignedIds = new Set(Object.values(this.model.state.reviewAssignments || {}).filter(item => item?.status === 'assigned' && item.sourceQuestionId !== sourceId).map(item => item.reviewQuestionId));
        const variants = (this.ids || Object.keys(this.questions)).filter(id => this.questions[id].category === source.category && this.questions[id].learningRole === 'review' && !Controller.prototype.isAnnualExamOnly.call(this,id))
          .filter(id => id !== sourceId && !scheduledIds.has(id) && !assignedIds.has(id) && !this.reviewMappings.has(id));
        const persistedIsSafe = existing && existing.status === 'assigned' && existing.stage === stage && existing.dueAt === this.model.state.reviewSchedule[sourceId]?.dueAt &&
          (existing.reviewQuestionId === sourceId || variants.includes(existing.reviewQuestionId));
        const reviewQuestionId = persistedIsSafe ? existing.reviewQuestionId : (variants[stage % Math.max(variants.length, 1)] || sourceId);
        const assignment = this.model.assignReview(sourceId, reviewQuestionId) || { reviewQuestionId, sourceQuestionId:sourceId, conceptId:source.category, dueAt:this.model.state.reviewSchedule[sourceId]?.dueAt || 0, stage, status:'assigned' };
        this.reviewMappings.set(reviewQuestionId, Object.freeze({ ...assignment }));
        return reviewQuestionId;
      });
      return [];
    }
    modeIds() { const mode = this.model.state.mode; if (mode === 'review') return this.reviewIds(); if (mode === 'exam') return this.model.state.examSession?.ids || this.buildExamIds(); if (mode === 'training') return this.learningIds().filter(id => this.questions[id].type !== 'journal'); return this.storyIds(); }
    ensureExamSession(now = Date.now(), replace = false) {
      // FY2027 exam authority is a separate, not yet integrated acceptance gate.
      if(this.year==='FY2027')return false;
      const previous = this.model.state.examSession;
      if (previous != null && !this.model.validExamSession(previous)) return false;
      const profile = root.ProgressModel?.examProfile2026?.();
      if (!profile) return false;
      try {
        const session = previous && !replace ? previous : { ids: this.buildExamIds(), startedAt: now, endAt: now + EXAM_DURATION_MS,
          status: 'RUNNING', evidenceVersion:1, scores: {}, ...profile };
        return this.model.commitExamSession(session,replace) ? session : false;
      } catch (_) { return false; }
    }
    isExamExpired(now = Date.now(), session = this.model.state.examSession) {
      return !session || (session.status || 'RUNNING') !== 'RUNNING' || now >= session.endAt;
    }
    unansweredExamIds() {
      const session = this.model.state.examSession;
      return session ? session.ids.filter(id => !Object.prototype.hasOwnProperty.call(session.scores, id)) : [];
    }
    updateExamStatus(now = Date.now()) {
      const session = this.model.state.examSession;
      if (!session || ['FINISHING','FINISHED'].includes(session.status)) { this.stopExamTimer(); return; }
      const remaining = session.status === 'EXPIRED' ? 0 : Math.max(0, session.endAt - now); const seconds = Math.ceil(remaining / 1000);
      const timer = this.document.getElementById('exam-timer'); const progress = this.document.getElementById('exam-progress');
      if (timer) timer.textContent = `残り ${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      const announcement = this.document.getElementById('exam-timer-announcement');
      if (announcement && [600, 300, 60, 30].includes(seconds) && this.lastExamAnnouncement !== seconds) {
        announcement.textContent = `試験終了まで残り${seconds >= 60 ? `${seconds / 60}分` : `${seconds}秒`}です。`;
        this.lastExamAnnouncement = seconds;
      }
      const position = Math.max(0, session.ids.indexOf(this.currentId)) + 1;
      if (progress) progress.textContent = `第${position}問 / ${session.ids.length}問｜回答済み ${session.ids.length - this.unansweredExamIds().length}問`;
      if (remaining === 0) { this.stopExamTimer(); session.status = 'EXPIRED'; this.model.refreshEvidenceIntegrity?.(); this.finishExam(true, now); }
    }
    startExamTimer(alreadyUpdated = false) { this.stopExamTimer(); if (!alreadyUpdated) this.updateExamStatus(); if (this.isExamExpired()) return; this.examTimerId = root.setInterval?.(() => this.updateExamStatus(), 1000) || null; }
    stopExamTimer() { if (this.examTimerId !== null) root.clearInterval?.(this.examTimerId); this.examTimerId = null; }
    finishExam(force, now = Date.now(), confirmed = false) {
      if(this.year==='FY2027')return false;
      const session = this.model.state.examSession; if (!session) return false;
      // Never silently grade a future-year or partially tagged session with
      // the FY2026 score schedule. Legacy unsigned sessions remain FY2026.
      const profile = root.ProgressModel?.examProfile2026?.();
      if (!root.ProgressModel?.validExamProfile?.(session) ||
          (typeof this.model.validExamSession === 'function' && !this.model.validExamSession(session))) return false;
      if (session.status === 'FINISHING' || session.status === 'FINISHED') return false;
      const unknownScores = Object.keys(session.scores).filter(id => this.model.isUnverified?.('examScores',id));
      if (unknownScores.length) {
        this.stopExamTimer();
        this.view.showNotice(`旧版の${unknownScores.length}問は保存答案から得点を確認できません。原本と既得報酬を保持し、この模試の得点・習熟度・報酬は確定しません。`, {
          title:'未検証の模試記録', cancelLabel:'回答に戻る', confirmLabel:'原本を保管して終了',
          onCancel:() => { if (this.model.state.examSession === session && Date.now() < session.endAt) this.startExamTimer(); },
          onConfirm:() => {
            if (this.model.state.examSession !== session) return;
            const saved = Controller.prototype.learningTransaction.call(this, () => {
              this.model.state.legacyProvenance.archivedExams.push({reason:'unverifiable-score',archivedAt:Date.now(),session:JSON.parse(JSON.stringify(session))});
              this.model.state.examSession = null;
              this.model.state.examAttempt += 1;
              this.model.state.legacyProvenance.pending.examScores = [];
              this.model.refreshEvidenceIntegrity(); return this.model.save();
            });
            if (saved) this.showMode('story');
          }
        });
        return false;
      }
      const timedOut = force || now >= session.endAt || session.status === 'EXPIRED';
      const unanswered = this.unansweredExamIds();
      if (!timedOut && unanswered.length) { this.view.showNotice(`未回答が${unanswered.length}問あります。全問回答後に採点してください。`, { title:'未回答があります' }); this.start(unanswered[0]); return false; }
      if (!timedOut && !confirmed) {
        this.view.showNotice('全15問の回答を終了し、採点しますか？', {
          title:'模試を採点しますか？',
          cancelLabel:'戻る',
          confirmLabel:'採点する',
          onConfirm:() => this.finishExam(false, Date.now(), true)
        });
        return false;
      }
      const previousProgress = {level:this.rpg.level,role:this.rpg.role};
      // Provenance applies only to newly versioned sessions. Never rewrite or
      // fabricate content identity for a genuinely legacy in-progress attempt.
      const examProfileFields = profile && session.examProfileId === profile.examProfileId ? {...profile} : {};
      let review;
      const saved = Controller.prototype.learningTransaction.call(this, () => {
        session.status = 'FINISHING';
      const allocation = Controller.allocateExamPoints(session.ids, session.scores);
      const points = allocation.points; const correct = points >= 70;
      session.ids.forEach(id => { const result = session.scores[id]; if (result) { this.model.record(id, result.correct); this.rpg.recordMastery(this.questions[id], result); if (result.correct) this.rpg.reward?.(this.questions[id], result, 1); } });
      this.model.clearDrafts?.(session.ids);
      review = { ...examProfileFields, finishedAt: now, startedAt: session.startedAt, points, passed: correct, durationMs: Math.max(0, Math.min(now, session.endAt) - session.startedAt), unansweredCount: unanswered.length, items: session.ids.map((id, index) => ({ id, topic: this.questions[id].category, points: EXAM_POINTS[index], earned: allocation.displayed[index], correct: session.scores[id]?.correct === true, answer: session.scores[id]?.answer ?? null })) };
      review.topicScores = review.items.reduce((out, item) => { const row = out[item.topic] || { earned: 0, possible: 0 }; row.earned += item.earned; row.possible += item.points; out[item.topic] = row; return out; }, {});
      const setSignature = [...session.ids].sort().join('|');
      session.status = 'FINISHED'; this.model.state.lastExamReview = review; this.model.state.examHistory = [...(this.model.state.examHistory || []), { ...examProfileFields, finishedAt: review.finishedAt, points, passed: correct, durationMs: review.durationMs, topicScores: review.topicScores, unansweredCount: review.unansweredCount, setSignature }].slice(-10);
      this.rpg.progressCompleted = this.model.updateCompletion?.(this.rpg) === true;
      this.model.state.examAttempt += 1; this.model.state.examSession = null; this.model.refreshEvidenceIntegrity?.(); this.model.save();
        return true;
      });
      if (!saved) { this.submitting=false; this.view.showNotice?.('模試結果を保存できませんでした。回答を保持しています。保存状態を確認してから再度お試しください。',{title:'模試を記録できません'}); return false; }
      this.stopExamTimer();
      this.document?.body?.classList?.remove('exam-active');
      const achievement = { level:this.rpg.level > previousProgress.level ? this.rpg.level : null, role:this.rpg.role !== previousProgress.role ? this.rpg.role : null };
      if (this.document?.querySelector?.('#player-status')) this.view.updateRpg?.(this.rpg);
      this.view.examResult(review, this.questions, this.model.examHistoryForDisplay?.() || this.model.state.examHistory, achievement);
      this.view.show('view-result'); this.document.getElementById?.('result-status')?.focus(); return true;
    }
    questionAccounts(question) {
      if (question.type !== 'journal') return [];
      const accounts = [...question.answer.debit, ...question.answer.credit].map(item => item.account);
      if (this.year !== 'FY2026' || this.model.state.mode !== 'review') return accounts;
      const shown = preview(question,'review');
      return accounts.filter(name => shown.question.includes(name) || shown.category.includes(name));
    }
    populateAccountFilter(ids = this.modeIds()) {
      const select = this.document.getElementById('filter-account');
      const accounts = [...new Set(ids.flatMap(id => this.questionAccounts(this.questions[id])))].sort((a, b) => a.localeCompare(b, 'ja'));
      const current = this.filters.account;
      select.replaceChildren(new Option(accounts.length ? 'すべての勘定科目' : 'このモードでは勘定科目検索なし', ''));
      accounts.forEach(account => select.append(new Option(account, account)));
      this.filters.account = current && accounts.includes(current) ? current : '';
      select.value = this.filters.account;
      select.disabled = accounts.length === 0;
      const query = this.document.getElementById('filter-query');
      if (query) query.placeholder = accounts.length ? '問題文・カテゴリ・勘定科目' : '問題文・カテゴリ';
    }
    filteredIds(ids) {
      const normalized = this.filters.query.trim().toLocaleLowerCase('ja');
      const matches = ids.filter(id => {
        const question = this.questions[id]; const accounts = this.questionAccounts(question);
        const shown = preview(question, this.model.state.mode);
        const fields = this.year === 'FY2026' && this.model.state.mode === 'review'
          ? [id,shown.category,shown.question] : [id,question.category,question.question,question.scene,question.story,shown.category,shown.question,...accounts];
        const searchable = fields.filter(Boolean).join(' ').toLocaleLowerCase('ja');
        if (normalized && !searchable.includes(normalized)) return false;
        if (this.filters.account && !accounts.includes(this.filters.account)) return false;
        const count = this.model.state.mistakeCounts[id] || 0;
        if (this.filters.mistakes === 'incorrect' && !this.model.state.incorrectIds.includes(id)) return false;
        if ((this.filters.mistakes === 'attempted' || this.filters.mistakes === 'frequent') && count === 0) return false;
        return true;
      });
      if (this.filters.mistakes === 'frequent') matches.sort((a, b) => (this.model.state.mistakeCounts[b] || 0) - (this.model.state.mistakeCounts[a] || 0));
      return matches;
    }
    clearOrdinaryFilters() {
      this.filters = { query: '', account: '', mistakes: 'all' };
      [['filter-query', ''], ['filter-account', ''], ['filter-mistakes', 'all']].forEach(([id, value]) => {
        const control = this.document.getElementById(id);
        if (control) control.value = value;
      });
    }
    resetFilters() { this.clearOrdinaryFilters(); this.renderModes(); }
    rpgMission(now = Date.now()) {
      if (!Number.isFinite(now) || now < 0) return null;
      const dueIds = this.model.dueReviewIds(now, {studyOnly:true}).filter(id => !Controller.prototype.isAnnualExamOnly.call(this,id));
      const missionDetails = id => {
        const question = this.questions[id];
        if (!question) return null;
        const priority = this.model.studyPriority(id, now);
        const skill = root.RPGModel?.skillForQuestion?.(question) || null;
        return {
          id,
          question,
          priority,
          skill,
          skillMastery:skill ? this.rpg.skillMastery(skill) : null,
          learningMastery:this.model.learningMastery(id)
        };
      };
      if (dueIds.length) {
        const detail = missionDetails(dueIds[0]);
        return detail ? { ...detail, kind:'review', label:'再戦：復習期限', dueCount:dueIds.length } : null;
      }

      const story = new Set(this.storyIds());
      const training = new Set(this.learningIds().filter(id => this.questions[id]?.type !== 'journal'));
      const id = this.model.priorityStudyIds({ now }).find(candidate => story.has(candidate) || training.has(candidate));
      const detail = id ? missionDetails(id) : null;
      if (!detail?.priority) return null;
      const weak = [1,2,3].includes(detail.priority.tier);
      return { ...detail, kind:'question', label:weak ? '攻略対象' : '次の仕事' };
    }
    renderRpgMission(now = Date.now()) {
      const container = this.document.getElementById('rpg-mission');
      if (!container || !Number.isFinite(now) || now < 0) return false;
      const make = (tag, className, text) => {
        const node = this.document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
      };
      container.replaceChildren();
      const heading = make('div', 'rpg-mission-heading');
      heading.append(
        make('p', 'section-label', 'RPG STRATEGY'),
        make('h3', '', '攻略ミッション'),
        make('p', '', '学習履歴と現在の役職から、いま取り組む仕事を1件だけ示します。')
      );
      container.append(heading);

      const mission = this.rpgMission(now);
      if (!mission) {
        container.append(make('p', 'analysis-empty', '現在表示できる攻略ミッションはありません。'));
        return true;
      }

      const card = make('article', `rpg-mission-card ${mission.kind === 'review' ? 'due-review' : ''}`.trim());
      const copy = make('div', 'rpg-mission-copy');
      const reason = mission.kind === 'review'
        ? `復習する問題が${mission.dueCount}問あります。復習モードから取り組みましょう。`
        : (mission.priority?.reasons || []).join('・');
      const skillText = mission.skill
        ? `対応スキル：${mission.skill} ${Math.round(Math.max(0, Math.min(1, mission.skillMastery || 0)) * 100)}%`
        : '対応スキル：役職マスタリー対象外';
      copy.append(
        make('span', 'rpg-mission-badge', mission.label),
        make('strong', '', `${preview(mission.question).category || '未分類'}｜${mission.id}`),
        make('p', 'rpg-mission-question', preview(mission.question).question || ''),
        make('p', 'rpg-mission-reason', reason),
        make('small', 'rpg-mission-mastery', `習熟度：${mission.learningMastery?.state || '未着手'}`),
        make('small', 'rpg-mission-skill', skillText),
        make('small', 'rpg-mission-role', `現在：Lv.${this.rpg.level} ${this.rpg.role}`)
      );

      const resume = this.year === 'FY2026' && this.model.state.drafts?.[mission.id];
      const button = make('button', '', mission.kind === 'review' ? '復習モードへ' : resume ? '続きから解く' : 'この仕事に挑む');
      button.type = 'button';
      if (mission.kind === 'review') {
        button.dataset.action = 'mode';
        button.dataset.mode = 'review';
      } else {
        button.dataset.action = 'start-rpg-mission';
        button.dataset.questionId = mission.id;
      }
      card.append(copy, button);
      container.append(card);
      return true;
    }
    startRpgMission(id) {
      const question = this.questions[id];
      if (!question) return false;
      const storyIds = this.storyIds();
      const trainingIds = this.learningIds().filter(candidate => this.questions[candidate]?.type !== 'journal');
      const mode = storyIds.includes(id) ? 'story' : trainingIds.includes(id) ? 'training' : null;
      if (!mode) return false;
      this.model.state.mode = mode;
      this.model.save();
      this.start(id, { fresh:!(this.year === 'FY2026' && this.model.state.drafts?.[id]) });
      return true;
    }
    rewardLearningOutcome({ question, score, beforePriority = null, afterPriority = null, reviewSourceId = null, reviewStage = null, reviewCompleted = false } = {}) {
      if (!question || score?.correct !== true) return { baseRewarded:false, bonusXp:0, bonusLabel:'' };
      const baseRewarded = this.rpg.reward(question, score, 1) === true;
      let bonusXp = 0;
      let bonusLabel = '';
      if (reviewCompleted && reviewSourceId && Number.isSafeInteger(reviewStage)) {
        const sourceQuestion = this.questions[reviewSourceId];
        bonusXp = this.rpg.reviewSuccessBonus?.(sourceQuestion, reviewStage) || 0;
        if (bonusXp > 0) bonusLabel = `復習成功 +${bonusXp} XP`;
      } else if ([1,2].includes(beforePriority?.tier) && ![0,1,2].includes(afterPriority?.tier)) {
        bonusXp = this.rpg.weakRecoveryBonus?.(question) || 0;
        if (bonusXp > 0) bonusLabel = `苦手克服 +${bonusXp} XP`;
      }
      return { baseRewarded, bonusXp, bonusLabel };
    }
    rpgAreas(now = Date.now()) {
      if (!Number.isFinite(now) || now < 0) return [];
      const allowed = Object.values(this.questions).filter(question => question &&
        typeof question.id === 'string' &&
        typeof question.category === 'string' &&
        question.category &&
        !['review','transfer','exam'].includes(question.learningRole));
      const categories = [];
      const byCategory = new Map();
      allowed.forEach(question => {
        if (!byCategory.has(question.category)) {
          byCategory.set(question.category, []);
          categories.push(question.category);
        }
        byCategory.get(question.category).push(question.id);
      });
      const due = new Set(this.model.dueReviewIds(now, {studyOnly:true}));
      return categories.map(category => {
        const ids = byCategory.get(category);
        const rows = ids.map(id => ({
          id,
          mastery:this.model.learningMastery(id),
          priority:this.model.studyPriority(id, now),
          skill:root.RPGModel?.skillForQuestion?.(this.questions[id]) || null
        }));
        const settledCount = rows.filter(row => row.mastery?.state === '定着').length;
        const evidenceCount = rows.filter(row => (row.mastery?.attempts || 0) > 0).length;
        const dueIds = rows.filter(row => due.has(row.id)).map(row => row.id);
        const weakRows = rows.filter(row => [1,2].includes(row.priority?.tier));
        let state = '未着手';
        if (dueIds.length || weakRows.length) state = '要再戦';
        else if (rows.length && settledCount === rows.length) state = '定着';
        else if (evidenceCount) state = '攻略中';
        const priorityId = this.model.priorityStudyIds({ now, category }).find(id => ids.includes(id)) || null;
        const skills = [...new Set(rows.map(row => row.skill).filter(Boolean))];
        const skill = skills.length === 1 ? skills[0] : null;
        const reasonRow = rows.find(row => due.has(row.id)) || weakRows[0] || rows.find(row => row.priority?.reasons?.length);
        return {
          category,
          ids:[...ids],
          state,
          settledCount,
          total:rows.length,
          percent:rows.length ? Math.round((settledCount / rows.length) * 100) : 0,
          dueCount:dueIds.length,
          priorityId,
          reason:reasonRow?.priority?.reasons?.[0] || '',
          skill,
          skillMastery:skill ? this.rpg.skillMastery(skill) : null
        };
      });
    }
    renderRpgAreas(now = Date.now()) {
      const container = this.document.getElementById('rpg-areas');
      if (!container || !Number.isFinite(now) || now < 0) return false;
      const make = (tag, className, text) => {
        const node = this.document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
      };
      container.replaceChildren();
      const areas = this.rpgAreas(now);
      const settledAreas = areas.filter(area => area.state === '定着').length;
      const heading = make('div', 'rpg-area-heading');
      heading.append(
        make('p', 'section-label', 'MASTERY MAP'),
        make('h3', '', '攻略エリア'),
        make('p', '', `論点ごとの現在地です。定着 ${settledAreas} / ${areas.length}エリア。`)
      );
      container.append(heading);
      const grid = make('div', 'rpg-area-grid');
      areas.forEach(area => {
        const card = make('article', `rpg-area-card state-${area.state}`);
        const header = make('div', 'rpg-area-card-header');
        const target = this.questions[area.priorityId || area.ids?.[0]];
        const areaTitle = preview(target)?.category || area.category;
        header.append(make('strong', '', areaTitle), make('span', 'rpg-area-state', area.state));
        const progress = make('div', 'rpg-area-progress');
        const meter = make('progress', '', '');
        meter.max = area.total || 1;
        meter.value = area.settledCount;
        meter.setAttribute?.('aria-label', `${areaTitle}の定着進捗`);
        progress.append(
          meter,
          make('span', '', `定着 ${area.settledCount} / ${area.total}（${area.percent}%）`)
        );
        card.append(header, progress);
        if (area.skill) card.append(make('small', 'rpg-area-skill', `対応スキル：${area.skill} ${Math.round(Math.max(0, Math.min(1, area.skillMastery || 0)) * 100)}%`));
        if (area.state === '要再戦' && area.reason) card.append(make('p', 'rpg-area-reason', area.reason));
        if (area.state !== '定着') {
          if (area.dueCount > 0) {
            const button = make('button', '', `復習へ（${area.dueCount}問）`);
            button.type = 'button';
            button.dataset.action = 'mode';
            button.dataset.mode = 'review';
            card.append(button);
          } else if (area.priorityId) {
            const button = make('button', '', area.state === '未着手' ? 'このエリアを始める' : 'このエリアを進める');
            button.type = 'button';
            button.dataset.action = 'start-rpg-mission';
            button.dataset.questionId = area.priorityId;
            card.append(button);
          } else {
            card.append(make('small', 'rpg-area-waiting', '次の復習タイミングを待っています。'));
          }
        } else {
          card.append(make('small', 'rpg-area-settled', '現在の学習証拠では定着しています。'));
        }
        grid.append(card);
      });
      container.append(grid);
      return true;
    }
    renderLearningContinuity(targetId, now = Date.now(), title = '今日の学習サマリー') {
      if (!this.document?.getElementById || !this.document?.createElement) return false;
      const container = this.document.getElementById(targetId);
      if (!container || !Number.isFinite(now) || now < 0 || typeof this.model?.learningContinuity !== 'function') return false;
      const summary = this.model.learningContinuity(now);
      if (!summary) return false;
      const make = (tag, className, text) => {
        const node = this.document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
      };
      const percent = summary.today.accuracy === null ? '—' : `${Math.round(summary.today.accuracy * 100)}%`;
      const last = summary.lastLearningAt > 0 ? new Date(summary.lastLearningAt).toLocaleString('ja-JP') : 'まだ学習記録がありません';
      container.replaceChildren();
      container.hidden = false;
      const heading = make('div', 'learning-continuity-heading');
      heading.append(
        make('h3', '', title),
        make('p', '', '回答履歴から自動集計。保存用の別カウンターは使いません。')
      );
      const grid = make('div', 'learning-continuity-grid');
      [
        ['連続学習', `${summary.currentStreak}日`, '同じ日は1日として集計'],
        ['今日の回答', `${summary.today.attempts}回`, `正解 ${summary.today.correctCount}回`],
        ['今日の正答率', percent, `${summary.today.correctCount}/${summary.today.attempts}`],
        ['学習した問題', `${summary.today.questionCount}問`, '重複回答を除く']
      ].forEach(([label, value, detail]) => {
        const card = make('section', 'learning-continuity-card');
        card.append(make('small', '', label), make('strong', '', value), make('span', '', detail));
        grid.append(card);
      });
      const meta = make('p', 'learning-continuity-meta');
      meta.append(
        make('span', '', `復習成功 ${summary.today.reviewSuccessCount}回`),
        make('span', '', `復習期限 ${summary.dueReviewCount}問`),
        make('span', '', `最終学習 ${last}`)
      );
      container.append(heading, grid, meta);
      if (summary.verification) container.append(make('p','learning-continuity-meta',
        `${summary.verification.today === 'unverified' ? '今日の旧集計には未検証の値または残っていない内訳があります。' : ''}${summary.verification.activeDays === 'unverified' ? '旧版の学習日・継続日数は未検証です。' : ''} 原本を保持し、不足分を推測で補っていません。`));
      return true;
    }
    renderStudyRecommendations(mode, now = Date.now()) {
      const container = this.document.getElementById(`${mode}-recommendations`);
      if (!container || !['story', 'training'].includes(mode) || !Number.isFinite(now) || now < 0) return false;
      const make = (tag, className, text) => {
        const node = this.document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
      };
      container.replaceChildren();
      const heading = make('div', 'study-recommendation-heading');
      heading.append(
        make('h3', '', '今日のおすすめ'),
        make('p', '', '学習履歴から、いま取り組む理由が明確な問題を優先して表示します。')
      );
      container.append(heading);

      const dueIds = this.model.dueReviewIds(now, {studyOnly:true}).filter(id => !Controller.prototype.isAnnualExamOnly.call(this,id));
      if (dueIds.length) {
        const first = this.questions[dueIds[0]];
        const card = make('article', 'study-recommendation-card due-review');
        const copy = make('div', 'study-recommendation-copy');
        copy.append(
          make('span', 'study-recommendation-badge', '復習期限'),
          make('strong', '', `復習する問題が${dueIds.length}問あります。`),
          make('p', 'study-recommendation-reason', first ? `${preview(first, 'review').category || '学習済み問題'}から取り組みます。復習期限前の問題は含まれません。` : '復習期限に達した問題から取り組みます。')
        );
        const button = make('button', '', '復習モードへ');
        button.type = 'button';
        button.dataset.action = 'mode';
        button.dataset.mode = 'review';
        card.append(copy, button);
        container.append(card);
        return true;
      }

      const allowedIds = mode === 'training'
        ? this.learningIds().filter(id => this.questions[id]?.type !== 'journal')
        : this.storyIds();
      const allowed = new Set(allowedIds);
      const ids = this.model.priorityStudyIds({ now }).filter(id => allowed.has(id)).slice(0, 3);
      const list = make('div', 'study-recommendation-list');
      if (!ids.length) {
        list.append(make('p', 'analysis-empty', '現在おすすめできる問題はありません。'));
        container.append(list);
        return true;
      }

      ids.forEach((id, index) => {
        const question = this.questions[id];
        const priority = this.model.studyPriority(id, now);
        if (!question || !priority) return;
        const card = make('article', 'study-recommendation-card');
        const copy = make('div', 'study-recommendation-copy');
        copy.append(
          make('span', 'study-recommendation-badge', index === 0 ? 'いま優先' : '次におすすめ'),
          make('strong', '', `${preview(question).category || '未分類'}｜${id}`),
          make('p', 'study-recommendation-question', preview(question).question || ''),
          make('p', 'study-recommendation-reason', priority.reasons.join('・')),
          make('small', 'study-recommendation-mastery', `習熟度：${priority.mastery?.state || '未着手'}`)
        );
        // Only the list explicitly offers to discard a draft and start over.
        const resume = this.year === 'FY2026' && this.model.state.drafts?.[id];
        const button = make('button', '', resume ? '続きから解く' : 'この問題を解く');
        button.type = 'button';
        button.dataset.action = 'start';
        button.dataset.questionId = id;
        if (!resume) button.dataset.startFresh = 'true';
        card.append(copy, button);
        list.append(card);
      });
      container.append(list);
      return true;
    }
    visibleIdsForMode(ids, mode) { return mode === 'exam' ? [...ids] : this.filteredIds(ids.filter(id => !Controller.prototype.isAnnualExamOnly.call(this,id))); }
    renderModes() {
      const render = (id, ids, mode) => {
        const filtered = this.visibleIdsForMode(ids, mode);
        const list = this.document.getElementById(id);
        list.replaceChildren(...filtered.map(qid => {
          const button = this.document.createElement('button');
          button.type = 'button';
          button.dataset.action = 'start';
          button.dataset.questionId = qid;
          const resume = this.year === 'FY2026' && mode === 'review';
          if (mode !== 'exam' && !resume) button.dataset.startFresh = 'true';
          const mistakes = this.model.state.mistakeCounts[qid] || 0;
          const hasDraft = mode !== 'exam' && Boolean(this.model.state.drafts?.[qid]);
          button.textContent = qid + '｜' + preview(this.questions[qid], mode).category;
          if (mistakes) button.textContent += '｜誤答 ' + mistakes + '回' + (this.model.isUnverified?.('mistakeCounts',qid) ? '（旧記録・未検証）' : '');
          if (hasDraft) button.textContent += resume ? '｜続きから解く' : '｜保存入力あり・最初から';
          return button;
        }));
        return filtered.length;
      };
      const storyIds = this.storyIds();
      const trainingIds = this.learningIds().filter(id => this.questions[id].type !== 'journal');
      const reviewIds = this.reviewIds();
      const examIds = this.model.state.examSession?.ids || this.buildExamIds();
      const introductions = this.reviewIntroductionIds?.() || [];
      const pools = [storyIds, trainingIds, reviewIds, examIds];
      const modeIndex = ['story', 'training', 'review', 'exam'].indexOf(this.model.state.mode);
      this.populateAccountFilter(modeIndex < 0 ? [] : pools[modeIndex]);
      const counts = [
        render('story-list', storyIds, 'story'),
        render('training-list', trainingIds, 'training'),
        render('review-list', reviewIds, 'review') + (this.renderReviewOptions?.(introductions,reviewIds.length) || 0),
        render('exam-list', examIds, 'exam')
      ];
      Controller.prototype.renderLearningContinuity.call(this, 'story-learning-summary');
      this.renderStudyRecommendations('story');
      this.renderStudyRecommendations('training');
      this.renderRpgMission();
      if (this.year === 'FY2026' && this.model.completionProgress && this.view?.renderCompletion) {
        const progress = this.model.completionProgress(this.rpg);
        const confirmed = progress.verified && this.model.state.completed === true &&
          !this.model.storageWriteBlocked && !this.rpg.storageWriteBlocked && !this.model.isUnverified('completed');
        this.rpg.progressCompleted = confirmed;
        const next = progress.practical.find(item => !item.passed);
        const solved = new Set(this.model.verifiedCorrectIds());
        const practiceAvailable = next && trainingIds.some(id =>
          this.questions[id].type === next.type && !solved.has(id));
        this.view.renderCompletion(progress, confirmed, practiceAvailable);
      }
      this.renderRpgAreas();
      const count = modeIndex < 0 ? 0 : counts[modeIndex];
      const hasActiveFilter = Boolean(this.filters.query.trim() || this.filters.account || this.filters.mistakes !== 'all');
      this.document.getElementById('filter-status').textContent = count === 0 && hasActiveFilter
        ? 'このモードには条件に一致する問題がありません。'
        : `${count}問を表示しています。`;
      const currentStoryId = storyIds.includes(this.model.state.currentQuestionId) ? this.model.state.currentQuestionId : null;
      const nextId = (currentStoryId && (this.model.state.drafts?.[currentStoryId] || !this.model.state.answeredIds.includes(currentStoryId)) ? currentStoryId : null) || storyIds.find(id => !this.model.state.answeredIds.includes(id)) || currentStoryId || storyIds[0];
      const next = this.questions[nextId]; const chapterIds = storyIds.filter(id => this.questions[id].chapter === next.chapter);
      this.document.getElementById('resume-scene').textContent = `第${next.chapter}章｜${next.scene}`;
      this.document.getElementById('resume-task').textContent = `次の仕事「${preview(next).question}」`;
      this.document.getElementById('resume-progress').textContent = `Chapter進捗 ${chapterIds.filter(id => this.model.state.answeredIds.includes(id)).length} / ${chapterIds.length}｜役職 ${this.rpg.role}`;
      this.document.getElementById('resume-button').dataset.questionId = nextId;
      Controller.prototype.renderStoryWorkOutcomes.call(this, storyIds, next.chapter);
    }
    // Only existing answer and correctness evidence is used; never change cash or profit.
    renderStoryWorkOutcomes(storyIds, currentChapter) {
      const panel = this.document?.getElementById?.('story-work-outcomes');
      if (!panel) return false;
      panel.replaceChildren();
      const answered = new Set(this.model.state.answeredIds || []);
      const correct = new Set(this.model.state.correctIds || []);
      const add = (element, value) => {
        const node = this.document.createElement(element);
        node.textContent = value;
        return node;
      };
      const heading = add('h3', '仕事の成果が見える経理記録');
      const note = add('p', '提出済みの回答履歴から表示しています。正答・実際の会社の残高や利益、選択肢の評価は変わりません。');
      note.className = 'story-work-outcomes-note';
      panel.append(heading, note);
      for (let chapter = Math.max(1, currentChapter - 1); chapter <= currentChapter; chapter += 1) {
        const ids = storyIds.filter(id => this.questions[id]?.chapter === chapter);
        if (!ids.length) continue;
        const count = ids.filter(id => answered.has(id)).length;
        const anchors = this.year === 'FY2027'
          ? root.CurriculumRegistry?.scenesForCatalog?.(this.questions) || [] : root.AnchorScenes || [];
        const climax = anchors.find(scene => scene.chapter === chapter && scene.beat === 'BOSS');
        const recorded = Boolean(climax && answered.has(climax.referenceQuestionId));
        const verified = Boolean(recorded && correct.has(climax.referenceQuestionId) &&
          !this.model.isUnverified?.('correctIds', climax.referenceQuestionId));
        const card = this.document.createElement('article');
        card.className = 'story-work-outcome-card';
        card.append(add('h4', '第' + chapter + '章｜処理した資料 ' + count + '/' + ids.length + '件'));
        const meter = this.document.createElement('progress');
        meter.max = ids.length;
        meter.value = count;
        meter.setAttribute('aria-label', '第' + chapter + '章の回答記録');
        card.append(meter);
        const state = !recorded ? '章の報告課題はこれから'
          : verified ? '章の報告課題に正答した記録あり'
          : '章の報告課題は回答済み・正答を再確認';
        card.append(add('p', state));
        if (verified && climax?.hook) card.append(add('small', '次の仕事：' + climax.hook));
        panel.append(card);
      }
      return true;
    }
    resumeCandidate(mode = this.model.state.mode) {
      if (mode === 'desk') return null;
      const answered = new Set(this.model.state.answeredIds || []);
      const current = this.model.state.currentQuestionId;
      let ids = [];
      if (mode === 'story') ids = this.storyIds();
      else if (mode === 'training') ids = this.learningIds().filter(id => this.questions[id].type !== 'journal');
      else if (mode === 'review') ids = this.reviewIds();
      else if (mode === 'exam') ids = this.model.state.examSession?.ids || [];
      if (mode === 'review' && current && this.model.state.drafts?.[current] &&
          this.reviewIntroductionIds?.().includes(current)) return current;
      if (current && ids.includes(current) && (mode === 'exam' || this.model.state.drafts?.[current] || !answered.has(current))) return current;
      if (mode === 'exam') return this.unansweredExamIds()[0] || null;
      if (mode === 'review') return ids[0] || null;
      const firstUnanswered = ids.find(id => !answered.has(id));
      return firstUnanswered || (current && ids.includes(current) ? current : null) || ids[0] || null;
    }
    offerResume(mode = this.model.state.mode) {
      const id = this.resumeCandidate(mode);
      if (!id) return false;
      const question = this.questions[id];
      const introduction = mode === 'review' && this.reviewIntroductionIds?.().includes(id);
      const modeLabel = { story:'ストーリー', training:'トレーニング', review:'復習', exam:'模試' }[mode] || '学習';
      const lastLearningAt = Number(this.model.state.lastLearningAt || 0);
      const lastLabel = lastLearningAt > 0 ? ` 最終学習：${new Date(lastLearningAt).toLocaleString('ja-JP')}` : '';
      return this.view.showNotice(`前回の${modeLabel}は「${preview(question, this.model.state.mode).category}｜${preview(question, this.model.state.mode).question}」まで進みました。${lastLabel} 続きから開始しますか？`, {
        title:'前回の続き',
        cancelLabel:'一覧を見る',
        confirmLabel:'続きから',
        onConfirm:() => introduction ? this.start(id,{introduction:true}) : this.start(id)
      });
    }
    start(id, options = {}) { if (Controller.prototype.isAnnualExamOnly.call(this,id)) {
      const session = this.model.state.examSession;
      if (this.model.state.mode !== 'exam' || !session || !this.model.validExamSession?.(session) || !session.ids.includes(id)) return false;
      }
      if (!this.questions[id] || (this.model.state.mode === 'exam' && !this.modeIds().includes(id))) return;
      // Recheck the displayed assignment before a fresh start can erase a draft.
      let review = null;
      const openedAt = Date.now();
      const introduction = options.introduction === true;
      if (introduction) {
        if (options.fresh || !this.reviewIntroductionIds(openedAt).includes(id)) {
          this.view.showNotice?.('初回の出題条件が変わりました。復習の一覧から選び直してください。');
          return false;
        }
      } else if (this.year === 'FY2026' && this.model.state.mode === 'review') {
        const shown = this.reviewMappings.get(id);
        review = this.model.currentReview(shown?.sourceQuestionId, id, openedAt);
        if (!review || (shown.assignedAt !== undefined && shown.assignedAt !== review.assignedAt) ||
            (shown.dueAt !== undefined && (shown.dueAt !== review.dueAt || shown.stage !== review.stage))) {
          this.renderModes();
          this.view.showNotice?.('復習の対象が変わりました。最新の一覧から選んでください。');
          return false;
        }
      }
      this.activeReview = review && { ...review, openedAt };
      if (options.fresh === true) this.model.clearDraft?.(id); this.resetCalculator(); this.submitting = false; this.learningFlow = this.model.state.mode === 'exam' ? null : { questionId:id, phase:'I', hintStage:0, retryCount:0, nextConsumed:false, gameOverPending:false, gameOverDispatched:false }; this.currentId = id;
      // Reopen the hint UI at the beginning. Keep the strongest support used
      // on this particular unfinished answer, independently of the visible step.
      if (introduction) this.learningFlow.introductionId = id;
      const priorStage = this.model.state.drafts?.[id]?.usedHintStage;
      if (this.year === 'FY2026' && this.learningFlow && (priorStage === 1 || priorStage === 2))
        this.learningFlow.usedHintStage = priorStage;
      this.learningObservationNumber = this.model.nextLearningObservation?.(id); this.questionStartedAt = Date.now(); this.reviewSourceId = !introduction && this.model.state.mode === 'review' ? (this.reviewMappings.get(id)?.sourceQuestionId || (this.model.dueReviewIds(Date.now(), {studyOnly:true}).includes(id) ? id : null)) : null; const alreadySaved = this.model.state.mode === 'exam' && options.persistedExamSession && options.persistedExamSession === this.model.state.examSession && options.fresh !== true && this.model.state.currentQuestionId === id; this.model.state.currentQuestionId = id; if (!alreadySaved) this.model.save(); this.view.resetLearningSurfaces?.(); this.view.storyDecisionRenderedForQuestionId = null; this.view.storyDecisionPreviousBox = null; this.view.storyDecisionEligible = this.model.state.mode === 'story' && !(this.model.state.answeredIds || []).includes(id); this.view.renderQuestion(this.questions[id], this.model.state.drafts[id], this.model.state.mode); this.view.setAnswerMode?.('initial'); this.view.show('view-question'); this.document.getElementById('question-filters').hidden = true; this.document.getElementById?.('q-text')?.focus(); const status = this.document.getElementById('save-status');
      if (status) {
        status.textContent = '';
        status.classList?.remove?.('storage-error');
      }
      if (status && this.model.isUnverified?.('drafts',id)) status.textContent = '旧版の未検証の途中入力です。編集でき、回答時に内容を確認します。';
      if (status && this.reviewSourceId && this.model.isUnverified?.('reviewSchedule',this.reviewSourceId)) status.textContent = '旧版の復習予定は未検証です。今回の回答から予定を再評価します。過去の復習段階の達成や追加報酬は確定しません。';
      if (status && this.learningFlow?.usedHintStage && !this.model.isUnverified?.('drafts',id) &&
          !(this.reviewSourceId && this.model.isUnverified?.('reviewSchedule',this.reviewSourceId)))
        status.textContent = 'この答案ではヒント' + priorStage + 'まで確認済みです。';
    }
    static draftWithSupport(controller, answer) {
      const flow = controller.learningFlow;
      const stage = flow?.usedHintStage;
      if (controller.year === 'FY2026' && controller.model.state.mode !== 'exam' &&
          flow?.questionId === controller.currentId && (stage === 1 || stage === 2))
        return { ...answer, usedHintStage:stage };
      return answer;
    }
    saveDraft(message) {
      if (!this.currentId) return false;
      if (this.model.state.mode !== 'exam' && ['W','R'].includes(this.learningFlow?.phase)) {
        this.learningFlow.coachingAnswer = this.view.readAnswer(this.questions[this.currentId], { draft: true });
        if (message) { const status = this.document.getElementById('save-status'); status.textContent = '練習中の入力はこの画面だけで保持され、端末には保存されません。'; status.classList.remove('storage-error'); }
        return false;
      }
      const draft = this.view.readAnswer(this.questions[this.currentId], { draft: true });
      const saved = this.model.setDraft(this.currentId, Controller.draftWithSupport(this, draft)); if (message) { const status = this.document.getElementById('save-status'); status.textContent = saved ? '入力内容を保存しました。' : '端末へ保存できません。内容はこのセッション中のみ保持されます。'; status.classList.toggle('storage-error', !saved); } return saved;
    }
    submit() {
      if (this.submitting || !this.currentId || !this.questions[this.currentId]) return;
      if (Controller.prototype.isAnnualExamOnly.call(this,this.currentId)) return false;
      if (this.model.state.mode === 'exam' && this.isExamExpired()) { const session = this.model.state.examSession; if (session) session.status = 'EXPIRED'; this.model.refreshEvidenceIntegrity?.(); this.finishExam(true); return; }
      if (this.model.state.mode !== 'exam' && !['I','R'].includes(this.learningFlow?.phase)) return false;
      // Read-only calculator fields are excluded from native form validation.
      // A saved keyboard draft may become read-only after a device change.
      // Validate the original text before the grader can remove separators.
      const form = this.document?.getElementById?.('question-form');
      for (const input of form?.querySelectorAll?.('.amount-input:not(:disabled)') || []) {
        // Reuse the field's own formatter on a detached value. This preserves
        // the live draft and caret, including in signed and decimal forms.
        const probe = { value:input.value, dataset:input.dataset };
        if (this.formatAmount(probe) &&
            Number.isSafeInteger(Number(probe.value.replace(/,/g, '').replace('.', '')))) continue;
        const label = input.getAttribute('aria-label') || '金額欄';
        this.view.showNotice(label + 'の入力を確認してください。桁区切りを使う場合は、整数部分を右から3桁ずつ区切ってください。回答はまだ確定していません。', {
          title:'金額を修正してください', confirmLabel:'入力欄に戻る',
          onConfirm:() => {
            if (!form.contains(input) || input.disabled || !form.closest('.view.active')) return;
            input.focus();
            if (input.readOnly) {
              this.selectCalculatorTarget(input);
              this.clearCalculator();
              this.updateCalculatorDisplay();
            }
          }
        });
        return false;
      }
      const question = this.questions[this.currentId]; const answer = this.view.readAnswer(question);
      if (this.model.isUnverified?.('drafts',question.id)) {
        const id = this.currentId, mode = this.model.state.mode, session = this.model.state.examSession;
        this.view.showNotice('旧版の途中入力を表示しています。内容を確認し、現在の回答として使用しますか？ この操作は過去の入力の真正性を証明するものではありません。', {
          title:'途中入力の確認', cancelLabel:'編集に戻る', confirmLabel:'この回答を使用する',
          onConfirm:() => {
            if (this.currentId !== id || this.model.state.mode !== mode || this.model.state.examSession !== session ||
                JSON.stringify(this.view.readAnswer(question)) !== JSON.stringify(answer)) return;
            // Approval is durable before the graded transaction starts. A failed
            // transaction must restore the hint evidence with the approved draft.
            if (this.model.approveDraft(id,Controller.draftWithSupport(this, answer))) this.submit();
            else this.view.showNotice('確認内容を保存できませんでした。入力を保持しています。',{title:'保存できません'});
          }
        });
        return false;
      }
      this.submitting = true;
      if (this.model.state.mode === 'exam' && this.isExamExpired()) { this.model.state.examSession.status = 'EXPIRED'; this.model.refreshEvidenceIntegrity?.(); this.finishExam(true); return; }
      const gradingAnswer = question.type === 'worksheet' && this.year === 'FY2026' && this.model.state.mode !== 'exam'
        ? this.view.worksheetAnswerForGrading?.(question, answer) ?? answer : answer;
      const score = root.GradingEngine.grade(question, gradingAnswer);
      if (this.model.state.mode !== 'exam' && this.learningFlow?.phase === 'R') return this.finishCoachingRetry(question, answer, score);
      const answeredAt = Date.now(); const responseMs = Math.max(0, answeredAt - (Number.isFinite(this.questionStartedAt) ? this.questionStartedAt : answeredAt));
      if (this.learningFlow?.introductionId) {
        if (this.learningFlow.introductionId !== question.id || this.reviewSourceId || this.activeReview ||
            !this.reviewIntroductionIds(answeredAt).includes(question.id)) {
          this.submitting = false;
          this.view.showNotice?.('初回の出題条件が変わったため、採点していません。入力はこの画面に残っています。');
          return false;
        }
      } else if (this.year === 'FY2026' && this.model.state.mode === 'review') {
        // A clock rollback after a legitimate start keeps the ordinary answer.
        // Only qualifiedDelayedReview / completeReview may award due credit at answeredAt.
        const current = this.model.currentReview(this.reviewSourceId, question.id, this.activeReview?.openedAt);
        if (!current || current.stage !== this.activeReview?.stage || current.dueAt !== this.activeReview?.dueAt ||
            current.assignedAt !== this.activeReview?.assignedAt) {
          this.submitting = false;
          this.view.showNotice?.('復習の割当が変わったため、採点していません。入力はこの画面に残っています。復習一覧で次の問題を確認してください。');
          return;
        }
      }
      const reviewStage = this.reviewSourceId ? this.model.state.reviewSchedule[this.reviewSourceId]?.stage ?? null : null;
      const beforePriority = !this.reviewSourceId ? this.model.studyPriority?.(question.id, answeredAt) : null;
      const wrongType = score.correct ? '' : (score.details?.find(detail => !detail.correct)?.cellId || (question.type === 'journal' ? 'journal-entry' : 'table-cell'));
      const confidence = this.document.querySelector('input[name="confidence"]:checked')?.value || 'unsure';
      // Check the post-grading deadline before any answer evidence is persisted.
      // A timed-out, unscored item must not become a durable submitted answer.
      if (this.model.state.mode === 'exam' && this.isExamExpired(Date.now(), this.model.state.examSession)) {
        this.model.state.examSession.status = 'EXPIRED'; this.model.refreshEvidenceIntegrity?.(); this.finishExam(true); return;
      }
      const stageUsed = Math.max(this.learningFlow?.hintStage || 0, this.learningFlow?.usedHintStage || 0);
      const support = stageUsed ? `hint-${stageUsed}` : 'none';
      const previousProgress = { level:this.rpg.level, role:this.rpg.role };
      let rewardOutcome;
      const saved = Controller.prototype.learningTransaction.call(this, () => {
        const delayedSuccess = Boolean(score.correct && this.reviewSourceId &&
          this.model.qualifiedDelayedReview?.(question.id,this.reviewSourceId,answeredAt,this.model.state.mode));
        const recorded = this.model.recordAttempt?.(question.id, score.correct, responseMs, wrongType, delayedSuccess, answeredAt, reviewStage, confidence,
          { mode:this.model.state.mode, support, observationNumber:this.learningObservationNumber, reviewSourceId:this.reviewSourceId });
        if (recorded === false) return false;
        if (this.model.state.mode === 'exam') {
          const observationNumber = this.model.state.learningEffectiveness?.questions[question.id]?.observedAttempts;
          this.model.state.examSession.scores[question.id] = { correct:score.correct, earned:score.earned, possible:score.possible, ratio:score.ratio, answer,
            ...(Number.isSafeInteger(observationNumber) ? {observationNumber} : {}) };
          if (this.model.state.legacyProvenance) this.model.state.legacyProvenance.pending.examScores =
            this.model.state.legacyProvenance.pending.examScores.filter(id => id !== question.id);
          this.model.refreshEvidenceIntegrity?.(); this.model.setDraft(question.id,answer); this.model.save();
          return true;
        }
        const reviewCompleted = this.reviewSourceId ? this.model.completeReview(this.reviewSourceId,score.correct,answeredAt,question.id) : false;
        if (!this.reviewSourceId && this.model.record(question.id,score.correct,answeredAt) === false) return false;
        this.rpg.recordMastery?.(question,score);
        this.rpg.progressCompleted = this.model.updateCompletion?.(this.rpg) === true;
        const afterPriority = !this.reviewSourceId ? this.model.studyPriority?.(question.id,answeredAt) : null;
        rewardOutcome = Controller.prototype.rewardLearningOutcome.call(this,{question,score,beforePriority,afterPriority,reviewSourceId:this.reviewSourceId,reviewStage,reviewCompleted});
        this.rpg.applyAnswer(score.correct,confidence);
        return true;
      });
      if (!saved) {
        this.submitting = false;
        this.view.showNotice?.('回答記録を保存できませんでした。入力はこの画面に残っています。保存状態を確認してから再度お試しください。',{title:'回答を記録できません'});
        return false;
      }
      if (this.model.state.mode === 'exam') {
        // The timer update may finish (or expire) the saved attempt synchronously.
        // Never navigate or open a new attempt after that transition.
        const submittedSession = this.model.state.examSession;
        this.updateExamStatus();
        if (this.model.state.examSession !== submittedSession || this.isExamExpired(Date.now(), submittedSession)) return;
        const unanswered = this.unansweredExamIds(); const ids = this.modeIds(); const following = ids.slice(ids.indexOf(this.currentId)+1).find(id => unanswered.includes(id));
        if (following) return this.start(following);
        if (unanswered.length) return this.start(unanswered[0]);
        this.renderModes(); this.showMode('exam'); return;
      }
      const achievement = {
        reward: rewardOutcome.bonusLabel || null,
        level: this.rpg.level > previousProgress.level ? this.rpg.level : null,
        role: this.rpg.role !== previousProgress.role ? this.rpg.role : null
      };
      this.learningFlow ||= { questionId:question.id, phase:'I', hintStage:0, retryCount:0, nextConsumed:false, gameOverPending:false, gameOverDispatched:false };
      this.learningFlow.authoritativeAnswer = answer; this.learningFlow.authoritativeScore = score; this.learningFlow.confidence = confidence; this.learningFlow.achievement = achievement;
      this.view.updateRpg(this.rpg);
      if (!score.correct) {
        this.learningFlow.phase = 'W'; this.learningFlow.gameOverPending = this.rpg.state.companyHP === 0;
        this.view.result(question, score, answer, confidence, achievement, true); Controller.prototype.renderNarrativeResolution.call(this, question, false); this.view.show('view-result'); this.document.getElementById?.('result-status')?.focus();
        return;
      }
      this.learningFlow.phase = 'C'; this.view.result(question, score, answer, confidence, achievement, false); Controller.prototype.renderNarrativeResolution.call(this, question, true); this.view.show('view-result'); this.document.getElementById?.('result-status')?.focus();
    }
    static journalRetryDraft(answer, expected) {
      const matchSide = side => { const remaining = [...(expected?.[side] || [])]; return (answer?.[side] || []).map(item => { const amount = Number(item?.amount); const index = remaining.findIndex(row => row.account === item?.account && Number.isFinite(amount) && row.amount === amount); if (index < 0) return { account:'', amount:'' }; remaining.splice(index, 1); return { account:item.account, amount:item.amount }; }); };
      return { debit:matchSide('debit'), credit:matchSide('credit') };
    }
    static tableRetryDraft(answer, details) {
      const detailMap = new Map((details || []).map(detail => [detail.cellId, detail])); const cells = {};
      Object.entries(answer?.cells || {}).forEach(([cellId, value]) => { cells[cellId] = detailMap.get(cellId)?.correct === true ? value : ''; });
      return { cells };
    }
    hintContext(question, stage) {
      return { id:question.id, type:question.type, format:question.format, question:question.question, scene:question.scene, story:question.story, table:question.table ? { columns:question.table.columns, rows:question.table.rows, inputMetadata:question.table.inputMetadata } : null, stage };
    }
    static hintText(context, stage) {
      const prompt = [context.question, context.story, context.scene].find(value => typeof value === 'string' && value.trim())?.trim() || '表示されている問題文';
      const evidence = prompt.length > 80 ? `${prompt.slice(0, 77)}…` : prompt;
      if (stage === 1) return `「${evidence}」に注目し、何が増えたか・減ったか、またはどの期間や区分かを整理しましょう。`;
      const procedure = context.type === 'journal' ? '各項目の増減を決め、資産・費用の増加は借方、負債・純資産・収益の増加は貸方という原則で左右を確認' : '表示された行・列・期間を特定し、問題中の数値だけで式を立てて入力欄の単位を確認';
      return `「${evidence}」を根拠に、①条件と数値を拾う ②${procedure}する ③自分の入力を問題文へ戻って検算しましょう。`;
    }
    showHint(stage) {
      const flow = this.learningFlow; if (!flow || flow.phase !== 'I' || this.model?.state?.mode === 'exam' || !Number.isInteger(stage) || stage < 1 || stage > 2 || stage > flow.hintStage + 1 || !this.questions[this.currentId] || Controller.prototype.isAnnualExamOnly.call(this,this.currentId)) return false;
      const context = this.hintContext(this.questions[this.currentId], stage); flow.hintStage = stage;
      const question = this.questions[this.currentId];
      // Only the current year's active learning record can provide authored hints.
      // Keep the existing two-stage evidence contract and prohibit hints in exams.
      const authored = this.year === 'FY2027' && this.model?.state?.mode !== 'exam' &&
        Array.isArray(question.hintStages) && question.hintStages.length === 2 ? question.hintStages[stage-1] : null;
      const text = typeof authored === 'string' && authored.trim() ? authored : Controller.hintText(context, stage);
      this.view.renderHint(stage, text, context);
      if (this.year === 'FY2026' && this.model?.state?.drafts && stage > (flow.usedHintStage || 0)) {
        flow.usedHintStage = stage;
        // A hint may be the final interaction before closing the page.
        // Keep raw cells and legacy provenance. Never approve a draft here.
        const draft = this.model.state.drafts[this.currentId] ??
          this.view.readAnswer(question, { draft:true });
        if (!this.model.setDraft(this.currentId, { ...draft, usedHintStage:stage })) {
          const status = this.document.getElementById('save-status');
          if (status) {
            status.textContent = 'ヒントの利用を保存できませんでした。画面を閉じる前に保存し直してください。';
            status.classList.add('storage-error');
          }
        }
      }
      return true;
    }
    beginCoachingRetry() {
      const flow = this.learningFlow; if (!flow || !['W','R'].includes(flow.phase)) return false;
      const question = this.questions[this.currentId];
      const draft = flow.coachingAnswer || (question.type === 'journal' ? Controller.journalRetryDraft(flow.authoritativeAnswer, question.answer) : Controller.tableRetryDraft(flow.authoritativeAnswer, flow.authoritativeScore?.details));
      flow.phase = 'R'; flow.coachingAnswer = draft; this.submitting = false; this.view.applyRetryDraft(question, draft); this.view.setAnswerMode?.('coaching'); this.view.hideProtectedResult?.(); this.view.show('view-question');
      const first = [...this.document.querySelectorAll('.journal-row select:not(:disabled), .journal-row input:not(:disabled), .table-input:not(:disabled)')].find(input => !input.value) || this.document.querySelector('.journal-row select:not(:disabled), .journal-row input:not(:disabled), .table-input:not(:disabled)');
      if (first?.tagName === 'SELECT' && this.view?.calculatorFirstInput) this.document.getElementById?.('q-text')?.focus?.();
      else first?.focus?.();
      return true;
    }
    finishCoachingRetry(question, answer, score) {
      const flow = this.learningFlow; flow.retryCount += 1; this.submitting = false;
      if (!score.correct) {
        flow.coachingAnswer = question.type === 'journal' ? Controller.journalRetryDraft(answer, question.answer) : Controller.tableRetryDraft(answer, score.details);
        flow.phase = 'W'; this.view.result(question, flow.authoritativeScore, flow.authoritativeAnswer, flow.confidence, flow.achievement, true); Controller.prototype.renderNarrativeResolution.call(this, question, false); this.view.show('view-result'); this.document?.getElementById?.('result-status')?.focus(); return false;
      }
      if (this.model?.recordAssistedRecovery?.(question.id, this.learningObservationNumber, Date.now()) === false) {
        this.view.showNotice?.('練習での修正を保存できませんでした。入力はこの画面に残っています。', { title:'修正を記録できません' });
        return false;
      }
      flow.phase = 'D';
      this.view.hideProtectedResult?.();
      this.view.result(question, score, answer, flow.confidence, flow.achievement, false);
      // Coached correction is learning evidence, not an independently verified first answer.
      Controller.prototype.renderNarrativeResolution.call(this, question, false);
      this.view.renderAnswerComparison?.(question, flow.authoritativeScore, flow.authoritativeAnswer);
      const status = this.document.getElementById('result-status');
      const note = this.document.createElement('span'); note.className = 'coaching-success'; note.textContent = '練習で修正できました。最初の回答は誤答として記録されています。'; status?.append(note); this.view.show('view-result'); status?.focus?.(); this.dispatchPendingGameOver(); return true;
    }
    revealAnswer() {
      const flow = this.learningFlow; if (!flow || !['W','R'].includes(flow.phase)) return false;
      flow.phase = 'D'; this.view.hideProtectedResult?.(); this.view.result(this.questions[this.currentId], flow.authoritativeScore, flow.authoritativeAnswer, flow.confidence, flow.achievement, false); Controller.prototype.renderNarrativeResolution.call(this, this.questions[this.currentId], false); this.view.show('view-result'); this.document.getElementById?.('result-status')?.focus(); this.dispatchPendingGameOver(); return true;
    }
    dispatchPendingGameOver() { const flow = this.learningFlow; if (flow?.gameOverPending && !flow.gameOverDispatched) { flow.gameOverDispatched = true; this.showGameOver(); } }
    next() {
      const lifecycleManaged = Object.prototype.hasOwnProperty.call(this, 'learningFlow');
      if (this.model.state.mode !== 'exam' && lifecycleManaged) {
        const flow = this.learningFlow;
        if (!flow || !['W','C','D'].includes(flow.phase) || flow.nextConsumed) return false;
        if (flow.gameOverPending) { this.dispatchPendingGameOver(); return false; }
        flow.nextConsumed = true;
      }
      if (this.model.state.mode === 'exam' && !this.model.state.examSession) return this.leaveExamResult('story');
      if (this.model.state.mode === 'review') { const due = this.modeIds(); if (due.length) return this.start(due.find(id => id !== this.currentId) || due[0]); this.renderModes(); return this.showMode('review'); }
      // Keep the authored Story path ordered; adaptive practice remains available in Training.
      if (this.model.state.mode !== 'exam' && this.model.state.mode !== 'story') { const concept = this.questions[this.currentId]?.category; const adaptive = concept && this.model.recommendedIds(concept).find(id => id !== this.currentId && !Controller.prototype.isAnnualExamOnly.call(this,id) && !this.model.state.answeredIds.includes(id) && !this.model.state.reviewSchedule[id]); if (adaptive) return this.start(adaptive); }
      const ids = this.modeIds(); const next = ids[ids.indexOf(this.currentId) + 1];
      if (next) this.start(next); else { this.renderModes(); this.showMode(this.model.state.mode); }
      return true;
    }
    formatAmount(input, event = {}) {
      const edit = this.amountEdits?.get(input);
      this.amountEdits?.delete(input);
      if (event.isComposing) return true;
      const signed = input.dataset?.signedAmount === 'true';
      const raw = normalizeNumber(input.value);
      const before = signed ? raw.replace(/^[−－]/u, '-') : raw;
      const negative = signed && before.startsWith('-');
      const magnitude = negative ? before.slice(1) : before;
      const regroup = edit && edit === event.inputType && /^[0-9,]*$/.test(magnitude);
      if ((!regroup && !validAmountText(magnitude)) || (negative && !/[0-9]/.test(magnitude))) { input.setCustomValidity?.('金額は数字、または正しい3桁区切りで入力してください。'); return false; }
      input.setCustomValidity?.('');
      const selectionStart = input.selectionStart ?? before.length;
      const selectionEnd = input.selectionEnd ?? selectionStart;
      const selectionDirection = input.selectionDirection || 'none';
      const digitOffset = position => before.slice(0, position).replace(/\D/g, '').length;
      const digits = magnitude.replace(/\D/g, '');
      const formatted = (negative ? '-' : '') + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      const caretAt = positionInRaw => {
        const offset = digitOffset(positionInRaw);
        if (offset === 0) return negative && positionInRaw > 0 ? 1 : 0;
        let seen = 0;
        for (let position = 0; position < formatted.length; position += 1) {
          if (/\d/.test(formatted[position])) seen += 1;
          if (seen === offset) return position + 1;
        }
        return formatted.length;
      };
      input.value = formatted;
      input.setSelectionRange?.(caretAt(selectionStart), caretAt(selectionEnd), selectionDirection);
      return true;
    }
    positionCalculatorNearTarget(input, calculatorPanel = this.document.querySelector?.('.calculator'), preserveScreenPosition = false) {
      if (!input || !calculatorPanel?.open || !calculatorPanel.classList?.contains?.('calculator-contextual-float')) return false;
      let inputRect = input.getBoundingClientRect?.();
      if (!inputRect) return false;
      const documentElement = this.document.documentElement || {};
      const visualViewport = root.visualViewport;
      const viewportLeft = Number(visualViewport?.offsetLeft || 0);
      const viewportTop = Number(visualViewport?.offsetTop || 0);
      const viewportWidth = Number(visualViewport?.width || root.innerWidth || documentElement.clientWidth || 0);
      const viewportHeight = Number(visualViewport?.height || root.innerHeight || documentElement.clientHeight || 0);
      if (!(viewportWidth > 0 && viewportHeight > 0)) return false;
      const viewportRight = viewportLeft + viewportWidth;
      const viewportBottom = viewportTop + viewportHeight;
      const edge = 8;
      const gap = 8;
      // Keep the entire three-column worksheet interactive while the keypad
      // is open on a short, wide screen. Use measured space, including insets.
      const form = input.closest?.('td[data-column-key="あなたの記入"]')?.closest?.('#question-form');
      const box = form?.getBoundingClientRect?.();
      const beside = calculatorPanel.dataset?.placement === 'beside';
      if (box && box.width >= 528 && viewportHeight <= 480 && viewportWidth > viewportHeight &&
          box.left >= viewportLeft && box.right <= viewportRight - edge && root.CSS?.supports?.('selector(:has(*))')) {
        const width = 232, left = Math.floor(box.right - width), top = viewportTop + edge;
        const maxHeight = Math.max(0, Math.min(380, viewportHeight - edge * 2));
        calculatorPanel.dataset.placement = 'beside';
        calculatorPanel.classList.remove('calculator-placement-above');
        Object.assign(calculatorPanel.style, { width:width+'px', left:left+'px', top:top+'px', maxHeight:maxHeight+'px' });
        this.calculatorPlacement = { input, viewportWidth, beside:true };
        if (!beside) input.scrollIntoView?.({ block:'nearest', inline:'nearest', behavior:'instant' });
        return { placement:'beside', left, top, width, maxHeight };
      }
      if (beside) {
        delete calculatorPanel.dataset.placement;
        inputRect = input.getBoundingClientRect();
        preserveScreenPosition = false;
      }
      const width = Math.max(0, Math.min(420, viewportWidth - edge * 2));
      // A second resize can arrive after the worksheet has reflowed. Restoring
      // the full keypad height then would cover the cells. Measure the space
      // around the selected amount again, without changing calculator state.
      const previousRect = !form && preserveScreenPosition && this.calculatorPlacement?.input === input &&
        this.calculatorPlacement.viewportWidth === viewportWidth &&
        Number.isFinite(parseFloat(calculatorPanel.style.left)) && Number.isFinite(parseFloat(calculatorPanel.style.top))
        ? calculatorPanel.getBoundingClientRect?.() : null;
      calculatorPanel.style.width = `${width}px`;
      if (previousRect) {
        // Height changes include both scrolling browser toolbars and keyboards.
        // Keep screen coordinates without guessing the cause; clamp to the new visible area.
        const maxHeight = Math.max(0, Math.min(380, viewportHeight - edge * 2));
        calculatorPanel.style.maxHeight = `${maxHeight}px`;
        const height = calculatorPanel.getBoundingClientRect().height;
        const left = Math.max(viewportLeft + edge, Math.min(previousRect.left, viewportRight - width - edge));
        const top = Math.max(viewportTop + edge, Math.min(previousRect.top, viewportBottom - height - edge));
        calculatorPanel.style.left = `${Math.round(parseFloat(calculatorPanel.style.left) + left - previousRect.left)}px`;
        calculatorPanel.style.top = `${Math.round(parseFloat(calculatorPanel.style.top) + top - previousRect.top)}px`;
        this.calculatorPlacement = { input, viewportWidth };
        return { placement:calculatorPanel.dataset?.placement, left, top, width, maxHeight };
      }
      calculatorPanel.style.maxHeight = '380px';
      let panelRect = calculatorPanel.getBoundingClientRect?.() || { height:0 };
      const naturalHeight = Math.max(0, Number(panelRect.height) || 0);
      // A compact worksheet can have account fields above the selected amount.
      // After rotation, leave the entire visible group tappable when it fits.
      // Long tables and tight keyboard viewports still anchor to the selection.
      let anchorTop = inputRect.top, anchorBottom = inputRect.bottom;
      if (form) {
        const fields = input.closest?.('.table-question-wrap')?.querySelectorAll('.table-input') || [];
        const bounds = () => {
          const rows = Array.from(fields, field => field.getBoundingClientRect()).filter(r => r.height > 0);
          return [Math.min(...rows.map(r => r.top)), Math.max(...rows.map(r => r.bottom))];
        };
        const minimumPanel = 120;
        let [first, last] = bounds();
        const rotated = this.calculatorPlacement?.input === input && this.calculatorPlacement.viewportWidth !== viewportWidth;
        if (rotated && last - first + 2 * edge + gap + minimumPanel <= viewportHeight &&
            (first < viewportTop || last > viewportBottom) && typeof root.scrollBy === 'function') {
          // The browser can keep the old scroll offset after leaving side-by-side mode.
          const delta = first < viewportTop ? first - viewportTop - edge : last - viewportBottom + edge;
          root.scrollBy({ top:delta, behavior:'instant' });
          [first, last] = bounds();
          inputRect = input.getBoundingClientRect();
          anchorTop = inputRect.top;
          anchorBottom = inputRect.bottom;
        }
        const room = Math.max(first - viewportTop, viewportBottom - last) - gap - edge;
        if (first >= viewportTop && last <= viewportBottom && first <= anchorTop && last >= anchorBottom &&
            room >= minimumPanel) {
          anchorTop = first;
          anchorBottom = last;
        }
      }
      const availableBelow = Math.max(0, viewportBottom - anchorBottom - gap - edge);
      const availableAbove = Math.max(0, anchorTop - viewportTop - gap - edge);
      const requiredHeight = Math.min(naturalHeight || 280, 280);
      const placeBelow = availableBelow >= requiredHeight || availableBelow >= availableAbove;
      const available = placeBelow ? availableBelow : availableAbove;
      const visibleHeight = Math.max(0, viewportHeight - edge * 2);
      const maxHeight = Math.max(0, Math.min(380, visibleHeight, available || visibleHeight));
      calculatorPanel.style.maxHeight = `${maxHeight}px`;
      panelRect = calculatorPanel.getBoundingClientRect?.() || { height:maxHeight };
      const height = Math.max(0, Number(panelRect.height) || 0);
      const minLeft = viewportLeft + edge;
      const maxLeft = Math.max(minLeft, viewportRight - width - edge);
      const left = Math.max(minLeft, Math.min(inputRect.right - width, maxLeft));
      const top = placeBelow
        ? anchorBottom + gap
        : anchorTop - gap - height;
      calculatorPanel.style.left = `${Math.round(left)}px`;
      calculatorPanel.style.top = `${Math.round(top)}px`;
      const anchoredRect = calculatorPanel.getBoundingClientRect?.();
      let anchoredTop = top;
      if (anchoredRect) {
        const expectedEdge = placeBelow ? anchorBottom + gap : anchorTop - gap;
        const actualEdge = placeBelow ? anchoredRect.top : anchoredRect.bottom;
        const correction = expectedEdge - actualEdge;
        if (Number.isFinite(correction) && Math.abs(correction) > .5) {
          anchoredTop = top + correction;
          calculatorPanel.style.top = `${Math.round(anchoredTop)}px`;
        }
      }
      // Rotation can leave the selected field outside the visual viewport.
      // Keep its calculation/selection, but constrain the rendered panel itself.
      const placedRect = calculatorPanel.getBoundingClientRect?.();
      if (placedRect) {
        const visibleTop = Math.max(viewportTop + edge,
          Math.min(placedRect.top, viewportBottom - placedRect.height - edge));
        anchoredTop += visibleTop - placedRect.top;
        calculatorPanel.style.top = `${Math.round(anchoredTop)}px`;
      }
      calculatorPanel.classList?.toggle?.('calculator-placement-above', !placeBelow);
      if (calculatorPanel.dataset) calculatorPanel.dataset.placement = placeBelow ? 'below' : 'above';
      this.calculatorPlacement = { input, viewportWidth };
      return { placement: placeBelow ? 'below' : 'above', left, top:anchoredTop, width, maxHeight };
    }
    selectCalculatorTarget(input) {
      this.document.querySelectorAll('.amount-input').forEach(field => field.classList.toggle('calculator-selected', field === input));
      this.calculatorTarget = input;
      const calculatorPanel = this.document.querySelector('.calculator');
      if (input.readOnly && calculatorPanel) {
        this.document.getElementById('question-form')?.classList?.add?.('calculator-workspace-active');
        calculatorPanel.classList?.add?.('calculator-contextual-float');
        calculatorPanel.open = true;
        const revealTarget = () => {
          if (this.calculatorTarget !== input) return;
          if (this.document.body?.contains && !this.document.body.contains(input)) return;
          const horizontalScrollers = [...new Set([
            input.closest?.('.journal-grid-scroll'),
            input.closest?.('.correction-entry'),
            input.closest?.('.table-question-wrap')
          ].filter(element => element && element.scrollWidth > element.clientWidth + 1))];
          for (const horizontalScroller of horizontalScrollers) {
            const targetRect = input.getBoundingClientRect?.();
            const scrollerRect = horizontalScroller.getBoundingClientRect?.();
            if (!targetRect || !scrollerRect) continue;
            const documentElement = this.document.documentElement || {};
            const visualViewport = root.visualViewport;
            const viewportLeft = Number(visualViewport?.offsetLeft || 0);
            const viewportWidth = Number(visualViewport?.width || root.innerWidth || documentElement.clientWidth || 0);
            const viewportRight = viewportLeft + viewportWidth;
            const visibleLeft = Math.max(scrollerRect.left, viewportLeft);
            const visibleRight = Math.min(scrollerRect.right, viewportRight);
            if (targetRect.left < visibleLeft) horizontalScroller.scrollLeft -= visibleLeft - targetRect.left;
            else if (targetRect.right > visibleRight) horizontalScroller.scrollLeft += targetRect.right - visibleRight;
          }
          const inputRect = input.getBoundingClientRect?.();
          const documentElement = this.document.documentElement || {};
          const visualViewport = root.visualViewport;
          const viewportTop = Number(visualViewport?.offsetTop || 0);
          const viewportHeight = Number(visualViewport?.height || root.innerHeight || documentElement.clientHeight || 0);
          if (inputRect && viewportHeight > 0) {
            const workTop = viewportTop + viewportHeight * .3;
            const currentScrollY = Number(root.scrollY || root.pageYOffset || 0), currentScrollX = Number(root.scrollX || root.pageXOffset || 0);
            const targetScrollY = Math.max(0, currentScrollY + inputRect.top - workTop);
            if (typeof root.scrollTo === 'function') {
              try { root.scrollTo(currentScrollX, targetScrollY); }
              catch (_error) { root.scrollTo({ top:targetScrollY, left:currentScrollX, behavior:'auto' }); }
            } else if (typeof root.scrollBy === 'function') {
              const delta = inputRect.top - workTop;
              try { root.scrollBy(0, delta); }
              catch (_error) { root.scrollBy({ top:delta, left:0, behavior:'auto' }); }
            } else input.scrollIntoView?.({ block:'nearest', inline:'nearest', behavior:'auto' });
          } else if (typeof root.scrollTo !== 'function' && typeof root.scrollBy !== 'function') {
            input.scrollIntoView?.({ block:'nearest', inline:'nearest', behavior:'auto' });
          }
          const position = () => this.calculatorTarget === input
            ? this.positionCalculatorNearTarget(input, calculatorPanel)
            : false;
          if (typeof root.requestAnimationFrame === 'function') {
            root.requestAnimationFrame(() => root.requestAnimationFrame(position));
          } else position();
        };
        if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(revealTarget); else revealTarget();
      }
      const currentAmount = normalizeNumber(input.value).replace(/,/g, '');
      this.clearCalculator();
      const pattern = input.dataset?.signedAmount === 'true' ? /^-?\d+(?:\.\d+)?$/ : /^\d+(?:\.\d+)?$/;
      if (pattern.test(currentAmount)) this.expression = String(Number(currentAmount));
      this.updateCalculatorDisplay();
      const target = this.document.getElementById('calculator-target');
      target.textContent = currentAmount
        ? `${input.getAttribute('aria-label')}の現在値を修正できます`
        : `${input.getAttribute('aria-label')}へ入力します`;
    }
    formatCalculatorExpression(expression) {
      return String(expression).replace(/\d+(?:\.\d*)?/g, numberText => {
        const [integer, decimal] = numberText.split('.');
        const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return decimal === undefined ? formatted : `${formatted}.${decimal}`;
      });
    }
    updateCalculatorDisplay() {
      this.document.getElementById('calculator-display').value = this.formatCalculatorExpression(this.expression) || '0';
      const active=this.calculator?.operator || '', indicator=this.document.getElementById('calculator-operator');
      if (indicator) indicator.textContent=active;
      this.document.querySelectorAll?.('[data-action="calc"][data-calc]').forEach(button=>{
        const operator=['＋','−','×','÷'].includes(button.dataset.calc), selected=operator&&button.dataset.calc===active;
        button.classList.toggle('calculator-operator-active',selected);
        if(operator)button.setAttribute('aria-pressed',String(selected));
      });
    }
    insertCalculatorResult(shouldCalculate) {
      const selectedTarget = this.document.querySelector?.('.amount-input.calculator-selected');
      const target = this.document.body.contains(this.calculatorTarget) ? this.calculatorTarget : selectedTarget;
      if (!target || target.disabled || !this.document.body.contains(target)) { this.document.getElementById('calculator-target').textContent = '先に金額欄を選んでください'; return; }
      this.calculatorTarget = target;
      if (shouldCalculate) { try { this.expression = String(root.SafeCalculator.evaluate(this.expression)); } catch (_) { this.expression = 'エラー'; } }
      const amount = Number(this.expression);
      if (!Number.isFinite(amount) || (amount < 0 && target.dataset?.signedAmount !== 'true')) { this.document.getElementById('calculator-target').textContent = '0以上の計算結果を確認してください'; this.updateCalculatorDisplay(); return; }
      target.value = String(Math.round(amount)); this.formatAmount(target); this.saveDraft(false);
      this.updateCalculatorDisplay();
      this.document.getElementById('calculator-target').textContent = `${target.getAttribute('aria-label')}へ${target.value}円を入力しました`;
    }
    calcKey(key) {
      if (key === 'AC') this.clearCalculator();
      else if (key === 'C') { this.expression = '0'; this.calculator.waitingForOperand = false; }
      else if (key === '＝') this.calculateEquals();
      else if (['＋', '−', '×', '÷'].includes(key)) this.setOperator(key);
      else this.inputCalculatorDigit(key);
      this.updateCalculatorDisplay();
    }
    clearCalculator() {
      this.expression = '0'; this.calculator = { accumulator: null, operator: null, waitingForOperand: false, lastOperator: null, lastOperand: null };
    }
    resetCalculator() {
      this.clearCalculator();
      if (this.calculatorPositionFrame !== null && typeof root.cancelAnimationFrame === 'function') root.cancelAnimationFrame(this.calculatorPositionFrame);
      this.calculatorPositionFrame=null;
      this.calculatorPlacement=null;
      this.calculatorTarget=null;
      this.updateCalculatorDisplay();
      this.document.querySelectorAll?.('.amount-input.calculator-selected')?.forEach?.(field=>field.classList?.remove?.('calculator-selected'));
      const target=this.document.getElementById('calculator-target'); if(target)target.textContent='金額欄を選ぶと、現在の数字を計算機で修正できます';
      this.document.getElementById('question-form')?.classList?.remove?.('calculator-workspace-active');
      const calculatorPanel=this.document.querySelector?.('.calculator');
      if(calculatorPanel){
        calculatorPanel.open=false;
        calculatorPanel.classList?.remove?.('calculator-contextual-float');
        calculatorPanel.classList?.remove?.('calculator-placement-above');
        calculatorPanel.style?.removeProperty?.('left');
        calculatorPanel.style?.removeProperty?.('top');
        calculatorPanel.style?.removeProperty?.('width');
        calculatorPanel.style?.removeProperty?.('max-height');
        if (calculatorPanel.dataset) delete calculatorPanel.dataset.placement;
      }
    }
    inputCalculatorDigit(key) {
      if (this.expression === 'エラー' || this.calculator.waitingForOperand) { this.expression = '0'; this.calculator.waitingForOperand = false; }
      if (key === '.') { if (!this.expression.includes('.')) this.expression += '.'; return; }
      const next = this.expression === '0' ? key.replace(/^0+(?=\d)/, '') : this.expression + key;
      if (next.replace(/[-.]/g, '').length <= 12) this.expression = next || '0';
    }
    operate(left, operator, right) {
      return root.SafeCalculator.evaluate(`${left}${operator}${right}`);
    }
    setOperator(operator) {
      const value = Number(this.expression);
      if (!Number.isFinite(value)) return this.clearCalculator();
      if (this.calculator.operator && !this.calculator.waitingForOperand) this.calculator.accumulator = this.operate(this.calculator.accumulator, this.calculator.operator, value);
      else if (this.calculator.accumulator === null) this.calculator.accumulator = value;
      this.expression = String(this.calculator.accumulator); this.calculator.operator = operator; this.calculator.waitingForOperand = true;
      this.calculator.lastOperator = null; this.calculator.lastOperand = null;
    }
    calculateEquals() {
      let operator = this.calculator.operator; let operand = Number(this.expression); const repeating = !operator && this.calculator.lastOperator;
      if (repeating) { operator = this.calculator.lastOperator; operand = this.calculator.lastOperand; }
      if (!operator || this.calculator.accumulator === null) return;
      if (this.calculator.waitingForOperand && !repeating) operand = this.calculator.accumulator;
      try {
        const result = this.operate(this.calculator.accumulator, operator, operand);
        this.expression = String(result); this.calculator.accumulator = result; this.calculator.lastOperator = operator; this.calculator.lastOperand = operand; this.calculator.operator = null; this.calculator.waitingForOperand = true;
      } catch (_) { this.expression = 'エラー'; this.calculator.accumulator = null; this.calculator.operator = null; }
    }
    showGameOver() {
      // HP 0 is a recovery state, not a dismissible notification: move the
      // learner to the unresolved-document queue before presenting guidance.
      this.model.state.mode = 'review';
      this.model.save();
      this.renderModes();
      this.view.show('view-review');
      this.document.getElementById('question-filters').hidden = true;
      const dialog = this.document.getElementById('game-over-dialog');
      if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    }
    restartAfterGameOver(review) {
      const dialog = this.document.getElementById('game-over-dialog'); dialog.close?.(); dialog.removeAttribute('open');
      this.rpg.resetCompanyHP(); this.view.updateRpg(this.rpg); this.renderModes();
      if (review) { this.showMode('review'); return; }
      if (this.model.state.mode === 'exam') this.examScores = [];
      const first = this.modeIds()[0];
      if (first) this.start(first); else this.showMode(this.model.state.mode);
    }
  }
  root.AppController = Controller;
}(window));
