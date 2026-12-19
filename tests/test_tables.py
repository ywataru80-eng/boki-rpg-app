"""Offline #259 table transition, independent answers and terminal replay."""
import copy
import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path('scripts/issue259').resolve()))
import replay as r
import tables

source = json.load(sys.stdin)
bundle = r.load_bundle()
current = dict(head='1'*40, tree='2'*40)


def synthetic_history(db, events):
    # Stand in for the pinned private history only. No raw issue data in the repo.
    keys = sorted(k for k, q in db.q.items() if q['type'] == 'journal'
                  and k not in db.checks and k not in bundle['reviews'])
    records, prev = [], r.ARCHIVE
    for seq, k in enumerate(keys, 1):
        q, row = db.q[k], db.rows[k]
        e = dict(id=k, usage=row['usage'], subjectSha256=row['subjectSha256'],
                 accounting=dict(result='PASS', actual=q['answer'], expected=q['answer'], balanced=True),
                 scope=dict(source=r.SOURCE, result='PASS'),
                 editorial=dict(result='PENDING', sourceText=q['explanation']))
        db.insert(e)
        record = r.make_record(seq, prev, current['head'], current['tree'], e)
        records.append(record)
        prev = record['recordSha256']
    return records, *db.snapshot(current['head'], current['tree'])


class Tables(unittest.TestCase):
    def test_reject_wrong_material_version_and_solver(self):
        db = r.Database(source, bundle['initial'])
        k = 'C004'
        bad = dict(db.q, C004=dict(db.q[k], question='changed'))
        with self.assertRaisesRegex(ValueError, 'material changed'):
            tables.derive_tables(bad, r.digest)
        with patch.object(tables, 'PROGRAM', Path(__file__)):
            with self.assertRaisesRegex(ValueError, 'calculator changed'):
                db.table(k)
        e, _ = db.table(k)
        results, hashes = db.table_data
        wrong = dict(cells=dict(endingCash=484001, profit=44000))
        with self.assertRaisesRegex(ValueError, 'answer mismatch'):
            tables.evidence(dict(db.q[k], answer=wrong), db.rows[k], results[k], hashes[k], r.digest)
        with self.assertRaisesRegex(ValueError, 'calculation mismatch'):
            tables.evidence(dict(db.q[k], answer=wrong), db.rows[k],
                            dict(results[k], computed=wrong['cells']), hashes[k], r.digest)
        for forged in [dict(e, usage='exam-only'), dict(e, subjectSha256='f'*64),
                       dict(e, scope=dict(result='PASS')), dict(e, editorial=dict(result='PASS')),
                       dict(e, accounting=dict(e['accounting'], actual=wrong, expected=wrong))]:
            with self.assertRaisesRegex(ValueError, 'invalid table evidence'):
                db.insert(forged)
        self.assertNotIn(k, db.checks)

    def test_all_inputs_and_outputs(self):
        db = r.Database(source, bundle['initial'])
        count = 0
        for k in db.table_ids:
            e, proof = db.table(k)
            a = e['accounting']
            self.assertEqual(a['actual'], a['expected'])
            self.assertEqual(a['result'], 'PASS')
            self.assertEqual(r.digest(a['audit']), proof)
            self.assertEqual(e['scope']['result'], 'PENDING')
            self.assertEqual(e['editorial']['result'], 'PENDING')
            self.assertEqual(set(a['actual']['cells']), set(db.q[k]['table']['inputCells']))
            count += len(a['actual']['cells'])
            db.insert(e)
        self.assertEqual((len(db.table_ids), count), (155, 563))
        self.assertEqual(db.table('L031')[0]['accounting']['expected']['cells']['balancePrinciple'], '一致')

    @patch.object(r, 'historical', synthetic_history)
    def test_transition_recovery_and_terminal(self):
        db = r.Database(source, bundle['initial'])
        events = [{}]*395
        records, _, _ = synthetic_history(db, events)
        self.assertEqual(len(records), 104)
        chain = r.RecordChain()
        for record in records:
            chain.append(record)
        for seq in range(105, 322):
            k = db.pending()
            if seq <= 166:
                e, audit = r.evaluate(db.q[k], db.rows[k], bundle['reviews'][k])
            else:
                e, audit = db.table(k)
            db.insert(e)
            record = r.make_record(seq, records[-1]['recordSha256'], current['head'], current['tree'], e)
            records.append(record)
            chain.append(record)
            snap, counts = db.snapshot(current['head'], current['tree'])
            if seq in (166, 167, 321):
                self.assertEqual(k, {166:'J146', 167:'C004', 321:'T040'}[seq])
                self.assertEqual(db.pending(), {166:'C004', 167:'C005', 321:None}[seq])
                self.assertEqual(r.digest(records), chain.digest())
            ids = []
            for stage in 'ABCD':
                body = r.render(record, audit, snap, chain.digest(), counts, db.pending(), ids)
                if seq == 167:
                    # Reopen an empty database after each saved stage.
                    out = r.project(source, events, current)
                    self.assertEqual((out['task_id'], out['stage'], out['seq']), (k, stage, 166))
                    self.assertEqual((out['body'], out['nextSnapshot']), (body, snap))
                    self.assertIn('未審査', body)
                    self.assertNotIn('独立審査', body)
                ids.append(9000000000 + len(events))
                events.append(dict(id=ids[-1], body=body, proof=current))
        final = r.project(source, events, current)
        self.assertEqual(final['seq'], 321)
        self.assertEqual(final['states'], dict(REVIEWED=16, NEEDS_REVIEW=326, PENDING=0))
        self.assertEqual((final['snapshot'], final['recordsSHA']), (snap, r.digest(records)))
        self.assertEqual((final['body'], final['task_id'], final['officialApproved']), (None, None, 0))
        self.assertEqual((final['status'], final['reason']), ('WAITING_AI', 'SPECIALIST_REVIEW_REQUIRED'))
        for bad in (events+[events[-1]], events[:-1]+[dict(events[-1], body=events[-1]['body']+'!')],
                    events[:644]+events[645:]):
            with self.assertRaises(ValueError):
                r.project(source, bad, current)


if __name__ == '__main__':
    unittest.main(verbosity=2)
