"""Independent accounting derivations from printed question data only."""
from collections import Counter
import json
import re
import sys

def require(test, msg):
    if not test:
        raise ValueError(msg)

def positive(x):
    require(type(x)==int and x>0, "positive integer amount required")
    return x

def divide(a,b):
    require(type(a)==int and type(b)==int and b>0 and a%b==0, "non-integer or undefined division")
    return a//b

def numbers(s):
    return [int(v.replace(",","")) for v in re.findall(r"[0-9]+(?:,[0-9]{3})*",s)]

def value(s):
    n,=numbers(s)
    return n

def trial(r):
    rows=r["table"]["rows"]
    require(rows[-1]=={"account":"合計","debit":"入力","credit":"入力"},"total cells")
    debit="現金 売掛金 備品 仕入 雑費 普通預金 給料 支払家賃 前払保険料 繰越商品".split()
    credit="買掛金 資本金 売上 借入金 受取利息 貸倒引当金 備品減価償却累計額 未払給料 前受家賃".split()
    cols={"debit":{}, "credit":{}}
    for m in rows[:-1]:
        a=m["account"]
        require(a in debit+credit, "unexpected account")
        side,other=("debit","credit") if a in debit else ("credit","debit")
        require(m[other] is None and a not in cols[side],"incorrect side or duplicate account")
        cols[side][a]=positive(m[side])
    d,c=[sum(v.values()) for v in cols.values()]
    require(d==c, "unbalanced materials")
    return dict(total_debit=d,total_credit=c), "勘定の通常の残高方向を確認し、借方と貸方を別々に集計", cols

def financial(r):
    if r["id"]=="F001":
        categories={m["勘定科目"]:m["区分"] for m in r["materials"]}
        require(categories==dict(売上="収益",仕入="売上原価",保険料="費用",減価償却費="費用"),"P/L sections")
        a={m["勘定科目"]:positive(m["金額"]) for m in r["materials"]}
        exp=a["保険料"]+a["減価償却費"]
        return dict(sales=a["売上"],costOfSales=a["仕入"],expenses=exp,netIncome=a["売上"]-a["仕入"]-exp), "売上－売上原価－保険料－減価償却費",a
    cols={"資産":{},"負債":{},"純資産":{}}
    for m in r["table"]["rows"]:
        s,a,v=m["section"],m["account"],m["amount"]
        if v=="入力":
            require(a in ["資産合計","負債・純資産合計","繰越利益剰余金"], "unexpected B/S blank")
        else:
            names={"資産":"現金 普通預金 売掛金 繰越商品 備品（純額） 前払保険料","負債":"買掛金 未払給料 前受家賃 借入金","純資産":"資本金"}
            require(a in names[s].split() and a not in cols[s],"account class")
            cols[s][a]=positive(v)
    assets,debts,capital=[sum(v.values()) for v in cols.values()]
    retained=assets-debts-capital
    return dict(retainedEarnings=retained,assetsTotal=assets,liabilitiesEquityTotal=debts+capital+retained), "繰越利益剰余金＝資産－負債－資本金",cols

def correction(r):
    # Correct transaction from evidence, then subtract the recorded journal account by account.
    # Matching account placeholders mean that the original payment/receipt side was uncontested.
    forms=[
        ("広告掲載料", "広告宣伝費", None), ("買掛金","買掛金","普通預金"),
        ("事務用品","消耗品費","現金"),("前月に計上済みの売掛金",None,"売掛金"),
        ("長期使用する業務用複合機","備品",None),("商品引渡前",None,"前受金"),
        ("を掛けで販売","売掛金","売上"),("貸付金利息",None,"受取利息"),
        ("通信費","通信費","現金"),("借入金元本","借入金","普通預金"),
        ("火災保険料","保険料","普通預金"),("商品受領前","前払金",None),
        ("未精算の出張旅費","仮払金",None),("立替払い","立替金",None),
        ("収入印紙","租税公課",None),("振込手数料","支払手数料",None),
        ("業務用パソコン","備品",None),("現金で回収","現金","売掛金"),
        ("控除なしの給与","給料","普通預金")]
    m,=r["materials"]
    match=re.fullmatch(r"（借）(\S+) ([0-9,]+)／（貸）(\S+) ([0-9,]+)",m["recorded"])
    require(bool(match),"unrecognized book entry")
    prior_d,a,prior_c,b=match.groups()
    require(value(a)==value(b),"unbalanced prior")
    ev=m["evidence"]
    (tag,d,c),=[f for f in forms if f[0] in ev]
    v=positive(value(ev))
    d,c=d or prior_d,c or prior_c
    delta=Counter()
    for ac,amt in [(d,v),(c,-v),(prior_d,-value(a)),(prior_c,value(b))]:
        delta[ac]+=amt
    (dr,plus),=[(k,v) for k,v in delta.items() if v>0]
    (cr,minus),=[(k,-v) for k,v in delta.items() if v<0]
    require(plus==minus,"unbalanced correction")
    return dict(debitAccount=dr,creditAccount=cr,debitAmount=plus,creditAmount=minus), "証憑から再構成した仕訳－帳簿仕訳。共通部分を相殺", dict(tag=tag,correct=[d,c,v],recorded=[prior_d,prior_c,value(a)],net=dict(delta))

def worksheet(r):
    i,t=r["id"],r["question"]
    if i=="D020":
        s,p,ins,dep=numbers(t)
        return dict(sales=s,purchases=p,insurance=ins,depreciation=dep,profit=s-p-ins-dep),"締切利益＝売上－仕入－保険料－減価償却費",[s,p,ins,dep]
    if i in ["D001","D019"]:
        pre="整理前" if i=="D019" else ""
        debit,credit={},{}
        for m in r["materials"]:
            name=m["勘定科目"]
            d,c=m[pre+"借方"],m[pre+"貸方"]
            if d!="—":
                require(c=="—","two sides")
                debit[name]=positive(d)
            elif c!="—":
                credit[name]=positive(c)
        require(sum(debit.values())==sum(credit.values()),"pre-adjustment imbalance")
        if i=="D019":
            notes={m["勘定科目"]:m["整理事項"] for m in r["materials"]}
            pp,dep=value(notes["保険料"]),value(notes["減価償却費"])
            require(value(notes["前払保険料"])==pp and value(notes["減価償却累計額"])==dep,"adjustment conflict")
        else:
            pp,dep=map(value,r["adjustments"])
        debit["保険料"]-=pp
        debit["前払保険料"]=pp
        debit["減価償却費"]=dep
        credit["減価償却累計額"]=dep
        totals=sum(debit.values()),sum(credit.values())
        require(totals[0]==totals[1],"post-adjustment imbalance")
        if i=="D019":
            rec=dict(cash=debit["現金"],receivables=debit["売掛金"],insurance=debit["保険料"],
                     prepaid=pp,equipment=debit["備品"],payables=credit["買掛金"],
                     capital=credit["資本金"],retained=credit["繰越利益剰余金"],sales=credit["売上"],
                     depreciation=dep,accumulated=dep,debitTotal=totals[0],creditTotal=totals[1])
            return rec, "前払分を保険料から前払保険料へ振替。間接法の減価償却仕訳を追加し再集計",[debit,credit]
        rec={}
        profit=credit["売上"]-debit["仕入"]-debit["保険料"]-dep
        for n,m in enumerate(r["table"]["rows"],1):
            ac=m["account"]
            if ac=="当期純利益":
                rec[f"plDebit_{n}"]=rec[f"bsCredit_{n}"]=profit
                continue
            if ac in ("保険料","前払保険料","減価償却費","減価償却累計額"):
                side="Credit" if ac in ("保険料","減価償却累計額") else "Debit"
                rec[f"adj{side}_{n}"]=pp if "保険" in ac else dep
            account_class="pl" if ac in ("売上","仕入","保険料","減価償却費") else "bs"
            side="Debit" if ac in debit else "Credit"
            rec[f"{account_class}{side}_{n}"]=(debit if ac in debit else credit)[ac]
        for section in ("adj","pl","bs"):
            require(sum(v if "Debit" in k else -v for k,v in rec.items() if k.startswith(section))==0, section+" imbalance")
        return rec, "修正後の収益・費用を損益欄、他を貸借対照表欄に配分。当期純利益を損益欄借方と貸借欄貸方へ記入",[debit,credit,profit]
    terms={}
    out={}
    for m in r["materials"]:
        if m["資料"]=="前期保険契約":
            total,div=positive(m["支払保険料"]),positive(m["次期割合分母"])
            require(f"保険料{total:,}円のうち{div}分の1" in t,"insurance conflict")
            pp=divide(total,div)
            out.update(insurance_adjustment=pp,insurance_expense_after=total-pp,
                       debitAccount="前払保険料",creditAccount="保険料")
            terms["保険料"]=[total,div,pp,total-pp]
        elif m["資料"]=="前期固定資産台帳":
            cost,life=positive(m["取得原価"]),positive(m["耐用年数"])
            require(f"備品{cost:,}円は期首取得、残存価額0円、耐用年数{life}年" in t,"depreciation conflict")
            require(m["取得時期"]=="期首" and m["残存価額"]==0 and m["償却方法"]=="定額法・間接法","unknown depreciation method")
            dep=divide(cost,life)
            out.update(depreciation_expense=dep,equipment_book_value_after=cost-dep,contraAccount="減価償却累計額")
            terms["備品"]=[cost,life,dep,cost-dep]
        else:
            field={"担当者の前払保険料帳簿":"insurance_adjustment","担当者の備品台帳":"equipment_book_value_after"}[m["資料"]]
            recorded=positive(m["誤記帳額"])
            out["overstatement"]=positive(recorded-out[field])
            terms["過大額"]=[recorded,out[field],out["overstatement"]]
    rules=[]
    if "保険料" in terms:
        rules.append("前払＝支払額÷分母、当期費用＝支払額－前払")
    if "備品" in terms:
        rules.append("年額＝原価÷耐用年数、期末簿価＝原価－年額")
    if "過大額" in terms:
        rules.append("過大額＝誤記帳額－正しい金額")
    return {k:out[k] for k in r["table"]["inputCells"]}, "。".join(rules), terms

def ledger(r):
    i,t,rows,fields=r["id"],r["question"],r["table"]["rows"],r["table"]["inputCells"]
    if fields[0]=="r2_balance":
        old,up,down=rows
        mapping={("売掛金回収","仕入代金支払"):("現金","debit","credit"),
                 ("掛売上","回収"):("売掛金","debit","credit"),("掛仕入","支払"):("買掛金","credit","debit")}
        name,inc,dec=mapping[up["description"],down["description"]]
        require(old["balance"]==old[inc] and old[dec] is None and up[dec] is None and down[inc] is None,"ledger sides")
        opening,increase,decrease=positive(old["balance"]),positive(up[inc]),positive(down[dec])
        b=opening+increase
        return dict(r2_balance=b,r3_balance=b-decrease), f"{name}の繰越＋増加－減少",[opening,increase,decrease]
    if fields[0]=="r3_unitPrice":
        a,b,c,d=rows
        require("先入先出" in t,"inventory method")
        for m in (a,b):
            require(positive(m["quantity"])*positive(m["unitPrice"])==m["amount"],"inventory value")
        sold=positive(c["quantity"])
        require(sold<=a["quantity"] and d["quantity"]==a["quantity"]+b["quantity"]-sold,"layer quantity")
        unit=a["unitPrice"]
        out=sold*unit
        held=(a["quantity"]-sold)*unit+b["quantity"]*b["unitPrice"]
        require(out+held==a["amount"]+b["amount"],"FIFO conservation")
        return dict(r3_unitPrice=unit,r3_amount=out,r4_amount=held),"先入先出法。払出は前月の層のみ。残高＝前月残数×旧単価＋当月仕入額",dict(sold=sold,prior=a,new=b)
    if i in ("L005","L010","L015","L020","L025","L030","L033"):
        a,=rows
        if a.get("acquisitionDate")=="入力":
            invoice,terms=r["materials"]
            date,cost,life,method,residual=invoice["取得日"],invoice["取得原価"],value(terms["耐用年数"]),terms["償却方法"],terms["残存価額"]
            require(terms["決算日"]=="3/31","closing date")
        else:
            date,cost,life,method,residual=a.get("acquisitionDate"),a["acquisitionCost"],a["life"],a["method"],a["residualValue"]
        require(method=="定額法" and residual==0,"fixed asset method")
        if date:
            month,day=numbers(date)
            require(1<=month<=12 and day==1,"month date")
            months=(3-month)%12+1
        else:
            require("1年間使用" in t and "openingAccumulated" in a,"use period")
            months=12
        annual=divide(cost-residual,life)
        dep=divide(annual*months,12)
        opening=a.get("openingAccumulated",0)
        acc=opening+dep
        result=dict(acquisitionDate=date,acquisitionCost=cost,months=months,annualDepreciation=annual,
                    currentDepreciation=dep,closingAccumulated=acc,closingBookValue=cost-acc)
        return {k:result[k] for k in fields},"定額法年額×使用月数÷12。期末簿価＝原価－期首累計－当期償却",dict(cost=cost,life=life,months=months,opening=opening)
    if i=="L031":
        require("貸借平均" in t,"principle")
        return dict(assetIncreaseSide="借方",assetDecreaseSide="貸方",liabilityIncreaseSide="貸方",
                    liabilityDecreaseSide="借方",balancePrinciple="一致する"),"資産増加と負債減少は借方。逆は貸方。複式記入で合計は一致",dict(basis="資産＝負債＋純資産")
    if i in ("L034","L041"):
        refs={k:int(v) for k,v in re.findall(r"(現金|売掛金|売上|通信費)([0-9]+)",t)}
        result={}
        records=[]
        for n,m in enumerate(sorted(r["materials"],key=lambda z:numbers(z["日付"])),1):
            ev=m.get("内容") or m["取引"]
            if "掛販売" in ev:
                pair="売掛金","売上"
            elif "通信費" in ev and "現金払い" in ev:
                pair="通信費","現金"
            else:
                raise ValueError("unrecognized transaction")
            result[f"date{n}"]=m["日付"]
            for side,ac in zip(("d","c"),pair):
                result[f"{side}{n}Account"]=ac
                result[f"{side}{n}Ref"]=refs[ac]
                result[f"{side}{n}Amount"]=value(ev)
            records.append([m["日付"],ev,*pair])
        return result,"掛販売は売掛金／売上、現金払いは通信費／現金。日付順に元丁へ対応",dict(refs=refs,records=records)
    if i in ("L037","L038"):
        ms=sorted(r["materials"],key=lambda z:numbers(z["日付"]))
        a,b=("借方","貸方") if i=="L037" else ("増加","減少")
        balance=numbers(t)[-1]
        sequence=[balance]
        for m in ms:
            require((m[a]=="—") != (m[b]=="—"),"ledger transfer")
            balance+=positive(m[a]) if m[b]=="—" else -positive(m[b])
            sequence.append(balance)
        result=dict(date=ms[-1]["日付"],counterpart=ms[-1]["相手勘定"],balance=abs(balance))
        if i=="L037":
            result["side"]="貸方" if ms[-1]["借方"]=="—" else "借方"
        else:
            require(balance!=0,"zero balance")
            result["balanceSide"]="貸方" if balance>0 else "借方"
        return result,"期首残高に増減を転記。最終取引の記入側と残高の方向を区別",sequence
    if i=="L039":
        principal,rate=numbers(t)[:2]
        prior,_,payment,close=r["materials"]
        annual=divide(principal*rate,100)
        unpaid_prior=divide(annual*value(prior["取引"]),12)
        unpaid_now=divide(annual*value(close["取引"]),12)
        paid=value(payment["取引"])*annual
        expense=paid-unpaid_prior+unpaid_now
        return dict(priorAccrual=unpaid_prior,reversal=unpaid_prior,annualPayment=paid,currentAccrual=unpaid_now,
                    profitTransfer=expense,nextBalance=expense-expense),"前期末未払を再振替。年額支払－前期分＋当期未払を損益へ全額振替",[principal,rate,paid,-unpaid_prior,unpaid_now]
    if i=="L040":
        life=int(re.search(r"耐用年数([0-9]+)年",t)[1])
        require("残存価額0円" in t and "定額法" in t,"fixed asset conditions")
        result={}
        for m in r["materials"]:
            name=m["固定資産"][-1]
            start=numbers(m["取得日"])[0]
            months=numbers(m["売却日"])[0]-start if "売却日" in m else (numbers(m["決算日"])[0]-start)%12+1
            cost=positive(m["取得原価"])
            annual=divide(cost,life)
            dep=divide(annual*months,12)
            result.update({f"annual{name}":annual,f"months{name}":months,f"depreciation{name}":dep,f"book{name}":cost-dep})
            if "売却日" in m:
                result[f"loss{name}"]=cost-dep-m["売却価額"]
        return result,"Aは売却前月まで、Bは決算月まで月割。Aの売却損＝償却後簿価－売却価額",r["materials"]
    if i in ("FY27-R-L035","FY27-R-L036"):
        name=t.split("の")[0]
        ms=sorted([m for m in r["materials"] if m["取引先"]==name],key=lambda z:numbers(z["日付"]))
        running=Counter()
        for m in ms:
            key={"期首残高":"opening","掛売上":"increase","掛仕入":"increase","売掛金回収":"decrease",
                 "買掛金支払":"decrease","売上返品":"decrease","仕入返品":"decrease"}[m["取引"]]
            running[key]+=positive(m["金額"])
        require(len(ms)==4 and len(running)==3, "counterparty coverage")
        return dict(lastDate=ms[-1]["日付"],increase=running["increase"],decrease=running["decrease"],
                    ending=running["opening"]+running["increase"]-running["decrease"]),f"{name}だけを抽出し期首＋増加－回収または支払－返品",ms
    if i in ("FY27-R-L042","FY27-R-L043"):
        rules={"売掛金の振込回収":("売掛金",1),"買掛金の振込支払":("買掛金",-1),"普通預金から当座預金へ振替":("普通預金",1),
               "現金売上":("売上",1),"通信費を現金支払":("通信費",-1),"消耗品費を現金支払":("消耗品費",-1)}
        first,*ms=r["materials"]
        balance=first["金額"]
        require(balance==rows[0]["balance"], "opening balance")
        result={}
        for n,m in enumerate(sorted(ms,key=lambda z:numbers(z["日付"])),1):
            account,sign=rules[m["取引"]]
            balance+=sign*positive(m["金額"])
            result.update({f"date{n}":m["日付"],f"account{n}":account,f"direction{n}":"入金" if sign>0 else "出金",
                           f"amount{n}":m["金額"], f"balance{n}":balance})
        return dict(result,ending=balance),"日付順に相手勘定を特定し、前残高＋入金－出金",r["materials"]
    if i in ("L044","L045"):
        a,b=("収入","支出") if i=="L044" else ("預入","引出")
        first,second=r["materials"]
        require("残高は0円" in t and first[b]==second[a]=="—","opening and direction")
        x,y=first[a],second[b]
        z=x-y
        formula="開始残高ゼロ＋入金－出金"
        terms=[x,y]
    elif i=="L046":
        m,n=r["materials"]
        require("通信費" in m["摘要"] and "交通費" in n["証ひょう"],"payment classification")
        x,y=m["金額"],n["金額"]
        z=x+y
        formula="定額前渡しの補給額＝通信費＋旅費交通費"
        terms=[x,y]
    elif i in ("L047","L048"):
        x,y=numbers(t)
        z=x-y
        formula="純額＝総額－返品"
        terms=[x,y]
    elif i=="L049":
        a,b,c,d,u=numbers(t)
        x=divide(a*b+c*d,a+c)
        y=x*u
        z=x*(a+c-u)
        require(y+z==a*b+c*d,"moving average conservation")
        formula="移動平均単価＝原価合計÷総数量。払出と残高にそれぞれの数量を乗じる"
        terms=[a,b,c,d,u]
    elif i=="L050":
        docs={m["取引"]:m["金額"] for m in r["materials"]}
        x,y,z=docs["商品を現金で販売"],docs["備品を現金で購入"],docs["商品を掛けで仕入"]
        require([x,y,z]==numbers(t),"voucher conflict")
        formula="現金受取は入金、現金支払は出金、現金が動かない掛仕入は振替"
        terms=docs
    else:
        raise ValueError("unknown ledger variant")
    return dict(value1=x,value2=y,value3=z),formula,terms

def accounts(s):
    items={}
    for part in s.split("、"):
        m=re.fullmatch(r"([^0-9]+)([0-9,]+)",part)
        require(m and m[1] not in items,"unrecognized account line")
        items[m[1]]=value(m[2])
    return items

def pretrial(m):
    d,c=accounts(m["借方"]),accounts(m["貸方"])
    require(sum(d.values())==sum(c.values())==m["借方合計"]==m["貸方合計"],"trial balance")
    require(not set(d)&set(c),"account on both sides")
    return {**d,**c}

def comprehensive(r):
    i,t,ms=r["id"],r["question"],r["materials"]
    if i in ("FY27-C001","FY27-C002"):
        a={m["項目"]:m["金額"] if "金額" in m else value(m.get("数量") or m["割合"]) for m in ms}
        if i=="FY27-C001":
            price=a["商品単価"]
            require(a["期首普通預金"]+a["期首商品数量"]*price==a["期首資本金"],"initial capital")
            bought=a["仕入数量（普通預金支払）"]
            sold=a["販売数量（掛け）"]
            rent=a["支払家賃（普通預金支払）"]
            sales=sold*a["販売単価"]
            cost=price*sold
            inventory=(a["期首商品数量"]+bought-sold)*price
            bank=a["期首普通預金"]-bought*price-rent
            profit=sales-cost-rent
            assets=inventory+bank+sales
            equity=a["期首資本金"]+profit
            require(assets==equity and inventory>=0,"closing balances")
            return dict(sales=sales,cost=cost,inventory=inventory,bank=bank,receivable=sales,profit=profit,assets=assets,equity=equity),"販売数量×単価で売上と原価を別計算。商品＋預金＋売掛金＝期首資本金＋利益",a
        bank=a["期首普通預金"]-a["A処分費用"]
        cost=a["B取得原価"]
        before=cost-a["B期首累計額"]
        disposal=a["A取得原価"]-a["A期首累計額"]+a["A処分費用"]
        dep=divide(before*a["B定率法償却率"],100)
        book=before-dep
        loss=disposal+dep
        assets=bank+book
        equity=a["期首資本金"]-loss
        require(assets==equity,"closing balances")
        return dict(loss=disposal,depreciation=dep,cost=cost,accumulated=a["B期首累計額"]+dep,book=book,bank=bank,netLoss=loss,assets=assets,equity=equity),"Aの簿価＋処分費用が除却損、Bの期首簿価×償却率が償却費。預金＋Bの期末簿価＝資本金－純損失",a
    if i.startswith("FY27-X-COMP-"):
        a=pretrial(ms[0])
        add_sale,cogs,old_cost,old_acc,cost,acc,rate,wage_due,prepaid,tax=numbers(ms[1]["内容"])
        require(cost+old_cost==a["備品"] and acc+old_acc==a["備品減価償却累計額"],"disposed asset split")
        sales=a["売上"]+add_sale
        cost_sales=a["売上原価"]+cogs
        stock=a["商品"]-cogs
        disposal=old_cost-old_acc
        dep=divide((cost-acc)*rate,100)
        net=cost-acc-dep
        wages=a["給料"]+wage_due
        rent=a["支払家賃"]-prepaid
        income=sales-cost_sales-disposal-dep-wages-rent-tax
        bank=a["現金"]+(add_sale if "現金で受け取った" in ms[1]["内容"] else 0)
        due=a["売掛金"]+(add_sale if "掛けとした" in ms[1]["内容"] else 0)
        assets=bank+due+stock+net+prepaid
        debts=a["買掛金"]+wage_due+tax
        equity=a["資本金"]+income
        require(assets==debts+equity,"adjusted balance sheet")
        terms=dict(before=a,extra_sale=add_sale,extra_cost=cogs,disposal=[old_cost,old_acc],
                   retained_asset=[cost,acc,rate],wage_due=wage_due,prepaid=prepaid,tax=tax,cash=bank,receivable=due)
        return dict(sales=sales,cost=cost_sales,inventory=stock,disposal=disposal,depreciation=dep,
                    equipmentNet=net,wages=wages,rent=rent,netIncome=income,totalAssets=assets,
                    totalLiabilities=debts,totalEquity=equity),"販売原価・除却・残存備品の定率償却・給料未払・家賃前払・税金を反映し、純利益から純資産を算出して貸借照合",terms
    if i=="C001":
        a=pretrial(ms[1])
        sale,buy,ending,rate,dep,start,day,years,wages,tax=numbers(ms[2]["内容"])
        require(day==1 and years==1,"insurance term")
        sales=a["売上"]+sale
        cost=a["繰越商品"]+a["仕入"]+buy-ending
        receivable=a["売掛金"]+sale
        allowance=divide(receivable*rate,100)
        increase=allowance-a["貸倒引当金"]
        ins=divide(a["保険料"]*((3-start)%12+1),12)
        prepaid=a["保険料"]-ins
        income=sales-cost-increase-dep-ins-wages-tax
        assets=a["現金"]+receivable-allowance+ending+a["備品"]-a["減価償却累計額"]-dep+prepaid
        other=a["買掛金"]+buy+wages+tax+a["資本金"]+a["繰越利益剰余金"]+income
        require(assets==other,"closing balances")
        terms=dict(before=a,unrecorded=[sale,buy],ending=ending,rate=rate,insurance_start=start,prepaid=prepaid,allowance=allowance)
        return dict(sales=sales,cost=cost,allowanceExpense=increase,depreciation=dep,insurance=ins,accruedWages=wages,tax=tax,
                    netIncome=income,totalAssets=assets,totalEquityLiabilities=other),"掛売買を計上後に差額補充と三分法の売上原価を計算。期間費用を控除し、利益と貸借を照合",terms
    if i=="C002":
        a=accounts(ms[1]["内容"])
        vat=numbers(t)[-1]
        require("税抜方式" in t,"VAT basis")
        cash,ad,sale,buy,ending,equip,rate,extra,wages,tax=numbers(ms[2]["内容"])
        require(equip==a["備品"]-ad,"equipment correction")
        sales_tax=divide(sale*vat,100)
        buy_tax=divide(buy*vat,100)
        shortage=a["現金実査前帳簿"]+sale+sales_tax-cash
        payable=a["仮受消費税"]+sales_tax-a["仮払消費税"]-buy_tax
        sales=a["売上"]+sale
        purchases=a["仕入"]+buy
        cost=a["期首商品"]+purchases-ending
        dep=divide(equip*rate,100)
        income=sales+a["受取手数料"]+extra-cost-ad-dep-a["給料"]-wages-tax-shortage
        terms=dict(before=a,unrecorded_sales=sale,sales_vat=sales_tax,buy=buy,buy_vat=buy_tax,ending=ending,equipment=equip,rate=rate)
        return dict(cashAfter=cash,cashShortage=shortage,sales=sales,purchases=purchases,cost=cost,advertising=ad,depreciation=dep,
                    vatPayable=payable,accruedIncome=extra,accruedWages=wages,tax=tax,netIncome=income),"未記帳の売上と仕入を税抜額として処理。現金受取には仮受消費税を含め、現金実査との差を雑損とする",terms
    if i=="C003":
        a=accounts(ms[1]["内容"])
        blocks=ms[2]["内容"].split("／")
        require(len(blocks)==8,"adjustment count")
        expense=divide(a["売掛金"]*value(blocks[0]),100)-a["貸倒引当金"]
        rate=int(re.search(r"年利([0-9]+)%",blocks[1])[1])
        months=int(re.search(r"([0-9]+)か月分",blocks[1])[1])
        interest=divide(a["借入金"]*rate*months,1200)
        start,_,_,_,_,_,period,*_=numbers(blocks[2])
        rent=divide(a["受取家賃"]*((3-start)%12+1),period)
        unearned=a["受取家賃"]-rent
        month,_,new,life,residual=numbers(blocks[3])
        dep=divide((new-residual)*((3-month)%12+1),life*12)
        old,annual=numbers(blocks[4])
        sell_month,_,sold,opening,proceeds,sold_period,sold_dep=numbers(blocks[5])
        require(old+new==a["備品"] and sell_month-4==sold_period,"equipment base")
        require(divide(annual*sold*sold_period,old*12)==sold_dep,"depreciation through disposal")
        remaining=divide(annual*(old-sold),old)
        loss=sold-opening-sold_dep-proceeds
        return dict(allowanceExpense=expense,interestExpense=interest,interestPayable=interest,rentRevenue=rent,rentUnearned=unearned,
                    newAssetDepreciation=dep,oldAssetDepreciation=remaining,saleLoss=loss,interestReceivable=value(blocks[6]),tax=value(blocks[7])),"利息は追加計上分。受取家賃と新規備品を月割し、売却分を除いた従来備品の年額を計算",dict(before=a,interest=[rate,months],rent=[start,period],new=[new,month,life],old=[old,annual],disposal=[sold,opening,sold_dep,proceeds])
    receipts=profit=0
    terms=[]
    signs={"現金残高":(1,0),"銀行から":(1,0),"商品を現金で#円仕入":(-1,-1),"商品を現金で#円販売":(1,1),"通信費":(-1,-1),
           "業務用備品":(-1,0),"翌月分の家賃":(-1,0),"当月分給料":(0,-1),"来月引き渡す商品の内金":(1,0),
           "前月に計上済みの買掛金":(-1,0),"商品#円を掛けで販売":(0,1),"備品の当月減価償却費":(0,-1)}
    require("いずれも0円" in ms[-1]["transaction"],"inventory coverage")
    for m in ms[:-1]:
        s=m["transaction"]
        masked=re.sub(r"[0-9,]+","#",s)
        (key,(cash_sign,profit_sign)),=[(k,v) for k,v in signs.items() if masked.startswith(k)]
        amount=value(s)
        receipts+=amount*cash_sign
        profit+=amount*profit_sign
        terms.append([key,amount*cash_sign,amount*profit_sign])
    return dict(endingCash=receipts,profit=profit),"期首・取引ごとに現金列と損益列を分け、独立に集計",terms
def solve(r):
    require(set(r)<=set(("id","type","question","materials","adjustments","table")),"non-material inputs")
    require(bool(r["question"]) and r["table"]["rows"], "missing printed input")
    methods={"trial_balance":trial,"financial_statement":financial,"correction":correction,"worksheet":worksheet,"ledger":ledger,"comprehensive":comprehensive}
    if r["type"] not in methods:
        return dict(status="UNSUPPORTED",reason="not implemented")
    computed,formula,terms=methods[r["type"]](r)
    cells=r["table"]["inputCells"]
    require(len(cells)==len(set(cells)) and set(computed)==set(cells), "cell coverage")
    require(all(type(v) in (int,str) for v in computed.values()),"invalid result type")
    return dict(computed=computed,formula=formula,terms=terms)

if __name__=="__main__":
    out={}
    for i,r in json.load(sys.stdin).items():
        try:
            out[i]=solve(r)
        except (KeyError,TypeError,IndexError,ValueError) as ex:
            out[i]=dict(status="REJECTED",reason=str(ex))
    print(json.dumps(out,ensure_ascii=False))
