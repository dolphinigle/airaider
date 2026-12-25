"""Sheets of people added later: Haiku counts and looks for faults (two reads), then their height and points go into fx/points.json (E-0658).
  python3 -B check/newsheets.py look|points SHEET .."""
import glob, json, os, sys
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); what, U = sys.argv[1], sys.argv[2:]; sys.argv = sys.argv[:1]; O = '/mnt/work/airaider-splash/pages/pose10/out/'
if what == 'look':
    sys.path.insert(0, '/mnt/work/airaider-splash/pages/pose4'); from hk import ask
    Q = '''This is a sprite sheet of one character: 5 pictures in the top row, 5 in the middle row, 4 in the bottom row, one a cell between cyan lines.
1. Count the main character in each cell, row by row. Any cell empty, or with two of him?
2. In every cell trace each hand to a shoulder: which cells have more or fewer than two arms, two legs or one tail? A limb hidden behind him is fine; say it is hidden.
3. His head: what animal, any horns, ears, or a ring through the skin? Is it the same in all cells?
4. In cell 5 his clothes are torn: what covers the body there, scales or smooth human skin? Are his hips covered?
5. Is anything cut off by a cell line, or drawn wrong? Name the cell. If nothing, say nothing.
Short lines.'''
    def one(u):
        try: return ask([O + u[0] + '.png'], Q)
        except Exception as e: return 'ERR ' + str(e)[:80]
    J = [(u, n) for u in U for n in (1, 2)]
    with ThreadPoolExecutor(5) as e:
        for (u, n), r in zip(J, e.map(one, J)): print('\n##', u, n, '\n' + r, flush=True)
else:
    sys.path.insert(0, glob.glob(H + '/../../E-0658-*')[0]); import fxlib; fxlib.END_AT = float('inf'); import read as E; E.END_AT = float('inf')
    E.bulk(U, 3); A = json.load(open(E.FX + '/points.json')); n = len(A)
    for u in U: A[u] = E.build(u); print(u, 'px/cm', A[u].get('px_per_cm'), '| height', A[u].get('height'), '| failed', A[u].get('failed'))
    json.dump(A, open(E.FX + '/points.json.part', 'w'), separators=(',', ':')); os.replace(E.FX + '/points.json.part', E.FX + '/points.json'); print(n, '->', len(A), 'sheets')
