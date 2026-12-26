"""the Fae pilot (D-1103 point 2704): three of the 96 -> pilot-fae/: PILOT=pilot-fae python3 -B pick7.py ID ID ID, then twenty.py splashes | draw splash 3 | sheets | draw sheet 3"""
import json, os, sys, twenty as T
E = T.E; J = E.J; X = {k: {x['id']: x for x in J(f'{T.HERE}/{k}/fae.json')} for k in ('table', 'splash', 'sprite', 'art')}; IDS = sys.argv[1:]
for k, t in (('table', 'concept'), ('splash', 'splash'), ('sprite', 'sprite'), ('art', 'art')): json.dump([T.row('fae', X[k][i]) if k == 'table' else {**X[k][i], 'id': 'fae-' + i} for i in IDS], open(f'{E.HERE}/table/{t}.json', 'w'), indent=1, ensure_ascii=False)
print(E.HERE, T.W, IDS)
