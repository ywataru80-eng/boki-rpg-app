"""Pinned, mechanical FY2027 table checks. No editorial, scope or release authority."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

PROGRAM = Path(__file__).resolve().parent.parent/'fy2027-derive-cells.py'
SOLVER = 'fe089beb1a8353d132bec1f7f52c4a5de4e547827d3b384152c2518a635aa7b7'
INPUTS = '3ea04cdfd0e00294dee930d93ef6d99ac3bb68a407dc3944e0df46a69b9f759b'
OUTPUTS = '1c6d2e93c35c985f6485d5eaa24a2b40801da5429bec2fdfee280625f40d0d7e'
FIELDS = ('id', 'type', 'question', 'materials', 'adjustments', 'table')


def check(condition, message):
    if not condition:
        raise ValueError(message)


def derive_tables(questions, digest):
    # This is the exact input contract of scripts/fy2027-cell-audit.cjs.
    inputs = {k: {field: q[field] for field in FIELDS if field in q}
              for k, q in questions.items() if q['type'] != 'journal'}
    check(len(inputs) == 155 and digest(inputs) == INPUTS, 'table material changed')
    program = PROGRAM.read_bytes()
    check(hashlib.sha256(program).hexdigest() == SOLVER, 'table calculator changed')
    process = subprocess.run([sys.executable, '-I', '-B', '-c', program.decode('utf8')],
                             input=json.dumps(inputs).encode(), stdout=subprocess.PIPE,
                             check=True, timeout=30)
    results = json.loads(process.stdout)
    check(results.keys() == inputs.keys(), 'table response coverage')
    hashes = {k: [digest(inputs[k]), digest(rec)] for k, rec in results.items()}
    check(digest(hashes) == OUTPUTS, 'table audit mismatch')
    check(sum(len(rec['computed']) for rec in results.values()) == 563, 'table cell count')
    return results, hashes


def evidence(q, row, rec, hashes, digest):
    k = q['id']
    facts = {field: q[field] for field in FIELDS if field in q}
    check(row['id'] == k and row['usage'] in ('learning', 'exam-only')
          and hashes == [digest(facts), digest(rec)], 'table input or calculation mismatch')
    cells = rec['computed'].copy()
    # Match the one free-text conversion in AppView.readAnswer, before scoring.
    if k == 'L031' and cells['balancePrinciple'] == '一致する':
        cells['balancePrinciple'] = '一致'
    check(set(cells) == set(q['table']['inputCells']) and len(cells) == len(q['table']['inputCells'])
          and digest(dict(cells=cells)) == digest(q['answer']), 'table answer mismatch')
    audit = dict(input=hashes[0], calculation=hashes[1], solver=SOLVER,
                 subject=row['subjectSha256'], usage=row['usage'], batch=OUTPUTS)
    e = dict(id=k, usage=row['usage'], subjectSha256=row['subjectSha256'],
             accounting=dict(result='PASS', actual=q['answer'], expected=dict(cells=cells),
                             formula=rec['formula'], terms=rec['terms'], audit=audit),
             editorial=dict(result='PENDING', observation='表形式の全入力欄を機械検算。解説と設問の講師審査は未完了。',
                            sourceText=q['explanation']),
             scope=dict(result='PENDING', basis='出題区分との専門照合が必要'))
    return e, digest(audit)
