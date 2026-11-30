(function (root) {
  'use strict';
  const ROLES = [
    { level:30, name:'決算責任者', skills:['決算整理','財務諸表'] },
    { level:20, name:'月次決算担当', skills:['帳簿','決算整理'] },
    { level:10, name:'経理主任', skills:['仕訳'] },
    { level:5, name:'経理担当', skills:['仕訳'] },
    { level:1, name:'経理見習い', skills:[] }
  ];
  const validMastery = value => value && typeof value==='object' && !Array.isArray(value) && Object.values(value).every(item=>item && typeof item==='object' && !Array.isArray(item) && Number.isFinite(item.earned) && item.earned>=0 && Number.isFinite(item.possible) && item.possible>=item.earned);
  const levelForXP = xp => Math.min(30,Math.floor(Math.sqrt(xp/15))+1);
  const validAnnualGrowth = (value,xp) => value && typeof value==='object' && !Array.isArray(value) && Object.keys(value).length===3 && value.schemaVersion===1 && ROLES.some(role=>role.level===value.earnedRoleLevel) && value.earnedRoleLevel<=levelForXP(xp) && validMastery(value.fy2027Mastery);
  class RPGModel {
    static rewardKeyAllowed(key,year) {
      // Exam-only IDs are reserved even when a caller bypasses the question
      // entry point and constructs a bonus key directly.
      return typeof key === 'string' && !key.split(':').some(id => root.CurriculumRegistry?.isExamOnly?.(id) || (id.startsWith('FY27-') && root.CurriculumRegistry?.isExamOnlyInYear?.('FY2027',id)) || root.CurriculumRegistry?.isExamOnlyInYear?.(year,id));
    }
    static validateBackupState(value) {
      const plain = item => item && typeof item === 'object' && !Array.isArray(item);
      const nonnegativeInteger = item => Number.isSafeInteger(item) && item >= 0;
      if (!plain(value) || !nonnegativeInteger(value.xp) || !Array.isArray(value.rewardedIds) || value.rewardedIds.some(id => !RPGModel.rewardKeyAllowed(id)) || !plain(value.mastery)) return false;
      if (Object.values(value.mastery).some(item => !plain(item) || !Number.isFinite(item.earned) || item.earned < 0 || !Number.isFinite(item.possible) || item.possible < item.earned)) return false;
      if (!Number.isFinite(value.companyHP) || value.companyHP < 0 || value.companyHP > 100 || !Number.isFinite(value.totalTransactionAmount)) return false;
      if (Object.hasOwn(value,'annualGrowth') && !validAnnualGrowth(value.annualGrowth,value.xp)) return false;
      if (value.confidenceOutcomes !== undefined) {
        if (!plain(value.confidenceOutcomes)) return false;
        for (const key of ['sureCorrect', 'sureWrong', 'unsureCorrect', 'unsureWrong']) if (!nonnegativeInteger(value.confidenceOutcomes[key])) return false;
      }
      return true;
    }
    constructor(storage, key = 'boki-rpg-character-v1', year = 'FY2026') {
      this.storage = storage; this.key = key; this.year = year;
      this.state = { xp: 0, rewardedIds: [], mastery: {}, companyHP: 100, totalTransactionAmount: 0, confidenceOutcomes: { sureCorrect:0, sureWrong:0, unsureCorrect:0, unsureWrong:0 } };
      this.storageWriteBlocked = false;
      this.load();
    }
    load() {
      try {
        const saved = JSON.parse(this.storage?.getItem?.(this.key));
        if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;
        if (Object.hasOwn(saved,'annualGrowth') && !validAnnualGrowth(saved.annualGrowth,saved.xp)) { this.storageWriteBlocked=true; return; }
        if (Array.isArray(saved.rewardedIds) && saved.rewardedIds.some(id => typeof id === 'string' && !RPGModel.rewardKeyAllowed(id))) { this.storageWriteBlocked = true; return; }
        this.state = {
          xp: Number.isSafeInteger(saved.xp) && saved.xp >= 0 ? saved.xp : 0,
          rewardedIds: Array.isArray(saved.rewardedIds) ? [...new Set(saved.rewardedIds.filter(id => typeof id === 'string'))] : [],
          mastery: saved.mastery && typeof saved.mastery === 'object' && !Array.isArray(saved.mastery)
            ? Object.fromEntries(Object.entries(saved.mastery).filter(([, value]) => value &&
              Number.isFinite(value.earned) && value.earned >= 0 && Number.isFinite(value.possible) && value.possible >= value.earned)) : {},
          companyHP: Number.isFinite(saved.companyHP) ? Math.max(0, Math.min(100, saved.companyHP)) : 100,
          totalTransactionAmount: Number.isFinite(saved.totalTransactionAmount) ? saved.totalTransactionAmount : 0,
          confidenceOutcomes: this.validConfidenceOutcomes(saved.confidenceOutcomes),
          ...(Object.hasOwn(saved,'annualGrowth')?{annualGrowth:JSON.parse(JSON.stringify(saved.annualGrowth))}:{})
        };
      } catch (_) { /* An unavailable/corrupt store starts a clean character. */ }
    }
    validConfidenceOutcomes(value) {
      const clean = { sureCorrect:0, sureWrong:0, unsureCorrect:0, unsureWrong:0 };
      if (!value || typeof value !== 'object' || Array.isArray(value)) return clean;
      Object.keys(clean).forEach(key => { if (Number.isSafeInteger(value[key]) && value[key] >= 0) clean[key] = value[key]; });
      return clean;
    }
    save() {
      if (this.storageWriteBlocked || !RPGModel.validateBackupState(this.state)) return false;
      // Once an annual career exists, keep the highest earned role as durable
      // achievement evidence. Ordinary FY2026-only saves retain their old shape.
      const previous=this.state.annualGrowth;
      if (this.year==='FY2027' || previous) {
        this.ensureAnnualGrowth();
        this.state.annualGrowth={...this.state.annualGrowth,earnedRoleLevel:this.earnedRoleLevel()};
      }
      try { if(this.storage?.setItem?.(this.key, JSON.stringify(this.state))!==false) return true; } catch (_) {}
      if(previous) this.state.annualGrowth=previous; else delete this.state.annualGrowth;
      return false;
    }
    get unlockedTools() {
      const tools = ['標準電卓'];
      if (this.level >= 5) tools.push('税込・税抜クイック計算');
      if (this.level >= 10) tools.push('過去ログ分析');
      if (this.level >= 20) tools.push('月次決算の特別案件');
      if (this.level >= 30) tools.push('年度決算の特別案件');
      return tools;
    }
    // Lv.30 requires 12,615 XP: less than the XP available from completing the
    // authored curriculum, while still requiring broad mastery for promotion.
    get level() { return levelForXP(this.state.xp); }
    static skillForQuestion(question) {
      if (!question || typeof question.type !== 'string') return null;
      if (question.type === 'journal') return '仕訳';
      if (['ledger','trial_balance','correction'].includes(question.type)) return '帳簿';
      if (question.type === 'worksheet') return '決算整理';
      if (['financial_statement','comprehensive'].includes(question.type)) return '財務諸表';
      return null;
    }
    masteryForYear(year) { return year==='FY2027' ? this.state.annualGrowth?.fy2027Mastery || {} : this.state.mastery; }
    skillMastery(skill,year=this.year) {
      const aggregate = this.masteryForYear(year)[`@skill:${skill}`];
      return aggregate?.possible ? aggregate.earned / aggregate.possible : 0;
    }
    unlocked(role,year=this.year) { return this.level >= role.level && role.skills.every(skill => this.skillMastery(skill,year) >= .7); }
    qualifiedRoleLevel(year) { return ROLES.find(role=>this.unlocked(role,year))?.level || 1; }
    ensureAnnualGrowth() {
      if (!this.state.annualGrowth) this.state.annualGrowth={schemaVersion:1,earnedRoleLevel:this.qualifiedRoleLevel('FY2026'),fy2027Mastery:{}};
    }
    earnedRoleLevel() {
      if(this.year!=='FY2027'&&!this.state.annualGrowth) return this.qualifiedRoleLevel('FY2026');
      return Math.max(this.state.annualGrowth?.earnedRoleLevel || 1,this.qualifiedRoleLevel('FY2026'),this.qualifiedRoleLevel('FY2027'));
    }
    get role() { return ROLES.find(role=>role.level===this.earnedRoleLevel())?.name || '経理見習い'; }
    examOnly(question) {
      const r=root.CurriculumRegistry;
      return Boolean(r?.isExamOnly?.(question?.id) || (typeof question?.id==='string' && question.id.startsWith('FY27-') && r?.isExamOnlyInYear?.('FY2027',question.id)) || r?.isExamOnlyInYear?.(this.year,question?.id) || r?.navigationFor?.(question)?.usage==='exam-only-draft');
    }
    hasReward(key) {
      const identity=root.CurriculumRegistry?.rewardKeyIdentity || (value=>value);
      return this.state.rewardedIds.some(old=>identity(old)===identity(key));
    }
    reward(question, score, multiplier = 1) {
      if (this.storageWriteBlocked || this.examOnly(question)) return false;
      if (!question || typeof question.id !== 'string' || !Number.isFinite(question.difficulty) || question.difficulty < 0 || this.hasReward(question.id)) return false;
      if (!score || !Number.isFinite(score.ratio) || score.ratio < 0 || score.ratio > 1 || !Number.isFinite(score.earned) || !Number.isFinite(score.possible) || score.earned < 0 || score.possible < score.earned || !Number.isFinite(multiplier) || multiplier < 0) return false;
      this.state.rewardedIds.push(question.id);
      this.state.xp += Math.round(20 * question.difficulty * score.ratio * multiplier);
      this.state.totalTransactionAmount += this.questionAmount(question);
      this.save(); return true;
    }
    rewardEvent(eventKey, xp) {
      if (this.storageWriteBlocked || !RPGModel.rewardKeyAllowed(eventKey,this.year) || !eventKey.startsWith('@event:') || !Number.isSafeInteger(xp) || xp <= 0 || this.hasReward(eventKey)) return 0;
      this.state.rewardedIds.push(eventKey);
      this.state.xp += xp;
      this.save();
      return xp;
    }
    reviewSuccessBonus(question, stage) {
      if (this.examOnly(question)) return 0;
      if (!question || typeof question.id !== 'string' || !Number.isFinite(question.difficulty) || question.difficulty <= 0 || !Number.isSafeInteger(stage) || stage < 0 || stage > 3) return 0;
      const xp = Math.max(1, Math.round(2 * question.difficulty));
      return this.rewardEvent(`@event:review-success:${question.id}:stage:${stage}`, xp);
    }
    weakRecoveryBonus(question) {
      if (this.examOnly(question)) return 0;
      if (!question || typeof question.id !== 'string' || !Number.isFinite(question.difficulty) || question.difficulty <= 0) return 0;
      const xp = Math.max(1, Math.round(4 * question.difficulty));
      return this.rewardEvent(`@event:weak-recovery:${question.id}`, xp);
    }
    recordMastery(question, score) {
      if (this.storageWriteBlocked || this.examOnly(question)) return false;
      if (!question || typeof question.category !== 'string' || !score || !Number.isFinite(score.earned) || !Number.isFinite(score.possible) || score.earned < 0 || score.possible <= 0 || score.possible < score.earned) return false;
      if(this.year==='FY2027') this.ensureAnnualGrowth();
      const ledger=this.masteryForYear(this.year);
      const mastery = ledger[question.category] || { earned: 0, possible: 0 };
      mastery.earned += score.earned; mastery.possible += score.possible;
      ledger[question.category] = mastery;
      const skill = RPGModel.skillForQuestion(question);
      if (skill) {
        const key = `@skill:${skill}`; const aggregate = ledger[key] || { earned:0, possible:0 };
        aggregate.earned += score.earned; aggregate.possible += score.possible; ledger[key] = aggregate;
      }
      this.save(); return true;
    }
    questionAmount(question) {
      if (question.type === 'journal') return (question.answer?.debit || []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      return Object.values(question.answer?.cells || {}).reduce((sum, value) => sum + (Number(value) || 0), 0);
    }
    applyAnswer(correct, confidence = 'unsure') {
      const sure = confidence === 'sure';
      const key = `${sure ? 'sure' : 'unsure'}${correct ? 'Correct' : 'Wrong'}`;
      this.state.confidenceOutcomes[key] += 1;
      // A mistake lowers ledger trust but never blocks learning; correction restores it faster.
      this.state.companyHP = Math.max(0, Math.min(100, this.state.companyHP + (correct ? 10 : -5)));
      this.save();
      return this.state.companyHP;
    }
    resetCompanyHP() { this.state.companyHP = 100; this.save(); }
  }
  root.RPGModel = RPGModel;
  if (typeof module !== 'undefined') module.exports = RPGModel;
}(typeof window !== 'undefined' ? window : globalThis));
