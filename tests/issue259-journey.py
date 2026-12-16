"""Offline contract tests. Never connect to GitHub or open a learner database."""
import copy
import json
import subprocess
import sys
import unittest
from pathlib import Path

sys.path.insert(0,str(Path('scripts/issue259').resolve()))
import replay as r

src=json.load(sys.stdin)
rows=r.validate_source(src)
bundle=r.load_bundle()
reviews=bundle['reviews']
key='FY27-X-ADD-08'
cash=src['questions'][key]

class Review(unittest.TestCase):
    def test_all_bound_subjects(self):
        self.assertEqual(len(reviews),62)
        for k,x in reviews.items():
            q=src['questions'][k]
            e,proof=r.evaluate(q,rows[k],x)
            self.assertEqual(e['editorial']['result'],'PENDING')
            self.assertEqual(r.digest(x['review']),proof)
            fake=copy.deepcopy(x)
            for side in ('debit','credit'):
                fake['review']['expected'][side][0]['amount']+=1
            with self.assertRaises(ValueError):
                r.evaluate(dict(q,answer=fake['review']['expected']),rows[k],fake)

    def test_new_base_does_not_change_source(self):
        self.assertEqual(r.validate_source(dict(src,baseline='e'*40)),rows)
        changed=copy.deepcopy(src)
        changed['questions'][key]['question']+='。'
        with self.assertRaises(ValueError): r.validate_source(changed)
        altered=copy.deepcopy(src)
        altered['packet']['officialApproved']=1
        with self.assertRaises(ValueError): r.validate_source(altered)
        with self.assertRaises(ValueError): r.evaluate(cash,dict(rows[key],usage='story'),reviews[key])

    def test_cash_comes_from_materials(self):
        text=cash['question']
        self.assertEqual(r.derive(text.replace('89,000','87,100'))['debit'],[dict(account='雑損',amount=4900)])
        self.assertEqual(r.derive(text.replace('89,000','92,300').replace('損失','利益'))['credit'],
                         [dict(account='雑益',amount=300)])
        for raw in [text.replace('決算日','期中'),text.replace('不明','判明'),text.replace('89,000','92,000')]:
            with self.assertRaises(ValueError): r.derive(raw)

    def test_no_unreviewed_authorization(self):
        fake=copy.deepcopy(reviews[key])
        fake['review']['officialApproved']=True
        with self.assertRaises(ValueError): r.evaluate(cash,rows[key],fake)
        with self.assertRaises(ValueError): r.historical(None,[])
        with self.assertRaises(ValueError): r.unique([('id',1),('id',2)])

    def test_fresh_sqlite_readback(self):
        db=r.Database(src,bundle['initial'])
        h,t=r.BASES[0][1:]
        first=db.snapshot(h,t)
        self.assertEqual(first[1],{'REVIEWED':16,'NEEDS_REVIEW':5,'PENDING':321})
        e,_=r.evaluate(cash,rows[key],reviews[key])
        db.insert(e)
        saved=db.snapshot(h,t)
        self.assertNotEqual(saved[0],first[0])
        self.assertNotEqual(db.snapshot('a'*40,t)[0],saved[0])
        fresh=r.Database(src,bundle['initial'])
        fresh.insert(e)
        self.assertEqual(fresh.snapshot(h,t),saved)
        with self.assertRaises(r.sqlite3.IntegrityError): fresh.insert(e)

if __name__=='__main__': unittest.main(verbosity=2)
