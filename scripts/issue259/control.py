"""Amount and account controls for the remaining version-bound journal items.

Use after version/stem/material hash checks. Does not grade learners and does not
use answer, explanation, solution text or stored calculated amounts as inputs.
"""
import re

# Single direct money fact. Account pairs are specific to this content version.
_DIRECT = {
    'ADD-11': ('買掛金', '電子記録債務'), 'ADD-12': ('立替金', '現金'),
    'ADD-14': ('普通預金', '前受金'), 'ADD-15': ('前払金', '普通預金'),
    'ADD-19': ('未払利息', '支払利息'),
    'J101': ('現金', '資本金'), 'J102': ('普通預金', '現金'),
    'J103': ('当座預金', '普通預金'), 'J104': ('仕入', '買掛金'),
    'J105': ('売掛金', '売上'), 'J108': ('買掛金', '仕入'),
    'J109': ('売上', '売掛金'), 'J110': ('普通預金', '売掛金'),
    'J111': ('買掛金', '普通預金'), 'J112': ('買掛金', '電子記録債務'),
    'J113': ('電子記録債権', '売掛金'), 'J115': ('前払金', '現金'),
    'J116': ('現金', '前受金'), 'J117': ('現金過不足', '現金'),
    'J118': ('通信費', '現金過不足'), 'J121': ('備品', '未払金'),
    'J123': ('仮払金', '現金'), 'J125': ('立替金', '現金'),
    'J126': ('普通預金', '借入金'), 'J129': ('所得税預り金', '普通預金'),
    'J131': ('水道光熱費', '普通預金'), 'J132': ('租税公課', '現金'),
    'J133': ('貸付金', '普通預金'), 'J134': ('現金', '償却債権取立益'),
    'J135': ('法人税、住民税及び事業税', '未払法人税等'), 'J136': ('受取商品券', '売上'),
    'J138': ('消耗品費', '通信費'), 'J140': ('売掛金', '売上'),
    'J142': ('支払利息', '未払利息'), 'J144': ('未収利息', '受取利息'),
    'J146': ('貸倒引当金', '売掛金')
}
_MATERIAL = {'DB-01','DB-02','DISP-01','DISP-02','SALE-01','SALE-02'}
_NUMBER = r'(?:0|[1-9][0-9]*|[1-9][0-9]{0,2}(?:,[0-9]{3})+)'

def _need(ok, message):
    if not ok:
        raise ValueError(message)

def _pct(base, rate):
    n, remainder = divmod(base * rate, 100)
    _need(base > 0 and 0 < rate <= 100 and not remainder, 'invalid rate or fractional yen')
    return n

def _pair(debit, credit, n):
    return {debit:n}, {credit:n}

def _sold(method, units, price, cost):
    return {method:units*price, '売上原価':units*cost}, {'売上':units*price, '商品':units*cost}

def _retire(cost, accum, expense):
    _need(0 < accum <= cost and expense >= 0, 'invalid disposal')
    d, c = {'備品減価償却累計額':accum}, {'備品':cost}
    if cost - accum + expense:
        d['固定資産除却損'] = cost - accum + expense
    if expense:
        c['現金'] = expense
    return d,c

def _from_material(key, text, rows):
    _need(type(rows) is list and len(rows)>0, 'missing materials')
    m = {}
    for row in rows:
        _need(set(row)=={'item','value'} and row['item'] not in m, 'invalid or duplicate material')
        m[row['item']] = row['value']
    def read(item, unit='円'):
        value = m.pop(item)
        _need(re.fullmatch(_NUMBER+unit,value), 'bad material number or unit')
        return int(value[:-len(unit)].replace(',',''))
    def fixed(item, value):
        _need(m.pop(item)==value, 'unexpected material '+item)
    if key=='DB-01':
        book = read('取得原価') - read('期首の減価償却累計額')
        rate = read('償却率','％')
        fixed('当期の償却月数','12か月')
        fixed('端数処理','端数なしの条件')
        result = _pair('減価償却費','備品減価償却累計額',_pct(book,rate))
    elif key=='DB-02':
        _need('それぞれ12か月' in text, 'nonannual period')
        cost, rate = read('取得原価'), read('各年度の償却率','％')
        result = _pair('減価償却費','備品減価償却累計額',_pct(cost-_pct(cost,rate),rate))
    elif key in ('DISP-01','DISP-02'):
        cost, accum, expense = read('取得原価'),read('除却直前の減価償却累計額'),read('処分費用')
        fixed('費用の支払方法','現金' if key=='DISP-01' else 'なし')
        _need((key=='DISP-01' and expense>0) or (key=='DISP-02' and expense==0 and cost==accum), 'disposal scenario')
        result = _retire(cost,accum,expense)
    elif key=='SALE-01':
        fixed('決済方法','掛け')
        result = _sold('売掛金',read('販売数量','個'),read('1個当たり売価'),read('1個当たり原価'))
    else:
        fixed('決済方法','普通預金')
        result = _pair('商品','普通預金',read('仕入数量','個')*read('1個当たり仕入原価'))
    _need(not m,'extra material')
    return result

def _facts(i,q):
    _need(isinstance(i,str) and i==q['id'] and q['type']=='journal', 'wrong question or type')
    _need(i.startswith('FY27-X-') or re.fullmatch(r'J1[0-9]{2}',i), 'unsupported question')
    key = i.removeprefix('FY27-X-')
    _need((key.startswith('J'))==(i==key), 'bad prefix')
    text = q['question']
    facts = re.findall(r'(?<![0-9,.−+\-])('+_NUMBER+')(円|％)', text)
    def numbers(units):
        _need(''.join(u for _,u in facts)==units, 'wrong fact units')
        values = [int(v.replace(',','')) for v,_ in facts]
        _need(all(v>0 for v in values), 'nonpositive money or rate')
        return values
    if key in _MATERIAL:
        _need(not facts,'unexpected monetary fact in stem')
        return _from_material(key,text,q['materials'])
    if key in ('J145','J146'):
        _need(q.get('materials')==[{'資料種別':'独立取引資料','取引内容':text}], 'independent case mismatch')
    else:
        _need(q.get('materials',[])==[], 'unexpected material')
    if key in _DIRECT:
        return _pair(*_DIRECT[key], numbers('円')[0])
    if key in ('ADD-17','J114'):
        base, rate = numbers('円％')
        fee = _pct(base,rate)
        if key=='ADD-17':
            return {'仕入':base,'仮払消費税':fee}, {'買掛金':base+fee}
        return {'クレジット売掛金':base-fee,'支払手数料':fee}, {'売上':base}
    if key=='ADD-13':
        units = re.search(r'商品([1-9][0-9]*)個',text)
        _need(units is not None, 'missing quantity')
        cost, price = numbers('円円')
        return _sold('現金',int(units[1]),price,cost)
    if key in ('ADD-18','J145'):
        base, rate, prior = numbers('円％円')
        return _pair('貸倒引当金繰入','貸倒引当金',_pct(base,rate)-prior)
    if key=='J128':
        gross,tax,insurance,net = numbers('円円円円')
        _need(gross-tax-insurance==net, 'net payroll')
        return {'給料':gross}, {'所得税預り金':tax,'社会保険料預り金':insurance,'普通預金':net}
    if key in ('J124','J130'):
        first, second, total = numbers('円円円')
        _need(first+second==total,'inconsistent total')
        if key=='J124':
            return {'旅費交通費':first,'現金':second},{'仮払金':total}
        return {'社会保険料預り金':first,'法定福利費':second},{'普通預金':total}
    if key in ('J122','J137'):
        cost,accum,price = numbers('円円円')
        _need(cost > accum, 'invalid book value')
        gain = price - (cost - accum)
        if key=='J122':
            return {'普通預金':price,'減価償却累計額':accum,'固定資産売却損':-gain},{'備品':cost}
        return {'未収入金':price,'減価償却累計額':accum},{'備品':cost,'固定資産売却益':gain}
    a,b = numbers('円円')
    if key=='J127': return {'借入金':a,'支払利息':b},{'普通預金':a+b}
    if key=='ADD-16': return _pair('備品','普通預金',a+b)
    if key=='J106': return {'仕入':a+b},{'買掛金':a,'現金':b}
    if key=='J107': return {'売掛金':a,'発送費':b},{'売上':a,'現金':b}
    if key=='J139': return _pair('買掛金','普通預金',a-b)
    if key in ('J141','J143'):
        _need(b<a,'invalid deferral')
        if key=='J141': return _pair('前払保険料','保険料',b)
        return _pair('受取家賃','前受家賃',b)
    raise ValueError('unknown question')

def control(i, q, expected):
    """Return one side's total in yen or raise ValueError on any mismatch."""
    try:
        debit,credit = _facts(i,q)
        total = sum(debit.values())
        _need(total>0 and total==sum(credit.values()), 'control is not balanced')
        _need(type(expected) is dict and set(expected)=={'debit','credit'}, 'bad sides')
        for side, amounts in [('debit',debit), ('credit',credit)]:
            lines = expected[side]
            _need(type(lines) is list and len(lines)==len(amounts), 'bad line count')
            for line in lines:
                _need(type(line) is dict and set(line)=={'account','amount'} and
                      type(line['amount']) is int and line['amount']>0 and
                      amounts.pop(line['account'])==line['amount'], 'account or amount mismatch')
        return total
    except (AttributeError,KeyError,IndexError,TypeError,ValueError) as error:
        raise ValueError(f'{i}: {error}') from error
