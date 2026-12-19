"""Rebuild the #259 journal in a fresh SQLite database. No network or credentials.

The 21 pre-journal checks and 62 unapproved subject reviews are the only external
course evidence. Never restore a SQLite file or execute anything from an issue.
"""
import hashlib
import json
import re
import sqlite3
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from control import control
from derive import derive
import tables

ARCHIVE = '289ec7fe6bd5a2bb940412a254a07fea87ad71968b4bbd25b77df4cb05ea2fea'
CATALOG = 'e963920605b79c84045602cf6853dad7c8b23f008f4b4ca15824d83f887b9644'
QUESTIONS = 'a7ff82867bcd2f963b25937536be913e085ef9f9e12e66b1bf0f624f77fd1785'
HISTORY = 'a9d1af98140e707585a9ae8815b0e79e3ba497e9abc068b8e7e87b539115cda0'
CHAIN = '3ade11a9e42ef3d471c0863f03eab4ed8b6698b07ee014b55b56a3fc102437d2'
SNAPSHOT = '4c9312b9cd6cf2d7db00e9e5274360467fff152254471afe9b6bb2698b1f0338'
SOURCE = 'https://www.kentei.ne.jp/wp/wp-content/uploads/2014/10/2027kubunhyo_fixed.pdf'
BASES = [
    (31, '5ac51ad70c0fb4444f90bfc8babd9d763f9089bf', 'f23fb4896972420888a8cee1529b642d3e04f037'),
    (59, 'ef01c4e535e9b70d32f65b71fccac131110ec2a2', '9fd964c4f6e9cd8d0322d88f5af99b54d56ff2ec'),
    (67, '68c431c6b9251d5862c47116332f50960496dd12', '91c4a84f561ba5b9fa99198672aece0dca861831'),
    (101, 'afcb499a3b1e9942166380f1ecb80e8b92e8aee0', '808402c689ce16169f1f1d10668c45b04d85a6e8'),
    (104, 'f6d6e661c06dd33021c3f0cc48e75a4fea6b9b87', 'b0fcdf7934c04a2e4d020720a9d8df73bba81957')
]
FENCE = chr(96)*3


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), 'duplicate JSON key')
    return obj


def canonical(x):
    return json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)


def digest(x):
    return hashlib.sha256(canonical(x).encode()).hexdigest()


def load_bundle():
    data = json.loads((HERE/'evidence.json').read_bytes(), object_pairs_hook=unique)
    require(digest(data['initial']) == '95eb67029acf8ba2a3fc4dc1967be152b2d28d25f81ef5c367b61e3d02d8c7ae',
            'initial checks')
    return data


def validate_source(src):
    p, questions = src['packet'], src['questions']
    require(p['year'] == 'FY2027' and p['officialApproved'] == 0 and
            p['status'] == 'REVIEW_SUBJECTS_NOT_APPROVED', 'unauthorized curriculum')
    require(len(questions) == len(p['rows']) == 342 and
            {m['id'] for m in p['rows']} == set(questions), 'catalog coverage')
    require(p['catalogSha256'] == CATALOG == digest(p['rows']) and digest(questions) == QUESTIONS,
            'material changed: re-review required')
    return {m['id']: m for m in p['rows']}


def evaluate(q, row, review):
    r, k = review['review'], q['id']
    facts = [q['question'], q.get('materials', [])]
    require(k == row['id'] and q['type'] == 'journal' and
            review['usage'] == row['usage'] and r['subjectSha256'] == row['subjectSha256']
            and digest(facts) == review['facts'], 'wrong subject, role or source')
    require(r['accounting'] == 'PASS' and r['editorial'] == 'PENDING' and
            r['officialApproved'] is False and r['referenceSource'] == SOURCE and
            r['referenceClause'] and r['observation'], 'unverified review')
    # Only printed facts enter the computation. Compare to both independent and stored answers later.
    if k in ('FY27-X-ADD-08', 'FY27-X-ADD-09', 'FY27-X-ADD-10'):
        require(derive(*facts) == r['expected'], 'derived accounts or amounts')
    else:
        control(k, dict(id=k, type='journal', question=facts[0], materials=facts[1]), r['expected'])
    require(canonical(r['expected']) == canonical(q['answer']), 'answer mismatch')
    evidence = dict(id=k, usage=row['usage'], subjectSha256=row['subjectSha256'],
        accounting=dict(actual=q['answer'], expected=r['expected'], balanced=True,
                        formula=r['calculation'], materials=[dict(question=facts[0])]+facts[1], result='PASS'),
        editorial=dict(observation=r['observation']+''.join(r['problems']), result='PENDING',
                       scope='AI暫定評価・Chromium自動試験済、実機と講師審査は未認定', sourceText=q['explanation']),
        scope=dict(basis='日商2027年度適用確定版との暫定照合', clause=r['referenceClause'],
                   result='PASS', source=SOURCE))
    return evidence, digest(r)


class RecordChain:
    """SHA256 of the canonical JSON array, retaining its prefix across stages."""
    def __init__(self):
        self.prefix = hashlib.sha256(b'[')
        self.size = 0

    def append(self, record):
        if self.size:
            self.prefix.update(b',')
        self.prefix.update(canonical(record).encode())
        self.size += 1

    def digest(self):
        h = self.prefix.copy()
        h.update(b']')
        return h.hexdigest()


class Database:
    def __init__(self, src, initial):
        self.q = src['questions']
        self.rows = validate_source(src)
        self.db = sqlite3.connect(':memory:')
        self.db.execute('CREATE TABLE checks(id TEXT PRIMARY KEY, evidence TEXT NOT NULL)')
        self.checks = set()
        self.reviewed = {}
        self.table_data = None
        self.table_ids = sorted((k for k, q in self.q.items() if q['type'] != 'journal'),
                                key=lambda k: (self.rows[k]['usage'] != 'learning', k))
        require(len(self.table_ids) == 155, 'unexpected table count')
        for e in initial:
            self.insert(e)

    def table(self, k):
        if self.table_data is None:
            self.table_data = tables.derive_tables(self.q, digest)
        results, hashes = self.table_data
        return tables.evidence(self.q[k], self.rows[k], results[k], hashes[k], digest)

    def insert(self, e):
        k = e['id']
        if self.q[k]['type'] == 'journal':
            self.validate_journal(e)
        else:
            require(canonical(e) == canonical(self.table(k)[0]), 'invalid table evidence')
        with self.db:
            self.db.execute('INSERT INTO checks VALUES(?,?)', (k,canonical(e)))
        self.checks.add(k)
        if e['editorial']['result']=='PASS':
            self.reviewed[k] = dict(id=k, usage=e['usage'], subjectSha256=e['subjectSha256'],
                **{key: dict(result='PASS', artifactSha256=digest(e[key]))
                   for key in ('scope','accounting','editorial')})

    def validate_journal(self, e):
        k = e['id']
        r, q = self.rows[k], self.q[k]
        a, t = e['accounting'], e['editorial']
        require(e['subjectSha256'] == r['subjectSha256'] and e['usage'] == r['usage']
                and t['sourceText'] == q['explanation'] and t['result'] in ('PASS','PENDING')
                and e['scope']['source'] == SOURCE and e['scope']['result'] == a['result'] == 'PASS'
                and a['balanced'] is True, 'historical evidence')
        normalize = lambda ans: {s: sorted((v['account'], v['amount']) for v in lines)
                                 for s, lines in ans.items()}
        require(normalize(a['actual']) == normalize(a['expected']) == normalize(q['answer'])
                and sum(x['amount'] for x in a['expected']['credit']) ==
                sum(x['amount'] for x in a['expected']['debit']), 'historical amounts')

    def pending(self):
        journals = sorted(k for k in self.q if k not in self.checks and self.q[k]['type'] == 'journal')
        if journals:
            return next(k for role in ('core','review','transfer') for k in journals
                        if self.q[k]['learningRole'] == role)
        return next((k for k in self.table_ids if k not in self.checks), None)

    def snapshot(self, head, tree):
        require(self.db.execute('PRAGMA integrity_check').fetchone() == ('ok',), 'integrity')
        # Read the actual canonical bytes from this new SQLite database. Do not
        # parse and re-encode all preceding rows on every D verification.
        checks = [x[0] for x in self.db.execute('SELECT CAST(evidence AS BLOB) FROM checks ORDER BY id')]
        records = [self.reviewed[k] for k in sorted(self.reviewed)]
        states = dict(REVIEWED=len(records), NEEDS_REVIEW=len(checks)-len(records), PENDING=342-len(checks))
        snap = dict(baseline=head, tree=tree, questionsSha256=QUESTIONS, catalogSha256=CATALOG,
                    kind='AI preliminary review; not authenticated approval', states=states, checks=[],
                    reviewRecords=dict(year='FY2027',catalogSha256=CATALOG,records=records),officialApproved=0)
        prefix, suffix = canonical(snap).encode().split(b'"checks":[]')
        h = hashlib.sha256(prefix + b'"checks":[')
        h.update(b','.join(checks))
        h.update(b']' + suffix)
        return h.hexdigest(), states


def make_record(seq, prev, head, tree, evidence):
    core = dict(schema='boki-review-journal-v1', baseZipSha256=ARCHIVE, baseline=head, tree=tree,
                catalogSha256=CATALOG, seq=seq, prev=prev, evidence=evidence, evidenceSha256=digest(evidence))
    return dict(core, recordSha256=digest(core))


def historical(db, events):
    old = events[:395]
    require(len(old)==395 and old[-1]['id']==7746752606 and
            digest([[x['id'], x['body'], x['created_at'], x['updated_at'], x['user']['id'], x['user']['login']]
                    for x in old]) == HISTORY, 'legacy order, text or writer')
    records, prev = [], ARCHIVE
    chain = RecordChain()
    for seq in range(1,105):
        group = old[seq-1:seq] if seq<=7 else old[7+4*(seq-8):7+4*(seq-7)]
        row = group[0 if seq<=7 else 2]
        r = json.loads(row['body'].split(FENCE+'json')[1].split(FENCE)[0], object_pairs_hook=unique)
        head, tree = next((h,t) for end,h,t in BASES if seq<=end)
        require(r == make_record(seq,prev,head,tree,r['evidence']), 'legacy chain')
        db.insert(r['evidence'])
        records.append(r)
        chain.append(r)
        prev = r['recordSha256']
        if seq>=31:
            snap, states = db.snapshot(head,tree)
            require(snap in group[3]['body'] and chain.digest() in group[3]['body'], 'legacy D')
    require(digest(records)==CHAIN and snap==SNAPSHOT, 'migration boundary')
    return records, snap, states


def render(r, audit, snap, chain, counts, following, ids):
    k, seq = r['evidence']['id'], r['seq']
    h = (f"id={k} seq={seq} recordSha256={r['recordSha256']} prev={r['prev']} "
         f"baseline={r['baseline']} tree={r['tree']} snapshot={snap}")
    links = ''.join(f' {stage}=comment-{i}' for stage,i in zip('ABC',ids))
    table = 'cells' in r['evidence']['accounting']['actual']
    note = ' Actionsによる暫定照合。NEEDS_REVIEW、正式承認0。'
    if table:
        note = ' 表形式の機械検算。出題区分・解説は未審査。NEEDS_REVIEW、正式承認0。'
    payload = '\n'+FENCE+'json\n'+canonical(r)+'\n'+FENCE
    if not ids:
        return '[STAGE v7.2] A=CANDIDATE_READY '+h+note+payload
    if len(ids)==1:
        finding = ' 原資料からの独立再計算と全入力欄が一致。' if table else ' 原資料からの検算と独立審査証拠が一致。'
        return '[STAGE v7.2] B=VERIFIED '+h+links+finding+'検算SHA256='+audit+'。'+note
    if len(ids)==2:
        return f'[JOURNAL v1 seq={seq} id={k}]'+links+' snapshot='+snap+note+payload
    return ('[STAGE v7.2] D=REPLAY_VERIFIED '+h+links+' 新規DBでCまでの再生一致。recordsSHA='+chain+
            f"。{counts['REVIEWED']} REVIEWED / {counts['NEEDS_REVIEW']} NEEDS_REVIEW / {counts['PENDING']} PENDING。"
            +'次'+(following or 'は表形式教材の専門審査')+'。'+note)


def project(src, events, current):
    bundle = load_bundle()
    db = Database(src, bundle['initial'])
    records, snap, states = historical(db, events)
    require(digest(bundle)=='8042af3560cc409f5d198007eb093f7f20b74a93e101f348c586986905c57535',
            'review evidence digest')
    prefix = RecordChain()
    for r in records:
        prefix.append(r)
    tail = events[395:]
    while True:
        n, k = len(records), db.pending()
        out = dict(seq=n, snapshot=snap, recordsSHA=prefix.digest(), states=states,
                   task_id=k, officialApproved=0, stage='A', status='WAITING_AI', body=None)
        if k is None:
            require(not tail and n == 321 and states['PENDING'] == 0, 'unexpected terminal state')
            return dict(out, reason='SPECIALIST_REVIEW_REQUIRED')
        q = db.q[k]
        if q['type'] == 'journal':
            require(k in bundle['reviews'], 'missing journal evidence')
            e, audit = evaluate(q, db.rows[k], bundle['reviews'][k])
        else:
            e, audit = db.table(k)
        base = tail[0]['proof'] if tail else current
        r = make_record(n+1, records[-1]['recordSha256'], base['head'], base['tree'], e)
        db.insert(e)
        snap, states = db.snapshot(r['baseline'],r['tree'])
        records.append(r)
        prefix.append(r)
        ids, chain = [], prefix.digest()
        following = db.pending()
        for stage in 'ABCD':
            body = render(r,audit,snap,chain,states,following,ids)
            if not tail:
                return dict(out, stage=stage, status='READY', body=body, subject=e['subjectSha256'],
                            record=r['recordSha256'], nextSnapshot=snap, nextChain=chain, audit=audit)
            item = tail.pop(0)
            require(item['body']==body, 'stage, identity, links, evidence or D digest')
            ids.append(item['id'])


if __name__ == '__main__':
    args = json.load(sys.stdin, object_pairs_hook=unique)
    print(canonical(project(args['source'],args['events'],args['current'])))
