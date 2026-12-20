'use strict';

// Read-only projection of an already authenticated, successfully replayed #259
// snapshot. It never changes the journal, the answers or the admission record.
// The full report is for private review. Log aggregate counts only.
const assert=require('node:assert/strict');
const {hash}=require(process.cwd()+'/scripts/fy2027-cell-audit.cjs');
const {initial}=require(process.cwd()+'/scripts/issue259/evidence.json');
const archive='289ec7fe6bd5a2bb940412a254a07fea87ad71968b4bbd25b77df4cb05ea2fea';
const catalog='e963920605b79c84045602cf6853dad7c8b23f008f4b4ca15824d83f887b9644';

const routes={
  accounting:[0,'原資料から再計算し、勘定・金額・入力欄と誤答拒否を再検証する。'],
  scope:[0,'出題区分と学習範囲の対応を専門講師が確認する。'],
  premise:[1,'処理時点、未計上かどうか、取引条件を明示してから仕訳を再検算する。'],
  disclosure:[1,'解答前に正答を漏らさず、設問の条件が残ることを画面で確かめる。'],
  independence:[1,'隣接する設問と資料の独立性を明示し、二重集計の余地をなくす。'],
  table_scope:[2,'出題区分、資料の読み方、各欄の算式と表示を照合し、専門審査に回す。'],
  explanation:[2,'原資料から計算・勘定の増減・借貸までたどれるか確かめる。'],
  story:[2,'場面と設問の順序、証憑、話者の行動を照合する。'],
  display:[2,'学習者画面で問題固有の勘定・金額と理由が残ることを確認する。'],
  exam:[3,'模試専用の区分を維持し、終了後の解説と設問間の独立性を確認する。'],
  editorial:[3,'設問の一意性と解説を照合し、表示と講師確認の証拠をそろえる。']
};

// Curated against the pinned FY2027 subjects and the editorial observations.
// No issue text, numeric answers or exam material are copied into task prose.
const proposals=new Map();
function suggest(reason,ids,text){
  for(const id of ids.split(' ')){
    assert(!proposals.has(id));
    proposals.set(id,[reason,text]);
  }
}
suggest('explanation','FY27-DB-003 FY27-DB-004','解説の月割計算に続けて、費用の増加と累計額の増加を借貸別に示す。');
suggest('explanation','FY27-DISPOSAL-003 FY27-DISPOSAL-004','解説で原価、累計額、処分費用をそれぞれ仕訳の該当行と対応させる。');
suggest('explanation','FY27-SALE-003','解説で販売と原価の記録を分け、双方の借方と貸方を指し示す。');
suggest('story','J014 J114','信販会社が手数料を差し引いて入金することを場面文に示す。');
suggest('disclosure','J016 J030','冒頭では証憑の種類と取引時点を伝え、正答科目は解答後まで伏せる。');
suggest('explanation','J023 J073','出張という目的は決まっており、帰社後に初めて実費が確定すると説明する。');
suggest('story','J028 J128','振込依頼の前日から、銀行から振込完了の通知が届いた場面に移す。');
suggest('disclosure','J033 J083','水野先輩が送金記録と契約書の照合を依頼する場面を残す。');
suggest('story','J040 J090','前期末の未記帳を再現する研修事例だと冒頭に示す。');
suggest('story','J043','家賃を受け取った日と、その家賃が対象とする期間を分けて示す。');
suggest('disclosure','J045 J095','経理責任者が見込み額と既に備えた分を区別するよう依頼する場面を残す。');
suggest('independence','J046 J096 J146','前問の残高を引き継がない独立事例であることを資料の冒頭に示す。');
suggest('premise','J050 J100','収益と費用を損益勘定に振り替えた直後が今回の出発点と明記する。');
suggest('disclosure','J053','水野先輩への報告目的を、科目名を含まない独立した一文にする。');
suggest('explanation','J057','最初の助言で、発送運賃を誰が負担する条件か見直すよう促す。');
suggest('premise','J072 J122 J137','累計額が売却日までの償却を含むことと、記帳方法を示す。');
suggest('independence','J079 J129','前の給与事例と対象月や対象者を区別し、納付書との対応を明示する。');
suggest('premise','J080 J130','会社負担分は納付時に初めて計上するという条件を加える。');
suggest('disclosure','J085','入金元と目的が未確認である事実を示し、科目名を伏せて入金時の仕訳を問う。');
suggest('scope','FY27-X-ADD-19','期首再振替を単独で問う深さが適切か区分表に照らして確認する。');
suggest('premise','J101','新株発行による払込みで、払込額の全額を資本金に組み入れると明記する。');
suggest('premise','J108','未決済の仕入代金から返品額を差し引いたことを明記する。');
suggest('premise','J109','未回収の販売代金から返品額を差し引いたことを明記する。');
suggest('story','J123','申請書の受領から現金を手渡す場面まで進める。');
suggest('premise','J127','返済時点で当期分の利息が未計上であると明記する。');
suggest('premise','J131','店舗の引落通知を起点に、電気料金は未計上と明記する。');
suggest('story','J132','印紙を貼った契約書の控えを受け取る場面に切り替える。');
suggest('story','J135','月次見込みと決算時の確定を区別し、確定後の記帳に場面を合わせる。');
suggest('independence','J145','本文と資料が同じ取引を示すことを明記する。');


// Supplemental, non-exam editorial work, keyed to the pinned catalog. These
// do not override accounting, scope, the first set of suggestions or a PASS.
const learning=new Map();
function coach(ids,action){
  for(const id of ids.split(' ')){
    assert(!proposals.has(id) && !learning.has(id));
    learning.set(id,action);
  }
}
coach('J003 J103','二つの通帳を移動元・移動先の順に示し、振替の前後で預金総額が一致するか確かめる。');
coach('J004 J054 J104','納品書に販売用であることと支払日を残し、三分法で備品の後払いと区別する理由を示す。');
coach('J005 J055 J105','納品日と回収日を分け、三分法で代金の請求権と収益をいつ記録するか示す。');
coach('J006 J056 J106','納品書と引取運賃の領収書を並べ、購入原価の合計と支払方法ごとの内訳を照合する。');
coach('J007 J107','発送伝票で運賃の負担者を示し、商品代金だけが請求額になる理由を説明する。');
coach('J008 J058','未払いのまま返品した条件を残し、返品した分だけ請求額から差し引くことを示す。');
coach('J009 J059','得意先からの返品伝票を元の請求書に対応させ、未回収額だけを減らす前提を示す。');
coach('J010 J060 J110','科目名を伏せ、掛けで販売済みの商品への振込みと記す。販売時と入金時を並べて二重計上を防ぐ。');
coach('J011 J061 J111','購入済みの商品代金を支払う取引と記し、受入れ時と振込時の伝票を対比する。');
coach('J012 J062','発生記録の通知と出金通知を区別し、振替前後で支払義務の総額が変わらないことを示す。');
coach('J013 J063','発生記録の日と入金日を区別し、回収する権利の総額を振替前後で比較する。');
coach('J015 J065','注文控えと未記入の受入簿を並べ、支払済みでも商品を受け取っていないことを示す。');
coach('J017 J067','実査時点は原因を調査中とし、決算で残った差額を処理する場面と分ける。');
coach('J018 J068','判明額を不足額から引いた未解決残高と、現金を再び減らさない理由を示す。');
coach('J021 J071','備品を自社で使うことと翌月払いの条件を示し、転売用の商品の購入と対比する。');
coach('J022','間接法の備品台帳から帳簿価額を求め、入金額との差額がどちら側に出るか示す。');
coach('J024 J074','出張前の支給額が、領収書の合計と本人からの返金に分かれることを示す。');
coach('J025 J075','本人負担の額と回収予定を明示し、出張の前渡しとの違いを説明する。');
coach('J026 J076','通帳の入金と返済義務を対応させ、借入れで利益が増えない理由を示す。');
coach('J027 J077','当期分の利息が未計上かを確認し、返済元本と利息の合計を通帳の出金額と照合する。');
coach('J029','給与の控除時と納付時を並べ、預かった税を会社の費用に含めない根拠を示す。');
coach('J031 J081','納税通知書で会社負担の税目と未計上の条件を示し、従業員の税の納付と区別する。');
coach('J032 J082','購入した印紙をすぐに使用したことを領収書と契約書で確認し、未使用分と区別する。');
coach('J034 J084','入金明細が利息だけであることを示し、元本残高が変わらない理由を説明する。');
coach('J035','勘定名を伏せ、前期末の未使用額と購入時の処理を手掛かりにして費用から除く理由を示す。');
coach('J036 J086','商品券の発行者と販売した店を区別し、他店発行券による回収の権利を示す。');
coach('J037 J087','契約書で敷金の返還条件を示し、返還されない支出との違いを説明する。');
coach('J038 J088','正しい記帳と誤記を上下に並べ、共通の出金記録を消して科目だけを訂正する。');
coach('J039 J089','証憑額から記帳済みの額を差し引き、元の仕訳と同じ向きで差額だけを追加する。');
coach('J041 J091','支払日と決算日を線で結び、翌期分だけを当期の保険料から除く過程を示す。');
coach('J042 J092','決算日までに発生した利息を支払予定表から拾い、支払前の費用と負債を示す。');
coach('J044 J094','決算までに生じた利息と入金日を分け、当期に増える資産と収益を示す。');
coach('J047 J097','使用開始日と残存価額を確認し、年額の計算と間接法で記録する相手科目を結ぶ。');
coach('J048 J098','期首分の振替と期末分の振替を分け、差額だけの記入では消える金額を示す。');
coach('J049 J099','税抜方式の仮受額と仮払額を並べ、双方の消込みと未払額の計算を別に示す。');
coach('J051','配当決議と支払日を分け、追加積立が不要な条件と決議時の支払義務を示す。');
coach('J052 J102','レジ締めの控えと入金票を対応させ、現金と預金の合計が変わらないことを示す。');
coach('J064','請求総額、差引手数料、後日の入金予定額を別々に示し、販売日の費用を確認する。');
coach('J066','受注控えの引渡し欄が未記入であることと、代金を受け取った側の義務を結ぶ。');
coach('J078','給与の総額から二つの控除を引き、差引支給額を振込通知と照合する。');
coach('J093','家賃の受取日と対象期間を分け、次期に対応する分だけを繰り延べる。');

function build(comments){
  assert(Array.isArray(comments));
  assert(hash(initial)==='95eb67029acf8ba2a3fc4dc1967be152b2d28d25f81ef5c367b61e3d02d8c7ae','initial evidence');
  let seq=0,previous=archive,reviewed=0;
  const seen=new Set(),items=[],byReason={};
  function add(e,sourceSeq){
    const {id,usage,subjectSha256,accounting,scope,editorial}=e;
    assert(typeof id==='string' && /^[A-Z][A-Z0-9-]{1,60}$/.test(id) && !seen.has(id),'review ID');
    assert(['learning','exam-only','supplemental'].includes(usage) && /^[a-f0-9]{64}$/.test(subjectSha256),'review subject');
    seen.add(id);
    if([accounting,scope,editorial].every(section=>section.result==='PASS')){reviewed++;return;}
    const [category,proposal]=proposals.get(id)||[];
    const table=!!accounting.actual?.cells;
    const reason=accounting.result!=='PASS'?'accounting':
      scope.result!=='PASS'?(table?'table_scope':'scope'):
      category || (/^J00[3-9]$|^J010$/.test(id)?'display':usage==='exam-only'?'exam':'editorial');
    const [priority,next_action]=routes[reason];
    byReason[reason]=(byReason[reason]||0)+1;
    const additional=usage==='learning' && !table && ['display','editorial'].includes(reason)
      ? learning.get(id) : null;
    const evidenceSha256=hash(e);
    items.push({task_id:'259:FY2027:review:'+id+':'+evidenceSha256,id,usage,sourceSeq,subjectSha256,
      evidenceSha256,priority,reason,next_action,proposed_edit:reason===category?proposal:additional||null});
  }
  for(const e of initial)add(e,0);
  for(let i=0;i<comments.length;i++){
    const {body}=comments[i];
    if(!body.startsWith('[JOURNAL v1 '))continue;
    const payload=body.split('```json')[1]?.split('```')[0];
    assert(payload,'review payload');
    let row;
    try{row=JSON.parse(payload);}catch{throw Error('malformed review record');}
    const {recordSha256,...record}=row;
    assert(record.schema==='boki-review-journal-v1' && record.seq===seq+1 && record.prev===previous &&
      record.catalogSha256===catalog && record.baseZipSha256===archive && hash(record)===recordSha256 &&
      hash(record.evidence)===record.evidenceSha256,'review chain');
    // The historical 104 have already passed replay.py's pinned migration boundary.
    // Do not enqueue a new C until its verified D is in the same snapshot.
    if(record.seq>104){
      if(i+1===comments.length)break;
      assert(comments[i+1].body.startsWith('[STAGE v7.2] D=REPLAY_VERIFIED id='+record.evidence.id+
        ' seq='+record.seq+' recordSha256='+recordSha256+' '),'missing review receipt');
    }
    add(record.evidence,record.seq);
    seq=record.seq;
    previous=recordSha256;
  }
  assert(seen.size<=342,'review count');
  items.sort((a,b)=>a.priority-b.priority || a.sourceSeq-b.sourceSeq || (a.id<b.id?-1:a.id>b.id?1:0));
  return {seq,reviewed,needsReview:items.length,pending:342-seen.size,byReason,next:items[0]||null,items,officialApproved:0};
}
module.exports={build};
