(function (root) {
  'use strict';
  // Issue #259: annual admission is separate from historical content identity.
  // FY2027 candidates are not admitted to any learner-facing mode yet.
  const bank = [
    {"id":"FY27-SALE-002","type":"journal","topic":"販売のつど売上原価勘定に振り替える方法","source":{"kind":"purchase","facts":{"units":18,"unitCost":2400,"payment":"credit"}},"question":"当店は販売のつど売上原価勘定に振り替える方法を採用している。次の仕入記録から仕入時の仕訳を行いなさい。","materials":[{"item":"仕入数量","value":"18個"},{"item":"1個当たり仕入原価","value":"2,400円"},{"item":"決済方法","value":"掛け"}],"answer":{"debit":[{"account":"商品","amount":43200}],"credit":[{"account":"買掛金","amount":43200}]},"explanation":"18個×2,400円＝43,200円です。この記帳方法では、購入した商品は売れるまで資産として管理します。商品43,200円を借方、後日支払う義務である買掛金43,200円を貸方に記入します。\n三分法のように仕入勘定を使用するのではなく、購入時は商品勘定で処理する点が違います。","scene":"入荷検品の締め","story":"入荷数量と単価を帳簿へ反映する。","npcDialogue":"森「納品書を受け取ったよ。支払の約束も記録に残そう。」","chapter":2,"difficulty":1,"learningRole":"core","category":"商品勘定による仕入","variantGroup":"商品勘定による仕入","mission":"入荷数量と単価を帳簿へ反映する。","workResult":"商品勘定による仕入の確認結果","nextHook":"次は販売時に商品の記録をどう動かすか確認する。","semantic":{"questionId":"FY27-SALE-002","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J004"],"knowledgeLinks":{"prerequisite":["J004"],"related":[],"nextConcept":[]},"hintStages":["仕入時に増える資産を確認する。","数量×仕入単価を計算し、決済方法から相手科目を判断する。"],"explanationModel":{"summary":[{"text":"18個×2,400円＝43,200円です。この記帳方法では、購入した商品は売れるまで資産として管理します。商品43,200円を借方、後日支払う義務である買掛金43,200円を貸方に記入します。","evidenceRef":"question"}],"calculation":[{"label":"仕入原価","expression":"18 × 2400","result":43200,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"記帳方法","expected":"商品勘定による仕入であり、三分法の仕入勘定とは異なる。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 43200 円、貸方合計 43200 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":1,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-SALE-001","type":"journal","topic":"販売のつど売上原価勘定に振り替える方法","source":{"kind":"sale","facts":{"units":16,"unitCost":3200,"unitPrice":6500,"payment":"credit"}},"question":"当店は販売のつど売上原価勘定に振り替える方法を採用している。次の販売記録から、販売時に必要なすべての仕訳を行いなさい。","materials":[{"item":"販売数量","value":"16個"},{"item":"1個当たり原価","value":"3,200円"},{"item":"1個当たり売価","value":"6,500円"},{"item":"決済方法","value":"掛け"}],"answer":{"debit":[{"account":"売掛金","amount":104000},{"account":"売上原価","amount":51200}],"credit":[{"account":"売上","amount":104000},{"account":"商品","amount":51200}]},"explanation":"掛け販売したため、後日受け取る代金（売掛金）が増え、売上を計上します。販売額は16個×6,500円＝104,000円です。\nこの方法では販売と同時に、手元から出た商品の原価も記録します。16個×3,200円＝51,200円を売上原価（費用）の増加として借方に、商品（資産）の減少として貸方に記入します。\n売価と原価は別の金額です。売上の仕訳だけで終えたり、商品を売価で減らしたりしないようにします。","scene":"営業部と倉庫の照合","story":"売上記録と出荷記録を同じ取引として整理する。","npcDialogue":"高橋「売上報告を出す前に、倉庫の記録と突き合わせてほしい。」","chapter":2,"difficulty":2,"learningRole":"core","category":"販売時の売上原価振替","variantGroup":"販売時の売上原価振替","mission":"売上記録と出荷記録を同じ取引として整理する。","workResult":"販売時の売上原価振替の確認結果","nextHook":"次の販売では決済方法が変わる。","semantic":{"questionId":"FY27-SALE-001","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J005","FY27-SALE-002"],"knowledgeLinks":{"prerequisite":["J005","FY27-SALE-002"],"related":[],"nextConcept":[]},"hintStages":["販売代金と出荷した商品の原価を分ける。","数量×売価、数量×原価を別々に計算し、増減する科目を整理する。"],"explanationModel":{"summary":[{"text":"掛け販売したため、後日受け取る代金（売掛金）が増え、売上を計上します。販売額は16個×6,500円＝104,000円です。","evidenceRef":"question"}],"calculation":[{"label":"販売代金","expression":"16 × 6500","result":104000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"売上原価","expression":"16 × 3200","result":51200,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"売価と原価","expected":"販売代金と出荷原価を混同しない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 155200 円、貸方合計 155200 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":2,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-SALE-003","type":"journal","topic":"sale","source":{"kind":"sale","facts":{"units":9,"unitCost":1800,"unitPrice":3000,"payment":"cash"}},"question":"当店は販売のつど売上原価勘定に振り替える方法を採用している。次の販売記録から、販売時に必要なすべての仕訳を行いなさい。","materials":[{"item":"販売数量","value":"9個"},{"item":"1個当たり原価","value":"1,800円"},{"item":"1個当たり売価","value":"3,000円"},{"item":"決済方法","value":"現金"}],"answer":{"debit":[{"account":"現金","amount":27000},{"account":"売上原価","amount":16200}],"credit":[{"account":"売上","amount":27000},{"account":"商品","amount":16200}]},"explanation":"売価3,000円×9個＝27,000円を現金と売上に記録します。原価1,800円×9個＝16,200円を売上原価へ振り替え、商品を減らします。","story":"レジ記録と出荷記録を照合する。","npcDialogue":"高橋「今日は掛けではなく店頭販売だ。売上報告を確認してくれ。」","scene":"閉店前のレジ照合","chapter":2,"difficulty":2,"learningRole":"drill","category":"販売時の売上原価振替","variantGroup":"販売時の売上原価振替","mission":"レジ記録と出荷記録を照合する。","workResult":"販売時の売上原価振替の確認結果","nextHook":"入荷代金の支払記録を照合する。","semantic":{"questionId":"FY27-SALE-003","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-SALE-001"],"knowledgeLinks":{"prerequisite":["FY27-SALE-001"],"related":[],"nextConcept":[]},"hintStages":["掛け販売との違いは決済方法にある。","売上と原価の二つの仕訳を、現金の増加と商品の減少から組み立てる。"],"explanationModel":{"summary":[{"text":"売価3,000円×9個＝27,000円を現金と売上に記録します。原価1,800円×9個＝16,200円を売上原価へ振り替え、商品を減らします。","evidenceRef":"question"}],"calculation":[{"label":"販売代金","expression":"9 × 3000","result":27000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"売上原価","expression":"9 × 1800","result":16200,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"売価と原価","expected":"販売代金と出荷原価を混同しない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 43200 円、貸方合計 43200 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":3,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-SALE-004","type":"journal","topic":"purchase","source":{"kind":"purchase","facts":{"units":7,"unitCost":5600,"payment":"bank"}},"question":"当店は販売のつど売上原価勘定に振り替える方法を採用している。次の仕入記録から仕入時の仕訳を行いなさい。","materials":[{"item":"仕入数量","value":"7個"},{"item":"1個当たり仕入原価","value":"5,600円"},{"item":"決済方法","value":"普通預金"}],"answer":{"debit":[{"account":"商品","amount":39200}],"credit":[{"account":"普通預金","amount":39200}]},"explanation":"仕入原価5,600円×7個＝39,200円です。この方法では商品を借方に、口座からの支払いを普通預金の貸方に記録します。","story":"納品書と預金明細を照合する。","npcDialogue":"森「銀行の支払記録が届いた。納品書と同じ取引か確かめて。」","scene":"入荷代金の銀行照合","chapter":2,"difficulty":1,"learningRole":"drill","category":"商品勘定による仕入","variantGroup":"商品勘定による仕入","mission":"納品書と預金明細を照合する。","workResult":"商品勘定による仕入の確認結果","nextHook":"仕入と販売をつないで商品残高を追う準備が整う。","semantic":{"questionId":"FY27-SALE-004","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-SALE-002"],"knowledgeLinks":{"prerequisite":["FY27-SALE-002"],"related":[],"nextConcept":[]},"hintStages":["商品が入荷した時点で何が増えるか考える。","数量×単価を求め、預金の減少と対応させる。"],"explanationModel":{"summary":[{"text":"仕入原価5,600円×7個＝39,200円です。この方法では商品を借方に、口座からの支払いを普通預金の貸方に記録します。","evidenceRef":"question"}],"calculation":[{"label":"仕入原価","expression":"7 × 5600","result":39200,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"記帳方法","expected":"商品勘定による仕入であり、三分法の仕入勘定とは異なる。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 39200 円、貸方合計 39200 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":4,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-DISPOSAL-002","type":"journal","topic":"有形固定資産の除却・廃棄","source":{"kind":"disposal","facts":{"cost":280000,"accumulated":280000,"expense":0,"payment":"none"}},"question":"次の備品を廃棄・除却した。間接法で記帳しており、処分による収入や残存物の価値はない。必要な仕訳を行いなさい。","materials":[{"item":"取得原価","value":"280,000円"},{"item":"除却直前の減価償却累計額","value":"280,000円"},{"item":"処分費用","value":"0円"},{"item":"費用の支払方法","value":"支払いなし"}],"answer":{"debit":[{"account":"備品減価償却累計額","amount":280000}],"credit":[{"account":"備品","amount":280000}]},"explanation":"帳簿価額は280,000円－280,000円＝0円です。備品減価償却累計額280,000円を借方、備品280,000円を貸方に記入して、両勘定を取り消します。\n帳簿価額も処分費用もゼロなので、固定資産除却損は計上しません。資産の除却が必ず損失を生むとは限りません。","scene":"設備更新の台帳整理","story":"使用終了した備品の台帳を整理する。","npcDialogue":"森「古い設備を引き取ってもらった。台帳から外せるか確認して。」","chapter":5,"difficulty":1,"learningRole":"core","category":"固定資産の除却","variantGroup":"固定資産の除却","mission":"使用終了した備品の台帳を整理する。","workResult":"固定資産の除却の確認結果","nextHook":"未償却の備品にも同じ考え方を適用する。","semantic":{"questionId":"FY27-DISPOSAL-002","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J021","J022"],"knowledgeLinks":{"prerequisite":["J021","J022"],"related":[],"nextConcept":[]},"hintStages":["取得原価と累計額を比較する。","間接法の二つの残高を取り消し、帳簿価額と処分費用を確認する。"],"explanationModel":{"summary":[{"text":"帳簿価額は280,000円－280,000円＝0円です。備品減価償却累計額280,000円を借方、備品280,000円を貸方に記入して、両勘定を取り消します。","evidenceRef":"question"}],"calculation":[{"label":"除却直前の帳簿価額","expression":"280000 − 280000","result":0,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"除却損","expression":"0 ＋ 0","result":0,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"除却","expected":"取得原価と累計額を消し、処分費用を忘れない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 280000 円、貸方合計 280000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":5,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-DISPOSAL-003","type":"journal","topic":"disposal","source":{"kind":"disposal","facts":{"cost":230000,"accumulated":150000,"expense":0,"payment":"none"}},"question":"次の備品を廃棄・除却した。間接法で記帳しており、処分による収入や残存物の価値はない。必要な仕訳を行いなさい。","materials":[{"item":"取得原価","value":"230,000円"},{"item":"除却直前の減価償却累計額","value":"150,000円"},{"item":"処分費用","value":"0円"},{"item":"費用の支払方法","value":"支払いなし"}],"answer":{"debit":[{"account":"備品減価償却累計額","amount":150000},{"account":"固定資産除却損","amount":80000}],"credit":[{"account":"備品","amount":230000}]},"explanation":"帳簿価額は230,000円－150,000円＝80,000円です。処分費用も回収額もないため、残る帳簿価額が除却損になります。取得原価と累計額を帳簿から取り除きます。","story":"故障報告と固定資産台帳の記録を突き合わせる。","npcDialogue":"水野先輩「現物は確認できた。台帳の残っている価値も確認しよう。」","scene":"故障備品の現物確認","chapter":5,"difficulty":2,"learningRole":"drill","category":"固定資産の除却","variantGroup":"固定資産の除却","mission":"故障報告と固定資産台帳の記録を突き合わせる。","workResult":"固定資産の除却の確認結果","nextHook":"処分費用が発生した場合も確認する。","semantic":{"questionId":"FY27-DISPOSAL-003","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-DISPOSAL-002"],"knowledgeLinks":{"prerequisite":["FY27-DISPOSAL-002"],"related":[],"nextConcept":[]},"hintStages":["廃棄直前の帳簿価額を求める。","取得原価から累計額を引き、資産と累計額を消去する。"],"explanationModel":{"summary":[{"text":"帳簿価額は230,000円－150,000円＝80,000円です。処分費用も回収額もないため、残る帳簿価額が除却損になります。取得原価と累計額を帳簿から取り除きます。","evidenceRef":"question"}],"calculation":[{"label":"除却直前の帳簿価額","expression":"230000 − 150000","result":80000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"除却損","expression":"80000 ＋ 0","result":80000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"除却","expected":"取得原価と累計額を消し、処分費用を忘れない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 230000 円、貸方合計 230000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":6,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-DISPOSAL-001","type":"journal","topic":"有形固定資産の除却・廃棄","source":{"kind":"disposal","facts":{"cost":450000,"accumulated":360000,"expense":12000,"payment":"bank"}},"question":"次の備品を廃棄・除却した。間接法で記帳しており、処分による収入や残存物の価値はない。必要な仕訳を行いなさい。","materials":[{"item":"取得原価","value":"450,000円"},{"item":"除却直前の減価償却累計額","value":"360,000円"},{"item":"処分費用","value":"12,000円"},{"item":"費用の支払方法","value":"普通預金"}],"answer":{"debit":[{"account":"備品減価償却累計額","amount":360000},{"account":"固定資産除却損","amount":102000}],"credit":[{"account":"備品","amount":450000},{"account":"普通預金","amount":12000}]},"explanation":"廃棄直前の帳簿価額は取得原価450,000円－備品減価償却累計額360,000円＝90,000円です。これを回収できず、さらに処分費用12,000円を負担するため、固定資産除却損は102,000円です。\n備品450,000円を貸方、備品減価償却累計額360,000円を借方に記入して、両方の勘定を取り消します。固定資産除却損102,000円を借方、普通預金の減少12,000円を貸方に記入します。\n取得原価全額を損失にしない点が重要です。","scene":"倉庫設備の廃棄報告","story":"除却報告と処分費用の明細を照合する。","npcDialogue":"水野先輩「現物の消去と処分費用は別の根拠で確認してね。」","chapter":5,"difficulty":3,"learningRole":"core","category":"固定資産の除却費用","variantGroup":"固定資産の除却費用","mission":"除却報告と処分費用の明細を照合する。","workResult":"固定資産の除却費用の確認結果","nextHook":"帳簿価額がゼロでも費用が発生する場合に進む。","semantic":{"questionId":"FY27-DISPOSAL-001","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-DISPOSAL-002"],"knowledgeLinks":{"prerequisite":["FY27-DISPOSAL-002"],"related":[],"nextConcept":[]},"hintStages":["廃棄直前の価値と処分費用を分ける。","取得原価−累計額に処分費用を加え、支払科目も確認する。"],"explanationModel":{"summary":[{"text":"廃棄直前の帳簿価額は取得原価450,000円－備品減価償却累計額360,000円＝90,000円です。これを回収できず、さらに処分費用12,000円を負担するため、固定資産除却損は102,000円です。","evidenceRef":"question"}],"calculation":[{"label":"除却直前の帳簿価額","expression":"450000 − 360000","result":90000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"除却損","expression":"90000 ＋ 12000","result":102000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"除却","expected":"取得原価と累計額を消し、処分費用を忘れない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 462000 円、貸方合計 462000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":7,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-DISPOSAL-004","type":"journal","topic":"disposal","source":{"kind":"disposal","facts":{"cost":170000,"accumulated":170000,"expense":7000,"payment":"cash"}},"question":"次の備品を廃棄・除却した。間接法で記帳しており、処分による収入や残存物の価値はない。必要な仕訳を行いなさい。","materials":[{"item":"取得原価","value":"170,000円"},{"item":"除却直前の減価償却累計額","value":"170,000円"},{"item":"処分費用","value":"7,000円"},{"item":"費用の支払方法","value":"現金"}],"answer":{"debit":[{"account":"備品減価償却累計額","amount":170000},{"account":"固定資産除却損","amount":7000}],"credit":[{"account":"備品","amount":170000},{"account":"現金","amount":7000}]},"explanation":"帳簿価額は0円ですが、処分費用7,000円が除却損になります。取得原価と累計額を取り消し、現金の支払いも記帳します。","story":"償却済みの備品と処分費用を確認する。","npcDialogue":"森「回収費の領収書も届いたよ。台帳だけでは分からないね。」","scene":"回収業者の領収書","chapter":5,"difficulty":2,"learningRole":"drill","category":"固定資産の除却費用","variantGroup":"固定資産の除却費用","mission":"償却済みの備品と処分費用を確認する。","workResult":"固定資産の除却費用の確認結果","nextHook":"次は決算で残っている備品を評価する。","semantic":{"questionId":"FY27-DISPOSAL-004","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-DISPOSAL-001"],"knowledgeLinks":{"prerequisite":["FY27-DISPOSAL-001"],"related":[],"nextConcept":[]},"hintStages":["帳簿価額がゼロでも支払があるか確認する。","資産と累計額の取消しに処分費用の仕訳を組み合わせる。"],"explanationModel":{"summary":[{"text":"帳簿価額は0円ですが、処分費用7,000円が除却損になります。取得原価と累計額を取り消し、現金の支払いも記帳します。","evidenceRef":"question"}],"calculation":[{"label":"除却直前の帳簿価額","expression":"170000 − 170000","result":0,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"除却損","expression":"0 ＋ 7000","result":7000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"除却","expected":"取得原価と累計額を消し、処分費用を忘れない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 177000 円、貸方合計 177000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":8,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-DB-001","type":"journal","topic":"定率法による減価償却（簡易な内容）","source":{"kind":"declining","facts":{"cost":800000,"accumulated":480000,"rate":"25","months":12,"rounding":"exact"}},"question":"次の備品について、定率法・間接法で当期の減価償却を計上する。決算整理仕訳を行いなさい。","materials":[{"item":"取得原価","value":"800,000円"},{"item":"期首の減価償却累計額","value":"480,000円"},{"item":"償却率","value":"25％"},{"item":"当期の償却月数","value":"12か月"},{"item":"端数処理","value":"端数なしの条件"}],"answer":{"debit":[{"account":"減価償却費","amount":80000}],"credit":[{"account":"備品減価償却累計額","amount":80000}]},"explanation":"期首帳簿価額は800,000円－480,000円＝320,000円です。定率法ではこの期首帳簿価額に償却率を掛けるので、当期の減価償却費は320,000円×25％＝80,000円です。\n減価償却費は費用の増加として借方に、備品減価償却累計額の増加は貸方に記入します。取得原価に毎年同じ率を掛ける処理ではありません。","scene":"期首帳簿価額の確認","story":"決算時の備品台帳から当期償却の根拠を整理する。","npcDialogue":"水野先輩「前年度までの償却と当期分を別々に確認しよう。」","chapter":10,"difficulty":2,"learningRole":"core","category":"定率法","variantGroup":"定率法","mission":"決算時の備品台帳から当期償却の根拠を整理する。","workResult":"定率法の確認結果","nextHook":"翌年度の帳簿価額を求める練習へ進む。","semantic":{"questionId":"FY27-DB-001","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J047"],"knowledgeLinks":{"prerequisite":["J047"],"related":[],"nextConcept":[]},"hintStages":["定額法と定率法の計算の出発点を比較する。","取得原価−期首累計額に率を掛け、当期の月数も確認する。"],"explanationModel":{"summary":[{"text":"期首帳簿価額は800,000円－480,000円＝320,000円です。定率法ではこの期首帳簿価額に償却率を掛けるので、当期の減価償却費は320,000円×25％＝80,000円です。","evidenceRef":"question"}],"calculation":[{"label":"期首帳簿価額","expression":"800000 − 480000","result":320000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"当期の償却費","expression":"320000 × 25％ × 12/12","result":80000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"償却の基礎","expected":"取得原価ではなく期首帳簿価額と当期の月数を確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 80000 円、貸方合計 80000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":9,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-DB-002","type":"journal","topic":"定率法による減価償却（簡易な内容）","source":{"kind":"declining2","facts":{"cost":600000,"rate":"30","rounding":"exact"}},"question":"前年度の期首に取得した備品について、定率法・間接法で当年度の減価償却を計上する。前年度・当年度ともに1年分を償却する。決算整理仕訳を行いなさい。","materials":[{"item":"取得原価","value":"600,000円"},{"item":"各年度の償却率","value":"30％"},{"item":"端数処理","value":"端数なしの条件"}],"answer":{"debit":[{"account":"減価償却費","amount":126000}],"credit":[{"account":"備品減価償却累計額","amount":126000}]},"explanation":"前年度の減価償却費は600,000円×30％＝180,000円です。その結果、当年度期首の帳簿価額は600,000円－180,000円＝420,000円です。\n当年度の減価償却費は420,000円×30％＝126,000円となります。減価償却費126,000円を借方、備品減価償却累計額126,000円を貸方に記入します。\n定率法では期首帳簿価額が減るため、同じ償却率でも2年目の償却額は1年目より少なくなります。","scene":"二期目の備品台帳","story":"前年度の償却を確定してから当年度を計算する。","npcDialogue":"水野先輩「前年の台帳を引き継ぐところから任せるよ。」","chapter":10,"difficulty":3,"learningRole":"drill","category":"定率法","variantGroup":"定率法","mission":"前年度の償却を確定してから当年度を計算する。","workResult":"定率法の確認結果","nextHook":"償却率の表記が異なる補助練習へ進める。","semantic":{"questionId":"FY27-DB-002","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-DB-001"],"knowledgeLinks":{"prerequisite":["FY27-DB-001"],"related":[],"nextConcept":[]},"hintStages":["前年度の償却額を先に計算する。","取得原価から前年の償却を引いた金額に当年度の率を掛ける。"],"explanationModel":{"summary":[{"text":"前年度の減価償却費は600,000円×30％＝180,000円です。その結果、当年度期首の帳簿価額は600,000円－180,000円＝420,000円です。","evidenceRef":"question"}],"calculation":[{"label":"前年度の償却費","expression":"600000 × 30％","result":180000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"当年度の期首帳簿価額","expression":"600000 − 180000","result":420000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"当年度の償却費","expression":"420000 × 30％","result":126000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"年度","expected":"前年の償却を反映してから当年度の償却を求める。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 126000 円、貸方合計 126000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":10,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-DB-003","type":"journal","topic":"declining","source":{"kind":"declining","facts":{"cost":500000,"accumulated":200000,"rate":"12.5","months":12,"rounding":"exact"}},"question":"次の備品について、定率法・間接法で当期の減価償却を計上する。決算整理仕訳を行いなさい。","materials":[{"item":"取得原価","value":"500,000円"},{"item":"期首の減価償却累計額","value":"200,000円"},{"item":"償却率","value":"12.5％"},{"item":"当期の償却月数","value":"12か月"},{"item":"端数処理","value":"端数なしの条件"}],"answer":{"debit":[{"account":"減価償却費","amount":37500}],"credit":[{"account":"備品減価償却累計額","amount":37500}]},"explanation":"期首帳簿価額は500,000円－200,000円＝300,000円です。定率法ではこの金額に12.5％を掛け、37,500円を当期の減価償却費とします。","story":"償却率と台帳残高を照合する。","npcDialogue":"水野先輩「率の表記を読み違えないように、原資料を確認してね。」","scene":"小数率の確認","chapter":10,"difficulty":2,"learningRole":"drill","category":"定率法の補助練習","variantGroup":"定率法の補助練習","mission":"償却率と台帳残高を照合する。","workResult":"定率法の補助練習の確認結果","nextHook":"期間と端数条件を確認する補助練習へ。","semantic":{"questionId":"FY27-DB-003","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-DB-001"],"knowledgeLinks":{"prerequisite":["FY27-DB-001"],"related":[],"nextConcept":[]},"hintStages":["率の百分率表記に注目する。","期首帳簿価額に百分率を掛け、円単位の条件を読む。"],"explanationModel":{"summary":[{"text":"期首帳簿価額は500,000円－200,000円＝300,000円です。定率法ではこの金額に12.5％を掛け、37,500円を当期の減価償却費とします。","evidenceRef":"question"}],"calculation":[{"label":"期首帳簿価額","expression":"500000 − 200000","result":300000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"当期の償却費","expression":"300000 × 12.5％ × 12/12","result":37500,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"償却の基礎","expected":"取得原価ではなく期首帳簿価額と当期の月数を確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 37500 円、貸方合計 37500 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":11,"examReadiness":"NOT_APPROVED","scopeReview":"SUPPLEMENTAL_PENDING"},
    {"id":"FY27-DB-004","type":"journal","topic":"declining","source":{"kind":"declining","facts":{"cost":420001,"accumulated":0,"rate":"20","months":6,"rounding":"floor"}},"question":"次の備品について、定率法・間接法で当期の減価償却を計上する。決算整理仕訳を行いなさい。","materials":[{"item":"取得原価","value":"420,001円"},{"item":"期首の減価償却累計額","value":"0円"},{"item":"償却率","value":"20％"},{"item":"当期の償却月数","value":"6か月"},{"item":"端数処理","value":"円未満切捨て"}],"answer":{"debit":[{"account":"減価償却費","amount":42000}],"credit":[{"account":"備品減価償却累計額","amount":42000}]},"explanation":"420,001円×20％×6/12＝42,000.1円です。指示どおり円未満を切り捨てて42,000円を計上します。","story":"使用期間と端数処理の指示を照合する。","npcDialogue":"水野先輩「使用開始記録も届いた。月数を見落とさないで。」","scene":"使用期間の確認","chapter":10,"difficulty":3,"learningRole":"drill","category":"定率法の補助練習","variantGroup":"定率法の補助練習","mission":"使用期間と端数処理の指示を照合する。","workResult":"定率法の補助練習の確認結果","nextHook":"決算報告では期間と計算根拠を説明する。","semantic":{"questionId":"FY27-DB-004","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-DB-001"],"knowledgeLinks":{"prerequisite":["FY27-DB-001"],"related":[],"nextConcept":[]},"hintStages":["1年分と当期の使用月数を分けて考える。","年額に使用月数÷12を掛け、指定の端数処理を行う。"],"explanationModel":{"summary":[{"text":"420,001円×20％×6/12＝42,000.1円です。指示どおり円未満を切り捨てて42,000円を計上します。","evidenceRef":"question"}],"calculation":[{"label":"期首帳簿価額","expression":"420001 − 0","result":420001,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"当期の償却費","expression":"420001 × 20％ × 6/12（円未満切捨て）","result":42000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"償却の基礎","expected":"取得原価ではなく期首帳簿価額と当期の月数を確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 42000 円、貸方合計 42000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":12,"examReadiness":"NOT_APPROVED","scopeReview":"SUPPLEMENTAL_PENDING"},
    {"id":"FY27-R-J019","replaces":"J019","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"小口現金","question":"定額資金前渡法を採用している。当店の手元現金から小口現金係に36,000円を前渡しした。仕訳しなさい。","materials":[{"取引":"現金前渡し","金額":36000}],"answer":{"debit":[{"account":"小口現金","amount":36000}],"credit":[{"account":"現金","amount":36000}]},"explanation":"小口現金は資産として増加し、借方に36,000円。手元現金は減少するため貸方に同額を記入します。","scene":"小口現金の準備","story":"担当者に渡す資金を帳簿に記録する。","npcDialogue":"森「少額経費の担当になったよ。最初に受け取った資金を記録して。」","chapter":4,"difficulty":1,"learningRole":"core","variantGroup":"小口現金","mission":"担当者に渡す資金を帳簿に記録する。","workResult":"小口現金の確認結果","nextHook":"支払報告と補給の記録を確認する。","semantic":{"questionId":"FY27-R-J019","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J002"],"knowledgeLinks":{"prerequisite":["J002"],"related":[],"nextConcept":[]},"hintStages":["資金の移動と費用の発生を区別する。","増えた資産と減った資産を対応させる。"],"explanationModel":{"summary":[{"text":"小口現金は資産として増加し、借方に36,000円。手元現金は減少するため貸方に同額を記入します。","evidenceRef":"question"}],"calculation":[{"label":"前渡資金","expression":"36000（資料の前渡額）","result":36000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"資金の移動","expected":"費用ではなく資産間の振替。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 36000 円、貸方合計 36000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":13,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J020","replaces":"J020","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"小口現金精算","question":"定額資金前渡法を採用し、小口現金係の支払報告（旅費交通費3,600円、通信費2,400円、消耗品費4,500円）を受けた。支払時には記帳していない。報告と同時に手元現金から同額を補給した。仕訳しなさい。","materials":[{"科目":"旅費交通費","金額":3600},{"科目":"通信費","金額":2400},{"科目":"消耗品費","金額":4500}],"answer":{"debit":[{"account":"旅費交通費","amount":3600},{"account":"通信費","amount":2400},{"account":"消耗品費","amount":4500}],"credit":[{"account":"現金","amount":10500}]},"explanation":"報告時に3つの費用を借方へ記録し、補給した手元現金10,500円を貸方に記録します。同時補給のため小口現金勘定の増減は相殺されます。","scene":"現金差異の調査","story":"支払報告と補給額が一致するか確認する。","npcDialogue":"森「領収書をまとめたよ。報告と補給を同時に行う記録をお願い。」","chapter":4,"difficulty":2,"learningRole":"core","variantGroup":"小口現金精算","mission":"支払報告と補給額が一致するか確認する。","workResult":"小口現金精算の確認結果","nextHook":"次の報告でも同じ手順を使う。","semantic":{"questionId":"FY27-R-J020","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-R-J019"],"knowledgeLinks":{"prerequisite":["FY27-R-J019"],"related":[],"nextConcept":[]},"hintStages":["支払時には記帳していない点を確認する。","費用別に整理して合計し、同時補給による資産の動きを考える。"],"explanationModel":{"summary":[{"text":"報告時に3つの費用を借方へ記録し、補給した手元現金10,500円を貸方に記録します。同時補給のため小口現金勘定の増減は相殺されます。","evidenceRef":"question"}],"calculation":[{"label":"補給額","expression":"3600 ＋ 2400 ＋ 4500","result":10500,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"同時補給","expected":"報告時の費用合計と補給額が一致する。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 10500 円、貸方合計 10500 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":14,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J069","replaces":"J069","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"小口現金","question":"定額資金前渡法を採用している。当店の手元現金から小口現金係に48,000円を前渡しした。仕訳しなさい。","materials":[{"取引":"現金前渡し","金額":48000}],"answer":{"debit":[{"account":"小口現金","amount":48000}],"credit":[{"account":"現金","amount":48000}]},"explanation":"小口現金は資産として増加し、借方に48,000円。手元現金は減少するため貸方に同額を記入します。","scene":"出張前の資金確認","story":"別の日の前渡記録で理解を定着させる。","npcDialogue":"高橋「出張前に担当へ資金が渡った。費用と混同しないでね。」","chapter":4,"difficulty":1,"learningRole":"review","variantGroup":"小口現金","mission":"別の日の前渡記録で理解を定着させる。","workResult":"小口現金の確認結果","nextHook":"次の精算記録を確認する。","semantic":{"questionId":"FY27-R-J069","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-R-J019"],"knowledgeLinks":{"prerequisite":["FY27-R-J019"],"related":[],"nextConcept":[]},"hintStages":["前渡し時点に費用が発生したかを考える。","資金を渡す前後でどの資産が増減したか整理する。"],"explanationModel":{"summary":[{"text":"小口現金は資産として増加し、借方に48,000円。手元現金は減少するため貸方に同額を記入します。","evidenceRef":"question"}],"calculation":[{"label":"前渡資金","expression":"48000（資料の前渡額）","result":48000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"資金の移動","expected":"費用ではなく資産間の振替。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 48000 円、貸方合計 48000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":15,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J070","replaces":"J070","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"小口現金精算","question":"定額資金前渡法を採用し、小口現金係の支払報告（旅費交通費5,200円、通信費1,800円、消耗品費3,100円）を受けた。支払時には記帳していない。報告と同時に手元現金から同額を補給した。仕訳しなさい。","materials":[{"科目":"旅費交通費","金額":5200},{"科目":"通信費","金額":1800},{"科目":"消耗品費","金額":3100}],"answer":{"debit":[{"account":"旅費交通費","amount":5200},{"account":"通信費","amount":1800},{"account":"消耗品費","amount":3100}],"credit":[{"account":"現金","amount":10100}]},"explanation":"報告時に3つの費用を借方へ記録し、補給した手元現金10,100円を貸方に記録します。同時補給のため小口現金勘定の増減は相殺されます。","scene":"月末の経費確認","story":"異なる領収書の報告と同時補給を復習する。","npcDialogue":"森「先月とは経費の内訳が違うよ。今回の資料から集計して。」","chapter":4,"difficulty":2,"learningRole":"review","variantGroup":"小口現金精算","mission":"異なる領収書の報告と同時補給を復習する。","workResult":"小口現金精算の確認結果","nextHook":"次は別の担当の記録を確認する。","semantic":{"questionId":"FY27-R-J070","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-R-J020"],"knowledgeLinks":{"prerequisite":["FY27-R-J020"],"related":[],"nextConcept":[]},"hintStages":["費用の種類ごとに報告額を拾う。","報告額の合計と補給額を照合してから仕訳する。"],"explanationModel":{"summary":[{"text":"報告時に3つの費用を借方へ記録し、補給した手元現金10,100円を貸方に記録します。同時補給のため小口現金勘定の増減は相殺されます。","evidenceRef":"question"}],"calculation":[{"label":"補給額","expression":"5200 ＋ 1800 ＋ 3100","result":10100,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"同時補給","expected":"報告時の費用合計と補給額が一致する。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 10100 円、貸方合計 10100 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":16,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J119","replaces":"J119","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"小口現金","question":"定額資金前渡法を採用している。当店の手元現金から小口現金係に62,000円を前渡しした。仕訳しなさい。","materials":[{"取引":"現金前渡し","金額":62000}],"answer":{"debit":[{"account":"小口現金","amount":62000}],"credit":[{"account":"現金","amount":62000}]},"explanation":"小口現金は資産として増加し、借方に62,000円。手元現金は減少するため貸方に同額を記入します。","scene":"担当交代時の資金引継ぎ","story":"別場面の前渡記録を自分で確認する。","npcDialogue":"経理責任者「新しい担当者への引継ぎ記録を確認してくれ。」","chapter":4,"difficulty":1,"learningRole":"transfer","variantGroup":"小口現金","mission":"別場面の前渡記録を自分で確認する。","workResult":"小口現金の確認結果","nextHook":"小口現金の最終報告を準備する。","semantic":{"questionId":"FY27-R-J119","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-R-J019"],"knowledgeLinks":{"prerequisite":["FY27-R-J019"],"related":[],"nextConcept":[]},"hintStages":["資金の移動だけか、費用も発生したかを読む。","前渡先と支払元の資産を増減で整理する。"],"explanationModel":{"summary":[{"text":"小口現金は資産として増加し、借方に62,000円。手元現金は減少するため貸方に同額を記入します。","evidenceRef":"question"}],"calculation":[{"label":"前渡資金","expression":"62000（資料の前渡額）","result":62000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"資金の移動","expected":"費用ではなく資産間の振替。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 62000 円、貸方合計 62000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":17,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J120","replaces":"J120","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"小口現金精算","question":"定額資金前渡法を採用し、小口現金係の支払報告（旅費交通費6,400円、通信費2,700円、消耗品費5,500円）を受けた。支払時には記帳していない。報告と同時に手元現金から同額を補給した。仕訳しなさい。","materials":[{"科目":"旅費交通費","金額":6400},{"科目":"通信費","金額":2700},{"科目":"消耗品費","金額":5500}],"answer":{"debit":[{"account":"旅費交通費","amount":6400},{"account":"通信費","amount":2700},{"account":"消耗品費","amount":5500}],"credit":[{"account":"現金","amount":14600}]},"explanation":"報告時に3つの費用を借方へ記録し、補給した手元現金14,600円を貸方に記録します。同時補給のため小口現金勘定の増減は相殺されます。","scene":"小口現金の最終照合","story":"経費報告と補給記録を照合する。","npcDialogue":"経理責任者「この報告を根拠に次の現金管理を進めたい。確認を頼む。」","chapter":4,"difficulty":2,"learningRole":"transfer","variantGroup":"小口現金精算","mission":"経費報告と補給記録を照合する。","workResult":"小口現金精算の確認結果","nextHook":"現金の照合結果を次の業務へ引き継ぐ。","semantic":{"questionId":"FY27-R-J120","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-R-J020"],"knowledgeLinks":{"prerequisite":["FY27-R-J020"],"related":[],"nextConcept":[]},"hintStages":["報告された費用と補給の時点を確認する。","3種類の費用を合計し、支払元の資産の減少と照合する。"],"explanationModel":{"summary":[{"text":"報告時に3つの費用を借方へ記録し、補給した手元現金14,600円を貸方に記録します。同時補給のため小口現金勘定の増減は相殺されます。","evidenceRef":"question"}],"calculation":[{"label":"補給額","expression":"6400 ＋ 2700 ＋ 5500","result":14600,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"同時補給","expected":"報告時の費用合計と補給額が一致する。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 14600 円、貸方合計 14600 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":18,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J147","replaces":"J147","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"普通預金による仕入決済","question":"三分法を採用している。普通預金残高は150,000円である。商品72,000円を仕入れ、代金を普通預金から振り込んだ。振込手数料はない。仕訳しなさい。","materials":[{"取引":"商品仕入","金額":72000},{"取引":"振込前普通預金残高","金額":150000}],"answer":{"debit":[{"account":"仕入","amount":72000}],"credit":[{"account":"普通預金","amount":72000}]},"explanation":"仕入が72,000円増えるので借方、普通預金が同額減るので貸方です。振込後残高は78,000円ですが、仕訳に記入するのは取引額です。","scene":"決算前の振込確認","story":"仕入代金と銀行の振込額を確認する。","npcDialogue":"水野先輩「残高と今回の取引額は違うよ。仕訳の根拠を説明して。」","chapter":10,"difficulty":2,"learningRole":"transfer","variantGroup":"普通預金による仕入決済","mission":"仕入代金と銀行の振込額を確認する。","workResult":"普通預金による仕入決済の確認結果","nextHook":"取引の決済状況を次の照合に引き継ぐ。","semantic":{"questionId":"FY27-R-J147","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J004","J011"],"knowledgeLinks":{"prerequisite":["J004","J011"],"related":[],"nextConcept":[]},"hintStages":["預金残高と今回の振込額を区別する。","三分法の仕入と預金の減少を取引額で記録する。"],"explanationModel":{"summary":[{"text":"仕入が72,000円増えるので借方、普通預金が同額減るので貸方です。振込後残高は78,000円ですが、仕訳に記入するのは取引額です。","evidenceRef":"question"}],"calculation":[{"label":"仕入代金","expression":"72000（今回の振込額）","result":72000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"振込後預金残高（参考）","expression":"150000 − 72000","result":78000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"記帳額","expected":"仕訳に記入するのは今回の取引額である。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 72000 円、貸方合計 72000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":19,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J148","replaces":"J148","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"電子記録債権","question":"得意先に対する売掛金92,000円について、双方の合意に基づき電子記録債権の発生記録を行った。仕訳しなさい。","materials":[{"取引":"売掛金から電子記録債権へ","金額":92000}],"answer":{"debit":[{"account":"電子記録債権","amount":92000}],"credit":[{"account":"売掛金","amount":92000}]},"explanation":"売掛金から電子記録債権への振替です。電子記録債権が増えるので借方、売掛金が減るので貸方です。売上を再計上しません。","scene":"回収方法の変更","story":"得意先の売掛金から電子記録債権への移行を確認する。","npcDialogue":"高橋「先方から発生記録の確認が届いた。売上記録と重複しないよう頼む。」","chapter":10,"difficulty":1,"learningRole":"core","variantGroup":"電子記録債権","mission":"得意先の売掛金から電子記録債権への移行を確認する。","workResult":"電子記録債権の確認結果","nextHook":"支払側の発生記録も照合する。","semantic":{"questionId":"FY27-R-J148","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J013"],"knowledgeLinks":{"prerequisite":["J013"],"related":[],"nextConcept":[]},"hintStages":["売上の発生時と債権の振替時を区別する。","増える債権と減る債権を同じ取引額で記録する。"],"explanationModel":{"summary":[{"text":"売掛金から電子記録債権への振替です。電子記録債権が増えるので借方、売掛金が減るので貸方です。売上を再計上しません。","evidenceRef":"question"}],"calculation":[{"label":"債権・債務の振替額","expression":"92000（合意した発生記録額）","result":92000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"振替","expected":"元の債権・債務を消去し、売上・仕入を再計上しない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 92000 円、貸方合計 92000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":20,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J149","replaces":"J149","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"電子記録債務","question":"仕入先に対する買掛金68,000円について、双方の合意に基づき電子記録債務の発生記録を行った。仕訳しなさい。","materials":[{"取引":"買掛金から電子記録債務へ","金額":68000}],"answer":{"debit":[{"account":"買掛金","amount":68000}],"credit":[{"account":"電子記録債務","amount":68000}]},"explanation":"買掛金が減るので借方、電子記録債務が増えるので貸方です。新たな仕入はありません。","scene":"支払予定の発生記録","story":"仕入先との合意による債務の振替を確認する。","npcDialogue":"社長「新しい支払予定が届いた。元の買掛金と二重になっていないか確かめて。」","chapter":11,"difficulty":1,"learningRole":"drill","variantGroup":"電子記録債務","mission":"仕入先との合意による債務の振替を確認する。","workResult":"電子記録債務の確認結果","nextHook":"決済記録の照合へ進む。","semantic":{"questionId":"FY27-R-J149","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["J012"],"knowledgeLinks":{"prerequisite":["J012"],"related":[],"nextConcept":[]},"hintStages":["新たな仕入と債務の振替を区別する。","減る買掛金と増える電子記録債務を対応させる。"],"explanationModel":{"summary":[{"text":"買掛金が減るので借方、電子記録債務が増えるので貸方です。新たな仕入はありません。","evidenceRef":"question"}],"calculation":[{"label":"債権・債務の振替額","expression":"68000（合意した発生記録額）","result":68000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"振替","expected":"元の債権・債務を消去し、売上・仕入を再計上しない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 68000 円、貸方合計 68000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":21,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-J150","replaces":"J150","type":"journal","status":"CANDIDATE_NOT_APPROVED","category":"電子記録債権・債務の決済","question":"電子記録債権92,000円が決済され普通預金に入金された。同日、電子記録債務68,000円が普通預金から支払われた。二つの取引を合算せず、一つの複合仕訳として記入しなさい。","materials":[{"取引":"電子記録債権決済入金","金額":92000},{"取引":"電子記録債務決済出金","金額":68000}],"answer":{"debit":[{"account":"普通預金","amount":92000},{"account":"電子記録債務","amount":68000}],"credit":[{"account":"電子記録債権","amount":92000},{"account":"普通預金","amount":68000}]},"explanation":"入金は普通預金の増加、電子記録債権の減少。出金は電子記録債務の減少、普通預金の減少です。預金の入出金を相殺せず、両方を記帳します。","scene":"決算報告直前の入出金","story":"入金と出金を別々の記録として確認する。","npcDialogue":"水野先輩「入金と出金の両方が記録されている。報告の根拠を任せたよ。」","chapter":12,"difficulty":3,"learningRole":"drill","variantGroup":"電子記録債権・債務の決済","mission":"入金と出金を別々の記録として確認する。","workResult":"電子記録債権・債務の決済の確認結果","nextHook":"確定した決済記録を最終報告に反映する。","semantic":{"questionId":"FY27-R-J150","visibleInputs":["question","materials"],"dependencies":[]},"curriculumPrerequisites":["FY27-R-J148","FY27-R-J149"],"knowledgeLinks":{"prerequisite":["FY27-R-J148","FY27-R-J149"],"related":[],"nextConcept":[]},"hintStages":["入金と出金の二つの取引を分ける。","債権・債務の消滅と預金増減を相殺せずに記録する。"],"explanationModel":{"summary":[{"text":"入金は普通預金の増加、電子記録債権の減少。出金は電子記録債務の減少、普通預金の減少です。預金の入出金を相殺せず、両方を記帳します。","evidenceRef":"question"}],"calculation":[{"label":"入金額","expression":"92000（債権の決済）","result":92000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"出金額","expression":"68000（債務の決済）","result":68000,"cellId":null,"semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"相殺禁止","expected":"両方の決済を記帳し、差額だけを計上しない。","evidenceRefs":["materials"],"checkKind":"source-consistency"},{"label":"貸借一致","expected":"借方合計 160000 円、貸方合計 160000 円。取引条件と科目も別に確認する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}]},"teachingPresentation":"structured-always","candidateLearningOrder":22,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-L035","type":"ledger","category":"売掛金元帳","status":"CANDIDATE_NOT_APPROVED","question":"青空商店の売掛金元帳だけを作成する。資料から対象取引先の当月取引を選び、最後の取引日、増加額、減少額合計、期末残高を求めなさい。","materials":[{"日付":"6/1","取引先":"青空商店","取引":"期首残高","金額":70000},{"日付":"6/5","取引先":"青空商店","取引":"掛売上","金額":95000},{"日付":"6/9","取引先":"港商事","取引":"掛売上","金額":25000},{"日付":"6/15","取引先":"青空商店","取引":"売掛金回収","金額":60000},{"日付":"6/20","取引先":"青空商店","取引":"売上返品","金額":15000}],"table":{"columns":["item","value"],"rows":[{"item":"最後の取引日","value":"入力"},{"item":"増加額","value":"入力"},{"item":"減少額合計","value":"入力"},{"item":"期末残高","value":"入力"}],"inputCells":["lastDate","increase","decrease","ending"],"inputMetadata":{"lastDate":{"label":"最後の取引日","semanticType":"date"},"increase":{"label":"増加額","semanticType":"amount"},"decrease":{"label":"減少額合計","semanticType":"amount"},"ending":{"label":"期末残高","semanticType":"amount"}},"inputTypes":{"lastDate":"date","increase":"amount","decrease":"amount","ending":"amount"},"controlTypes":{"lastDate":"date","increase":"numeric","decrease":"numeric","ending":"numeric"}},"answer":{"cells":{"lastDate":"6/20","increase":95000,"decrease":75000,"ending":90000}},"explanation":"港商事の25,000円は別の取引先の元帳なので除外します。最後の取引日は6/20。期首残高70,000円＋増加額95,000円－減少額75,000円＝90,000円です。売掛金は資産の正常残高として借方です。","scene":"得意先別の残高照合","story":"対象得意先の記録だけを選別する。","npcDialogue":"高橋「青空商店の残高を問い合わせられた。他社分を混ぜないでね。」","replaces":"L035","chapter":10,"difficulty":2,"learningRole":"transfer","variantGroup":"売掛金元帳","mission":"対象得意先の記録だけを選別する。","workResult":"売掛金元帳の確認結果","nextHook":"仕入先別の残高確認へ進む。","semantic":{"questionId":"FY27-R-L035","visibleInputs":["question","materials","fixedCell"],"dependencies":[]},"curriculumPrerequisites":["J005","J010","L002"],"knowledgeLinks":{"prerequisite":["J005","J010","L002"],"related":[],"nextConcept":[]},"hintStages":["対象の取引先と取引期間を確認する。","期首残高に増加額を足し、減少額を引いて照合する。"],"explanationModel":{"summary":[{"text":"港商事の25,000円は別の取引先の元帳なので除外します。最後の取引日は6/20。期首残高70,000円＋増加額95,000円－減少額75,000円＝90,000円です。売掛金は資産の正常残高として借方です。","evidenceRef":"question"}],"calculation":[{"label":"増加額","expression":"95000","result":95000,"cellId":"increase","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"減少額","expression":"60000 ＋ 15000","result":75000,"cellId":"decrease","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"期末残高","expression":"70000 ＋ 95000 − 75000","result":90000,"cellId":"ending","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"対象取引先","expected":"青空商店の資料だけを用いる。期首残高と当月取引を分ける。","evidenceRefs":["materials"],"checkKind":"source-consistency"}],"transfer":[{"from":"取引資料・計算結果","decision":"最後の取引日","to":"最後の取引日","value":"6/20","semanticType":"date","cellId":"lastDate","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"増加額","to":"増加額","value":95000,"semanticType":"amount","cellId":"increase","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"減少額合計","to":"減少額合計","value":75000,"semanticType":"amount","cellId":"decrease","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"期末残高","to":"期末残高","value":90000,"semanticType":"amount","cellId":"ending","evidenceRefs":["materials"]}]},"teachingPresentation":"structured-always","candidateLearningOrder":23,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-L036","type":"ledger","category":"買掛金元帳","status":"CANDIDATE_NOT_APPROVED","question":"若葉物産の買掛金元帳だけを作成する。資料から対象取引先の当月取引を選び、最後の取引日、増加額、減少額合計、期末残高を求めなさい。","materials":[{"日付":"6/1","取引先":"若葉物産","取引":"期首残高","金額":85000},{"日付":"6/5","取引先":"若葉物産","取引":"掛仕入","金額":120000},{"日付":"6/9","取引先":"山川商事","取引":"掛仕入","金額":25000},{"日付":"6/15","取引先":"若葉物産","取引":"買掛金支払","金額":70000},{"日付":"6/20","取引先":"若葉物産","取引":"仕入返品","金額":10000}],"table":{"columns":["item","value"],"rows":[{"item":"最後の取引日","value":"入力"},{"item":"増加額","value":"入力"},{"item":"減少額合計","value":"入力"},{"item":"期末残高","value":"入力"}],"inputCells":["lastDate","increase","decrease","ending"],"inputMetadata":{"lastDate":{"label":"最後の取引日","semanticType":"date"},"increase":{"label":"増加額","semanticType":"amount"},"decrease":{"label":"減少額合計","semanticType":"amount"},"ending":{"label":"期末残高","semanticType":"amount"}},"inputTypes":{"lastDate":"date","increase":"amount","decrease":"amount","ending":"amount"},"controlTypes":{"lastDate":"date","increase":"numeric","decrease":"numeric","ending":"numeric"}},"answer":{"cells":{"lastDate":"6/20","increase":120000,"decrease":80000,"ending":125000}},"explanation":"山川商事の25,000円は別の取引先の元帳なので除外します。最後の取引日は6/20。期首残高85,000円＋増加額120,000円－減少額80,000円＝125,000円です。買掛金は負債の正常残高として貸方です。","scene":"仕入先別の残高照合","story":"対象仕入先の記録だけを選別する。","npcDialogue":"森「若葉物産への支払額を確認したい。別の仕入先の記録もあるから注意して。」","replaces":"L036","chapter":10,"difficulty":2,"learningRole":"transfer","variantGroup":"買掛金元帳","mission":"対象仕入先の記録だけを選別する。","workResult":"買掛金元帳の確認結果","nextHook":"決済予定を整理する。","semantic":{"questionId":"FY27-R-L036","visibleInputs":["question","materials","fixedCell"],"dependencies":[]},"curriculumPrerequisites":["J004","J011"],"knowledgeLinks":{"prerequisite":["J004","J011"],"related":[],"nextConcept":[]},"hintStages":["対象仕入先と取引期間を確認する。","負債の増加と減少を区別して期末残高を求める。"],"explanationModel":{"summary":[{"text":"山川商事の25,000円は別の取引先の元帳なので除外します。最後の取引日は6/20。期首残高85,000円＋増加額120,000円－減少額80,000円＝125,000円です。買掛金は負債の正常残高として貸方です。","evidenceRef":"question"}],"calculation":[{"label":"増加額","expression":"120000","result":120000,"cellId":"increase","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"減少額","expression":"70000 ＋ 10000","result":80000,"cellId":"decrease","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"期末残高","expression":"85000 ＋ 120000 − 80000","result":125000,"cellId":"ending","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"対象取引先","expected":"若葉物産の資料だけを用いる。期首残高と当月取引を分ける。","evidenceRefs":["materials"],"checkKind":"source-consistency"}],"transfer":[{"from":"取引資料・計算結果","decision":"最後の取引日","to":"最後の取引日","value":"6/20","semanticType":"date","cellId":"lastDate","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"増加額","to":"増加額","value":120000,"semanticType":"amount","cellId":"increase","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"減少額合計","to":"減少額合計","value":80000,"semanticType":"amount","cellId":"decrease","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"期末残高","to":"期末残高","value":125000,"semanticType":"amount","cellId":"ending","evidenceRefs":["materials"]}]},"teachingPresentation":"structured-always","candidateLearningOrder":24,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-L042","type":"ledger","category":"当座預金出納帳","status":"CANDIDATE_NOT_APPROVED","question":"当座預金出納帳に当期の3件を日付順に転記する。相手勘定は勘定科目名、区分は「入金」または「出金」で記入する。取引後残高と期末残高も求めなさい。資料はすべてで、手数料はない。","materials":[{"日付":"期首","取引":"期首残高","金額":180000},{"日付":"7/2","取引":"売掛金の振込回収","金額":125000},{"日付":"7/8","取引":"買掛金の振込支払","金額":83000},{"日付":"7/14","取引":"普通預金から当座預金へ振替","金額":40000}],"table":{"columns":["date","account","入出金","amount","balance"],"rows":[{"date":"期首","account":"前期繰越","入出金":null,"amount":null,"balance":180000},{"date":"入力","account":"入力","入出金":"入力","amount":"入力","balance":"入力"},{"date":"入力","account":"入力","入出金":"入力","amount":"入力","balance":"入力"},{"date":"入力","account":"入力","入出金":"入力","amount":"入力","balance":"入力"},{"date":"期末","account":"残高","入出金":null,"amount":null,"balance":"入力"}],"inputCells":["date1","account1","direction1","amount1","balance1","date2","account2","direction2","amount2","balance2","date3","account3","direction3","amount3","balance3","ending"],"inputMetadata":{"date1":{"label":"1件目 日付","semanticType":"date"},"account1":{"label":"1件目 相手勘定","semanticType":"text"},"direction1":{"label":"1件目 入金・出金","semanticType":"text"},"amount1":{"label":"1件目 取引金額","semanticType":"amount"},"balance1":{"label":"1件目 取引後残高","semanticType":"amount"},"date2":{"label":"2件目 日付","semanticType":"date"},"account2":{"label":"2件目 相手勘定","semanticType":"text"},"direction2":{"label":"2件目 入金・出金","semanticType":"text"},"amount2":{"label":"2件目 取引金額","semanticType":"amount"},"balance2":{"label":"2件目 取引後残高","semanticType":"amount"},"date3":{"label":"3件目 日付","semanticType":"date"},"account3":{"label":"3件目 相手勘定","semanticType":"text"},"direction3":{"label":"3件目 入金・出金","semanticType":"text"},"amount3":{"label":"3件目 取引金額","semanticType":"amount"},"balance3":{"label":"3件目 取引後残高","semanticType":"amount"},"ending":{"label":"期末残高","semanticType":"amount"}},"inputTypes":{"date1":"date","account1":"text","direction1":"text","amount1":"amount","balance1":"amount","date2":"date","account2":"text","direction2":"text","amount2":"amount","balance2":"amount","date3":"date","account3":"text","direction3":"text","amount3":"amount","balance3":"amount","ending":"amount"},"controlTypes":{"date1":"date","account1":"text","direction1":"text","amount1":"numeric","balance1":"numeric","date2":"date","account2":"text","direction2":"text","amount2":"numeric","balance2":"numeric","date3":"date","account3":"text","direction3":"text","amount3":"numeric","balance3":"numeric","ending":"numeric"}},"answer":{"cells":{"date1":"7/2","account1":"売掛金","direction1":"入金","amount1":125000,"balance1":305000,"date2":"7/8","account2":"買掛金","direction2":"出金","amount2":83000,"balance2":222000,"date3":"7/14","account3":"普通預金","direction3":"入金","amount3":40000,"balance3":262000,"ending":262000}},"explanation":"期首180,000円。7/2 売掛金 入金125,000円、残高305,000円。7/8 買掛金 出金83,000円、残高222,000円。7/14 普通預金 入金40,000円、残高262,000円。期末残高は262,000円です。入金は資産の増加、出金は資産の減少となります。","scene":"銀行明細の転記","story":"銀行の入出金を日付順に記帳する。","npcDialogue":"水野先輩「振替と回収と支払が混ざっている。順番に追ってみよう。」","replaces":"L042","chapter":9,"difficulty":3,"learningRole":"transfer","variantGroup":"当座預金出納帳","mission":"銀行の入出金を日付順に記帳する。","workResult":"当座預金出納帳の確認結果","nextHook":"現金出納帳の照合へ進む。","semantic":{"questionId":"FY27-R-L042","visibleInputs":["question","materials","fixedCell"],"dependencies":[]},"curriculumPrerequisites":["J003","J010","J011"],"knowledgeLinks":{"prerequisite":["J003","J010","J011"],"related":[],"nextConcept":[]},"hintStages":["期首残高と日付順を確認する。","相手勘定と入出金を決め、前の残高から順番に計算する。"],"explanationModel":{"summary":[{"text":"期首180,000円。7/2 売掛金 入金125,000円、残高305,000円。7/8 買掛金 出金83,000円、残高222,000円。7/14 普通預金 入金40,000円、残高262,000円。期末残高は262,000円です。入金は資産の増加、出金は資産の減少となります。","evidenceRef":"question"}],"calculation":[{"label":"7/2の取引後残高","expression":"180000 ＋ 125000","result":305000,"cellId":"balance1","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"7/8の取引後残高","expression":"305000 − 83000","result":222000,"cellId":"balance2","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"7/14の取引後残高","expression":"222000 ＋ 40000","result":262000,"cellId":"balance3","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"期末残高","expression":"262000（最終取引後残高）","result":262000,"cellId":"ending","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"残高連続性","expected":"期首から各取引を日付順に反映し、期末残高を最終行と照合する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}],"transfer":[{"from":"取引資料・計算結果","decision":"1件目 日付","to":"1件目 日付","value":"7/2","semanticType":"date","cellId":"date1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 相手勘定","to":"1件目 相手勘定","value":"売掛金","semanticType":"text","cellId":"account1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 入金・出金","to":"1件目 入金・出金","value":"入金","semanticType":"text","cellId":"direction1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 取引金額","to":"1件目 取引金額","value":125000,"semanticType":"amount","cellId":"amount1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 取引後残高","to":"1件目 取引後残高","value":305000,"semanticType":"amount","cellId":"balance1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 日付","to":"2件目 日付","value":"7/8","semanticType":"date","cellId":"date2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 相手勘定","to":"2件目 相手勘定","value":"買掛金","semanticType":"text","cellId":"account2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 入金・出金","to":"2件目 入金・出金","value":"出金","semanticType":"text","cellId":"direction2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 取引金額","to":"2件目 取引金額","value":83000,"semanticType":"amount","cellId":"amount2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 取引後残高","to":"2件目 取引後残高","value":222000,"semanticType":"amount","cellId":"balance2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 日付","to":"3件目 日付","value":"7/14","semanticType":"date","cellId":"date3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 相手勘定","to":"3件目 相手勘定","value":"普通預金","semanticType":"text","cellId":"account3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 入金・出金","to":"3件目 入金・出金","value":"入金","semanticType":"text","cellId":"direction3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 取引金額","to":"3件目 取引金額","value":40000,"semanticType":"amount","cellId":"amount3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 取引後残高","to":"3件目 取引後残高","value":262000,"semanticType":"amount","cellId":"balance3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"期末残高","to":"期末残高","value":262000,"semanticType":"amount","cellId":"ending","evidenceRefs":["materials"]}]},"teachingPresentation":"structured-always","candidateLearningOrder":25,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-R-L043","type":"ledger","category":"現金出納帳","status":"CANDIDATE_NOT_APPROVED","question":"現金出納帳に当期の3件を日付順に転記する。相手勘定は勘定科目名、区分は「入金」または「出金」で記入する。取引後残高と期末残高も求めなさい。資料はすべてで、手数料はない。","materials":[{"日付":"期首","取引":"期首残高","金額":55000},{"日付":"8/3","取引":"現金売上","金額":42000},{"日付":"8/9","取引":"通信費を現金支払","金額":7000},{"日付":"8/16","取引":"消耗品費を現金支払","金額":20000}],"table":{"columns":["date","account","入出金","amount","balance"],"rows":[{"date":"期首","account":"前期繰越","入出金":null,"amount":null,"balance":55000},{"date":"入力","account":"入力","入出金":"入力","amount":"入力","balance":"入力"},{"date":"入力","account":"入力","入出金":"入力","amount":"入力","balance":"入力"},{"date":"入力","account":"入力","入出金":"入力","amount":"入力","balance":"入力"},{"date":"期末","account":"残高","入出金":null,"amount":null,"balance":"入力"}],"inputCells":["date1","account1","direction1","amount1","balance1","date2","account2","direction2","amount2","balance2","date3","account3","direction3","amount3","balance3","ending"],"inputMetadata":{"date1":{"label":"1件目 日付","semanticType":"date"},"account1":{"label":"1件目 相手勘定","semanticType":"text"},"direction1":{"label":"1件目 入金・出金","semanticType":"text"},"amount1":{"label":"1件目 取引金額","semanticType":"amount"},"balance1":{"label":"1件目 取引後残高","semanticType":"amount"},"date2":{"label":"2件目 日付","semanticType":"date"},"account2":{"label":"2件目 相手勘定","semanticType":"text"},"direction2":{"label":"2件目 入金・出金","semanticType":"text"},"amount2":{"label":"2件目 取引金額","semanticType":"amount"},"balance2":{"label":"2件目 取引後残高","semanticType":"amount"},"date3":{"label":"3件目 日付","semanticType":"date"},"account3":{"label":"3件目 相手勘定","semanticType":"text"},"direction3":{"label":"3件目 入金・出金","semanticType":"text"},"amount3":{"label":"3件目 取引金額","semanticType":"amount"},"balance3":{"label":"3件目 取引後残高","semanticType":"amount"},"ending":{"label":"期末残高","semanticType":"amount"}},"inputTypes":{"date1":"date","account1":"text","direction1":"text","amount1":"amount","balance1":"amount","date2":"date","account2":"text","direction2":"text","amount2":"amount","balance2":"amount","date3":"date","account3":"text","direction3":"text","amount3":"amount","balance3":"amount","ending":"amount"},"controlTypes":{"date1":"date","account1":"text","direction1":"text","amount1":"numeric","balance1":"numeric","date2":"date","account2":"text","direction2":"text","amount2":"numeric","balance2":"numeric","date3":"date","account3":"text","direction3":"text","amount3":"numeric","balance3":"numeric","ending":"numeric"}},"answer":{"cells":{"date1":"8/3","account1":"売上","direction1":"入金","amount1":42000,"balance1":97000,"date2":"8/9","account2":"通信費","direction2":"出金","amount2":7000,"balance2":90000,"date3":"8/16","account3":"消耗品費","direction3":"出金","amount3":20000,"balance3":70000,"ending":70000}},"explanation":"期首55,000円。8/3 売上 入金42,000円、残高97,000円。8/9 通信費 出金7,000円、残高90,000円。8/16 消耗品費 出金20,000円、残高70,000円。期末残高は70,000円です。入金は資産の増加、出金は資産の減少となります。","scene":"現金出納記録の転記","story":"現金の受払を日付順に記帳する。","npcDialogue":"森「現金の記録を締めたい。レジと領収書から確認してね。」","replaces":"L043","chapter":9,"difficulty":3,"learningRole":"transfer","variantGroup":"現金出納帳","mission":"現金の受払を日付順に記帳する。","workResult":"現金出納帳の確認結果","nextHook":"決算整理前の残高を確定する。","semantic":{"questionId":"FY27-R-L043","visibleInputs":["question","materials","fixedCell"],"dependencies":[]},"curriculumPrerequisites":["J002","L001"],"knowledgeLinks":{"prerequisite":["J002","L001"],"related":[],"nextConcept":[]},"hintStages":["入金と出金に分けて並べる。","前の残高に入金を足し出金を引く手順を繰り返す。"],"explanationModel":{"summary":[{"text":"期首55,000円。8/3 売上 入金42,000円、残高97,000円。8/9 通信費 出金7,000円、残高90,000円。8/16 消耗品費 出金20,000円、残高70,000円。期末残高は70,000円です。入金は資産の増加、出金は資産の減少となります。","evidenceRef":"question"}],"calculation":[{"label":"8/3の取引後残高","expression":"55000 ＋ 42000","result":97000,"cellId":"balance1","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"8/9の取引後残高","expression":"97000 − 7000","result":90000,"cellId":"balance2","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"8/16の取引後残高","expression":"90000 − 20000","result":70000,"cellId":"balance3","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"期末残高","expression":"70000（最終取引後残高）","result":70000,"cellId":"ending","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"残高連続性","expected":"期首から各取引を日付順に反映し、期末残高を最終行と照合する。","evidenceRefs":["materials"],"checkKind":"source-consistency"}],"transfer":[{"from":"取引資料・計算結果","decision":"1件目 日付","to":"1件目 日付","value":"8/3","semanticType":"date","cellId":"date1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 相手勘定","to":"1件目 相手勘定","value":"売上","semanticType":"text","cellId":"account1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 入金・出金","to":"1件目 入金・出金","value":"入金","semanticType":"text","cellId":"direction1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 取引金額","to":"1件目 取引金額","value":42000,"semanticType":"amount","cellId":"amount1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"1件目 取引後残高","to":"1件目 取引後残高","value":97000,"semanticType":"amount","cellId":"balance1","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 日付","to":"2件目 日付","value":"8/9","semanticType":"date","cellId":"date2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 相手勘定","to":"2件目 相手勘定","value":"通信費","semanticType":"text","cellId":"account2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 入金・出金","to":"2件目 入金・出金","value":"出金","semanticType":"text","cellId":"direction2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 取引金額","to":"2件目 取引金額","value":7000,"semanticType":"amount","cellId":"amount2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"2件目 取引後残高","to":"2件目 取引後残高","value":90000,"semanticType":"amount","cellId":"balance2","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 日付","to":"3件目 日付","value":"8/16","semanticType":"date","cellId":"date3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 相手勘定","to":"3件目 相手勘定","value":"消耗品費","semanticType":"text","cellId":"account3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 入金・出金","to":"3件目 入金・出金","value":"出金","semanticType":"text","cellId":"direction3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 取引金額","to":"3件目 取引金額","value":20000,"semanticType":"amount","cellId":"amount3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"3件目 取引後残高","to":"3件目 取引後残高","value":70000,"semanticType":"amount","cellId":"balance3","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"期末残高","to":"期末残高","value":70000,"semanticType":"amount","cellId":"ending","evidenceRefs":["materials"]}]},"teachingPresentation":"structured-always","candidateLearningOrder":26,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-C001","type":"comprehensive","category":"商品売買と決算","status":"CANDIDATE_NOT_APPROVED","question":"商品売買は販売のつど売上原価に振り替える方法とする。期首残高および当期の全取引は次のとおりである。商品の単価は期首・仕入とも同一。ほかの取引・税金・整理事項はない。売上高、売上原価、商品残高、普通預金、売掛金、当期純利益、資産合計、期末純資産を求めなさい。","materials":[{"項目":"期首普通預金","金額":300000},{"項目":"期首商品数量","数量":"40個"},{"項目":"商品単価","金額":2000},{"項目":"仕入数量（普通預金支払）","数量":"30個"},{"項目":"販売数量（掛け）","数量":"50個"},{"項目":"販売単価","金額":3200},{"項目":"支払家賃（普通預金支払）","金額":18000},{"項目":"期首資本金","金額":380000}],"table":{"columns":["item","amount"],"rows":[{"item":"売上高","amount":"入力"},{"item":"売上原価","amount":"入力"},{"item":"商品残高","amount":"入力"},{"item":"普通預金","amount":"入力"},{"item":"売掛金","amount":"入力"},{"item":"当期純利益","amount":"入力"},{"item":"資産合計","amount":"入力"},{"item":"期末純資産","amount":"入力"}],"inputCells":["sales","cost","inventory","bank","receivable","profit","assets","equity"],"inputMetadata":{"sales":{"label":"売上高","semanticType":"amount"},"cost":{"label":"売上原価","semanticType":"amount"},"inventory":{"label":"商品残高","semanticType":"amount"},"bank":{"label":"普通預金","semanticType":"amount"},"receivable":{"label":"売掛金","semanticType":"amount"},"profit":{"label":"当期純利益","semanticType":"amount"},"assets":{"label":"資産合計","semanticType":"amount"},"equity":{"label":"期末純資産","semanticType":"amount"}},"inputTypes":{"sales":"amount","cost":"amount","inventory":"amount","bank":"amount","receivable":"amount","profit":"amount","assets":"amount","equity":"amount"},"controlTypes":{"sales":"numeric","cost":"numeric","inventory":"numeric","bank":"numeric","receivable":"numeric","profit":"numeric","assets":"numeric","equity":"numeric"}},"answer":{"cells":{"sales":160000,"cost":100000,"inventory":40000,"bank":222000,"receivable":160000,"profit":42000,"assets":422000,"equity":422000}},"explanation":"50個×3,200円＝売上160,000円、50個×2,000円＝売上原価100,000円。残り20個×2,000円＝商品40,000円。普通預金は300,000−60,000−18,000＝222,000円。掛売上は売掛金160,000円。利益42,000円、資産422,000円＝資本金380,000円＋利益42,000円。","scene":"売上と在庫の最終報告","story":"売上・原価・残高を決算報告にまとめる。","npcDialogue":"社長「売上が増えた理由だけでなく、利益と残った商品も説明してほしい。」","chapter":12,"difficulty":4,"learningRole":"transfer","variantGroup":"商品売買と決算","mission":"売上・原価・残高を決算報告にまとめる。","workResult":"商品売買と決算の確認結果","nextHook":"利益と資産の根拠を決算報告へつなぐ。","semantic":{"questionId":"FY27-C001","visibleInputs":["question","materials","fixedCell"],"dependencies":[]},"curriculumPrerequisites":["FY27-SALE-001","FY27-SALE-004","F001"],"knowledgeLinks":{"prerequisite":["FY27-SALE-001","FY27-SALE-004","F001"],"related":[],"nextConcept":[]},"hintStages":["販売数量と期末数量を区別する。","仕訳から預金・商品・売掛金の残高を求め、利益と純資産を照合する。"],"explanationModel":{"summary":[{"text":"50個×3,200円＝売上160,000円、50個×2,000円＝売上原価100,000円。残り20個×2,000円＝商品40,000円。普通預金は300,000−60,000−18,000＝222,000円。掛売上は売掛金160,000円。利益42,000円、資産422,000円＝資本金380,000円＋利益42,000円。","evidenceRef":"question"}],"calculation":[{"label":"売上高","expression":"50 × 3200","result":160000,"cellId":"sales","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"売上原価","expression":"50 × 2000","result":100000,"cellId":"cost","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"商品残高","expression":"(40 ＋ 30 − 50) × 2000","result":40000,"cellId":"inventory","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"普通預金","expression":"300000 − 30 × 2000 − 18000","result":222000,"cellId":"bank","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"売掛金","expression":"160000（掛売上の全額）","result":160000,"cellId":"receivable","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"当期純利益","expression":"160000 − 100000 − 18000","result":42000,"cellId":"profit","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"資産合計","expression":"40000 ＋ 222000 ＋ 160000","result":422000,"cellId":"assets","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"期末純資産","expression":"380000 ＋ 42000","result":422000,"cellId":"equity","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"貸借対照表の一致","expected":"負債はないため、資産合計 422000 円＝純資産 422000 円。","evidenceRefs":["materials"],"checkKind":"source-consistency"}],"transfer":[{"from":"取引資料・計算結果","decision":"売上高","to":"売上高","value":160000,"semanticType":"amount","cellId":"sales","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"売上原価","to":"売上原価","value":100000,"semanticType":"amount","cellId":"cost","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"商品残高","to":"商品残高","value":40000,"semanticType":"amount","cellId":"inventory","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"普通預金","to":"普通預金","value":222000,"semanticType":"amount","cellId":"bank","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"売掛金","to":"売掛金","value":160000,"semanticType":"amount","cellId":"receivable","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"当期純利益","to":"当期純利益","value":42000,"semanticType":"amount","cellId":"profit","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"資産合計","to":"資産合計","value":422000,"semanticType":"amount","cellId":"assets","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"期末純資産","to":"期末純資産","value":422000,"semanticType":"amount","cellId":"equity","evidenceRefs":["materials"]}]},"teachingPresentation":"structured-always","candidateLearningOrder":27,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"},
    {"id":"FY27-C002","type":"comprehensive","category":"固定資産と決算","status":"CANDIDATE_NOT_APPROVED","question":"期首残高と当期の処理は資料のとおり。備品Aは期首に廃棄し、処分費用を普通預金から支払った。売却収入なし。備品Bは定率法・間接法で1年分を償却する。ほかの取引・税金・整理事項はない。除却損、減価償却費、備品取得原価、累計額、帳簿価額、普通預金、当期純損失、資産合計、期末純資産を求めなさい。","materials":[{"項目":"期首普通預金","金額":300000},{"項目":"A取得原価","金額":100000},{"項目":"A期首累計額","金額":60000},{"項目":"A処分費用","金額":5000},{"項目":"B取得原価","金額":140000},{"項目":"B期首累計額","金額":0},{"項目":"B定率法償却率","割合":"25％"},{"項目":"期首資本金","金額":480000}],"table":{"columns":["item","amount"],"rows":[{"item":"固定資産除却損","amount":"入力"},{"item":"減価償却費","amount":"入力"},{"item":"残存備品取得原価","amount":"入力"},{"item":"減価償却累計額","amount":"入力"},{"item":"残存備品帳簿価額","amount":"入力"},{"item":"普通預金","amount":"入力"},{"item":"当期純損失（正の金額）","amount":"入力"},{"item":"資産合計","amount":"入力"},{"item":"期末純資産","amount":"入力"}],"inputCells":["loss","depreciation","cost","accumulated","book","bank","netLoss","assets","equity"],"inputMetadata":{"loss":{"label":"固定資産除却損","semanticType":"amount"},"depreciation":{"label":"減価償却費","semanticType":"amount"},"cost":{"label":"残存備品取得原価","semanticType":"amount"},"accumulated":{"label":"減価償却累計額","semanticType":"amount"},"book":{"label":"残存備品帳簿価額","semanticType":"amount"},"bank":{"label":"普通預金","semanticType":"amount"},"netLoss":{"label":"当期純損失（正の金額）","semanticType":"amount"},"assets":{"label":"資産合計","semanticType":"amount"},"equity":{"label":"期末純資産","semanticType":"amount"}},"inputTypes":{"loss":"amount","depreciation":"amount","cost":"amount","accumulated":"amount","book":"amount","bank":"amount","netLoss":"amount","assets":"amount","equity":"amount"},"controlTypes":{"loss":"numeric","depreciation":"numeric","cost":"numeric","accumulated":"numeric","book":"numeric","bank":"numeric","netLoss":"numeric","assets":"numeric","equity":"numeric"}},"answer":{"cells":{"loss":45000,"depreciation":35000,"cost":140000,"accumulated":35000,"book":105000,"bank":295000,"netLoss":80000,"assets":400000,"equity":400000}},"explanation":"Aの帳簿価額40,000円と処分費用5,000円の合計が除却損45,000円。Bは140,000×25％＝35,000円の償却、帳簿価額105,000円。普通預金295,000円、損失80,000円、資産400,000円＝資本金480,000円−損失80,000円。","scene":"設備更新の最終報告","story":"廃棄と当期償却の影響を決算報告にまとめる。","npcDialogue":"社長「古い設備の処分と残った設備の価値を別々に説明してくれ。」","chapter":12,"difficulty":4,"learningRole":"transfer","variantGroup":"固定資産と決算","mission":"廃棄と当期償却の影響を決算報告にまとめる。","workResult":"固定資産と決算の確認結果","nextHook":"今年度の設備管理の根拠を最終報告に引き継ぐ。","semantic":{"questionId":"FY27-C002","visibleInputs":["question","materials","fixedCell"],"dependencies":[]},"curriculumPrerequisites":["FY27-DISPOSAL-001","FY27-DB-001","D019"],"knowledgeLinks":{"prerequisite":["FY27-DISPOSAL-001","FY27-DB-001","D019"],"related":[],"nextConcept":[]},"hintStages":["廃棄した備品と残存備品を分ける。","除却損、当期償却、残存帳簿価額を求め、損失と純資産を照合する。"],"explanationModel":{"summary":[{"text":"Aの帳簿価額40,000円と処分費用5,000円の合計が除却損45,000円。Bは140,000×25％＝35,000円の償却、帳簿価額105,000円。普通預金295,000円、損失80,000円、資産400,000円＝資本金480,000円−損失80,000円。","evidenceRef":"question"}],"calculation":[{"label":"固定資産除却損","expression":"100000 − 60000 ＋ 5000","result":45000,"cellId":"loss","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"減価償却費","expression":"(140000 − 0) × 25％","result":35000,"cellId":"depreciation","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"残存備品取得原価","expression":"140000（備品Bのみ）","result":140000,"cellId":"cost","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"減価償却累計額","expression":"0 ＋ 35000","result":35000,"cellId":"accumulated","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"残存備品帳簿価額","expression":"140000 − 35000","result":105000,"cellId":"book","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"普通預金","expression":"300000 − 5000","result":295000,"cellId":"bank","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"当期純損失","expression":"45000 ＋ 35000","result":80000,"cellId":"netLoss","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"資産合計","expression":"295000 ＋ 105000","result":400000,"cellId":"assets","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]},{"label":"期末純資産","expression":"480000 − 80000","result":400000,"cellId":"equity","semanticType":"amount","derivation":"calculated","operands":[],"evidenceRefs":["materials"]}],"checks":[{"label":"貸借対照表の一致","expected":"負債はないため、資産合計 400000 円＝純資産 400000 円。","evidenceRefs":["materials"],"checkKind":"source-consistency"}],"transfer":[{"from":"取引資料・計算結果","decision":"固定資産除却損","to":"固定資産除却損","value":45000,"semanticType":"amount","cellId":"loss","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"減価償却費","to":"減価償却費","value":35000,"semanticType":"amount","cellId":"depreciation","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"残存備品取得原価","to":"残存備品取得原価","value":140000,"semanticType":"amount","cellId":"cost","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"減価償却累計額","to":"減価償却累計額","value":35000,"semanticType":"amount","cellId":"accumulated","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"残存備品帳簿価額","to":"残存備品帳簿価額","value":105000,"semanticType":"amount","cellId":"book","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"普通預金","to":"普通預金","value":295000,"semanticType":"amount","cellId":"bank","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"当期純損失（正の金額）","to":"当期純損失（正の金額）","value":80000,"semanticType":"amount","cellId":"netLoss","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"資産合計","to":"資産合計","value":400000,"semanticType":"amount","cellId":"assets","evidenceRefs":["materials"]},{"from":"取引資料・計算結果","decision":"期末純資産","to":"期末純資産","value":400000,"semanticType":"amount","cellId":"equity","evidenceRefs":["materials"]}]},"teachingPresentation":"structured-always","candidateLearningOrder":28,"examReadiness":"NOT_APPROVED","scopeReview":"PENDING"}
  ];
  const records = {
    "J001": {"contentDigest":"bbb897b5e616f281c481ef64631ddc0f51438ecfa0457793692675f6e7d2fc80","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J002": {"contentDigest":"23fdf1a3aa9897f61464b3b7ab8d6c70b554db5a6dec6c23d9b697a95d1107e4","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J003": {"contentDigest":"1d881d906b0000c9dec303b2eea508118170051efda2cbc271122648092aa215","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J004": {"contentDigest":"5ef790004c2b63052dc755155246e434e9f3ef6c536abd395ec6876faf0b98ca","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J005": {"contentDigest":"a68a5f8d88b36fc7170004cfaafaf9c8d1f6710861e58a0dd97187ff5cace3c1","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J006": {"contentDigest":"b8fcf0d95d448ad69ed4859f684f84a2e6491d4ff19e8bfaec0287f7073851d5","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J007": {"contentDigest":"69041a8e087424c24a22ffee567b2f713c5bb8a58fe6e7222990e5b3a4bec7f3","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J008": {"contentDigest":"30eb0caeab9ad7080f4d20d1875f6e270731fe5de99fe114fdfd41c27c85124c","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J009": {"contentDigest":"e18ad5c0373214a83384a98e9bd13fab1d8d4eece7f748690a9b90091337943c","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J010": {"contentDigest":"a24247aa97ac98ae93a9bb22ded9aff36b266b7bb16d98e3bdb676129b8de8b8","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J011": {"contentDigest":"bde2463906fa412a9a8ce390a5613da84d6f1825bd0193cb3d563d4885ee6dab","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J012": {"contentDigest":"369cb9677e16e8e0d7b1af1e14eda8c6e78bbf9cec463856c1a8580d1e6ff95a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J013": {"contentDigest":"e9e5c2bba5b3cecb43c58b0106f05498565f2fa7f3aba4bacc8586cec5629336","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J014": {"contentDigest":"c7859ffd2204670c156d7bc8fc367645c6fb5031b823b38c41f752f6c28c9ab2","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J015": {"contentDigest":"c47d426e39d333c8ece982cccf045b1342ed2ad4ad01e93505dc4ca0e3cb5549","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J016": {"contentDigest":"c639323dc65a6e141f23b938b34ad7fbf6f0b379ce07a19f83e4913b1027c935","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J017": {"contentDigest":"15bac60a02876cd04760f120b948583a1bcd85cf47710406dc1b65493feded81","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J018": {"contentDigest":"bdef45e55b998a41b5458c22dc825b3ec4d87fb183dba3cd7325204ec489d3f7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J019": {"contentDigest":"2a9e518af1df5adaeeb1f808b667487ba6fca41b44c74b2dba736de0d9292b9b","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J019","fy2027Approved":false},
    "J020": {"contentDigest":"bcf065804c05ab2eb567e954f67aea89ff12bf3359a49eee56d25d30151045c0","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J020","fy2027Approved":false},
    "J021": {"contentDigest":"633918ebdb9e3a9cc27ee47421e6fc3ca06516192d911755df170b5007537309","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J022": {"contentDigest":"ea2baeabf6eefb81d1407f746e94cf0fabae137fc3667d1366f2773bfd72cbbd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J023": {"contentDigest":"08e52e0e45fb6070820acbfc3df20c417ef7f7590d279191cbb52f90c84dbbcc","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J024": {"contentDigest":"625c3cd167bc2c68e1a66c1c5fd866b80ebd22856dc9fb9ebfb8488c7402179d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J025": {"contentDigest":"f64c1a091ec8ec46031e6c5f5db257a00a6449974b59d45a90a07a1ef2564c37","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J026": {"contentDigest":"13f48a762cad5e96a0979725b99f3272ce562cb2f6cbbc1f44cac9a50165f7ce","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J027": {"contentDigest":"febd90362e8332296599722618ab1d4f222fa8f60f90e261b183d36849f77969","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J028": {"contentDigest":"7e70813ee4ac8710073d5ed568fc695d562924d43f302c7629738108e073caed","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J029": {"contentDigest":"d3e7fb4b1a6e6f4dec0077fd3ea98bcbd3a115f77c061b9f8c497b365318ee32","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J030": {"contentDigest":"e5b845b9cb365977a89060550ec5e15079e3e7fb5c78f3f1bb16915579c3789f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J031": {"contentDigest":"a1938dc386697f0cada7ef3fe11c1404e21feaa1eda76179218c6183ec83de22","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J032": {"contentDigest":"74571b2a1f4e1d83d6122aba137e1399d67ef0fdc6c4689667f0155f6aadae99","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J033": {"contentDigest":"4e33f304881dc695316c374676dbe65f1c6867810a6e2ddd79c07c3905e41dcd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J034": {"contentDigest":"1779e8477e2320956fe47b1f16cd4d1504cb3ac9d9db7982cfaa9a65968f45e7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J035": {"contentDigest":"4effb597bc3d031529cdd8253003062993b0180bfae1b1f95fae64aed5ae7805","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J036": {"contentDigest":"b823a1421078630b585fef38ef680a473de409e8034ac615962c74e31511b48e","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J037": {"contentDigest":"035a6f827f97d00fbc4e48ab6aed853902a564e313c62e29b4af412683e084d9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J038": {"contentDigest":"53c837e439220dace89df942f1aba65c99c89b1fe8a3bd2ace28389765b253b5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J039": {"contentDigest":"9d199572ab81d1759295ae632135f77ffd096e4a2f8caf3f15e1f024a2336d36","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J040": {"contentDigest":"df1048aeac86c0f6365684cdde9164fff8615acc371c200a566e42b92d044021","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J041": {"contentDigest":"b8203d5396334c63e25b60120f78fec627a51842a8089709718586641d4f7ba7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J042": {"contentDigest":"a61df7a2dfc1a2d5052a81f0a4529d93c061d37f3d425ed17d29af91ad69fd14","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J043": {"contentDigest":"5cf369230f6a8b9136a21260d5384039162b09af8679b9e3fef1c25d8cd62158","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J044": {"contentDigest":"1add7fd791688e2475bb2622451658f04dd1c21391df361115932be407f70bea","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J045": {"contentDigest":"c3523c9ba385a736b4b40e199a573586a46aedf519a7fb23fa206e7faf444172","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J046": {"contentDigest":"4190ad9ac87a4e0e81294c563b300205e59424409a494e66b789bdf3c7b8d67c","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J047": {"contentDigest":"8b1de62468b299d249c5ea1d74d5b3e908f89c617b2c0359522f08ea5b1247a7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J048": {"contentDigest":"c99ae40dc089e5fa4e2c4bbde40ce78702ac3aedfb30448cf010f55d31d3705c","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J049": {"contentDigest":"af2a6732db3cc277d5c9d560e108d60cdecd5349c7b2dd1d6c89cc10919ed39c","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J050": {"contentDigest":"e480ec8d8edf6f623a2727394a38ab3b438cc3999f76c97a05251dbffcb86934","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J051": {"contentDigest":"3e7847368bc73dab3579ce2613c951e04cb283f5325f5e8b3f3a28c4c20b6100","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J052": {"contentDigest":"ee8b2aaa711df19ec98865337fc636e7eaac54191a3f13419ef130cac7da1737","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J053": {"contentDigest":"8ff89be376390325dd5abbdefd9f467e0527e4161446f50095352f192d9896bb","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J054": {"contentDigest":"cfbe362ce5d2312bb7f34313d0f19895b88e3fd214995e1feceb8bd8392326ff","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J055": {"contentDigest":"ca871a97a08c1a496a5f18642f0213dae938ca1a6d3e56eca1c67e5a0e4dd879","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J056": {"contentDigest":"b92af4d84685cd4d09900755c039fe7e510033e0f377d94c75a9d9c772c4b9df","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J057": {"contentDigest":"2a8582e68b4fe7902d5a63d1e32fefc31fb49af03ed39deb28432b43c267f594","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J058": {"contentDigest":"38e4da56c8817e0d52e5284ee1bd2208a371e9f0a201bf17ecb81d856afb3817","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J059": {"contentDigest":"235d32ed523984da414eb56213343d01657ae1f1be4685bc1e34501f7ae88165","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J060": {"contentDigest":"f8b06c4c901cbbc327dead9b5c0c56b172859e471bbc27f5dc873a9315fae9ae","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J061": {"contentDigest":"07eebf4be96fd72b565c42a228532c48d86bfea65f3c5eef10c80cbd68dde0d2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J062": {"contentDigest":"902bc35c578ed2123c2409f5b134601bbba124498ff9ae18f16480b3f4552488","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J063": {"contentDigest":"0b2054b9d9b6eb4d38ffc1ff35a6a24ca31a0146e83d26b1a3ab0b8a8c7e3bc8","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J064": {"contentDigest":"2e34882d9f0ecddbf75c8b3a67a74d81aa503ddc6c42c4bdd9af319855fc642a","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J065": {"contentDigest":"0038e47f77d0c87676ebea785450a9a17b31ae80a7a9c52e3f0195b895128a5a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J066": {"contentDigest":"bd439d10c79e7807fd5b8ba2ad1307c09bf25c6b1bd371183cb3491583706edd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J067": {"contentDigest":"b67d4e078050bb2e3a4eb7e6b1016d8269e54aca1b052d9b92c6255ffebdd53a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J068": {"contentDigest":"14c2ceceec43636937cf78ce42848b2a53a109866cd3f3c1519e0de51436a779","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J069": {"contentDigest":"fbd49a2bf0f349b8da8f58a6257bec8abeef4779f8685d057e8681732fd0737a","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J069","fy2027Approved":false},
    "J070": {"contentDigest":"27026568d0751a4b269b092c81e9b156112064b88f39435e4a4cc01715257ffe","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J070","fy2027Approved":false},
    "J071": {"contentDigest":"d6e3c2bcc501fe64cdd43666935b17a514c3a360a2550abaa0a1f588b0473906","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J072": {"contentDigest":"087f9b832ac83b6161e52742a927bd981d89efec1dbded90673bfbbb51c58ac1","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J073": {"contentDigest":"d58510dc55fdb424f97a59196fffd9ed643134ba252bfecff62c1b631fc20a0e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J074": {"contentDigest":"e891e50ba15a5d20590279ed10d64b82ae13ec1b1a7331af591e185580baf12a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J075": {"contentDigest":"e3e49028e95b094272a604bc337c5f157b206fdf3ac89d6af7f473bee95bd4c3","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J076": {"contentDigest":"ca0aaf8a4e9c32333743248388cf7352b1044e1f279403b99f23627213ccae73","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J077": {"contentDigest":"ba896a9e537e02daa6daddd7ffe0af1d9dd2cc6e808746131f4e202107f41e94","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J078": {"contentDigest":"01b55b13979a46c58e8900f5c5c70547adadd2ad1d82344610bd60792097d4cc","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J079": {"contentDigest":"d5298c614a7cf56c85ce0aa95b562a00fa961c9ddaec55f177c055f08a4d2c53","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J080": {"contentDigest":"1924bb2f01e22c621157fa9408fc15eb552bbcc77a0daae687fbb696a4d521cf","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J081": {"contentDigest":"736ee291c090139236a53014bf0a1ba329fb83432858d3a795eda207d127ca7b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J082": {"contentDigest":"62af96617ddd056230c8e24f5c58bb54df61a51d3f4dfb68ee448b10675a1ce7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J083": {"contentDigest":"82bf7342b57d192b439e378c6444a1a9da414858112e822f2cf0231b817a12de","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J084": {"contentDigest":"8ff7619dc710a911359118eb393627a8b73af971367bb53f99173d00228fb592","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J085": {"contentDigest":"947865fe040c66c4ce8cdd0cc7659b4e3950ff7176f9fc5667b6a4d09f7cd42a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J086": {"contentDigest":"a8305efdab3506e9a3a141f314b21bc56effcf9be41918c7f7e9305bc7aa0e11","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J087": {"contentDigest":"ace7f3d03d36af84eebfd711d3bf0791340ef5e63f5c4f9a09880edcfb41d416","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J088": {"contentDigest":"dfd819474b9d7d0369efc821624b0be4c1ef6e837b1a62ca4d1b9d597a3c4d9e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J089": {"contentDigest":"11188869047db2f29b0d2dc91da8cde0152c2558f341a7d06f6fcf1cd6e43ba4","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J090": {"contentDigest":"5efef5892ae54470e209475deeec001bfa8245eda742567a70e90aadb2fcb235","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J091": {"contentDigest":"8a5c23a87270bb54b191a4d4f038263063c3471b23dc791e26f5a7a82b501739","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J092": {"contentDigest":"86168dfed0bc014f9411e27a289741fc71fa38caf1a9d7f6f737326af0886fc1","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J093": {"contentDigest":"b11ac021fdd1a3c7533df8bbb44e714ac9c9d7ae4c678ca7af9ca7090013c55f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J094": {"contentDigest":"dcfa8ce2d9ba85b6b053e83fa2901ead7a2f0078050fbdc2457a469d12a90529","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J095": {"contentDigest":"e22d3b32f869a88316f8e65842f32c151862719dfef8587d264df57ddc3c58fb","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J096": {"contentDigest":"67d3dc300481ce9db02d39dc5b4118ba6bdb5dc80270250b4cfe3d293493e479","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J097": {"contentDigest":"89b162865eac048b8280091d2bf3df11931eded4035082425009a965f6f0e89a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J098": {"contentDigest":"dc4f7b49ff6607ad12cdffcd67d30c14d0d2a8b9c75a175cef1942ab0030319c","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J099": {"contentDigest":"89c2d4d79588980774988e3290d625956b3f3bb66ded72233a0e0382722a0207","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J100": {"contentDigest":"68310796a5c9b2051782219757e6d00bcd1433dc932d78700cc8c73940b00932","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J101": {"contentDigest":"a76da88daa7f53eced83475f805a5d4c0f84dba805dd5d6c1b8fe52a8ee0bac4","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J102": {"contentDigest":"294a12bb1e66a61ffd0f66880cf085689a5a2c7cd068bde75fe43ec891fedd9a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J103": {"contentDigest":"c697a1170472d48890cb9d46ca605a8b94ea2ff73cba62506b539574d51853ad","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J104": {"contentDigest":"ea4234b944c3b1187af52a0d06d0bb308a7b0ad5b82e82e7ab96f30532374079","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J105": {"contentDigest":"9ba46302c748875771065608106edbd4943ccfef21b6eb9ec7b63499795955cd","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J106": {"contentDigest":"d610b2d9c2687125450edfa1080055d6da9fdbeef298044f489c2421051d4cd1","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J107": {"contentDigest":"796bdef73a4a21fafd7c82c40afbf490826e774a9d05354b6462294384798c34","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J108": {"contentDigest":"b7d4ade834796bd3a5fd2384223398fde3ca5845955675167ebf5d0841f9a011","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J109": {"contentDigest":"7d0df08f2dd61bc23da81d900bd893ee002823d8d4373893b3f7a7e44b6c0b65","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J110": {"contentDigest":"a21a3e854ad4165958fb1fa8840ff73c9c68bcdf6f176cf2123cd80674391c13","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J111": {"contentDigest":"41c6edf91ccfc71bf4ff03142cd566e956616f6bf5637b7da477a55c2d627442","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J112": {"contentDigest":"8db391b95919d7f04bd669cbb1995474098f732d2f9b3c5ffb878e4140fdca2f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J113": {"contentDigest":"b256c76ee31cfc576b1b56c2d2756e8683201d27fc8e1660e9d77d4b0b7862fa","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J114": {"contentDigest":"4f486d5e4fbebf8d3a5b3e3c9cfea3fe398cae458607b2644c8cfe0aa6fe90c5","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J115": {"contentDigest":"054ee60568a13386de201ccb5306ad56faaabfd1fe75c86238f0fd235f97147f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J116": {"contentDigest":"4641ae692758d7bbc588479311f9c74ceb721bcf4add3f3bff5c10a845cb0674","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J117": {"contentDigest":"e8a6908b85d835fe35e91c663a4798928b8794f4f80ce0f3f149461188f97815","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J118": {"contentDigest":"353803750dbce78661b954d20a0a8635593153500eb4c5e98d001088a5423403","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J119": {"contentDigest":"dad8cb7e107fc7e95b0606b59be0216519cafecfddd12f61ba5410e094721051","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J119","fy2027Approved":false},
    "J120": {"contentDigest":"fac3f64098b230084566906c4e8f56421a9df9959b75943bed5152e9581cb656","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J120","fy2027Approved":false},
    "J121": {"contentDigest":"c92f2d511a53a3700ff6bda01cb34e1a81999d37297191c0f71dfea483933559","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J122": {"contentDigest":"5d6675db35288a3e0046fee2690974a20514732d037d0cc34d835404550c6791","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J123": {"contentDigest":"da0e520007d6cfbe426add61f9e747a7074a1c5d9fc98706eb8f7b7b8e01abcf","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J124": {"contentDigest":"de9e6c982546fa14912c32a24e0148a254b2dbdc8eb8d8129839824768653099","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J125": {"contentDigest":"272adbde49cc7449e665f16075234253fa7022d36cf5c893d57a2634af998011","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J126": {"contentDigest":"7d4a0a2e961c3ba761dab5aeef4c7a1badd35ca16d777538b51543011d888b28","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J127": {"contentDigest":"fc534bba88f7ebf43db3cb6574bccce2c2eca9c33057b2f14b03c5ec9ece5c34","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J128": {"contentDigest":"106a0e6a16cf8f742e86d604a33794c043b9ec241b9e60c150ce502ed9061956","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J129": {"contentDigest":"9855d0ed97c75f6ec4174579c815bef2273fd7d9d34a9628135bdb1f21ca43e9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J130": {"contentDigest":"7a95051bcca64cf1f38f5d818a48816163d45310ebecc7ea5f21890812e58843","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J131": {"contentDigest":"b107441a722f1af35c2cc3761007983d05b30a47384e8465f573ea2603cbcf69","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J132": {"contentDigest":"3e11e40f7ac5086b0c945d604aa493553240a9f99a702d0b88fd8f0081ec04b6","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J133": {"contentDigest":"afc752c4a0efbce722abe95df95f8e42aaed0fc69ae454e574b71908250ac849","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J134": {"contentDigest":"9965a0611b8a24b3d072a2557d9b63b0085d4b619a8ab84bd7684bfb3397bb63","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J135": {"contentDigest":"73fe187c9f38b33e488fe47d755e7ec0855065e4a430f2533a28dc5c7295613d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J136": {"contentDigest":"9b69f66d19090289edec2450f96735d90ddc1ddb0c691732939462f755a86b1f","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J137": {"contentDigest":"77eebf95a8d453550c843e0f4c8d3665247b6fcd12d698dc30382761f171c6f9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J138": {"contentDigest":"8e941a221e7f1c5121413df946812f36ce6405dfd55ba557a66c380d6290e135","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J139": {"contentDigest":"50675ee7047c38f8a924d018b119bf01f2c0d4b07fe2012718c0a11c76ea811d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J140": {"contentDigest":"2e9e71b01961dfdd0e2bc8745988d290437a7325f562d8bca78505f3482fa20b","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "J141": {"contentDigest":"c52528411e640b01581c5664c82b15833c631ab88632edb3ed9906fe4915c731","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J142": {"contentDigest":"b37a78274577581841fedd7a582c6f66aab72fbd487100312de6d92f5c848943","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J143": {"contentDigest":"1c5f1ed65c30931819e1dc4006bb15bfb6ba7b6b1aea5763e17c4f8a586b19c1","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J144": {"contentDigest":"31c9af5576c683310936b979400565bfb56cba70e018cb982e7fa6ac1133e5c9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J145": {"contentDigest":"8035f6aa55eb71394e39a2f5b71ef0e72ee893640eb04676e2a4a006d7f040dd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J146": {"contentDigest":"ce0f17367c87ec08a32479c9f42a9243a4f4840961219020036683c8799776d7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "J147": {"contentDigest":"180e649198aa53a34a539b52bac1fef84c4dd5779b2a7a93c85d4ba7bbc30c5c","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J147","fy2027Approved":false},
    "J148": {"contentDigest":"b659427ecd0fee3488d2c3bf04b0b018f741668d7948df976bc538947b0ed9d4","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J148","fy2027Approved":false},
    "J149": {"contentDigest":"0b05a0592cfedca4dbf2154b5982dc6d58089a863f9fc70f02537bcb9916df88","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J149","fy2027Approved":false},
    "J150": {"contentDigest":"f70055fa0cdbec296169f107811aa04aec573e16de45997aa4bf715650d8902e","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-J150","fy2027Approved":false},
    "L001": {"contentDigest":"ff0ce53872a135ea36059efca97b0a53eb864f8648daeb94cf457a63ce9ff24f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L002": {"contentDigest":"7ded961e5f282c0f69ce266e62016029d701c7ae3fdb008297b3fb27d05ec2b4","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L003": {"contentDigest":"f98793700aad8eab5c25d5f92a07c41393b4ce6276380d2f72c92996a8906ba3","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L004": {"contentDigest":"ed0c32cc358c1c42fa84540e7fb9f7c84dd0e6e9bec27190c8b6a0d39ef8a0e3","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L005": {"contentDigest":"8c933637bc213c7319b44ae2893a9aa996d738e0c271f94328b680cf632fd207","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L006": {"contentDigest":"39b8d7fe3b8bbbf8825a908ee9c97fa825a67a971b833f0b192239ae09fe93aa","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L007": {"contentDigest":"90eb1fca312e7893deb40b942308371ecc4abeb82fa51cc83cde25e6f8ae884b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L008": {"contentDigest":"d7cbe6d661d36b35a840f660cd501836738ddffdcec3e396502e7c8a5e24edd5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L009": {"contentDigest":"f6c167a4d8fc20fbd04513bd50d0c08dce3f78f87db75e5094b129e1a4700dea","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L010": {"contentDigest":"fc61933539e2d0730aaa539ee4f06402995014f10d12dfdea13937771c39661b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L011": {"contentDigest":"6f03a4ae2e99e3963dd5a48a0a5a1c2b76c02d1cf95b44a0da4814b9552d0152","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L012": {"contentDigest":"cee37042ee8d79aa40ac450a9b912516d077751503e607ac06c4d0c91b0a8c4e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L013": {"contentDigest":"0734ba95d9836a893b14534f037cd88a98f779be504eb20f54b31cbdfc3eedf9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L014": {"contentDigest":"fff510931b9c5d25a2c750f315bddca469a868e3daed1bb340666e724d45b822","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L015": {"contentDigest":"c4df588f27614638aa24dfda53b4ed3398718341a19500a7f54825079b03c949","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L016": {"contentDigest":"4ee1035b4e89cbb200271709358c7cc76732147485fa006d7a37498fc69720bc","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L017": {"contentDigest":"194ea8b6d81177855e323091e5bf23d8ad6d6b9e17139fe58242094db87fd472","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L018": {"contentDigest":"b7a60b22a14475fac590b86bc6ecc8dd32bd88ed6329f3ba56ac2d703764451f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L019": {"contentDigest":"ecfa3e1043adafd4b0e7dbb9d91c6c36621b01ef696c661446c4bdfefb1a13a5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L020": {"contentDigest":"12e35345e633174638aa83700f50c24468dd2b7ba3ecbefb448be66ec54b611b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L021": {"contentDigest":"1e78c326ac660310546defcd81b2d4f7b83665e2318a609493f4428fa5b6428a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L022": {"contentDigest":"f3fd97f4108df353f6e6af630b14fd3d0477db26483b0908d21a6c618ee98800","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L023": {"contentDigest":"8eab1454229a1aced471efdf93adfcbc11d02b2abddcd164e22be233d4ae3473","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L024": {"contentDigest":"ffa4a22ea121d335b784982ecdbd35bb5fd0abdc6c0019a35ad12b97693e9000","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L025": {"contentDigest":"1df7249c2eea1c74cd35f588ddfffe4cbc5ccb95e04c901e42f7cdbe737138ce","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L026": {"contentDigest":"3ab2a8f19fbf17eb1aa19961471ebefca09c00fa1d9c40588dc79c594adc707b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L027": {"contentDigest":"be9d313a875038311de9f6fee62a8a04d87ee02e24fe896ddaa08fe64e80f0fb","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L028": {"contentDigest":"b8f5e2a07e4fb033e6bc03f52646e6b91664c34861f9c0f5a817ac40d27e539e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L029": {"contentDigest":"1e34dd52d6037b504dcf12a25d98859c91e6738bd5aba1cb622cb4cb9e822d25","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L030": {"contentDigest":"dda7a3d7960b2971785ad94827128ae130e5eae6ef24d4accb6d3de15909d3df","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L031": {"contentDigest":"67918439f1c12221a75b15666e1b646e6b87074e1b6c469e579dab3842df02e8","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L032": {"contentDigest":"4ca48053f702c2bc6357fb048bdd78afc8c607519d0fdfb2671c794a47804455","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L033": {"contentDigest":"8a7ea0a53117d71a6a7920ed93608d59869f7e043043ad062f903bd6f98e5cf9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L034": {"contentDigest":"70476232e2cfb3a11513118ac4fc1645d87890760cf1ff2d99eef5377066b49f","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "L035": {"contentDigest":"adc309381f08124b7789f748516fab09feb8e18d9d6dfdaf0c61dc159d814ebd","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-L035","fy2027Approved":false},
    "L036": {"contentDigest":"31b0c7f62492dfda2f087354b0895ffb98bd1b63896ce54a36c124c87e47e5dd","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-L036","fy2027Approved":false},
    "L037": {"contentDigest":"66e606483904e469be9ff595cbb9036fa2e04f9634f4865d60334e8884bf79a9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L038": {"contentDigest":"ee0cfbc571471a96bdb37751db61318bd2340e6e95eb52c1f19b53f0acdc6b6b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L039": {"contentDigest":"22b5e118cf637ac7fdf0d4c51820ad62335b7639f5e43e9b8425f5cbf33aaafd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L040": {"contentDigest":"a314ecf90700398d3ed32d93b0be0260c296f55156e8dc031af251ebbe577c91","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L041": {"contentDigest":"586585b5f7ded8aeee00e991351baaa76ebde38e359a91d273d52d6243efc81a","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "L042": {"contentDigest":"78a9ced91f86eb07d26d86d8a49d89e1f3446d1800bee36f6b5b0bb67763cc02","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-L042","fy2027Approved":false},
    "L043": {"contentDigest":"7d8287700f50662a3d4f1b328b2177b00c0946a3ed8e1286b13636281f6c701d","review":"HOLD_PAPER_MEDIA","replacementId":"FY27-R-L043","fy2027Approved":false},
    "L044": {"contentDigest":"9ec338e3a2f020a20540313cdb18c9ae64adff8673845c7f7f8c5eb104b6bfd3","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L045": {"contentDigest":"f6f8b0aba0fbd94fceec3d960c0a288128b632f4893de2488cfa513eeed75638","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L046": {"contentDigest":"4dabd73cf016faba9007ed218eaf649d02c699e318531888b995bb5ca5949abd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L047": {"contentDigest":"29b6af56e68775da1a7f784b2926aac74e62ad3e862d2290e91b918e031f849f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L048": {"contentDigest":"680a37ec3bd80e202f1e4d3afd4b0bd06f58f245c790dbb51b075faadaa53fc2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L049": {"contentDigest":"fb8a2d957fd31dd54676dae1509cfe39f77f7979e013ed2598f35d27f17ba8d5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "L050": {"contentDigest":"f1b17c4c1f0347149b36a4e9dbe3c229cc3df4aa389e5949113ced99dda7fc86","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T001": {"contentDigest":"e7cb4f643dc816526ed9ed6d45abe9e45cf6f5c473dcc8f001d4ffb2b0576c11","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T002": {"contentDigest":"f02b511648a6a9a9f20f67effe3c912e8eaddcac77af453c0756acb3ce519c03","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T003": {"contentDigest":"2853a767861b4184faa7ab739c4954a3845df3e0b9eca7fcacade986cacb7f93","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T004": {"contentDigest":"f330413a461f64832c84ff42e754dfc15d6a9e9bdcb2dce3db42b28835fd0c3b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T005": {"contentDigest":"4a8f755dc30abf1f2d00c598bfbe22beb805a99e27b55ca9ddf23a86d880413e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T006": {"contentDigest":"f473f37143c4ea44ed696819ddf5a8379be7a1b670efdf5f85c3ba36e785636e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T007": {"contentDigest":"18362d26e98aa35c684f824b6d19858f092a7337db7d3b177b6639ef7d7a7ffe","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T008": {"contentDigest":"6ac276437f662aedc9ac59339f6aaa2816c07759dfa268da5fb49239e9be0d95","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T009": {"contentDigest":"b888731aadae3a2e05fc7728f0d4b57e78114ea2c8951f1dbffd433310d5a632","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T010": {"contentDigest":"c163b2ec4e71bcac94b02f98090a740a88a4f1d6b590c5ce3385b9ba4135f19f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T011": {"contentDigest":"367a8a42a558b7a2ec4c9213c5af95d0cb3e25ede5087262fd96ba1637d50b0b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T012": {"contentDigest":"63f2cfaa5819bab17273a84faeb4f9f8f6aa31b6d2382d58a5bca839a9084703","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T013": {"contentDigest":"dc69ae65ada285fa9cb9835b28cbd464e65f05953ef82961aa390ac7373e3075","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T014": {"contentDigest":"b3b830dad455e2b8c953f9eb2d7393b4234a38bfaa2ec44ccf7419729bc3ee7b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T015": {"contentDigest":"0b7cbc48658649c251d6018b5cabe87aa426c28053385dca7a54cc9cf5ad92c4","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T016": {"contentDigest":"5020a630b97b7781f53f06ed339cf8e73954e1255359117d0d30ae9f12cab35b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T017": {"contentDigest":"d9e0a71d7018ae1ba510c4d816b80585ae8ed94ce431c38e4be6fe22399e508d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T018": {"contentDigest":"1f0c8a2b486aaadcd42c066d22791e129e2cc4b1df78839c461008a9e78a11bc","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T019": {"contentDigest":"2da6d44c24662b08cb2622853845ee31abf44f9deee0ab60aa9b4aa6471896ed","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T020": {"contentDigest":"eb3b55c62d0f00954a1ae0301956a5f30060cb20558770b2dba3ba972ec219b5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T021": {"contentDigest":"2d0737e25ff3262276f1bd67271fe00b31873b9d15785fe9655e9c177e532b06","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T022": {"contentDigest":"edf8a1e8a92360cd23146e400091897532ae12aa5d829faf69d67486f7be59d6","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T023": {"contentDigest":"99dc993ebcc8dfff8c60f70b054389bc53b299b363d4b933ead3e1715d6029cc","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T024": {"contentDigest":"7503e87c9da2c54f1066947c424b2035933dd4e94a9b0cb39c8924a26256ce4b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T025": {"contentDigest":"65aa928d35ad322b2a165d49e2ee06047714420baafe4eb70fece4465036eb3a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T026": {"contentDigest":"6fb34df62fc54d9f7dd40a681432eafb55806102848464d247f2494db7d7b8f0","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T027": {"contentDigest":"c125592a1b53350a13647f3e573f90da5340efc0a9c39a17114c26f98df7449b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T028": {"contentDigest":"c260c8ce853eea00a04326619b7c13ff1b368760412a1812076ebe92e2ec11cf","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T029": {"contentDigest":"29ea53ea3c9477be9f9b8485ce63c39091ca6a9abd371db00e3de7657411e0cf","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T030": {"contentDigest":"7564553394ed7cde03189fa6d23f6ea8d1fa2c9515d893feb97a87524e28e0a5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T031": {"contentDigest":"8bf3ba36f5533f7cfcca225fdb203f0c52d9e6f4b82d0bb54e2e2dd49c7c017f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T032": {"contentDigest":"113d8e8007199e84b0cce232856fc369a4e6df7971e4571c0b08b7fed0323047","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T033": {"contentDigest":"52a1333dea64e4171148c370a665998c173d88aa578b6fdf8dd821bc8ea69a01","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T034": {"contentDigest":"b0e91ac471870da7662518bb3a6744de5de655bb17f70688d78cdab868d9097e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T035": {"contentDigest":"5787e117631410b40b030bba4bdd3c153c22a9a6f2e5eeb3eb2d4b08c27037bd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T036": {"contentDigest":"e8755b0a8d78c1cdedecfce5dbc2d12a535a93df7e744d562f9930101d16fe7a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T037": {"contentDigest":"c390f0b59d2c527d25bc6d370d00c2ae97e8bcec7a3b9556f1b12b7d1fb782f5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T038": {"contentDigest":"3471f2635dfa3482e72ec8a4e7a78b94f4cba5cd2a7ba712e8f59815452e81a3","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T039": {"contentDigest":"ab3ae94d967ad6feb5d4d1cac62786326a7e85272ffb3710a71101c2d5171dc2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "T040": {"contentDigest":"ec52700345dd55375441e5d7245604b0c928f7283a797e0cb8377bc7f51cb531","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E001": {"contentDigest":"9cfafaf185b9045e6baff80a04299a17ffc9ec494a6918598059f122fd1f6b28","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E002": {"contentDigest":"a77020fd8189280800932973e07c4cf7be9580269ebf30b7757c7b509c469a1e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E003": {"contentDigest":"a59ac6b604b00fcb41d393c8fbf2574bf0e3e040b3ac95339c682dff21133435","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E004": {"contentDigest":"14ded4c580949a1a2591131d1751f0eaa93d56f64cb7b638dcdcd7e5492d4d27","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E005": {"contentDigest":"59ae6830e7d8288d736ed4287f871b8404372d88f03e7152211dd7c64280ce9a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E006": {"contentDigest":"0017e230af5377429b00ca2fb4481d93406c7797d7f61a2718836c60c3495a0d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E007": {"contentDigest":"dcd99abcf4a12b3ef3ffdd50b4073573dba56eed5ab0cec9b308bddb4e3fd58c","review":"HOLD_ACCOUNTING_METHOD_INSTRUCTION","replacementId":null,"fy2027Approved":false},
    "E008": {"contentDigest":"31598bee2bb91bbda7b9b068377441c2f50b0ce0121b1e941be4453d1be98659","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E009": {"contentDigest":"6f441329385d21ea24c88465bc02cf264e95c238d31ac6e92a60bee896dacd8a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E010": {"contentDigest":"5f77d72b0a70c02b5d819ecf488673a0a3fa24c2479c274b4dd1532ccf2f1454","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E011": {"contentDigest":"2a54f8a24bc0a4a843e69fb4f07685acfdd7d97b8ce853fe89e37aa2993a07bd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E012": {"contentDigest":"1994413a689db54ea4476ace9e81e5c647a0ee68fe4a2b4f8544017e848966a7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E013": {"contentDigest":"afa555595e6108385c00370b3420f9966ba6278a5bd690ea0a4146943c23c16d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E014": {"contentDigest":"00cd25684b8e0b183352dd06a707352c37d9f5866c683b4a1bb873da146bee50","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E015": {"contentDigest":"5790e2b7d9c9f38543bb09505c17d3702277f90c502d2b6072bc6b4ba99a1bc2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E016": {"contentDigest":"ed074057166e870b4415aeaed639a8a5cf774bc406c979398dd8cadfe2737035","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E017": {"contentDigest":"690f02863720d1b857042f719fae1a4bcdbe115c84a3ea225d1fd2b7d35d233e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E018": {"contentDigest":"fe4c37fec448f698520e590016c6e07f9cb849aa3df4c59bf8e2ce7dd0e767b1","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E019": {"contentDigest":"ac4bf842b1f57a4b3452db34cd2e5b734ee63f49b28f057a0b497c3a96f03f31","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "E020": {"contentDigest":"f377c4d1800c502a9bd01e66678176de71949dcc299e8a72b76f8e0feab67444","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D001": {"contentDigest":"4ae2dd577ffcc24c46d7680441a93415d858242fc3068c2b2a3d9b97fb594246","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D002": {"contentDigest":"1c4cdbba4e70f969fbedc73992c409f414e010abbf12a3a19a3f06fa90729af9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D003": {"contentDigest":"ae4f1dd59af0b8e4e31778a95522e7636701782b02bc4cb88596929fce8aef8b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D004": {"contentDigest":"9e75cedd8df48e1b987f48e79f9223ba062b0be30af67f8ffc95ff23c1404f5f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D005": {"contentDigest":"df85a000c1cc420e5854eea9da9641eecef80f6ac37f50db5afb004ecfcefd15","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D006": {"contentDigest":"a5ac91ab7647c00b46b2960c72418a82988d1d8a3aa19561dd37edfd6599f3e6","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D007": {"contentDigest":"2842128d3dfd02a3962894ff58b2cd3ce6b2d1bc67904781b2b73d922896056c","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D008": {"contentDigest":"544218f8bd14fd806454b2f0a4d826ad529ac2a196efce42059f71aeaaf19fc6","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D009": {"contentDigest":"bf4ac775e503445db67079993c7ffefc5bbfc7706c034c0ec479f0da36ce2cc0","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D010": {"contentDigest":"90571f9e23b9b65eaeda0db4be63b7e8e70ce74b356053661d2dba8f760946e9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D011": {"contentDigest":"950570643b8163535b8efbce4a7d1df9e5312e633f7e756899739b83a072c1bb","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D012": {"contentDigest":"bc06cd2c8cb54c166927f58e590e71f18e76037f2c7cb469cc39e9a3e0554423","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D013": {"contentDigest":"536c70b83876f1f495ca4dc5dee08e3232f25b104cf91753727f9a422454d811","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D014": {"contentDigest":"909a7018d74e07bf0bfbb5c22912284eae47e1876f6a2e996c1a48b6acd279c0","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D015": {"contentDigest":"68563e279f99ad7db76e87f16d3e2578d5f8182f57c11125c6e03167f973848d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D016": {"contentDigest":"e3785db4fe9a3adabce90c9067c9635f916606c94385d1241ad46b32a4310bad","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D017": {"contentDigest":"e920bc6b35f65c54b667e2a6332a8eb7594a75cd4dfbcbd0df54eae901bed637","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D018": {"contentDigest":"6dacfc2d1bf8e5d60830cfc6a2b640ed9a590e840bc626c51d8232615282612e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D019": {"contentDigest":"db03b321e47df8c4009ce5b60863fb9eb244732ac217d5bf0b7ac45baa047d60","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "D020": {"contentDigest":"78cd01ee3b22bde035a4011c1bfd216274f935de7e7fe6c8005f90d65ca14a05","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F001": {"contentDigest":"096d19d77d89d1dd1c972bd81cfbd372a584d69b17b636596e37bc6857ef8c28","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F002": {"contentDigest":"4bee58a74fc2b9085df9c4f2b5aa78c84fbe75c174ef7b55d8d598e13ae2b205","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F003": {"contentDigest":"14f16050c339692f2980ae09cbd44fc72216f24b76ff2939a65678e30c740a7d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F004": {"contentDigest":"07e112559135b0fae46a7ea47adf1df75a82c3b87b4e665771f8a43e610e42c2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F005": {"contentDigest":"77432ce47369dc11fe538def4f6aa5004ef4003256d43a50281c45dc33acbffc","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F006": {"contentDigest":"7ff0d78605cc809e83680f0fba8a8dce84bd060d28444c54c60a4e605cbdc15e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F007": {"contentDigest":"2f7ae8bbadbb07bee2faf0c004afb2a29baffcdca3764a22eb0d0b5275361a8a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F008": {"contentDigest":"d4f4ef0fa75fd1f245f8e0db3ab848ca3fcc6e6677dc0045a9a7e58c514ac851","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F009": {"contentDigest":"6e0e36594f7ccb358e90fb43396b5246207d7da2eade5b13e1f5c44d84ed8bb5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "F010": {"contentDigest":"ad0cd7e24c835107d643d1c5a37deec9c2f97cd176882068cc36267bf3d3db47","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C001": {"contentDigest":"a61c4ad8b9b57324701408893adc51ea1144c5dee65fc5134a5d6a709cc32bd4","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C002": {"contentDigest":"94e8d114bb25d1d0b7b0498a222c853490aff1c34c704631030143648b8be52f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C003": {"contentDigest":"4d9852a10edf3ad50aba69a446c09b8662c34d456ce43068738efe5914ca9171","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C004": {"contentDigest":"f7e94cd6be2ca223f5a7d15a615b77b2bf43b2ff7e0bd61ed1e5df26dede892b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C005": {"contentDigest":"916d8713cfbb7209fe7e18407fca8ac872a1dcd872ed775308f96125ac604e4f","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C006": {"contentDigest":"a9476d145e6e2b1730880f5b15f5e2457b1d2c0c8daee284926848fc2659037d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C007": {"contentDigest":"bfad8a9e94ada2f2e9538e2beff1294f87188d3ffe5092d2201bb317bfd125ab","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C008": {"contentDigest":"2eace32af1b4063672b04c46c8aa25e258d22de134839d2db5113b526914ad33","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C009": {"contentDigest":"e19f4b10f7226b8c34bea296a105789e159701737261754ba890e83c2d8ebe89","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "C010": {"contentDigest":"4edbb8fa94574fdadc1cce2474615775ed2cc596925436ddc26feff951fbb8b6","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-SALE-002": {"contentDigest":"17d6ca4f16a233a97917b75e5a995d5e44f497db6f05f49709f1a0756883e4f3","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-SALE-001": {"contentDigest":"ec6684a7284a0bc19626cc32afe7d5646ed75ee31a8e5d6ab2018bd81ec580b2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-SALE-003": {"contentDigest":"1fe9eea368e2a0bf54d9697aa2f98dc504825b41b3cca11ccce689824073037a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-SALE-004": {"contentDigest":"203693b00935aea65c02d5184b4ad7987d1cd294105217c1c9521c3efc96eb1b","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-DISPOSAL-002": {"contentDigest":"ca5b47bde7e8e075e38844106aefd10bc3e5550872cb6210859155aa724ef955","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-DISPOSAL-003": {"contentDigest":"e9d3e7e76c1f8a04d21cef637bc206e27ea3182e88fc91261d36c09fcad544bc","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-DISPOSAL-001": {"contentDigest":"3ea2955579b1f6e03cf19b7276ef04a0b4fea87f20b837b571e5cd9e4ef6dcf5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-DISPOSAL-004": {"contentDigest":"d9a3a0b477e8d571f0b5f66a8311dcf67b11977497bff74da7f8a31e58f034d9","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-DB-001": {"contentDigest":"faec0d8d53d97c307ca569988da100d436ebe961d1202b7df96efecee2d0b17d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-DB-002": {"contentDigest":"36ff90eb0a4694e126264ebd722d997623bf0ef0b379fa8bb4ccbad81d04219d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-DB-003": {"contentDigest":"09c56003c4661841a0cdce2707bca4816e3d947b8700f084c5fb811f50ede2b1","review":"BASIC_LEARNING_REVIEW_PENDING","replacementId":null,"fy2027Approved":false},
    "FY27-DB-004": {"contentDigest":"038e8c1469c9ff5468d20e785668e95c2e8251f3692003e93e648df5ba150518","review":"SUPPLEMENTARY_LEARNING_REVIEW_PENDING","replacementId":null,"fy2027Approved":false},
    "FY27-R-J019": {"contentDigest":"421d0e478bc6ec7b918e3d2ddf0d3d59a18af5df7a8f60894f80b6b506bdff30","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J020": {"contentDigest":"7b73607f365afe9e59af456e40cbb58e2db3414975586ba510cbf2b50c89cce7","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J069": {"contentDigest":"1c60c56f457753ef95c58283bba132730bd599401a24cfaf0fda524b41de711e","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J070": {"contentDigest":"c8aee2176b4db652f0d8688b06c1eaae682f7e862c9ae8edf8be9bddb86c6e10","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J119": {"contentDigest":"62483a6e3a988bce7b0630fbc996ee883eac9ef4bfc5b778ec82c8387759fab5","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J120": {"contentDigest":"9cb43e98fde412292b05910f650049a20e6c45e0a277b48224d6e7d9dd01b57d","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J147": {"contentDigest":"c6feaa2edfbc0f3646490d5e3a9c26b155d912490cf67272aa8e41d6a7538b29","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J148": {"contentDigest":"30d70adf6d64ee59fb74c353ed02514d122a5a0f154342256161d12ad81989d6","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J149": {"contentDigest":"57629aa460652ab60f6e7967cbdb78b31fcc149c910824dabb8a312813ed4819","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-J150": {"contentDigest":"b6a749514c11ec148f33e2a4a55a06f4d352a8a49313920e866fb970f918df4a","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-L035": {"contentDigest":"0b8589f49b9a83510558be838647ee029d0bb98759ce75a7d53df63687671eaf","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-L036": {"contentDigest":"79aff4ee3d53d12d042fd30bc0596e083f47cba06ba277ce54cdae50924407ea","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-L042": {"contentDigest":"7c363de38956bb2606a5a4752895534aec2f6e82860d8231b82be61ed8823dc2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-R-L043": {"contentDigest":"2d69a7a1baf0771ea7b21f9d196fc85db4629038e70d198372e7710c96b375f2","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-C001": {"contentDigest":"08b5bda72d91f78966bcb9d2b171d4fe1d72c13d210935ccc47072fcd0354edd","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false},
    "FY27-C002": {"contentDigest":"5ac12af887be26a4745a63e263ceefad64533078537cfc4913f55f40ea235e88","review":"PRELIMINARY_SCOPE_COMPATIBLE","replacementId":null,"fy2027Approved":false}
  };
  const clone = value => JSON.parse(JSON.stringify(value));
  const legacy = root.QuestionData;
  const examPool = root.ExamPoolDefinition;
  const candidate = Object.create(null);
  if (!legacy || Object.keys(legacy).length !== 300 || !Array.isArray(examPool) || examPool.length !== 74 || new Set(examPool).size !== 74 || examPool.some(id => !Object.hasOwn(legacy,id))) throw new Error('FY2026 catalog unavailable');
  for (const question of bank) {
    if (!question.id.startsWith('FY27-') || Object.hasOwn(legacy,question.id) || Object.hasOwn(candidate,question.id) || !Object.hasOwn(records,question.id) || records[question.id].fy2027Approved !== false || question.examReadiness !== 'NOT_APPROVED') throw new Error('Invalid FY2027 candidate');
    candidate[question.id] = question;
  }
  if (Object.keys(candidate).length !== 28 || Object.keys(records).length !== 328 || Object.keys(legacy).some(id => !Object.hasOwn(records,id) || records[id].fy2027Approved !== false)) throw new Error('Incomplete annual catalog');
  const current = Object.freeze({ year:'FY2026', questionSetVersion:'FY2026-CANONICAL300-R6', examProfileId:'FY2026-APP15-V1', questions:Object.freeze({...legacy}), examPool:Object.freeze([...examPool]) });
  // Editorial overlay for the next annual curriculum. The source bank and FY2026
  // records remain immutable; these reviewed proposals are NOT admitted to study or exams.
  const editorialMethods = Object.freeze({
  "J004": "商品売買は三分法で処理する。若葉物産から商品240,000円を仕入れ、代金は掛けとした。",
  "J005": "商品売買は三分法で処理する。みなと商店へ商品360,000円を販売し、代金は掛けとした。",
  "J006": "商品売買は三分法で処理する。若葉物産から商品200,000円を仕入れ、商品代金は掛けとした。なお、商品代金とは別に、当店負担の引取運賃6,000円を現金で支払った。",
  "J007": "商品売買は三分法で処理する。みなと商店へ商品170,000円を販売し、商品代金は掛けとした。なお、商品代金とは別に、当店負担の発送運賃5,000円を現金で支払った。",
  "J008": "商品売買は三分法で処理する。先週若葉物産から掛けで仕入れた商品のうち、品違いのため30,000円分を返品した。",
  "J009": "商品売買は三分法で処理する。みなと商店へ掛けで販売した商品のうち、破損品24,000円分が返品された。",
  "J014": "商品売買は三分法で処理する。商品125,000円をクレジットカードで販売した。信販会社の手数料は販売額の2％で、販売時に計上する。",
  "J036": "商品売買は三分法で処理する。商品80,000円を販売し、代金として他店発行の商品券を受け取った。",
  "J040": "商品売買は三分法で処理する。前期の決算確定前に記帳資料を点検したところ、決算日前に発送し得意先が受領済みの商品140,000円について、掛売上が未記帳であった。前期の帳簿に追加する仕訳を行いなさい。",
  "J054": "商品売買は三分法で処理する。北斗物産から商品250,000円を仕入れ、代金は掛けとした。",
  "J055": "商品売買は三分法で処理する。港南商店へ商品370,000円を販売し、代金は掛けとした。",
  "J056": "商品売買は三分法で処理する。北斗物産から商品210,000円を仕入れ、商品代金は掛けとした。なお、商品代金とは別に、当店負担の引取運賃6,000円を現金で支払った。",
  "J057": "商品売買は三分法で処理する。港南商店へ商品180,000円を販売し、商品代金は掛けとした。なお、商品代金とは別に、当店負担の発送運賃5,000円を現金で支払った。",
  "J058": "商品売買は三分法で処理する。先週北斗物産から掛けで仕入れた商品のうち、品違いのため40,000円分を返品した。",
  "J059": "商品売買は三分法で処理する。港南商店へ掛けで販売した商品のうち、破損品34,000円分が返品された。",
  "J064": "商品売買は三分法で処理する。商品135,000円をクレジットカードで販売した。信販会社の手数料は販売額の2％で、販売時に計上する。",
  "J086": "商品売買は三分法で処理する。商品90,000円を販売し、代金として他店発行の商品券を受け取った。",
  "J090": "商品売買は三分法で処理する。決算点検で、決算日前に発送し得意先が受領済みの商品150,000円について、掛売上が未記帳であることが判明した。必要な仕訳を行いなさい。",
  "J104": "商品売買は三分法で処理する。繁忙期に備え、東雲物産から販売用商品260,000円を仕入れた。商品代金は翌月払いの掛けとした。",
  "J105": "商品売買は三分法で処理する。法人顧客である桜井商店へ商品380,000円を納品し、商品代金は翌月回収の掛けとした。",
  "J106": "商品売買は三分法で処理する。東雲物産から販売用商品220,000円を掛けで仕入れた。当店負担の引取運賃6,000円は運送会社へ現金で支払った。",
  "J107": "商品売買は三分法で処理する。桜井商店へ商品190,000円を掛けで販売した。納品に伴う当店負担の発送運賃5,000円は現金で支払った。",
  "J108": "商品売買は三分法で処理する。東雲物産から掛けで仕入れた商品の検品で仕様違いが見つかり、50,000円分を返品した。",
  "J109": "商品売買は三分法で処理する。桜井商店へ掛けで販売した商品の一部に不具合があり、44,000円分の返品を受けた。",
  "J114": "商品売買は三分法で処理する。店頭で商品145,000円をクレジットカード販売した。信販会社の手数料は販売額の2％で、販売時に計上する。",
  "J136": "商品売買は三分法で処理する。商品100,000円を販売し、代金として換金可能な他店発行の商品券を受け取った。",
  "J140": "商品売買は三分法で処理する。決算点検で、決算日前に発送して得意先の受領も完了していた商品160,000円の掛売上が未記帳と判明した。必要な仕訳を行いなさい。",
  "L034": "商品売買は三分法で処理する。二つの証憑を日付順に仕訳帳へ記帳しなさい。元丁は現金101、売掛金113、売上401、通信費521とする。",
  "L041": "商品売買は三分法で処理する。取引資料を日付順に仕訳帳へ記帳しなさい。元丁は現金101、売掛金113、売上401、通信費521とする。",
  "E007": "商品売買は三分法で処理する。証憑と帳簿を照合したところ相違が見つかった。すでに正しく記帳されている部分は残し、必要な訂正仕訳だけを入力しなさい。"
});
  const editorialResults = Object.freeze({
  "FY27-SALE-002": "森が納品書と仕入記録を照合できた。倉庫に増えた商品と仕入先への支払義務が帳簿につながった。",
  "FY27-SALE-001": "高橋は売上報告に出荷原価を添えられるようになった。売上と原価を区別して今回の利益を確認できる。",
  "FY27-SALE-003": "閉店時の現金売上と出荷記録を照合できた。レジの入金額だけで利益を判断せずに済む。",
  "FY27-SALE-004": "納品書と預金の支払記録がつながった。倉庫の入荷額と銀行の出金額を経理から説明できる。",
  "FY27-DISPOSAL-002": "使用を終えた備品を台帳から除いた。帳簿価額も処分費用もないことを確認し、不要な損失計上を防いだ。",
  "FY27-DISPOSAL-003": "故障備品の残った帳簿価額を損失に反映できた。現物がなくなった備品を台帳に残さずに済む。",
  "FY27-DISPOSAL-001": "設備の廃棄と処分費用を一緒に記録できた。設備更新に伴う損失を水野先輩へ説明できる。",
  "FY27-DISPOSAL-004": "償却済みの備品でも処分には費用がかかると分かった。現金支出を漏らさず台帳の整理を終えた。",
  "FY27-DB-001": "期首の帳簿価額を出発点に当期の償却額を計算できた。決算で費用にする額の根拠が整った。",
  "FY27-DB-002": "前年の償却額から今年の帳簿価額を追えた。毎年同じ金額を計上する誤りを防いだ。",
  "FY27-DB-003": "小数を含む償却率でも計算を確認できた。設備台帳の率を読み違えずに済む。",
  "FY27-DB-004": "使用期間と端数処理をそろえて償却額を求めた。期中の設備取得を決算へ反映する練習ができた。",
  "FY27-R-J019": "小口現金係への資金移動を帳簿に残した。森は費用を計上する前に預けた資金を追跡できる。",
  "FY27-R-J020": "支払報告の内訳と補給額を照合できた。小口現金を所定額に戻しながら費用を漏らさず記録した。",
  "FY27-R-J069": "追加の前渡しを資金の移動として記録できた。まだ使われていない資金を費用にしなかった。",
  "FY27-R-J070": "報告書から三種類の費用を整理した。補給額が報告の合計と一致することを確かめた。",
  "FY27-R-J119": "担当者に渡す資金を現金の移動として記録した。小口現金の管理責任を帳簿から確認できる。",
  "FY27-R-J120": "費用別の報告と同時補給の記録がそろった。現金の減少を月次報告へつなげられる。",
  "FY27-R-J147": "仕入代金と振込記録が一致した。水野先輩に預金残高と今回の取引額を区別して報告できる。",
  "FY27-R-J148": "電子記録債権の発生記録と売掛金を照合した。同じ売上を二重計上せず、回収方法の変更を記録できた。",
  "FY27-R-J149": "買掛金から電子記録債務への振替が済んだ。新たな仕入を計上せず支払義務の形を更新した。",
  "FY27-R-J150": "入金と出金を別々に記録し、決済済みの債権と債務を消した。銀行明細と照合できる形になった。",
  "FY27-R-L035": "青空商店だけの売上・回収・返品を集計した。営業部へ対象取引先の未回収額を説明できる。",
  "FY27-R-L036": "若葉物産だけの仕入・支払・返品を整理した。次の支払予定に使う残高の根拠がそろった。",
  "FY27-R-L042": "当座預金の入出金を順に転記できた。どの取引で残高が動いたか銀行明細と突き合わせられる。",
  "FY27-R-L043": "現金出納帳の残高を取引ごとに確認した。決算整理に渡す現金残高の根拠が整った。",
  "FY27-C001": "売上から利益、商品・預金・売掛金までつながった。経理の報告として資産と純資産が一致する理由を説明できる。",
  "FY27-C002": "廃棄設備の損失と残存備品の償却を決算へ反映した。設備台帳と財務諸表をつなぐ根拠が整った。"
});
  function inspectEditorialDraft(id) {
    if (Object.hasOwn(editorialMethods,id)) {
      const q = clone(legacy[id]); q.question = editorialMethods[id];
      return { status:'DRAFT_REVIEW_REQUIRED', year:'FY2027', question:q };
    }
    if (!Object.hasOwn(editorialResults,id)) return null;
    const q = clone(candidate[id]); q.workResult = editorialResults[id];
    // Ledger returns require the earlier return transactions, not only sales/purchases.
    const added = id === 'FY27-R-L035' ? 'J009' : id === 'FY27-R-L036' ? 'J008' : null;
    if (added) {
      q.curriculumPrerequisites = [...new Set([...q.curriculumPrerequisites,added])];
      q.knowledgeLinks.prerequisite = [...new Set([...q.knowledgeLinks.prerequisite,added])];
    }
    return { status:'DRAFT_REVIEW_REQUIRED', year:'FY2027', question:q };
  }
  // Release254 candidate: explicit, fixed review snapshot, independent of live bank bytes.
  // These are engineering-reviewed drafts, NOT FY2027 admission or external lecturer approval.
  // Pinned FY2027-only wording overlays; same answer and legacy accounting method.
  // These hashes are authored constants, not computed from incoming data at startup.
  const fixedEditorialOverlay = Object.freeze({
  "J004": "ac5c598f6c32d2e56244e8cec78fbafee6e29274fd5b1f000fec7bc842cf5a98",
  "J005": "62f2522ed139ccd74628b68aa3acd242a571d9d4f6a32e54199bf5d24eb24115",
  "J006": "c40f7438d301cca204a836aaf3ce2d9320017d3638098f5c8168eeba9632c80b",
  "J007": "ab63569df34eee7c0e62cb14bb9535cd3465d3090434b7a2f7b4efaa361c5b02",
  "J008": "65c6fa8db424b79f70f46e0ce6ab7bc3bc4e9551cb0628ca2fe105533bad40a5",
  "J009": "c8d46fbf3328bfaef7c2cee3e6a690a14d579f44e0c78b77823b6c8417bfdc50",
  "J014": "b59317d0fc7ce1838b2bf33903295936431721e9170767aca035d076f864bca5",
  "J036": "a1f8e21a7f23db7341ce835546627b6f1f7b739674569d8bf88adb23c964cffa",
  "J040": "1950b3e9d065e79d61322a027cb9cd1a1c1dd3ef68119e930680b1d192de4910",
  "J054": "5ff4aba76bf139acca8edbeb5a478440c7e18c82dfbda3f33ba120c0d4bf7bf8",
  "J055": "b93a199a8226f7488c7bef57032c65369f45d4f87e391f1b6f32c7a6689b5e98",
  "J056": "c15a66bc2e46c857b7701a058af3676929eb9dc20f5a72564c417c404cd842ee",
  "J057": "4b94c930af998799c058c69acd6f5f56f2dfd853869a2ab994057b8b44fea6a1",
  "J058": "2b2f8b31c4d3d33ac878f1060a68c9ddd0718f0d01e8ec21943dc1c23f0c8c34",
  "J059": "e09ea21d286d6b06cbd3dc10643177f7dfcfd4952166086e7d373ffedb6a81df",
  "J064": "3b9d926a99f04eb3dd24b139c6f181789bb1537c1fc80e8cbdc937320f393b1c",
  "J086": "b40dc739919d5eaed0699be016f6bc8e263f4196cf6c45a453deba8071d634bc",
  "J090": "8b4461d5117b2d172340ea342d5c6c6110cc5a476b379f8d390195e3048e8ee7",
  "J104": "68a2cb3530316485c715feab7855342d19ffe45f5686d0cce0336a25b6315a88",
  "J105": "38d6f7861be8ff1b16ead299e31aadf82732f2bd612cf2d027775660a3c474a7",
  "J106": "8dab167198ca0e2596d0876c5727e76537fd963dbdcaaa4463cdfb293c24da17",
  "J107": "97555ee003362917bdcf900d04ba85e34da433994352b9f54fe25e1fa742b77b",
  "J108": "13dadbb92797f98fc52563b58804fdce4597b3b78ee8115555351a3e4d04e1aa",
  "J109": "1d337ea835b14b5a76c3bb8cd30ac5c32d0957fc0520d6b0cbb7dc8145caec94",
  "J114": "1d014a979b127a24a3baa3410e5cd4e7d5b1a203ae0b7fd865c9a273cab39ae7",
  "J136": "57573990f9c4628f77f88a2b0e13551ccfa8b7c76c829c205110fff228702dbc",
  "J140": "1560348bb9157a03d753ba64d630beee0e79d4ccc2a265e03147e61e5f88469a",
  "L034": "32f79a75a76e283f0055728a8041d6e3dfb38d918a636e81b39068070a07c887",
  "L041": "01bbc49617afc6769c45be2c457d0d7a7e10e2fde72a32eb2c19cb7c0f1f57f2",
  "E007": "9ce533843f0eaa94ae0c0aadb6aabfa1e285386d8f3009168bdef2eb8067e70f"
});
  const fixedAuthority = Object.freeze({
  "FY27-SALE-002": {
    "sha256": "c29d68bb5095a3c221ccd2d830509236b3f319207c54653d4b373d15678cea9c",
    "format": "original",
    "contentVersion": "FY2027:FY27-SALE-002:draft-v1:c29d68bb5095a3c221ccd2d830509236b3f319207c54653d4b373d15678cea9c",
    "usage": "learning-draft"
  },
  "FY27-SALE-001": {
    "sha256": "4e962a3e6c2bd1fc67b892efb1eeb7003f1d21424b54eddcd800728e0b44d77d",
    "format": "original",
    "contentVersion": "FY2027:FY27-SALE-001:draft-v1:4e962a3e6c2bd1fc67b892efb1eeb7003f1d21424b54eddcd800728e0b44d77d",
    "usage": "learning-draft"
  },
  "FY27-SALE-003": {
    "sha256": "099c9e0705ec16ba1a0b7265a0a5ffc27e6ff60ad920d582b457119be5ab0aa8",
    "format": "original",
    "contentVersion": "FY2027:FY27-SALE-003:draft-v1:099c9e0705ec16ba1a0b7265a0a5ffc27e6ff60ad920d582b457119be5ab0aa8",
    "usage": "learning-draft"
  },
  "FY27-SALE-004": {
    "sha256": "807b843cc26f3915c795941510a03d352383e21a44584e990e83364fc0272f3c",
    "format": "original",
    "contentVersion": "FY2027:FY27-SALE-004:draft-v1:807b843cc26f3915c795941510a03d352383e21a44584e990e83364fc0272f3c",
    "usage": "learning-draft"
  },
  "FY27-DISPOSAL-002": {
    "sha256": "9517e14ceefa1cfcd9174462501300275bd68f8c666f0f79231f9566847ed906",
    "format": "original",
    "contentVersion": "FY2027:FY27-DISPOSAL-002:draft-v1:9517e14ceefa1cfcd9174462501300275bd68f8c666f0f79231f9566847ed906",
    "usage": "learning-draft"
  },
  "FY27-DISPOSAL-003": {
    "sha256": "7d4e45c169178e8b493f8e4cfa6f33dbf37e0876b7842100344757639f871188",
    "format": "original",
    "contentVersion": "FY2027:FY27-DISPOSAL-003:draft-v1:7d4e45c169178e8b493f8e4cfa6f33dbf37e0876b7842100344757639f871188",
    "usage": "learning-draft"
  },
  "FY27-DISPOSAL-001": {
    "sha256": "c99197d38e030db98c5c61ff20148d9adf739f633534785201cbd8419ec73527",
    "format": "original",
    "contentVersion": "FY2027:FY27-DISPOSAL-001:draft-v1:c99197d38e030db98c5c61ff20148d9adf739f633534785201cbd8419ec73527",
    "usage": "learning-draft"
  },
  "FY27-DISPOSAL-004": {
    "sha256": "62f138ed19d16f79dfecfdb1c03067a83fe495f9b02c5af556a01cb5d6256fb5",
    "format": "original",
    "contentVersion": "FY2027:FY27-DISPOSAL-004:draft-v1:62f138ed19d16f79dfecfdb1c03067a83fe495f9b02c5af556a01cb5d6256fb5",
    "usage": "learning-draft"
  },
  "FY27-DB-001": {
    "sha256": "7667fda88f0c6ffb0009deae4342e014ca150f0cd536dd93b16a470c350d424b",
    "format": "original",
    "contentVersion": "FY2027:FY27-DB-001:draft-v1:7667fda88f0c6ffb0009deae4342e014ca150f0cd536dd93b16a470c350d424b",
    "usage": "learning-draft"
  },
  "FY27-DB-002": {
    "sha256": "53ccf3f335895c4bb73fda1e81c7f733c8d4bc3d02ce1af163b833f4f2ae2f94",
    "format": "original",
    "contentVersion": "FY2027:FY27-DB-002:draft-v1:53ccf3f335895c4bb73fda1e81c7f733c8d4bc3d02ce1af163b833f4f2ae2f94",
    "usage": "learning-draft"
  },
  "FY27-DB-003": {
    "sha256": "b04d694c28f0d39117b01752a9fc442e27ce4c525a2900740331ac68054624ac",
    "format": "original",
    "contentVersion": "FY2027:FY27-DB-003:draft-v1:b04d694c28f0d39117b01752a9fc442e27ce4c525a2900740331ac68054624ac",
    "usage": "supplemental-draft"
  },
  "FY27-DB-004": {
    "sha256": "9c5f135da486223042c185195ad1e6c2f6218ba0122a2a0ce099d50937b1bcda",
    "format": "original",
    "contentVersion": "FY2027:FY27-DB-004:draft-v1:9c5f135da486223042c185195ad1e6c2f6218ba0122a2a0ce099d50937b1bcda",
    "usage": "supplemental-draft"
  },
  "FY27-R-J019": {
    "sha256": "a4d0e386c1ce7f78bc5a50e756755fae5e80901d9c554b138129fae206f8faea",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J019:draft-v1:a4d0e386c1ce7f78bc5a50e756755fae5e80901d9c554b138129fae206f8faea",
    "usage": "learning-draft"
  },
  "FY27-R-J020": {
    "sha256": "e73ca671dd4c60dbaa319bac592b5fb55fbfaf4b83c2b930f2079850774cd01d",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J020:draft-v1:e73ca671dd4c60dbaa319bac592b5fb55fbfaf4b83c2b930f2079850774cd01d",
    "usage": "learning-draft"
  },
  "FY27-R-J069": {
    "sha256": "c8416b8d0d9f3e45ad55b21d953812a19f69d51439544fc060869d6d7aa1930d",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J069:draft-v1:c8416b8d0d9f3e45ad55b21d953812a19f69d51439544fc060869d6d7aa1930d",
    "usage": "learning-draft"
  },
  "FY27-R-J070": {
    "sha256": "24e9c0d630c0d85b4758cba2337c4090ae736acfc3b3d0c40c5051e9b4383283",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J070:draft-v1:24e9c0d630c0d85b4758cba2337c4090ae736acfc3b3d0c40c5051e9b4383283",
    "usage": "learning-draft"
  },
  "FY27-R-J119": {
    "sha256": "6b016fc7505ebad44fbe3d3bed7d82bf1e5b3be1fcb0ce8cea43c6a9d366ea71",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J119:draft-v1:6b016fc7505ebad44fbe3d3bed7d82bf1e5b3be1fcb0ce8cea43c6a9d366ea71",
    "usage": "learning-draft"
  },
  "FY27-R-J120": {
    "sha256": "aa34f80a57e2c8fe2874619bbf63256030d1b3d5963c4fbac590b6b8768d7d3e",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J120:draft-v1:aa34f80a57e2c8fe2874619bbf63256030d1b3d5963c4fbac590b6b8768d7d3e",
    "usage": "learning-draft"
  },
  "FY27-R-J147": {
    "sha256": "ebd80c1064122de9f3af1669051f250e19df40ecb61219b4f0bf1a92b2a6fc3a",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J147:draft-v1:ebd80c1064122de9f3af1669051f250e19df40ecb61219b4f0bf1a92b2a6fc3a",
    "usage": "learning-draft"
  },
  "FY27-R-J148": {
    "sha256": "fbeb1f03d3e0a508b2491f8d5a0f9eec09da604b6a8c581daac8e43c3134740e",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J148:draft-v1:fbeb1f03d3e0a508b2491f8d5a0f9eec09da604b6a8c581daac8e43c3134740e",
    "usage": "learning-draft"
  },
  "FY27-R-J149": {
    "sha256": "b5af8f050da1632fcb1473114cea1384c44f0af47e1e2a37da49389eee86b52a",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J149:draft-v1:b5af8f050da1632fcb1473114cea1384c44f0af47e1e2a37da49389eee86b52a",
    "usage": "learning-draft"
  },
  "FY27-R-J150": {
    "sha256": "9a8a8850534406b8674e8941e2cef9af397233732352cd07faaeefdfacd7fdec",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-J150:draft-v1:9a8a8850534406b8674e8941e2cef9af397233732352cd07faaeefdfacd7fdec",
    "usage": "learning-draft"
  },
  "FY27-R-L035": {
    "sha256": "a618eb64820482294bee577660f1fe21c53b08d918efed1768b3587d7f74d17f",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-L035:draft-v1:a618eb64820482294bee577660f1fe21c53b08d918efed1768b3587d7f74d17f",
    "usage": "learning-draft"
  },
  "FY27-R-L036": {
    "sha256": "6d4391cbb631e60dfc346dc58cf270ee6b7607307fbe3e0377196439cf3999fd",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-L036:draft-v1:6d4391cbb631e60dfc346dc58cf270ee6b7607307fbe3e0377196439cf3999fd",
    "usage": "learning-draft"
  },
  "FY27-R-L042": {
    "sha256": "cfc1f94905863a6d721b3a393f34496dd766e89372ea060f4bee6a79d58781c7",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-L042:draft-v1:cfc1f94905863a6d721b3a393f34496dd766e89372ea060f4bee6a79d58781c7",
    "usage": "learning-draft"
  },
  "FY27-R-L043": {
    "sha256": "00676d8656eb1c07f3aac2d4b1024580e7f2e4d36f4f88b414ba4260725289a7",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-R-L043:draft-v1:00676d8656eb1c07f3aac2d4b1024580e7f2e4d36f4f88b414ba4260725289a7",
    "usage": "learning-draft"
  },
  "FY27-C001": {
    "sha256": "6aa5be4254d630d90316a4e87610a3efacaf4c2f04f23389f7ae4c4a78894641",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-C001:draft-v1:6aa5be4254d630d90316a4e87610a3efacaf4c2f04f23389f7ae4c4a78894641",
    "usage": "learning-draft"
  },
  "FY27-C002": {
    "sha256": "60932e58b1f092eda99fd6d13a583a320b1a5ff9dd38de864957074eba1572c9",
    "format": "replacement",
    "contentVersion": "FY2027:FY27-C002:draft-v1:60932e58b1f092eda99fd6d13a583a320b1a5ff9dd38de864957074eba1572c9",
    "usage": "learning-draft"
  },
  "FY27-X-SALE-01": {
    "sha256": "ed886a1dc6df8e316e811194d3fa28a968feb01ee4ae7dfbb0728275c6faec9e",
    "format": "original",
    "contentVersion": "FY2027:FY27-X-SALE-01:draft-v1:ed886a1dc6df8e316e811194d3fa28a968feb01ee4ae7dfbb0728275c6faec9e",
    "usage": "exam-only-draft"
  },
  "FY27-X-SALE-02": {
    "sha256": "0d76ae4a6a2ab809152ad2c1a98ba33bc850a38202a6741dd6bf1e784ff330d9",
    "format": "original",
    "contentVersion": "FY2027:FY27-X-SALE-02:draft-v1:0d76ae4a6a2ab809152ad2c1a98ba33bc850a38202a6741dd6bf1e784ff330d9",
    "usage": "exam-only-draft"
  },
  "FY27-X-DISP-01": {
    "sha256": "3e11d80ddf5f44775b793bae261e6e3a84620aea9aadc7010f4cf0ab4713bdf4",
    "format": "original",
    "contentVersion": "FY2027:FY27-X-DISP-01:draft-v1:3e11d80ddf5f44775b793bae261e6e3a84620aea9aadc7010f4cf0ab4713bdf4",
    "usage": "exam-only-draft"
  },
  "FY27-X-DISP-02": {
    "sha256": "e14cb7dc98fb540fde856d4348c1c44a4c7c3c63530ea8b430afb77353a4eeb8",
    "format": "original",
    "contentVersion": "FY2027:FY27-X-DISP-02:draft-v1:e14cb7dc98fb540fde856d4348c1c44a4c7c3c63530ea8b430afb77353a4eeb8",
    "usage": "exam-only-draft"
  },
  "FY27-X-DB-01": {
    "sha256": "96d34be7416b9cfc50ab14c6f0ee49ce8ca58f1d2d72eb30e7fcea2929915a04",
    "format": "original",
    "contentVersion": "FY2027:FY27-X-DB-01:draft-v1:96d34be7416b9cfc50ab14c6f0ee49ce8ca58f1d2d72eb30e7fcea2929915a04",
    "usage": "exam-only-draft"
  },
  "FY27-X-DB-02": {
    "sha256": "9fc994b575fe4a7fffd9cb4986cfd46488f61d9e4c1f3a0a15813e626b1aa985",
    "format": "original",
    "contentVersion": "FY2027:FY27-X-DB-02:draft-v1:9fc994b575fe4a7fffd9cb4986cfd46488f61d9e4c1f3a0a15813e626b1aa985",
    "usage": "exam-only-draft"
  }
});
  const examDrafts = [
  {
    "id": "FY27-X-SALE-01",
    "category": "販売時の売上原価振替",
    "chapter": 2,
    "question": "商品売買は販売のつど売上原価勘定に振り替える方法で処理する。販売時の仕訳をすべて行いなさい。",
    "materials": [
      {
        "item": "販売数量",
        "value": "23個"
      },
      {
        "item": "1個当たり原価",
        "value": "2,400円"
      },
      {
        "item": "1個当たり売価",
        "value": "3,900円"
      },
      {
        "item": "決済方法",
        "value": "掛け"
      }
    ],
    "answer": {
      "debit": [
        {
          "account": "売掛金",
          "amount": 89700
        },
        {
          "account": "売上原価",
          "amount": 55200
        }
      ],
      "credit": [
        {
          "account": "売上",
          "amount": 89700
        },
        {
          "account": "商品",
          "amount": 55200
        }
      ]
    },
    "explanation": "販売額は23×3,900＝89,700円。代金は掛けのため売掛金（資産）が増え、売上（収益）が増える。商品の出庫額は23×2,400＝55,200円。売上原価（費用）が増え、商品（資産）が減る。売価と原価の差額だけを仕訳するのではない。",
    "type": "journal",
    "learningRole": "transfer",
    "examReadiness": "NOT_APPROVED",
    "scopeReview": "PRELIMINARY_SCOPE_COMPATIBLE",
    "storyModeAllowed": false,
    "afterExamOnly": true,
    "difficulty": 2,
    "variantGroup": "販売時の売上原価振替",
    "mission": "模試終了後、記帳の根拠を確認する。",
    "workResult": "売上記録と倉庫の出庫記録を照合できた。営業部は売上高と売上原価を区別して報告できる。",
    "nextHook": "答案を見直し、判断の根拠を確認しよう。",
    "curriculumPrerequisites": [
      "FY27-SALE-001",
      "FY27-SALE-003"
    ],
    "knowledgeLinks": {
      "prerequisite": [
        "FY27-SALE-001",
        "FY27-SALE-003"
      ],
      "related": [],
      "nextConcept": []
    },
    "hintStages": [],
    "semantic": {
      "questionId": "FY27-X-SALE-01",
      "visibleInputs": [
        "question",
        "materials"
      ],
      "dependencies": []
    }
  },
  {
    "id": "FY27-X-SALE-02",
    "category": "販売時の売上原価振替",
    "chapter": 2,
    "question": "商品売買は販売のつど売上原価勘定に振り替える方法で処理する。仕入時の仕訳を行いなさい。",
    "materials": [
      {
        "item": "仕入数量",
        "value": "35個"
      },
      {
        "item": "1個当たり仕入原価",
        "value": "1,800円"
      },
      {
        "item": "決済方法",
        "value": "普通預金"
      }
    ],
    "answer": {
      "debit": [
        {
          "account": "商品",
          "amount": 63000
        }
      ],
      "credit": [
        {
          "account": "普通預金",
          "amount": 63000
        }
      ]
    },
    "explanation": "仕入額は35×1,800＝63,000円。この方法では仕入時に商品（資産）を増やす。支払済みなので普通預金（資産）は減る。三分法の仕入勘定とは区別する。",
    "type": "journal",
    "learningRole": "transfer",
    "examReadiness": "NOT_APPROVED",
    "scopeReview": "PRELIMINARY_SCOPE_COMPATIBLE",
    "storyModeAllowed": false,
    "afterExamOnly": true,
    "difficulty": 1,
    "variantGroup": "販売時の売上原価振替",
    "mission": "模試終了後、記帳の根拠を確認する。",
    "workResult": "入荷額と普通預金の支出が一致した。倉庫と経理は同じ商品原価を確認できる。",
    "nextHook": "答案を見直し、判断の根拠を確認しよう。",
    "curriculumPrerequisites": [
      "FY27-SALE-002",
      "FY27-SALE-004"
    ],
    "knowledgeLinks": {
      "prerequisite": [
        "FY27-SALE-002",
        "FY27-SALE-004"
      ],
      "related": [],
      "nextConcept": []
    },
    "hintStages": [],
    "semantic": {
      "questionId": "FY27-X-SALE-02",
      "visibleInputs": [
        "question",
        "materials"
      ],
      "dependencies": []
    }
  },
  {
    "id": "FY27-X-DISP-01",
    "category": "固定資産の除却費用",
    "chapter": 5,
    "question": "備品を廃棄・除却した。間接法で記帳し、処分による収入も残存物の価値もない。除却直前の累計額は当日までの償却を含む。必要な仕訳を行いなさい。",
    "materials": [
      {
        "item": "取得原価",
        "value": "520,000円"
      },
      {
        "item": "除却直前の減価償却累計額",
        "value": "390,000円"
      },
      {
        "item": "処分費用",
        "value": "9,000円"
      },
      {
        "item": "費用の支払方法",
        "value": "現金"
      }
    ],
    "answer": {
      "debit": [
        {
          "account": "備品減価償却累計額",
          "amount": 390000
        },
        {
          "account": "固定資産除却損",
          "amount": 139000
        }
      ],
      "credit": [
        {
          "account": "備品",
          "amount": 520000
        },
        {
          "account": "現金",
          "amount": 9000
        }
      ]
    },
    "explanation": "除却直前の帳簿価額は520,000−390,000＝130,000円。処分費用9,000円を加え、固定資産除却損は139,000円。累計額を借方、備品の取得原価を貸方で取り消し、損失を借方、現金支出を貸方へ記入する。",
    "type": "journal",
    "learningRole": "transfer",
    "examReadiness": "NOT_APPROVED",
    "scopeReview": "PRELIMINARY_SCOPE_COMPATIBLE",
    "storyModeAllowed": false,
    "afterExamOnly": true,
    "difficulty": 3,
    "variantGroup": "固定資産の除却費用",
    "mission": "模試終了後、記帳の根拠を確認する。",
    "workResult": "廃棄した設備を台帳から外し、処分費用を含む損失の根拠を設備更新担当者へ示せた。",
    "nextHook": "答案を見直し、判断の根拠を確認しよう。",
    "curriculumPrerequisites": [
      "FY27-DISPOSAL-001",
      "FY27-DISPOSAL-004"
    ],
    "knowledgeLinks": {
      "prerequisite": [
        "FY27-DISPOSAL-001",
        "FY27-DISPOSAL-004"
      ],
      "related": [],
      "nextConcept": []
    },
    "hintStages": [],
    "semantic": {
      "questionId": "FY27-X-DISP-01",
      "visibleInputs": [
        "question",
        "materials"
      ],
      "dependencies": []
    }
  },
  {
    "id": "FY27-X-DISP-02",
    "category": "固定資産の除却費用",
    "chapter": 5,
    "question": "備品を廃棄・除却した。間接法で記帳し、処分による収入も残存物の価値もない。除却直前の累計額は当日までの償却を含む。必要な仕訳を行いなさい。",
    "materials": [
      {
        "item": "取得原価",
        "value": "360,000円"
      },
      {
        "item": "除却直前の減価償却累計額",
        "value": "360,000円"
      },
      {
        "item": "処分費用",
        "value": "0円"
      },
      {
        "item": "費用の支払方法",
        "value": "なし"
      }
    ],
    "answer": {
      "debit": [
        {
          "account": "備品減価償却累計額",
          "amount": 360000
        }
      ],
      "credit": [
        {
          "account": "備品",
          "amount": 360000
        }
      ]
    },
    "explanation": "帳簿価額は360,000−360,000＝0円。処分費用も収入もないため損益は生じない。備品と備品減価償却累計額だけを取り消す。0円の損失勘定を入力する必要はない。",
    "type": "journal",
    "learningRole": "transfer",
    "examReadiness": "NOT_APPROVED",
    "scopeReview": "PRELIMINARY_SCOPE_COMPATIBLE",
    "storyModeAllowed": false,
    "afterExamOnly": true,
    "difficulty": 2,
    "variantGroup": "固定資産の除却費用",
    "mission": "模試終了後、記帳の根拠を確認する。",
    "workResult": "償却済みの備品の除却記録が整った。費用がないのに損失を計上する誤りも防げた。",
    "nextHook": "答案を見直し、判断の根拠を確認しよう。",
    "curriculumPrerequisites": [
      "FY27-DISPOSAL-002",
      "FY27-DISPOSAL-003"
    ],
    "knowledgeLinks": {
      "prerequisite": [
        "FY27-DISPOSAL-002",
        "FY27-DISPOSAL-003"
      ],
      "related": [],
      "nextConcept": []
    },
    "hintStages": [],
    "semantic": {
      "questionId": "FY27-X-DISP-02",
      "visibleInputs": [
        "question",
        "materials"
      ],
      "dependencies": []
    }
  },
  {
    "id": "FY27-X-DB-01",
    "category": "定率法",
    "chapter": 10,
    "question": "次の備品について、定率法・間接法で当期の減価償却を計上する。決算整理仕訳を行いなさい。",
    "materials": [
      {
        "item": "取得原価",
        "value": "900,000円"
      },
      {
        "item": "期首の減価償却累計額",
        "value": "540,000円"
      },
      {
        "item": "償却率",
        "value": "20％"
      },
      {
        "item": "当期の償却月数",
        "value": "12か月"
      },
      {
        "item": "端数処理",
        "value": "端数なしの条件"
      }
    ],
    "answer": {
      "debit": [
        {
          "account": "減価償却費",
          "amount": 72000
        }
      ],
      "credit": [
        {
          "account": "備品減価償却累計額",
          "amount": 72000
        }
      ]
    },
    "explanation": "期首帳簿価額は900,000−540,000＝360,000円。当期の償却額は360,000×20％＝72,000円。減価償却費を借方、備品減価償却累計額を貸方に記入する。取得原価に直接率を掛けない。",
    "type": "journal",
    "learningRole": "transfer",
    "examReadiness": "NOT_APPROVED",
    "scopeReview": "PRELIMINARY_SCOPE_COMPATIBLE",
    "storyModeAllowed": false,
    "afterExamOnly": true,
    "difficulty": 2,
    "variantGroup": "定率法",
    "mission": "模試終了後、記帳の根拠を確認する。",
    "workResult": "当期の費用と設備の残存帳簿価額を確認できた。決算に使う設備台帳の根拠が整った。",
    "nextHook": "答案を見直し、判断の根拠を確認しよう。",
    "curriculumPrerequisites": [
      "FY27-DB-001",
      "FY27-DB-002"
    ],
    "knowledgeLinks": {
      "prerequisite": [
        "FY27-DB-001",
        "FY27-DB-002"
      ],
      "related": [],
      "nextConcept": []
    },
    "hintStages": [],
    "semantic": {
      "questionId": "FY27-X-DB-01",
      "visibleInputs": [
        "question",
        "materials"
      ],
      "dependencies": []
    }
  },
  {
    "id": "FY27-X-DB-02",
    "category": "定率法",
    "chapter": 10,
    "question": "前年度の期首に取得した備品について、定率法・間接法で当年度の減価償却を計上する。前年度と当年度はそれぞれ12か月で、追加取得・除却はない。決算整理仕訳を行いなさい。",
    "materials": [
      {
        "item": "取得原価",
        "value": "750,000円"
      },
      {
        "item": "各年度の償却率",
        "value": "20％"
      }
    ],
    "answer": {
      "debit": [
        {
          "account": "減価償却費",
          "amount": 120000
        }
      ],
      "credit": [
        {
          "account": "備品減価償却累計額",
          "amount": 120000
        }
      ]
    },
    "explanation": "前年度は750,000×20％＝150,000円償却した。年度初めの帳簿価額は750,000−150,000＝600,000円。当年度の償却額は600,000×20％＝120,000円。費用を借方、備品減価償却累計額を貸方に記入する。",
    "type": "journal",
    "learningRole": "transfer",
    "examReadiness": "NOT_APPROVED",
    "scopeReview": "PRELIMINARY_SCOPE_COMPATIBLE",
    "storyModeAllowed": false,
    "afterExamOnly": true,
    "difficulty": 3,
    "variantGroup": "定率法",
    "mission": "模試終了後、記帳の根拠を確認する。",
    "workResult": "前年度から続く設備の償却記録がつながった。経理責任者に今年度の償却額が減る理由を説明できる。",
    "nextHook": "答案を見直し、判断の根拠を確認しよう。",
    "curriculumPrerequisites": [
      "FY27-DB-001",
      "FY27-DB-002"
    ],
    "knowledgeLinks": {
      "prerequisite": [
        "FY27-DB-001",
        "FY27-DB-002"
      ],
      "related": [],
      "nextConcept": []
    },
    "hintStages": [],
    "semantic": {
      "questionId": "FY27-X-DB-02",
      "visibleInputs": [
        "question",
        "materials"
      ],
      "dependencies": []
    }
  }
];
  // Exact canonical JSON; reject non-JSON values rather than silently dropping them.
  const canonicalDraft = value => {
    if (value === null || typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return JSON.stringify(value);
    if (Array.isArray(value)) {
      if (Object.keys(value).length !== value.length || value.some((_,i) => !Object.hasOwn(value,i))) throw Error('non-JSON array');
      return '[' + value.map(canonicalDraft).join(',') + ']';
    }
    if (value && typeof value === 'object' && Object.prototype.toString.call(value) === '[object Object]') return '{' + Object.keys(value).sort().map(k => JSON.stringify(k)+':'+canonicalDraft(value[k])).join(',') + '}';
    throw Error('non-JSON draft');
  };
  const requireFact = (condition,message) => { if (!condition) throw Error(message || 'invalid visible facts'); };
  requireFact.equal = (a,b) => requireFact(a===b,'visible fact mismatch');
  const visibleDerivation = (() => {
    const assert = requireFact;
    const row=(account,amount)=>({account,amount});const journal=(debit,credit)=>({debit,credit});
    // Reads only visible question and materials. Never reads ID, source, answer, explanation or replacement metadata.
    function deriveVisible({question,materials,table}){
     assert(typeof question==='string'&&Array.isArray(materials)&&materials.length>0);const m=materials;const sum=(a)=>a.reduce((x,y)=>x+y.金額,0);const a=(i)=>m[i].金額;
     if(question.includes('小口現金係に')&&question.includes('前渡しした')){assert.equal(m.length,1);assert.equal(m[0].取引,'現金前渡し');return journal([row('小口現金',a(0))],[row('現金',a(0))]);}
     if(question.includes('支払時には記帳していない')){assert(question.includes('手元現金から同額'));assert.equal(m.length,3);return journal(m.map(v=>row(v.科目,v.金額)),[row('現金',sum(m))]);}
     if(question.includes('三分法')&&question.includes('振り込んだ')){assert.equal(m[0].取引,'商品仕入');assert(a(1)>=a(0));return journal([row('仕入',a(0))],[row('普通預金',a(0))]);}
     if(question.includes('発生記録')){assert.equal(m.length,1);const p=m[0].取引.split('から');assert.equal(p.length,2);const before=p[0],after=p[1].replace(/へ$/,'');if(before==='売掛金'&&after==='電子記録債権')return journal([row(after,a(0))],[row(before,a(0))]);if(before==='買掛金'&&after==='電子記録債務')return journal([row(before,a(0))],[row(after,a(0))]);throw Error('unsupported transfer');}
     if(question.includes('決済され普通預金に入金')){assert.equal(m.length,2);assert.equal(m[0].取引,'電子記録債権決済入金');assert.equal(m[1].取引,'電子記録債務決済出金');return journal([row('普通預金',a(0)),row('電子記録債務',a(1))],[row('電子記録債権',a(0)),row('普通預金',a(1))]);}
     if(question.includes('対象取引先の当月取引')){const name=question.split('の')[0],filtered=m.filter(r=>r.取引先===name);const inc=new Set(['掛売上','掛仕入']),dec=new Set(['売掛金回収','買掛金支払','売上返品','仕入返品']);const start=filtered.find(r=>r.取引==='期首残高').金額,transactions=filtered.filter(r=>r.取引!=='期首残高');assert(transactions.every(r=>inc.has(r.取引)||dec.has(r.取引)));const increase=sum(transactions.filter(r=>inc.has(r.取引))),decrease=sum(transactions.filter(r=>dec.has(r.取引)));return {cells:{lastDate:transactions.at(-1).日付,increase,decrease,ending:start+increase-decrease}};}
     if(question.includes('相手勘定は勘定科目名')){const rules={'売掛金の振込回収':['売掛金','入金'],'買掛金の振込支払':['買掛金','出金'],'普通預金から当座預金へ振替':['普通預金','入金'],'現金売上':['売上','入金'],'通信費を現金支払':['通信費','出金'],'消耗品費を現金支払':['消耗品費','出金']};assert.equal(m[0].取引,'期首残高');let balance=a(0);const cells={};for(const [i,r] of m.slice(1).entries()){const [account,direction]=rules[r.取引];const n=i+1;balance+=direction==='入金'?r.金額:-r.金額;Object.assign(cells,{['date'+n]:r.日付,['account'+n]:account,['direction'+n]:direction,['amount'+n]:r.金額,['balance'+n]:balance});}cells.ending=balance;return {cells};}
     const v=Object.fromEntries(m.map(r=>[r.項目,r.金額??Number(String(r.数量??r.割合).replace(/[個％]$/u,''))]));assert.equal(Object.keys(v).length,m.length);
     // Use an independent general ledger: signed balance (debit +, credit -) and postings.
     const ledger={};const post=(d,c,n)=>{assert(Number.isSafeInteger(n)&&n>=0);ledger[d]=(ledger[d]||0)+n;ledger[c]=(ledger[c]||0)-n;};const bal=k=>ledger[k]||0;
     if(question.includes('販売のつど売上原価')){const price=v['商品単価'],opening=v['期首商品数量'],purchase=v['仕入数量（普通預金支払）'],sale=v['販売数量（掛け）'];assert(sale<=opening+purchase);post('普通預金','資本金',v['期首普通預金']);post('商品','資本金',opening*price);assert.equal(-bal('資本金'),v['期首資本金']);post('商品','普通預金',purchase*price);post('売掛金','売上',sale*v['販売単価']);post('売上原価','商品',sale*price);post('支払家賃','普通預金',v['支払家賃（普通預金支払）']);const profit=-bal('売上')-bal('売上原価')-bal('支払家賃');const assets=bal('普通預金')+bal('商品')+bal('売掛金');assert.equal(Object.values(ledger).reduce((x,y)=>x+y,0),0);assert.equal(assets,-bal('資本金')+profit);return {cells:{sales:-bal('売上'),cost:bal('売上原価'),inventory:bal('商品'),bank:bal('普通預金'),receivable:bal('売掛金'),profit,assets,equity:-bal('資本金')+profit}};}
     if(question.includes('備品Aは期首に廃棄')){post('普通預金','資本金',v['期首普通預金']);post('備品A','資本金',v.A取得原価);post('資本金','累計額A',v.A期首累計額);post('備品B','資本金',v.B取得原価);post('資本金','累計額B',v.B期首累計額);assert.equal(-bal('資本金'),v['期首資本金']);post('累計額A','備品A',v.A期首累計額);post('除却損','備品A',bal('備品A'));post('除却損','普通預金',v.A処分費用);post('減価償却費','累計額B',(bal('備品B')+bal('累計額B'))*v.B定率法償却率/100);assert.equal(bal('備品A'),0);assert.equal(bal('累計額A'),0);const book=bal('備品B')+bal('累計額B'),netLoss=bal('除却損')+bal('減価償却費'),assets=bal('普通預金')+book;assert.equal(assets,-bal('資本金')-netLoss);assert.equal(Object.values(ledger).reduce((x,y)=>x+y,0),0);return {cells:{loss:bal('除却損'),depreciation:bal('減価償却費'),cost:bal('備品B'),accumulated:-bal('累計額B'),book,bank:bal('普通預金'),netLoss,assets,equity:-bal('資本金')-netLoss}};}
     throw Error('unsupported format');
    }
    const deriveReplacement=deriveVisible;
    function deriveOriginal(q){const v=Object.fromEntries(q.materials.map(x=>[x.item,x.value]));assert.equal(Object.keys(v).length,q.materials.length);const n=(key,suffix)=>{const raw=v[key];assert(typeof raw==='string'&&raw.endsWith(suffix),key);const s=raw.slice(0,-suffix.length).replaceAll(',','');assert(/^\d+(?:\.\d+)?$/.test(s),key);return Number(s)};const pay=(which)=>v['決済方法']==='掛け'?(which==='sale'?'売掛金':'買掛金'):v['決済方法'];let d,c;
     if('販売数量' in v){assert(q.question.includes('販売時'));let u=n('販売数量','個'),sale=u*n('1個当たり売価','円'),cost=u*n('1個当たり原価','円');d=[row(pay('sale'),sale),row('売上原価',cost)];c=[row('売上',sale),row('商品',cost)]}
     else if('仕入数量' in v){assert(q.question.includes('仕入時'));let cost=n('仕入数量','個')*n('1個当たり仕入原価','円');d=[row('商品',cost)];c=[row(pay('purchase'),cost)]}
     else if('除却直前の減価償却累計額' in v){assert(q.question.includes('廃棄・除却'));let a=n('取得原価','円'),b=n('除却直前の減価償却累計額','円'),e=n('処分費用','円');d=[row('備品減価償却累計額',b),row('固定資産除却損',a-b+e)];c=[row('備品',a),...(e?[row(v['費用の支払方法'],e)]:[])]}
     else {assert(q.question.includes('定率法'));let a=n('取得原価','円'),expense;if('各年度の償却率' in v){let rate=n('各年度の償却率','％')/100;expense=(a-a*rate)*rate}else{let b=n('期首の減価償却累計額','円'),rate=n('償却率','％')/100;expense=(a-b)*rate*n('当期の償却月数','か月')/12}if(v['端数処理']==='円未満切捨て')expense=Math.floor(expense+1e-8);else{assert(Math.abs(expense-Math.round(expense))<1e-8);expense=Math.round(expense)}d=[row('減価償却費',expense)];c=[row('備品減価償却累計額',expense)]}
     return {debit:d.filter(r=>r.amount!==0),credit:c.filter(r=>r.amount!==0)};
    }
    return { original:deriveOriginal, replacement:deriveReplacement };
  })();
  const verifiedDrafts = new WeakMap();
  const annualNavigation = new WeakMap();
  const annualCatalogs = new WeakSet();
  const issuedDraftCatalogs = new WeakSet();
  const annualScenes = new WeakMap();
  // Preserve all old anchors. Only the three replaced transaction anchors
  // receive new text; a cash replenishment never proves a cash shortage.
  const sceneOverlays = Object.freeze({
    J020:{before:'森から小口現金の支払報告が届きました。実査差額の調査資料とは分けて、報告と補給の証憑を確認します。',after:'主人公は支払報告の内訳を照合し、報告と同時の補給を記録しました。現金実査の差額については、別の証拠を探すことにしました。',hook:'次の小口現金報告でも、領収書と補給記録を照合します。',dialogue:'水野「この領収書で分かることと、まだ分からないことを分けよう。」',learningObjective:'定額資金前渡法の支払報告・同時補給と現金実査差額の調査を区別する'},
    J120:{before:'森が支払報告と現金の補給記録をそろえました。確定した支出と未判明の実査差額を混同せず、月次報告に備えます。',after:'主人公は費用の内訳と同時補給を照合し、月次報告に引き継ぐ記録を整えました。森は未判明の差額を推測で埋めないと約束しました。',hook:'会社の拡大で、設備購入や出張精算など大きな支出が増えます。',dialogue:'森「報告と補給の記録をそろえて、次の担当者にも渡せます。」',learningObjective:'定額資金前渡法の費用・現金補給を記録し、未確定事項と区別する'},
    J149:{before:'取締役会前に仕入先との決済資料が届きました。既存の買掛金と新しい支払義務の関係を確認します。',after:'主人公は税の納付義務と今回の電子記録債務を別々の根拠で説明しました。既存の買掛金を振り替えた取引であり、支払義務や仕入を二重に計上していません。社長は最終照合へ進むことを認めました。',hook:'取締役会当日、最終報告書には最後の確認項目が一つ残っています。',dialogue:'社長「根拠が分かれていれば、次の確認に進める。」',learningObjective:'消費税と電子記録債務を別の根拠で説明し、買掛金の振替を二重計上しない'}
  });
  // The existing independent pool is reserved only in the new year. Retain
  // the original FY2026 exam/learning behavior and shared reward history.
  const annualMockIds = new Set([...current.examPool.map(id=>records[id].replacementId || id),...Object.keys(fixedAuthority).filter(id=>fixedAuthority[id].usage==='exam-only-draft')]);
  const predecessorByReplacement = new Map(Object.entries(records).filter(([id,row])=>Object.hasOwn(legacy,id)&&row.review==='HOLD_PAPER_MEDIA'&&row.replacementId).map(([id,row])=>[row.replacementId,id]));
  const rewardIdentity = id => predecessorByReplacement.get(id) || id;
  const rewardKeyIdentity = key => typeof key==='string' ? key.split(':').map(rewardIdentity).join(':') : key;
  const deepFreeze = value => {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
  };
  function inspectAuthorityDraft(id) {
    if (!Object.hasOwn(fixedAuthority,id)) return null;
    const exam = examDrafts.find(q=>q.id===id);
    return exam ? clone(exam) : inspectEditorialDraft(id)?.question || null;
  }
  async function verifyAuthorityDraft(year, question) {
    // Take a canonical snapshot before the async hash to close the mutation window.
    // A caller cannot add admissions or change the frozen expected digest.
    try {
      if (year !== 'FY2027' || !question || !Object.hasOwn(fixedAuthority,question.id) || !root.crypto?.subtle) return null;
      const record = fixedAuthority[question.id], serialized = canonicalDraft(question);
      const snapshot = JSON.parse(serialized);
      const hash = [...new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(serialized)))].map(b=>b.toString(16).padStart(2,'0')).join('');
      if (hash !== record.sha256 || snapshot.examReadiness !== 'NOT_APPROVED') return null;
      const result = visibleDerivation[record.format]({question:snapshot.question,materials:snapshot.materials,table:snapshot.table});
      if (canonicalDraft(result) !== canonicalDraft(snapshot.answer)) return null;
      deepFreeze(snapshot);
      verifiedDrafts.set(snapshot,record.contentVersion);
      return Object.freeze({status:'VERIFIED_DRAFT_NOT_APPROVED',year,usage:record.usage,contentVersion:record.contentVersion,question:snapshot});
    } catch { return null; }
  }
  async function verifyEditorialOverlay(year, question) {
    try {
      if (year !== 'FY2027' || !question || !Object.hasOwn(fixedEditorialOverlay,question.id) || !root.crypto?.subtle) return null;
      const id = question.id, expected = fixedEditorialOverlay[id];
      const serialized = canonicalDraft(question), snapshot = JSON.parse(serialized);
      const hash = [...new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(serialized)))].map(b=>b.toString(16).padStart(2,'0')).join('');
      if (hash !== expected || snapshot.id !== id || !Object.hasOwn(legacy,id)) return null;
      // Only the wording differs. Any change to answers, accounting metadata,
      // input fields, or links requires separate review and a new contract.
      const original = clone(legacy[id]);
      if (canonicalDraft({...snapshot,question:original.question}) !== canonicalDraft(original)) return null;
      const contentVersion = `FY2027:${id}:editorial-draft-v1:${expected}`;
      // Preserve the existing semantic answer-key serialization order. The
      // authenticated canonical payload proves all other fields equal legacy.
      original.question = snapshot.question;
      deepFreeze(original);
      verifiedDrafts.set(original,contentVersion);
      return Object.freeze({status:'VERIFIED_DRAFT_NOT_APPROVED',year,usage:'learning-overlay-draft',contentVersion,question:original});
    } catch { return null; }
  }
  // Only immutable snapshots issued by the verifier can carry this identity.
  function verifiedDraftIdentity(question) { return question && typeof question === 'object' ? verifiedDrafts.get(question) || null : null; }
  // Construct a year-scoped, immutable *draft* catalog using the actual fixed
  // authorities. No caller-supplied IDs, answers, or approval flag are accepted.
  // This is the integration input, not an activation or exam-admission path.
  async function prepareFY2027DraftCatalog() {
    try {
      if (!root.crypto?.subtle || typeof root.validateSemanticQuestionData !== 'function') return null;
      const originals = {}, overlays = {}, additions = {}, metadata = {};
      const legacyEntries = Object.entries(legacy).map(([id,q])=>[id,clone(q)]);
      for (const [id,q] of legacyEntries) {
        const record = records[id];
        if (!record || record.fy2027Approved !== false) return null;
        const hashQuestion = async item => [...new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonicalDraft(item))))].map(b=>b.toString(16).padStart(2,'0')).join('');
        let digest = await hashQuestion(q);
        // J051's historical digest was captured with a standalone fallback
        // account dictionary. The real browser uses AccountingDomain, correctly
        // describing 未払配当金 as a liability. Accept only these two exact
        // historical renderings and issue the same correct FY2027 snapshot.
        // Never change the FY2026 object, answer or historical identity.
        if (id === 'J051') {
          const browserDigest = '80234589e948c2395ae8484b9f08ffa4ceff62f2e7f6226602ff18bda26f9b84';
          if (digest === record.contentDigest) {
            q.explanation = q.explanation.replace('未払配当金は勘定で、この取引では300,000円の増加です。勘定の増加は貸方に記録するため、','未払配当金は負債で、この取引では300,000円の増加です。負債の増加は貸方に記録するため、');
            digest = await hashQuestion(q);
          }
          if (digest !== browserDigest) return null;
          metadata[id] = {usage:'legacy-compatible-draft',contentDigest:browserDigest,approved:false};
        } else if (digest !== record.contentDigest) return null;
        originals[id] = deepFreeze(q);
      }
      for (const id of Object.keys(fixedEditorialOverlay)) {
        const result = await verifyEditorialOverlay('FY2027',inspectEditorialDraft(id)?.question);
        if (!result) return null;
        overlays[id] = result.question;
        metadata[id] = {usage:result.usage,contentVersion:result.contentVersion,approved:false};
      }
      // The old verifier retains its original full ordered catalog and rules.
      // The new IDs use their fixed authority and visible-facts derivation, not
      // the old generic rules which cannot interpret the new accounting methods.
      const legacyAudit = root.validateSemanticQuestionData({...originals,...overlays});
      if (!legacyAudit.ok || legacyAudit.counts.VALID !== 300) return null;
      for (const id of Object.keys(fixedAuthority)) {
        const result = await verifyAuthorityDraft('FY2027',inspectAuthorityDraft(id));
        if (!result) return null;
        additions[id] = result.question;
        metadata[id] = {usage:result.usage,contentVersion:result.contentVersion,approved:false};
      }
      const questions = {}, replacement = {};
      for (const [id,q] of Object.entries(originals)) {
        const record = records[id];
        if (record.review === 'HOLD_PAPER_MEDIA') {
          const next = record.replacementId;
          if (!next || !Object.hasOwn(additions,next) || additions[next].replaces !== id) return null;
          replacement[id] = next;
          continue;
        }
        if (record.review === 'HOLD_ACCOUNTING_METHOD_INSTRUCTION' && !Object.hasOwn(overlays,id)) return null;
        if (!['HOLD_ACCOUNTING_METHOD_INSTRUCTION','PRELIMINARY_SCOPE_COMPATIBLE'].includes(record.review)) return null;
        questions[id] = overlays[id] || q;
        if (!metadata[id]) metadata[id] = {usage:'legacy-compatible-draft',contentDigest:record.contentDigest,approved:false};
      }
      Object.assign(questions,additions);
      const mockCandidates = [...examPool.map(id=>replacement[id]||id),...Object.keys(fixedAuthority).filter(id=>fixedAuthority[id].usage==='exam-only-draft')];
      if (Object.keys(questions).length !== 320 || Object.keys(replacement).length !== 14 || mockCandidates.length !== 80 || new Set(mockCandidates).size !== 80 || mockCandidates.some(id=>questions[id]?.learningRole!=='transfer')) return null;
      // Keep the two approved-for-draft link substitutions separate from the
      // authenticated question snapshots: do not rewrite their identities.
      const linkOverrides = {'D001:related:J019':'FY27-R-J019','F001:reviewOf:J019':'FY27-R-J019'};
      const knowledgeLinks = {}, prerequisites = {};
      // F001 and D019 belong to the independent mock pool. D001 teaches
      // both closing adjustments and P/L–B/S reconciliation; F004 teaches
      // the balance sheet, and D008 the accumulated-depreciation book value.
      // Keep these navigation choices outside authenticated answer snapshots.
      const prerequisiteOverrides = {
        'FY27-C001':{F001:['D001','F004']},
        'FY27-C002':{D019:['D001','D008','F004']}
      };
      const mock = new Set(mockCandidates);
      let resolved = 0;
      const resolvePrerequisite = (id,target) => prerequisiteOverrides[id]?.[target] || [target];
      for (const [id,q] of Object.entries(questions)) {
        const links = {};
        for (const [relation,values] of Object.entries(q.knowledgeLinks || {})) {
          links[relation] = (Array.isArray(values)?values:[values]).flatMap(target=>{
            const mapped = linkOverrides[`${id}:${relation}:${target}`];
            if (mapped) resolved++;
            const result = mapped || target;
            if (!Object.hasOwn(questions,result) || result === id || fixedAuthority[result]?.usage === 'exam-only-draft') throw Error('unavailable knowledge target');
            return relation==='prerequisite' ? resolvePrerequisite(id,result) : [result];
          });
        }
        const required = [...new Set((q.curriculumPrerequisites || []).flatMap(target=>resolvePrerequisite(id,target)))];
        if (required.some(target=>!Object.hasOwn(questions,target) || target===id || mock.has(target) || fixedAuthority[target]?.usage==='supplemental-draft' || questions[target].learningRole==='review')) return null;
        if (Object.values(links).flat().some(target=>!Object.hasOwn(questions,target) || target===id || fixedAuthority[target]?.usage==='exam-only-draft')) return null;
        prerequisites[id] = required;
        knowledgeLinks[id] = links;
      }
      if (resolved !== 2) return null;
      const catalog = deepFreeze({year:'FY2027',status:'VERIFIED_DRAFT_NOT_APPROVED',questions,metadata,replacement,knowledgeLinks,prerequisites,mockCandidates,
        audit:{legacyValid:286,verifiedNew:34,verifiedOverlays:30,linkOverrides:resolved,officialApproved:0}});
      const scenes = (root.AnchorScenes || []).map(scene=>{
        const next = replacement[scene.referenceQuestionId];
        if (!next) return clone(scene);
        const overlay = sceneOverlays[scene.referenceQuestionId];
        if (!overlay || !questions[next] || questions[next].chapter!==scene.chapter || mock.has(next)) throw Error('missing annual anchor');
        return {...clone(scene),...overlay,sceneId:'FY27-'+scene.sceneId,referenceQuestionId:next,trigger:{...scene.trigger,questionId:next}};
      });
      if (scenes.length!==36 || scenes.filter(scene=>scene.sceneId.startsWith('FY27-')).length!==3 || scenes.some(scene=>!questions[scene.referenceQuestionId]||mock.has(scene.referenceQuestionId))) return null;
      annualScenes.set(catalog.questions,deepFreeze(scenes));
      annualCatalogs.add(catalog.questions);
      issuedDraftCatalogs.add(catalog);
      for (const [id,question] of Object.entries(catalog.questions)) annualNavigation.set(question,Object.freeze({links:catalog.knowledgeLinks[id],prerequisites:catalog.prerequisites[id],usage:annualMockIds.has(id)?'exam-only-draft':catalog.metadata[id].usage}));
      return catalog;
    } catch { return null; }
  }
  // R3 fixed examination-only source. Kept separate from the 320-question draft
  // so existing receipt profiles and the original FY2026 catalog are unchanged.
  const fullDraftSources = deepFreeze([
    {"id":"FY27-X-ADD-01","category":"定率法","question":"備品の取得原価480,000円、期首減価償却累計額120,000円である。定率法（償却率25％）、間接法で当期12か月分の減価償却を行う。追加取得・売却はない。仕訳しなさい。","answer":{"debit":[{"account":"減価償却費","amount":90000}],"credit":[{"account":"備品減価償却累計額","amount":90000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"取得原価480,000円から期首累計額120,000円を引くと期首帳簿価額は360,000円です。定率法では360,000円×25％＝90,000円を償却します。費用の増加を借方の減価償却費、間接法による累計額の増加を貸方の備品減価償却累計額に記録します。取得原価に直接25％を掛けないようにします。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-02","category":"資本金","question":"株式会社を設立し、株式の発行による払込金800,000円の全額が普通預金に入金された。全額を資本金とする。仕訳しなさい。","answer":{"debit":[{"account":"普通預金","amount":800000}],"credit":[{"account":"資本金","amount":800000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"普通預金という資産が800,000円増え、株主からの払込みにより純資産の資本金が800,000円増えます。普通預金を借方、資本金を貸方に記録します。売上ではありません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-03","category":"掛仕入・返品","question":"三分法を採用している。前日に掛けで仕入れた商品のうち、品違いの28,000円分を返品し、買掛金から差し引いた。仕訳しなさい。","answer":{"debit":[{"account":"買掛金","amount":28000}],"credit":[{"account":"仕入","amount":28000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"掛仕入の返品なので、買掛金という負債が28,000円減ります。三分法では仕入の取消しも仕入勘定で処理します。買掛金を借方、仕入を貸方に記録します。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-04","category":"電子記録債権","question":"得意先に対する売掛金156,000円について電子記録債権の発生記録が行われた。仕訳しなさい。","answer":{"debit":[{"account":"電子記録債権","amount":156000}],"credit":[{"account":"売掛金","amount":156000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"売掛金という代金回収の権利が電子記録債権に変わります。新しい資産の電子記録債権を借方、減少する売掛金を貸方に156,000円ずつ記録します。売上を再計上しません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-05","category":"小口現金","question":"定額資金前渡法を採用している。小口現金係から通信費8,400円、旅費交通費12,600円の支払報告を受け、同日に同額を普通預金から補給した。報告と補給を一つの仕訳で記録しなさい。","answer":{"debit":[{"account":"通信費","amount":8400},{"account":"旅費交通費","amount":12600}],"credit":[{"account":"普通預金","amount":21000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"通信費8,400円と旅費交通費12,600円を費用の増加として借方へ。合計21,000円を普通預金から補給するので貸方は普通預金です。報告と補給をまとめる指定により、小口現金の減少と増加は相殺されます。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-06","category":"消費税","question":"三分法・税抜方式を採用している。商品を税抜85,000円、消費税率10％で掛け販売した。仕訳しなさい。","answer":{"debit":[{"account":"売掛金","amount":93500}],"credit":[{"account":"売上","amount":85000},{"account":"仮受消費税","amount":8500}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"消費税は85,000円×10％＝8,500円、掛代金は93,500円です。資産の売掛金を借方、収益の売上85,000円と税額を区分する仮受消費税8,500円を貸方へ記録します。税込額を売上にしません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-07","category":"固定資産除却","question":"取得原価240,000円の備品を廃棄した。除却直前の減価償却累計額は180,000円（当日分まで計上済み）、間接法で記帳している。処分収入・残存物価値はない。仕訳しなさい。","answer":{"debit":[{"account":"備品減価償却累計額","amount":180000},{"account":"固定資産除却損","amount":60000}],"credit":[{"account":"備品","amount":240000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"除却直前の帳簿価額は240,000円−180,000円＝60,000円。備品を貸方240,000円で消去し、累計額を借方180,000円で取り消します。収入も残存価値もないため、残り60,000円を固定資産除却損として借方に計上します。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-08","category":"現金過不足","question":"決算日に現金実査を行ったところ、帳簿残高92,000円に対し実際有高は89,000円だった。調査の結果、原因は不明であり、差額を当期の損失として処理する。仕訳しなさい。","answer":{"debit":[{"account":"雑損","amount":3000}],"credit":[{"account":"現金","amount":3000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"実際有高が帳簿より3,000円少ないので現金を貸方に記録します。決算日に原因不明と確定し損失処理する指定なので、借方は雑損です。期中の原因調査段階に用いる現金過不足を残しません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-09","category":"借入金・利息","question":"借入金300,000円を返済し、当期分の未計上の利息4,500円とともに普通預金から支払った。仕訳しなさい。","answer":{"debit":[{"account":"借入金","amount":300000},{"account":"支払利息","amount":4500}],"credit":[{"account":"普通預金","amount":304500}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"返済する借入金300,000円は負債の減少として借方、未計上の当期利息4,500円は費用の増加として借方です。支払合計304,500円を普通預金の貸方へ。利息と元本を区別します。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-10","category":"売上返品","question":"三分法を採用している。掛け販売した商品のうち、破損品24,000円が返品され、売掛金から差し引いた。仕訳しなさい。","answer":{"debit":[{"account":"売上","amount":24000}],"credit":[{"account":"売掛金","amount":24000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"掛売上の取消しにより収益の売上と資産の売掛金が各24,000円減ります。売上を借方、売掛金を貸方に記録します。三分法なので返品時に商品勘定や売上原価を振り替えません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-11","category":"電子記録債務","question":"仕入先に対する買掛金184,000円について電子記録債務の発生記録が行われた。仕訳しなさい。","answer":{"debit":[{"account":"買掛金","amount":184000}],"credit":[{"account":"電子記録債務","amount":184000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"買掛金の支払義務が電子記録債務に変わります。減少する買掛金を借方、新たに計上する電子記録債務を貸方に184,000円ずつ記録します。仕入の再計上は不要です。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-12","category":"立替金","question":"従業員が負担すべき交通費7,800円を会社が現金で一時的に立て替えた。従業員から後日全額を回収する。仕訳しなさい。","answer":{"debit":[{"account":"立替金","amount":7800}],"credit":[{"account":"現金","amount":7800}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"会社負担ではなく従業員から回収する金額なので、立替金という資産が7,800円増えます。借方は立替金、貸方は減少する現金です。会社の旅費交通費にはしません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-13","category":"販売時の売上原価振替","question":"販売のつど売上原価勘定に振り替える方法を採用している。商品12個（1個当たり原価2,400円）を1個3,900円で販売し、代金は現金で受け取った。販売時に必要なすべての仕訳を行いなさい。","answer":{"debit":[{"account":"現金","amount":46800},{"account":"売上原価","amount":28800}],"credit":[{"account":"売上","amount":46800},{"account":"商品","amount":28800}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"売上代金は12個×3,900円＝46,800円で、現金を借方、売上を貸方に記録します。出荷原価は12個×2,400円＝28,800円で、売上原価を借方、商品を貸方に記録します。売価と原価を混同しません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-14","category":"前受金","question":"三分法を採用している。得意先から商品注文の手付金36,000円を普通預金で受け取った。商品はまだ引き渡していない。仕訳しなさい。","answer":{"debit":[{"account":"普通預金","amount":36000}],"credit":[{"account":"前受金","amount":36000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"商品をまだ引き渡していないため売上は計上しません。普通預金36,000円の増加を借方、商品引渡し等の義務である前受金を貸方に記録します。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-15","category":"前払金","question":"三分法を採用している。商品の注文時に手付金42,000円を普通預金から振り込んだ。商品はまだ受け取っていない。仕訳しなさい。","answer":{"debit":[{"account":"前払金","amount":42000}],"credit":[{"account":"普通預金","amount":42000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"商品が未入荷のため仕入を計上しません。商品を受け取る権利として前払金42,000円を借方、普通預金の減少を貸方に記録します。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-16","category":"固定資産取得","question":"備品の本体価格180,000円と使用開始に必要な据付費12,000円を、普通預金から支払った。備品の取得原価に据付費を含める。仕訳しなさい。","answer":{"debit":[{"account":"備品","amount":192000}],"credit":[{"account":"普通預金","amount":192000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"取得原価は180,000円＋12,000円＝192,000円です。据付費は使用開始に必要な支出なので、指定どおり備品の取得原価に含めます。備品を借方、普通預金を貸方に記録します。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-17","category":"消費税","question":"三分法・税抜方式を採用している。商品を税抜64,000円、消費税率10％で掛け仕入れした。仕訳しなさい。","answer":{"debit":[{"account":"仕入","amount":64000},{"account":"仮払消費税","amount":6400}],"credit":[{"account":"買掛金","amount":70400}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"消費税は64,000円×10％＝6,400円、掛代金は70,400円です。三分法・税抜方式なので仕入64,000円と仮払消費税6,400円を借方、買掛金70,400円を貸方に記録します。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-18","category":"貸倒引当金","question":"決算時の売掛金残高600,000円の3％を貸倒見積額とする。決算整理前の貸倒引当金貸方残高は7,000円である。差額補充法による仕訳を行いなさい。","answer":{"debit":[{"account":"貸倒引当金繰入","amount":11000}],"credit":[{"account":"貸倒引当金","amount":11000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"必要な貸倒引当金は600,000円×3％＝18,000円。既に貸方残高7,000円があるので差額11,000円を追加します。借方は貸倒引当金繰入、貸方は貸倒引当金です。必要残高全額を繰り入れません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-ADD-19","category":"再振替仕訳","question":"前期末に未払利息22,000円を計上していた。当期首に当該経過勘定について再振替仕訳を行う。仕訳しなさい。","answer":{"debit":[{"account":"未払利息","amount":22000}],"credit":[{"account":"支払利息","amount":22000}]},"type":"journal","learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","explanation":"前期末の未払計上は支払利息の借方、未払利息の貸方です。当期首に逆の仕訳を行うため未払利息を借方、支払利息を貸方に22,000円ずつ記録します。実際の現金支払いを記録する仕訳ではありません。","explanationVisibility":"after-exam-only"},
    {"id":"FY27-X-COMP-A","type":"comprehensive","format":"exam-question-3","category":"販売時売上原価・定率法・除却を含む総合決算","difficulty":"advanced","chapter":12,"learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","question":"青葉商事の決算整理前残高試算表と未処理・整理事項を読み、決算後の12項目を求めなさい。消費税は考慮しない。繰越利益剰余金の期首残高はゼロ、配当等はない。商品実査差異はない。金額は円単位。","materials":[{"title":"決算整理前残高試算表","columns":["勘定科目","借方","貸方"],"rows":[{"account":"現金","debit":400000,"credit":0},{"account":"売掛金","debit":260000,"credit":0},{"account":"商品","debit":190000,"credit":0},{"account":"備品","debit":600000,"credit":0},{"account":"備品減価償却累計額","debit":0,"credit":180000},{"account":"買掛金","debit":0,"credit":220000},{"account":"資本金","debit":0,"credit":780000},{"account":"売上","debit":0,"credit":900000},{"account":"売上原価","debit":450000,"credit":0},{"account":"給料","debit":120000,"credit":0},{"account":"支払家賃","debit":60000,"credit":0}]},{"title":"未処理取引・決算整理事項","columns":["番号","内容"],"rows":[{"number":1,"text":"未記帳の販売がある。販売代金120,000円は掛けとした。商品の帳簿原価は70,000円である。販売時に売上原価を計上する方法を用いる。"},{"number":2,"text":"取得原価100,000円、除却直前の減価償却累計額60,000円の備品を除却した。処分価額・処分費用はともにゼロであり、除却までの償却は記帳済み。"},{"number":3,"text":"残る備品の取得原価は500,000円、期首減価償却累計額は120,000円。当期は通年使用し、定率法20％で償却する。保証額等の特別な取扱いは考慮しない。"},{"number":4,"text":"当期の給料18,000円が未払いである。"},{"number":5,"text":"支払家賃のうち10,000円は翌期分である。"},{"number":6,"text":"当期の法人税等は30,000円と確定したが未払いである。"}]}],"table":{"columns":["財務諸表の表示項目","金額"],"rows":[{"item":"売上高","amount":"入力"},{"item":"売上原価","amount":"入力"},{"item":"期末商品","amount":"入力"},{"item":"固定資産除却損","amount":"入力"},{"item":"減価償却費","amount":"入力"},{"item":"備品（帳簿価額）","amount":"入力"},{"item":"給料（当期分）","amount":"入力"},{"item":"支払家賃（当期分）","amount":"入力"},{"item":"当期純利益","amount":"入力"},{"item":"資産合計","amount":"入力"},{"item":"負債合計","amount":"入力"},{"item":"純資産合計","amount":"入力"}],"inputCells":["sales","cost","inventory","disposal","depreciation","equipmentNet","wages","rent","netIncome","totalAssets","totalLiabilities","totalEquity"],"inputMetadata":{"sales":{"label":"売上高の金額","semanticType":"amount"},"cost":{"label":"売上原価の金額","semanticType":"amount"},"inventory":{"label":"期末商品の金額","semanticType":"amount"},"disposal":{"label":"固定資産除却損の金額","semanticType":"amount"},"depreciation":{"label":"減価償却費の金額","semanticType":"amount"},"equipmentNet":{"label":"備品（帳簿価額）の金額","semanticType":"amount"},"wages":{"label":"給料（当期分）の金額","semanticType":"amount"},"rent":{"label":"支払家賃（当期分）の金額","semanticType":"amount"},"netIncome":{"label":"当期純利益の金額","semanticType":"amount"},"totalAssets":{"label":"資産合計の金額","semanticType":"amount"},"totalLiabilities":{"label":"負債合計の金額","semanticType":"amount"},"totalEquity":{"label":"純資産合計の金額","semanticType":"amount"}},"inputTypes":{"sales":"amount","cost":"amount","inventory":"amount","disposal":"amount","depreciation":"amount","equipmentNet":"amount","wages":"amount","rent":"amount","netIncome":"amount","totalAssets":"amount","totalLiabilities":"amount","totalEquity":"amount"},"controlTypes":{"sales":"numeric","cost":"numeric","inventory":"numeric","disposal":"numeric","depreciation":"numeric","equipmentNet":"numeric","wages":"numeric","rent":"numeric","netIncome":"numeric","totalAssets":"numeric","totalLiabilities":"numeric","totalEquity":"numeric"}},"answer":{"cells":{"sales":1020000,"cost":520000,"inventory":120000,"disposal":40000,"depreciation":76000,"equipmentNet":304000,"wages":138000,"rent":50000,"netIncome":166000,"totalAssets":1214000,"totalLiabilities":268000,"totalEquity":946000}},"explanation":"販売を売上120,000円と売上原価70,000円に分けて計上し、商品残高は120,000円。除却損は取得原価100,000円から累計額60,000円を引いた40,000円。残存備品の期首帳簿価額380,000円×20％＝償却費76,000円。未払給料18,000円を追加し、翌期家賃10,000円は当期費用から除く。税金30,000円を費用・負債に計上。当期純利益は166,000円、資産1,214,000円＝負債268,000円＋純資産946,000円。除却済み備品を再償却しないこと、販売時に原価を二重計上しないこと。","postExamStory":{"pass":"決算資料を根拠に報告できる段階に到達した。最終確認へ進む。","retry":"未処理取引と決算整理を分けて確認し、誤りのあった論点を復習する。報告書の確定はまだ行わない。"}},
    {"id":"FY27-X-COMP-B","type":"comprehensive","format":"exam-question-3","category":"販売時売上原価・定率法・除却を含む総合決算","difficulty":"advanced","chapter":12,"learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","question":"若葉商事の決算整理前残高試算表と未処理・整理事項を読み、決算後の12項目を求めなさい。消費税は考慮しない。繰越利益剰余金の期首残高はゼロ、配当等はない。商品実査差異はない。金額は円単位。","materials":[{"title":"決算整理前残高試算表","columns":["勘定科目","借方","貸方"],"rows":[{"account":"現金","debit":350000,"credit":0},{"account":"売掛金","debit":180000,"credit":0},{"account":"商品","debit":250000,"credit":0},{"account":"備品","debit":720000,"credit":0},{"account":"備品減価償却累計額","debit":0,"credit":240000},{"account":"買掛金","debit":0,"credit":310000},{"account":"資本金","debit":0,"credit":654000},{"account":"売上","debit":0,"credit":1100000},{"account":"売上原価","debit":560000,"credit":0},{"account":"給料","debit":160000,"credit":0},{"account":"支払家賃","debit":84000,"credit":0}]},{"title":"未処理取引・決算整理事項","columns":["番号","内容"],"rows":[{"number":1,"text":"未記帳の販売がある。販売代金160,000円は現金で受け取った。商品の帳簿原価は85,000円である。販売時に売上原価を計上する方法を用いる。"},{"number":2,"text":"取得原価120,000円、除却直前の減価償却累計額80,000円の備品を除却した。処分価額・処分費用はともにゼロであり、除却までの償却は記帳済み。"},{"number":3,"text":"残る備品の取得原価は600,000円、期首減価償却累計額は160,000円。当期は通年使用し、定率法25％で償却する。保証額等の特別な取扱いは考慮しない。"},{"number":4,"text":"当期の給料24,000円が未払いである。"},{"number":5,"text":"支払家賃のうち14,000円は翌期分である。"},{"number":6,"text":"当期の法人税等は40,000円と確定したが未払いである。"}]}],"table":{"columns":["財務諸表の表示項目","金額"],"rows":[{"item":"売上高","amount":"入力"},{"item":"売上原価","amount":"入力"},{"item":"期末商品","amount":"入力"},{"item":"固定資産除却損","amount":"入力"},{"item":"減価償却費","amount":"入力"},{"item":"備品（帳簿価額）","amount":"入力"},{"item":"給料（当期分）","amount":"入力"},{"item":"支払家賃（当期分）","amount":"入力"},{"item":"当期純利益","amount":"入力"},{"item":"資産合計","amount":"入力"},{"item":"負債合計","amount":"入力"},{"item":"純資産合計","amount":"入力"}],"inputCells":["sales","cost","inventory","disposal","depreciation","equipmentNet","wages","rent","netIncome","totalAssets","totalLiabilities","totalEquity"],"inputMetadata":{"sales":{"label":"売上高の金額","semanticType":"amount"},"cost":{"label":"売上原価の金額","semanticType":"amount"},"inventory":{"label":"期末商品の金額","semanticType":"amount"},"disposal":{"label":"固定資産除却損の金額","semanticType":"amount"},"depreciation":{"label":"減価償却費の金額","semanticType":"amount"},"equipmentNet":{"label":"備品（帳簿価額）の金額","semanticType":"amount"},"wages":{"label":"給料（当期分）の金額","semanticType":"amount"},"rent":{"label":"支払家賃（当期分）の金額","semanticType":"amount"},"netIncome":{"label":"当期純利益の金額","semanticType":"amount"},"totalAssets":{"label":"資産合計の金額","semanticType":"amount"},"totalLiabilities":{"label":"負債合計の金額","semanticType":"amount"},"totalEquity":{"label":"純資産合計の金額","semanticType":"amount"}},"inputTypes":{"sales":"amount","cost":"amount","inventory":"amount","disposal":"amount","depreciation":"amount","equipmentNet":"amount","wages":"amount","rent":"amount","netIncome":"amount","totalAssets":"amount","totalLiabilities":"amount","totalEquity":"amount"},"controlTypes":{"sales":"numeric","cost":"numeric","inventory":"numeric","disposal":"numeric","depreciation":"numeric","equipmentNet":"numeric","wages":"numeric","rent":"numeric","netIncome":"numeric","totalAssets":"numeric","totalLiabilities":"numeric","totalEquity":"numeric"}},"answer":{"cells":{"sales":1260000,"cost":645000,"inventory":165000,"disposal":40000,"depreciation":110000,"equipmentNet":330000,"wages":184000,"rent":70000,"netIncome":171000,"totalAssets":1199000,"totalLiabilities":374000,"totalEquity":825000}},"explanation":"販売を売上160,000円と売上原価85,000円に分けて計上し、商品残高は165,000円。除却損は取得原価120,000円から累計額80,000円を引いた40,000円。残存備品の期首帳簿価額440,000円×25％＝償却費110,000円。未払給料24,000円を追加し、翌期家賃14,000円は当期費用から除く。税金40,000円を費用・負債に計上。当期純利益は171,000円、資産1,199,000円＝負債374,000円＋純資産825,000円。除却済み備品を再償却しないこと、販売時に原価を二重計上しないこと。","postExamStory":{"pass":"決算資料を根拠に報告できる段階に到達した。最終確認へ進む。","retry":"未処理取引と決算整理を分けて確認し、誤りのあった論点を復習する。報告書の確定はまだ行わない。"}},
    {"id":"FY27-X-COMP-C","type":"comprehensive","format":"exam-question-3","category":"販売時売上原価・定率法・除却を含む総合決算","difficulty":"advanced","chapter":12,"learningRole":"transfer","examReadiness":"NOT_APPROVED","scopeReview":"PENDING","question":"朝日商事の決算整理前残高試算表と未処理・整理事項を読み、決算後の12項目を求めなさい。消費税は考慮しない。繰越利益剰余金の期首残高はゼロ、配当等はない。商品実査差異はない。金額は円単位。","materials":[{"title":"決算整理前残高試算表","columns":["勘定科目","借方","貸方"],"rows":[{"account":"現金","debit":520000,"credit":0},{"account":"売掛金","debit":310000,"credit":0},{"account":"商品","debit":280000,"credit":0},{"account":"備品","debit":900000,"credit":0},{"account":"備品減価償却累計額","debit":0,"credit":330000},{"account":"買掛金","debit":0,"credit":390000},{"account":"資本金","debit":0,"credit":946000},{"account":"売上","debit":0,"credit":1400000},{"account":"売上原価","debit":760000,"credit":0},{"account":"給料","debit":200000,"credit":0},{"account":"支払家賃","debit":96000,"credit":0}]},{"title":"未処理取引・決算整理事項","columns":["番号","内容"],"rows":[{"number":1,"text":"未記帳の販売がある。販売代金180,000円は掛けとした。商品の帳簿原価は110,000円である。販売時に売上原価を計上する方法を用いる。"},{"number":2,"text":"取得原価200,000円、除却直前の減価償却累計額140,000円の備品を除却した。処分価額・処分費用はともにゼロであり、除却までの償却は記帳済み。"},{"number":3,"text":"残る備品の取得原価は700,000円、期首減価償却累計額は190,000円。当期は通年使用し、定率法20％で償却する。保証額等の特別な取扱いは考慮しない。"},{"number":4,"text":"当期の給料30,000円が未払いである。"},{"number":5,"text":"支払家賃のうち16,000円は翌期分である。"},{"number":6,"text":"当期の法人税等は50,000円と確定したが未払いである。"}]}],"table":{"columns":["財務諸表の表示項目","金額"],"rows":[{"item":"売上高","amount":"入力"},{"item":"売上原価","amount":"入力"},{"item":"期末商品","amount":"入力"},{"item":"固定資産除却損","amount":"入力"},{"item":"減価償却費","amount":"入力"},{"item":"備品（帳簿価額）","amount":"入力"},{"item":"給料（当期分）","amount":"入力"},{"item":"支払家賃（当期分）","amount":"入力"},{"item":"当期純利益","amount":"入力"},{"item":"資産合計","amount":"入力"},{"item":"負債合計","amount":"入力"},{"item":"純資産合計","amount":"入力"}],"inputCells":["sales","cost","inventory","disposal","depreciation","equipmentNet","wages","rent","netIncome","totalAssets","totalLiabilities","totalEquity"],"inputMetadata":{"sales":{"label":"売上高の金額","semanticType":"amount"},"cost":{"label":"売上原価の金額","semanticType":"amount"},"inventory":{"label":"期末商品の金額","semanticType":"amount"},"disposal":{"label":"固定資産除却損の金額","semanticType":"amount"},"depreciation":{"label":"減価償却費の金額","semanticType":"amount"},"equipmentNet":{"label":"備品（帳簿価額）の金額","semanticType":"amount"},"wages":{"label":"給料（当期分）の金額","semanticType":"amount"},"rent":{"label":"支払家賃（当期分）の金額","semanticType":"amount"},"netIncome":{"label":"当期純利益の金額","semanticType":"amount"},"totalAssets":{"label":"資産合計の金額","semanticType":"amount"},"totalLiabilities":{"label":"負債合計の金額","semanticType":"amount"},"totalEquity":{"label":"純資産合計の金額","semanticType":"amount"}},"inputTypes":{"sales":"amount","cost":"amount","inventory":"amount","disposal":"amount","depreciation":"amount","equipmentNet":"amount","wages":"amount","rent":"amount","netIncome":"amount","totalAssets":"amount","totalLiabilities":"amount","totalEquity":"amount"},"controlTypes":{"sales":"numeric","cost":"numeric","inventory":"numeric","disposal":"numeric","depreciation":"numeric","equipmentNet":"numeric","wages":"numeric","rent":"numeric","netIncome":"numeric","totalAssets":"numeric","totalLiabilities":"numeric","totalEquity":"numeric"}},"answer":{"cells":{"sales":1580000,"cost":870000,"inventory":170000,"disposal":60000,"depreciation":102000,"equipmentNet":408000,"wages":230000,"rent":80000,"netIncome":188000,"totalAssets":1604000,"totalLiabilities":470000,"totalEquity":1134000}},"explanation":"販売を売上180,000円と売上原価110,000円に分けて計上し、商品残高は170,000円。除却損は取得原価200,000円から累計額140,000円を引いた60,000円。残存備品の期首帳簿価額510,000円×20％＝償却費102,000円。未払給料30,000円を追加し、翌期家賃16,000円は当期費用から除く。税金50,000円を費用・負債に計上。当期純利益は188,000円、資産1,604,000円＝負債470,000円＋純資産1,134,000円。除却済み備品を再償却しないこと、販売時に原価を二重計上しないこと。","postExamStory":{"pass":"決算資料を根拠に報告できる段階に到達した。最終確認へ進む。","retry":"未処理取引と決算整理を分けて確認し、誤りのあった論点を復習する。報告書の確定はまだ行わない。"}}
  ]);
  const fullDraftDigests = Object.freeze({"FY27-X-ADD-01":"7e1dedf6a8ebf3d44332bc9f8a31bb43f9d359bc37b267dda742755f9f30872b","FY27-X-ADD-02":"40c20b84e70c6a37307bd1d2b535babcd3d522ea5121164727655029f5fc4a06","FY27-X-ADD-03":"ee8beaabcd09f722ff29740ce5485334958f0eb2a58d8aa2b52c46bfda64642c","FY27-X-ADD-04":"3f52a0751ea0a8e2c49c8ad278fa6cc821e3cef30dd024327e35015cb6fa6c9d","FY27-X-ADD-05":"214522e02989a33e1f62bab2038e1cc78bd6fa34bfa69822040fe8cf1aa23987","FY27-X-ADD-06":"00391c36585cdce7e43b35df4f1fd8c510fbafeab32093eb32104f4471235457","FY27-X-ADD-07":"cfe25ecfac0d4226e4c390497ab35177845fbf5c24ac5d2bc0bba0fa81fcb36b","FY27-X-ADD-08":"675cf4d396d0709ceb9c9f30159bcec9ff03d68e47a8d87426475a2f6c518b7a","FY27-X-ADD-09":"d8443b2db26c4378e5e187278ec6e649c81791f36e7b17d5a4f7fa7312b74dae","FY27-X-ADD-10":"124e59c95a59eb2a129f4af6c0f7c54e1847116db6c3477402bfb3b8d430ecea","FY27-X-ADD-11":"420d1407b1c029fa223dbfd78f42928c8402f0a6862d717714e19a387d6689fc","FY27-X-ADD-12":"75d660d5162b91bb6cd38d336398e2cc563a4773635a79bd444b8bad5c9ccf7c","FY27-X-ADD-13":"3979a43fd01613a25b3af8eb0e35910e5bfd1cdda1404f041d4da3ae1b024464","FY27-X-ADD-14":"a73c9ce33566300996606aed3cd2daaf306a2d174085b49e97b66515ea3c587d","FY27-X-ADD-15":"251cdab464cc93ba0417f25de297437724dfba36493d5af80a2c0630ee33a232","FY27-X-ADD-16":"651586524f368dd161a0913c43e4be0a306c3a4e2bdf5e1dfff31309af7d1b15","FY27-X-ADD-17":"b803c59e98d9892f92208526bd9e13a50be27e91bb33087f2a68ed24ae464d9c","FY27-X-ADD-18":"2cf8f50e24768820fb9677f1a1b10236f37b1d97e7ecbaa03042ff159198cea2","FY27-X-ADD-19":"e704e37a30edaa2bd41110625d3551401be8bb0f92b8fcace22d29681162ec88","FY27-X-COMP-A":"0bf8376b3ead79884b3f960e7e68f807cacb107847dc11003d5f26d718c20187","FY27-X-COMP-B":"903130601d7ae64f71f621e560ff59468290e063c2b9752e0c757308640e40df","FY27-X-COMP-C":"44a98664df7d5773495c02d293d95d363513023f2561c2ad256ba5a44d162a4b"});
  const issuedFullDraftCatalogs = new WeakSet();
  const fullDraftDerive = (() => {
    const assert = requireFact;
const amounts=q=>[...q.question.matchAll(/([\d,]+)円/g)].map(m=>Number(m[1].replaceAll(',','')));
const percent=q=>Number(q.question.match(/([\d.]+)％/)[1])/100;
const rows=(...pairs)=>pairs.map(([account,amount])=>({account,amount}));
const pair=(d,c)=>({debit:rows(...d),credit:rows(...c)});
const single=(d,c,n)=>pair([[d,n]],[[c,n]]);
// Separate visible-question derivation; never reads q.answer.
const derives=[
(q,[a,b])=>single('減価償却費','備品減価償却累計額',(a-b)*percent(q)),
(q,[a])=>single('普通預金','資本金',a),
(q,[a])=>single('買掛金','仕入',a),
(q,[a])=>single('電子記録債権','売掛金',a),
(q,[a,b])=>pair([['通信費',a],['旅費交通費',b]],[['普通預金',a+b]]),
(q,[a])=>pair([['売掛金',a+a*percent(q)]],[['売上',a],['仮受消費税',a*percent(q)]]),
(q,[a,b])=>pair([['備品減価償却累計額',b],['固定資産除却損',a-b]],[['備品',a]]),
(q,[a,b])=>single('雑損','現金',a-b),
(q,[a,b])=>pair([['借入金',a],['支払利息',b]],[['普通預金',a+b]]),
(q,[a])=>single('売上','売掛金',a),
(q,[a])=>single('買掛金','電子記録債務',a),
(q,[a])=>single('立替金','現金',a),
(q,[cost,price])=>{const units=Number(q.question.match(/商品(\d+)個/)[1]);return pair([['現金',units*price],['売上原価',units*cost]],[['売上',units*price],['商品',units*cost]])},
(q,[a])=>single('普通預金','前受金',a),
(q,[a])=>single('前払金','普通預金',a),
(q,[a,b])=>single('備品','普通預金',a+b),
(q,[a])=>pair([['仕入',a],['仮払消費税',a*percent(q)]],[['買掛金',a+a*percent(q)]]),
(q,[a,b])=>single('貸倒引当金繰入','貸倒引当金',a*percent(q)-b),
(q,[a])=>single('未払利息','支払利息',a)
];

const accountNames={cash:'現金',ar:'売掛金',inventory:'商品',equipment:'備品',accum:'備品減価償却累計額',ap:'買掛金',capital:'資本金',sales:'売上',cost:'売上原価',wages:'給料',rent:'支払家賃',depreciation:'減価償却費',disposal:'固定資産除却損',wagesPayable:'未払給料',prepaid:'前払家賃',tax:'法人税等',taxPayable:'未払法人税等'};
function deriveComprehensive(q){
  // Reconstruct ledger from the visible material, never the authored answer.
  const tb=Object.fromEntries(q.materials[0].rows.map(r=>[Object.keys(accountNames).find(k=>accountNames[k]===r.account),r.debit-r.credit]));
  assert(!Object.hasOwn(tb,'undefined'));assert.equal(Object.values(tb).reduce((s,n)=>s+n,0),0);
  const num=s=>[...s.matchAll(/([0-9,]+)円/g)].map(m=>Number(m[1].replaceAll(',','')));
  const lines=q.materials[1].rows.map(r=>r.text);const [sale,cost]=num(lines[0]),[discard,discardAccum]=num(lines[1]),[depBase,depAccum]=num(lines[2]),rate=Number(lines[2].match(/([0-9]+)％/)[1])/100,[wages]=num(lines[3]),[prepaid]=num(lines[4]),[tax]=num(lines[5]);
  const d=(depBase-depAccum)*rate;
  assert.equal(tb.equipment,depBase+discard);assert.equal(-tb.accum,depAccum+discardAccum);
  assert(cost<=tb.inventory);assert(discardAccum<=discard);
  const ledger={...tb};const post=(debits,credits)=>{assert.equal(debits.reduce((n,x)=>n+x[1],0),credits.reduce((n,x)=>n+x[1],0));for(const [k,v] of debits)ledger[k]=(ledger[k]||0)+v;for(const [k,v] of credits)ledger[k]=(ledger[k]||0)-v;};
  post([[lines[0].includes('現金で受け取')?'cash':'ar',sale]], [['sales',sale]]);post([['cost',cost]],[['inventory',cost]]);post([['accum',discardAccum],['disposal',discard-discardAccum]],[['equipment',discard]]);post([['depreciation',d]],[['accum',d]]);post([['wages',wages]],[['wagesPayable',wages]]);post([['prepaid',prepaid]],[['rent',prepaid]]);post([['tax',tax]],[['taxPayable',tax]]);
  assert.equal(Object.values(ledger).reduce((s,n)=>s+n,0),0);
  const net=-ledger.sales-ledger.cost-ledger.wages-ledger.rent-ledger.depreciation-ledger.disposal-ledger.tax;
  const assets=ledger.cash+ledger.ar+ledger.inventory+ledger.equipment+ledger.accum+ledger.prepaid;
  const liabilities=-ledger.ap-ledger.wagesPayable-ledger.taxPayable;
  const expected={sales:-ledger.sales,cost:ledger.cost,inventory:ledger.inventory,disposal:ledger.disposal,depreciation:ledger.depreciation,equipmentNet:ledger.equipment+ledger.accum,wages:ledger.wages,rent:ledger.rent,netIncome:net,totalAssets:assets,totalLiabilities:liabilities,totalEquity:-ledger.capital+net};
  assert.equal(assets,liabilities+expected.totalEquity);return {cells:expected};
}

    return (q, index) => index < 19 ? derives[index](q,amounts(q)) : deriveComprehensive(q);
  })();
  function inspectFullDraft(id) {
    const q=fullDraftSources.find(q=>q.id===id);return q?clone(q):null;
  }
  async function verifyFullDraft(year, input) {
    try {
      if(year!=='FY2027'||!input||!Object.hasOwn(fullDraftDigests,input.id)||!root.crypto?.subtle)return null;
      const serialized=canonicalDraft(input),source=JSON.parse(serialized),id=source.id;
      const digest=[...new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(serialized)))].map(b=>b.toString(16).padStart(2,'0')).join('');
      if(digest!==fullDraftDigests[id]||source.examReadiness!=='NOT_APPROVED'||source.learningRole!=='transfer')return null;
      const index=fullDraftSources.findIndex(q=>q.id===id);
      if(canonicalDraft(fullDraftDerive(source,index))!==canonicalDraft(source.answer))return null;
      // Build presentation only from authenticated visible data. Explicit order
      // is required because canonical JSON key order is not table column order.
      if(source.type==='comprehensive'){
        const tb=source.materials[0].rows,adjustments=source.materials[1].rows;
        const side=k=>tb.filter(r=>r[k]!==0).map(r=>r.account+String(r[k])).join('、');
        const total=k=>tb.reduce((n,r)=>n+r[k],0);
        source.materials=[{'資料区分':'整理前残高試算表','借方':side('debit'),'貸方':side('credit'),'借方合計':total('debit'),'貸方合計':total('credit')},{'資料区分':'決算整理事項','内容':adjustments.map(r=>r.text).join('／')}];
        source.table.rows=source.table.rows.map(r=>({item:r.item,amount:r.amount}));
      } else {
        source.chapter=12;source.difficulty='advanced';
        // Exam display uses a generic heading; topic belongs in post-exam review.
      }
      const contentVersion=`FY2027:${id}:full-r3:${digest}`;
      deepFreeze(source);verifiedDrafts.set(source,contentVersion);
      return Object.freeze({status:'VERIFIED_DRAFT_NOT_APPROVED',year,usage:'exam-only-draft',contentVersion,question:source});
    } catch {return null;}
  }
  async function prepareFY2027FullDraftCatalog() {
    try {
      const base=await prepareFY2027DraftCatalog();if(!base)return null;
      const questions={...base.questions},metadata={...base.metadata},knowledgeLinks={...base.knowledgeLinks},prerequisites={...base.prerequisites},mockCandidates=[...base.mockCandidates];
      for(const raw of fullDraftSources){
        if(Object.hasOwn(questions,raw.id))return null;
        const v=await verifyFullDraft('FY2027',raw);if(!v)return null;
        questions[raw.id]=v.question;metadata[raw.id]={usage:v.usage,contentVersion:v.contentVersion,approved:false};knowledgeLinks[raw.id]={};prerequisites[raw.id]=[];mockCandidates.push(raw.id);
      }
      if(Object.keys(questions).length!==342||mockCandidates.length!==102||new Set(mockCandidates).size!==102)return null;
      const result=deepFreeze({...base,questions,metadata,knowledgeLinks,prerequisites,mockCandidates,audit:{...base.audit,verifiedFullDraft:22,officialApproved:0}});
      annualCatalogs.add(result.questions);issuedDraftCatalogs.add(result);issuedFullDraftCatalogs.add(result);
      annualScenes.set(result.questions,annualScenes.get(base.questions));
      for(const id of Object.keys(fullDraftDigests))annualNavigation.set(result.questions[id],Object.freeze({links:result.knowledgeLinks[id],prerequisites:result.prerequisites[id],usage:'exam-only-draft'}));
      return result;
    } catch {return null;}
  }
  // Admission review is deliberately separate from activation. A record that
  // matches a review subject is not an approval, nor proof of its provenance.
  const admissionReviewPackets = new WeakMap();
  const reviewHash = async value => [...new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonicalDraft(value))))].map(b=>b.toString(16).padStart(2,'0')).join('');
  async function prepareFY2027AdmissionReview(catalog) {
    try {
      if (!issuedFullDraftCatalogs.has(catalog) || !root.crypto?.subtle) return null;
      const cached = admissionReviewPackets.get(catalog);
      if (cached) return cached;
      const mock = new Set(catalog.mockCandidates), rows = [];
      for (const id of Object.keys(catalog.questions).sort()) {
        const question = catalog.questions[id], metadata = catalog.metadata[id];
        if (metadata.approved !== false) return null;
        const usage = mock.has(id) ? 'exam-only' : metadata.usage === 'supplemental-draft' ? 'supplemental' : 'learning';
        const authority = metadata.contentVersion || metadata.contentDigest;
        if (typeof authority !== 'string' || !authority) return null;
        const subject = {year:'FY2027',id,usage,authority,question,metadata,links:catalog.knowledgeLinks[id],prerequisites:catalog.prerequisites[id],rewardIdentity:rewardIdentity(id)};
        rows.push({id,usage,authority,subjectSha256:await reviewHash(subject)});
      }
      if (rows.length!==342 || rows.filter(r=>r.usage==='exam-only').length!==102 || rows.filter(r=>r.usage==='supplemental').length!==2) return null;
      const review = deepFreeze({year:'FY2027',status:'REVIEW_SUBJECTS_NOT_APPROVED',catalogSha256:await reviewHash(rows),rows,officialApproved:0});
      admissionReviewPackets.set(catalog,review);
      return review;
    } catch {return null;}
  }
  // Evidence references are only matched to exact subjects. Even a complete
  // set of PASS reports cannot activate a year; external provenance and actual
  // scope/accounting/editorial decisions must be reviewed separately.
  async function matchFY2027AdmissionRecords(catalog, input) {
    try {
      const review = await prepareFY2027AdmissionReview(catalog);
      if (!review) return null;
      const record = JSON.parse(canonicalDraft(input));
      const exact = (obj,keys) => obj && typeof obj==='object' && !Array.isArray(obj) && Object.keys(obj).length===keys.length && keys.every(k=>Object.hasOwn(obj,k));
      const digest = s => typeof s==='string' && /^[a-f0-9]{64}$/.test(s);
      if (!exact(record,['year','catalogSha256','records']) || record.year!=='FY2027' || record.catalogSha256!==review.catalogSha256 || !Array.isArray(record.records) || record.records.length>review.rows.length) return null;
      const byId = new Map(review.rows.map(r=>[r.id,r])), seen = new Set(), matched = [], nonPassing = [];
      for (const row of record.records) {
        if (!exact(row,['id','usage','subjectSha256','scope','accounting','editorial'])) return null;
        const subject=byId.get(row.id);
        if (!subject || seen.has(row.id) || row.usage!==subject.usage || row.subjectSha256!==subject.subjectSha256) return null;
        seen.add(row.id);
        for (const kind of ['scope','accounting','editorial']) {
          const evidence=row[kind];
          if (!exact(evidence,['result','artifactSha256']) || !['PASS','FAIL'].includes(evidence.result) || !digest(evidence.artifactSha256)) return null;
        }
        if (['scope','accounting','editorial'].every(k=>row[k].result==='PASS')) matched.push(row.id);else nonPassing.push(row.id);
      }
      return deepFreeze({status:'RECORDS_MATCHED_NOT_APPROVED',catalogSha256:review.catalogSha256,reportedPassIds:matched.sort(),reportedFailIds:nonPassing.sort(),pendingIds:review.rows.filter(r=>!seen.has(r.id)).map(r=>r.id),officialApproved:0});
    } catch {return null;}
  }
  // No caller-supplied approval list, URL, clock or saved flag can activate FY2027.
  // Historical validation remains bound to the year of the original session.
  const registry = Object.freeze({
    active(year) { return year === current.year ? current : null; },
    history(year,id) { return year === current.year && Object.hasOwn(current.questions,id) ? clone(current.questions[id]) : null; },
    inspectCandidate(id) { return Object.hasOwn(candidate,id) ? clone(candidate[id]) : null; },
    candidateIds() { return Object.keys(candidate); },
    inspectEditorialDraft,
    // A fixed exam-only ID cannot become practice content by losing its flags.
    isExamOnly(id) { return typeof id === 'string' && (Object.hasOwn(fixedAuthority,id) && fixedAuthority[id].usage === 'exam-only-draft' || Object.hasOwn(fullDraftDigests,id)); },
    inspectFullDraft, verifyFullDraft, prepareFY2027FullDraftCatalog,
    isVerifiedFullDraftCatalog(catalog) { return issuedFullDraftCatalogs.has(catalog); },
    fullDraftIds() { return Object.keys(fullDraftDigests); },
    authorityDraftIds() { return Object.keys(fixedAuthority); },
    editorialOverlayIds() { return Object.keys(fixedEditorialOverlay); },
    verifyEditorialOverlay, prepareFY2027DraftCatalog,
    navigationFor(question) { return annualNavigation.get(question) || null; },
    isAnnualCatalog(questions) { return annualCatalogs.has(questions); },
    isVerifiedDraftCatalog(catalog) { return issuedDraftCatalogs.has(catalog); },
    scenesForCatalog(questions) { return annualScenes.get(questions) || null; },
    isExamOnlyInYear(year,id) { return year==='FY2027' && (annualMockIds.has(id)||Object.hasOwn(fullDraftDigests,id)); },
    rewardIdentity, rewardKeyIdentity,
    inspectAuthorityDraft, verifyAuthorityDraft, verifiedDraftIdentity,
    identity(id) { return Object.hasOwn(records,id) ? clone(records[id]) : null; },
    prepareFY2027AdmissionReview, matchFY2027AdmissionRecords,
    officialFY2027Ids() { return []; }
  });
  Object.defineProperty(root,'CurriculumRegistry',{value:registry,writable:false,configurable:false});
}(window));
