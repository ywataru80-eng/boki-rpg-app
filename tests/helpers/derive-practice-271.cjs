'use strict';
// Independent solver for the original FY2026 prompts in the #259 scope.
// Templates match every non-numeric character. A monetary field (¥) excludes
// 円. A useful-life field (#) excludes 年. Neither stores a monetary answer.
const assert = require('node:assert/strict');
const rules = new Map();
const yen = '([1-9][0-9]{0,2}(?:,[0-9]{3})*)';
const years = '([1-9][0-9]*)';
function register(ids, template, solve) {
  const pattern = new RegExp('^' + template.replaceAll('¥', yen).replaceAll('#', years) + '$', 'u');
  for (const id of ids.split(' ')) {
    assert(!rules.has(id));
    rules.set(id, {pattern, solve});
  }
}
function positive(n) {
  assert(Number.isSafeInteger(n) && n > 0, 'expected positive safe integer');
  return n;
}
const sum = ns => positive(ns.reduce((a,b) => a + positive(b), 0));
const line = ([account, amount]) => ({account, amount:positive(amount)});
function entry(debits, credits) {
  const debit = debits.map(line);
  const credit = credits.map(line);
  assert.equal(sum(debit.map(l => l.amount)), sum(credit.map(l => l.amount)));
  return {debit, credit};
}
const pair = (d, c) => n => entry([[d,n]], [[c,n]]);
const split = (first, second, offset) => (a, b, stated) => {
  const total = sum([a,b]);
  if (stated !== undefined) assert.equal(stated, total, 'inconsistent stated total');
  return entry([[first,a],[second,b]], [[offset,total]]);
};
const defer = (d,c) => (paid, future) => {
  assert(future <= paid, 'deferred portion cannot exceed original');
  return pair(d,c)(future);
};

const changePayable = pair('買掛金','電子記録債務');
const changeReceivable = pair('電子記録債権','売掛金');
for (const [id, trader] of [['J012','若葉物産'],['J062','北斗物産']]) {
  register(id, trader+'に対する買掛金¥円について、取引先との合意に基づき電子記録債務の発生記録を行った。', changePayable);
}
for (const [id, trader] of [['J013','みなと商店'],['J063','港南商店']]) {
  register(id, trader+'に対する売掛金¥円について、取引先との合意に基づき電子記録債権の発生記録を行った。', changeReceivable);
}
register('J112','東雲物産への買掛金¥円について、双方の合意に基づき電子記録債務へ切り替える発生記録を行った。', changePayable);
register('J113','桜井商店への売掛金¥円について、双方の合意に基づき電子記録債権へ切り替える発生記録を行った。', changeReceivable);

const shortage = pair('現金過不足','現金');
register('J017 J067','現金実査額が帳簿残高より¥円少なかった。原因は調査中である。', shortage);
register('J117','営業終了後の現金実査で、実際有高が帳簿残高より¥円少なかった。原因はまだ判明していない。', shortage);
const resolveShortage = pair('通信費','現金過不足');
register('J018 J068','現金不足額のうち¥円は通信費の記帳漏れと判明した。現金過不足で処理済みである。', resolveShortage);
register('J118','借方で仮処理していた現金過不足のうち¥円が、通信費の記帳漏れであると判明した。', resolveShortage);

const advance = pair('小口現金','当座預金');
register('J019 J069','小口現金係へ定額資金として¥円の小切手を振り出して前渡しした。', advance);
register('J119','小口現金を定額資金前渡法で運用するため、当座預金口座の小切手¥円を振り出し、小口現金係へ前渡しした。', advance);
function replenish(fare, communication, supplies, cheque) {
  const total = sum([fare, communication, supplies]);
  if (cheque !== undefined) assert.equal(cheque, total, 'cheque must match outlay');
  return entry([['旅費交通費',fare],['通信費',communication],['消耗品費',supplies]], [['当座預金',total]]);
}
const report = '小口現金係から、交通費¥円、通信費¥円、消耗品費¥円の報告を受け、直ちに同額の小切手を振り出して補給した。';
register('J020',report, replenish);
register('J070','月末に'+report, replenish);
register('J120','小口現金係から交通費¥円、通信費¥円、消耗品費¥円の月末報告を受けた。直ちに支出合計¥円の小切手を振り出して補給した。', replenish);

const equipment = pair('備品','未払金');
register('J021 J071','業務用パソコン¥円を購入し、代金は翌月払いとした。', equipment);
register('J121','管理部で長期使用する業務用複合機¥円を購入し、代金は翌月払いとした。', equipment);
const settleAdvance = split('旅費交通費','現金','仮払金');
register('J024 J074','高橋が出張から戻り、旅費¥円の領収書と、未使用の現金¥円を返却した。概算額は仮払金で処理済みである。', settleAdvance);
register('J124','出張精算で旅費¥円が確定し、高橋から未使用現金¥円の返却を受けた。前渡しした仮払金は¥円である。', settleAdvance);

const borrow = pair('普通預金','借入金');
register('J026 J076','銀行から¥円を借り入れ、全額が普通預金へ入金された。', borrow);
register('J126','運転資金として銀行から¥円を借り入れ、借入金全額が普通預金口座へ入金された。', borrow);
const repay = split('借入金','支払利息','普通預金');
register('J027 J077','借入金元本¥円と利息¥円を普通預金から支払った。', repay);
register('J127','借入金の元本¥円と当期利息¥円を、普通預金から同時に支払った。', repay);

register('J031 J081','店舗に係る固定資産税¥円を、納付書により現金で納付した。', pair('租税公課','現金'));
register('J032 J082','契約書に貼付する収入印紙¥円を現金で購入し、直ちに使用した。', pair('租税公課','現金'));
register('J034 J084','貸付金の利息¥円が普通預金口座へ入金された。', pair('普通預金','受取利息'));
register('J036 J086','商品¥円を販売し、代金として他店発行の商品券を受け取った。', pair('受取商品券','売上'));
register('J037 J087','倉庫の賃貸借契約に伴い、返還される敷金¥円を普通預金から支払った。', pair('差入保証金','普通預金'));
register('J038 J088','消耗品費¥円の現金支払いを、誤って通信費として記帳していた。訂正仕訳を行う。', pair('消耗品費','通信費'));
register('J039 J089','買掛金¥円の普通預金による支払いを、借方・貸方とも¥円と記帳していた。差額を訂正する。',
  (actual, posted) => pair('買掛金','普通預金')(positive(actual - posted)));

register('J041 J091','当期中に保険料¥円を支払い、全額を「保険料」として処理していた。決算整理により、このうち次期分¥円を繰り延べる。', defer('前払保険料','保険料'));
register('J042 J092','決算日に、当期分の借入金利息¥円が未払いであることが判明した。', pair('支払利息','未払利息'));
register('J093','当期中に家賃¥円を受け取り、全額を「受取家賃」として処理していた。決算整理により、このうち次期分¥円を繰り延べる。', defer('受取家賃','前受家賃'));
register('J044 J094','貸付金について、当期分の利息¥円が決算日現在未収である。', pair('未収利息','受取利息'));
register('J047 J097','備品（取得原価¥円、残存価額ゼロ、耐用年数#年）を期首から使用している。定額法・間接法で決算整理を行う。',
  (cost, life) => {
    assert.equal(cost % life, 0, 'fractional yen requires explicit rounding rule');
    // Use the aggregate credit name available in these journal menus.
    // The blind version used its equipment-specific subaccount.
    return pair('減価償却費','減価償却累計額')(cost / life);
  });
register('J048 J098','期首商品棚卸高¥円、期末商品棚卸高¥円である。仕入勘定で売上原価を算定するため、期首商品と期末商品について必要な決算整理仕訳をまとめて入力しなさい。',
  (open, close) => entry([['仕入',open],['繰越商品',close]], [['繰越商品',open],['仕入',close]]));
register('J049 J099','決算日に、仮払消費税¥円と仮受消費税¥円を相殺し、未払額を計上する。税抜方式による。',
  (input, output) => entry([['仮受消費税',output]], [['仮払消費税',input],['未払消費税',positive(output-input)]]));
register('J051','株主総会で、繰越利益剰余金から現金配当¥円を行うことを決議した。利益準備金は法定限度額に達しており、追加積立は不要である。決議時の仕訳を行いなさい。', pair('繰越利益剰余金','未払配当金'));
register('J148','商品¥円を売り上げ、得意先振出の約束手形を受け取った。', pair('受取手形','売上'));
register('J149','商品¥円を仕入れ、代金として約束手形を振り出した。', pair('仕入','支払手形'));
register('J150','受取手形¥円が満期となり当座預金に取り立てられた。また、支払手形¥円が満期となり当座預金から支払われた。',
  (collected, paid) => entry([['当座預金',collected],['支払手形',paid]], [['受取手形',collected],['当座預金',paid]]));
assert.equal(rules.size, 61);
module.exports = function derive(id, question) {
  const rule = rules.get(id);
  assert(rule, 'out-of-scope id ' + id);
  assert.equal(typeof question, 'string');
  const m = rule.pattern.exec(question);
  assert(m && m[0] === question, 'unrecognized facts for ' + id);
  return rule.solve(...m.slice(1).map(s => positive(Number(s.replaceAll(',', '')))));
};
