'use strict';
// Work from the question and the vouchers. Never read reference amounts or rows.
const assert=require('node:assert/strict');
const rows=entries=>entries.map(([account,amount])=>({account,amount}));
const entry=(debit,credit)=>({debit:rows(debit),credit:rows(credit)});
const pair=(a,b,n)=>entry([[a,n]],[[b,n]]);
function derive({question:q,materials}) {
  if(q.includes('必要な訂正仕訳')) {
    const [{recorded,evidence}]=materials;
    const x=recorded.match(/^（借）仕入 ([0-9,]+)／（貸）普通預金 ([0-9,]+)$/u);
    assert(x&&x[1]===x[2]&&evidence==='商品受領前に仕入先へ支払った内金'+x[1]+'円');
    const n=Number(x[1].replaceAll(',',''));
    return {cells:{debitAccount:'前払金',debitAmount:n,creditAccount:'仕入',creditAmount:n}};
  }
  const amounts=Array.from(q.matchAll(/([0-9,]+)円/g),m=>Number(m[1].replaceAll(',','')));
  assert.equal(amounts.length,q.includes('運賃')?2:1);
  assert(amounts.every(n=>Number.isSafeInteger(n)&&n>0));
  const [a,f]=amounts;
  if(/株主から現金.*新株.*全額.*準備金.*ない/.test(q))return pair('現金','資本金',a);
  if(/手許現金.*普通預金口座へ預け入れ/.test(q))return pair('普通預金','現金',a);
  if(/掛けで販売済みの商品代金.*普通預金口座へ振り込まれた/.test(q))return pair('普通預金','売掛金',a);
  if(/掛けで購入済みの商品代金.*普通預金口座から振り込んだ/.test(q))return pair('買掛金','普通預金',a);
  assert(q.includes('三分法')&&q.includes('掛け'));
  if(f) {
    assert(/当店負担の.*運賃.*現金/.test(q));
    if(/仕入れ.*引取運賃/.test(q))return entry([['仕入',a+f]],[['買掛金',a],['現金',f]]);
    assert(/販売.*発送運賃/.test(q));
    return entry([['売掛金',a],['発送費',f]],[['売上',a],['現金',f]]);
  }
  if(q.includes('仕入れ'))return pair('仕入','買掛金',a);
  assert(/販売|納品/.test(q));
  return pair('売掛金','売上',a);
}
module.exports=derive;
