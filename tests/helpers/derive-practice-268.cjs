'use strict';
// No access to question bank, app, answer key or coaching text. Input is limited to prompts and table rows.
const assert=require('node:assert/strict');
function solve({question:q,rows}) {
 const ns=Array.from(q.matchAll(/([0-9,]+)円/g),m=>Number(m[1].replaceAll(',','')));
 const [a,b,c]=ns;
 const line=side=>Object.entries(side).map(([account,amount])=>({account,amount}));
 function journal(d,k,n=1){
   assert.equal(ns.length,n,q);
   const debit=line(d),credit=line(k);
   function total(side){return side.reduce((s,x)=>{assert(Number.isSafeInteger(x.amount)&&x.amount>0,q);return s+x.amount;},0)}
   assert.equal(total(debit),total(credit),q);
   return {debit,credit};
 }
 const single=(d,k)=>journal({[d]:a},{[k]:a});
 if(/小切手を振り出せる口座.*普通預金から.*振り替え/.test(q))return single('当座預金','普通預金');
 if(/掛けで仕入れた.*返品.*未払い.*支払額から差し引く.*三分法.*返品専用の勘定は使わない/.test(q))return single('買掛金','仕入');
 if(/掛けで販売した.*返品.*未回収.*請求額から差し引く.*三分法.*返品専用の勘定は使わない/.test(q))return single('売上','売掛金');
 if(/クレジットカード.*販売.*手数料.*販売時に計上.*残額が後日入金/.test(q)){
   const fee=a*Number(q.match(/(\d+)％/)[1])/100;
   return journal({'クレジット売掛金':a-fee,'支払手数料':fee},{'売上':a});
 }
 if(/商品受領前の内金.*現金で支払った/.test(q))return single('前払金','現金');
 if(/注文を受け.*引渡前の内金.*現金で受け取った/.test(q))return single('現金','前受金');
 if(/取得原価.*減価償却累計額.*備品.*売却.*普通預金.*間接法.*売却日まで/.test(q)){
   const loss=a-b-c;
   assert(loss>0,q);
   return journal({'普通預金':c,'減価償却累計額':b,'固定資産売却損':loss},{'備品':a},3);
 }
 if(/出張.*旅費の概算額.*現金で前渡し/.test(q))return single('仮払金','現金');
 if(/従業員.*負担.*生命保険料.*会社が.*現金で立/.test(q))return single('立替金','現金');
 if(/給与総額.*所得税.*社会保険料.*控除.*普通預金/.test(q))return journal({'給料':a},{'所得税預り金':b,'社会保険料預り金':c,'普通預金':a-b-c},3);
 if(/従業員から預かっていた所得税.*普通預金.*税務署へ納付/.test(q))return single('所得税預り金','普通預金');
 if(/社会保険料.*従業員預り分.*会社負担分.*普通預金から納付.*天引き.*記帳済み.*会社負担分は納付時に初めて計上/.test(q))return journal({'社会保険料預り金':a,'法定福利費':b},{'普通預金':a+b},2);
 if(/取引先へ.*貸し付け.*普通預金から送金/.test(q))return single('貸付金','普通預金');
 if(/租税公課.*収入印紙.*未使用.*翌期へ繰り越す/.test(q))return single('貯蔵品','租税公課');
 if(/決算日前に発送.*受領済み.*掛売上が未記帳/.test(q))return single('売掛金','売上');
 if(/家賃.*受取家賃.*次期分.*繰り延べ/.test(q))return journal({'受取家賃':b},{'前受家賃':b},2);
 if(/売掛金残高.*貸倒れを見積もる.*貸倒引当金.*貸方.*差額補充法/.test(q)){
   const topup=a*Number(q.match(/(\d+)％/)[1])/100-b;
   return journal({'貸倒引当金繰入':topup},{'貸倒引当金':topup},2);
 }
 if(/前期に発生した売掛金.*回収不能.*貸倒引当金残高は十分/.test(q))return single('貸倒引当金','売掛金');
 if(/収益と費用.*損益勘定の貸方残高.*株式会社の当期純利益.*翌期へ繰り越す/.test(q))return single('損益','繰越利益剰余金');
 if(/商品.*販売.*商品代金は掛け.*当店負担の発送運賃.*現金/.test(q))return journal({'売掛金':a,'発送費':b},{'売上':a,'現金':b},2);
 if(/普通預金.*入金.*入金元も目的もまだ確認できていない/.test(q))return single('普通預金','仮受金');
 if(/先入先出法/.test(q)){
   const [o,p,s,e]=rows;
   assert.deepEqual(rows.map(r=>r.description),['前月繰越','仕入','払出（先入先出法）','残高']);
   assert(s.quantity<=o.quantity);
   assert.equal(o.quantity+p.quantity-s.quantity,e.quantity);
   const issued=o.unitPrice*s.quantity,remaining=(o.quantity-s.quantity)*o.unitPrice+p.quantity*p.unitPrice;
   assert.equal(issued+remaining,o.amount+p.amount);
   return {cells:{r3_unitPrice:o.unitPrice,r3_amount:issued,r4_amount:remaining}};
 }
 throw Error('unrecognized '+q);
}
function derive(inputs) {
  assert.equal(Object.keys(inputs).length,48);
  return Object.fromEntries(Object.entries(inputs).map(([id,q])=>[id,solve(q)]));
}
module.exports=derive;
