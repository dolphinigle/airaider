"""Height and points (E-0658) read again for the redrawn sheets in check/take.json; the old answers go to fx/old-redraw1.  python3 -B check/heights.py"""
import glob, json, os, shutil, sys
H = os.path.dirname(os.path.abspath(__file__)); N = sys.argv[1] if len(sys.argv) > 1 else 'take.json'; sys.argv = sys.argv[:1]; sys.path.insert(0, glob.glob(H + '/../../E-0658-*')[0]); import fxlib; fxlib.END_AT = float('inf'); import read as E
U = [i.replace('/', '--', 1) for i in json.load(open(f'{H}/{N}'))['sheet']]; O = E.FX + ('/old-redraw1' if N == 'take.json' else '/old-redraw2'); E.END_AT = float('inf')
if not os.path.exists(O):   # once
    for u in U:
        for f in [f'cut/{u}.png', f'cut/{u}.json', f'data/{u}.json'] + [f'raw/{u}-{k}.json' for k in range(3)]:
            if os.path.exists(f'{E.FX}/{f}'): os.makedirs(os.path.dirname(f'{O}/{f}'), exist_ok=True); shutil.move(f'{E.FX}/{f}', f'{O}/{f}')
    shutil.copy2(E.FX + '/points.json', O + '/points.json')
E.bulk(U, 3); A = json.load(open(E.FX + '/points.json')); B = json.load(open(O + '/points.json'))
for u in U: A[u] = E.build(u); print(u, 'px/cm', B[u].get('px_per_cm'), '->', A[u].get('px_per_cm'), '| height', A[u].get('height'))
json.dump(A, open(E.FX + '/points.json.part', 'w'), separators=(',', ':')); os.replace(E.FX + '/points.json.part', E.FX + '/points.json'); print(len(A), 'sheets')
