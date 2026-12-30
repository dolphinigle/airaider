"""Enemies whose sheet was drawn again after they were read: cut and read once more, and put in their old place in raw/bulk/enemy.
  SET=enemy python3 -B redo.py IDS.json     the old cuts and answers go to raw/units/before-redo/"""
import sys; from bulk_units import *; import bulk_units as Bu, shutil
if __name__ == '__main__':
    L = json.load(open(sys.argv[1])); R = os.path.realpath(H + '/raw'); old = R + '/units/before-redo'; everyone(); Un.SET = SET; Un.setup(); assert all(u in Un.PEOPLE for u in L); t = time.time(); done = R + '/redo-moved.json'; mv = json.load(open(done)) if os.path.exists(done) else {}
    for u in L:
        s = os.stat(f'{Un.SHEET}{u}.png').st_ctime
        if mv.get(u) == s: continue
        for d, q in (('cut', f'{u}-*.png'), ('raw', f'{u}-[0-9]*.json'), ('data', f'{u}*.json')):
            os.makedirs(f'{old}/{d}', exist_ok=True)
            for p in glob.glob(f'{R}/units/{d}/{q}'):
                r = os.path.basename(p)[len(u):]
                if r[0] in '-.': shutil.move(p, f'{old}/{d}/{os.path.basename(p)}')
        mv[u] = s; json.dump(mv, open(done, 'w'))
    Bu.SET = 'enemy-redo'; os.makedirs(R + '/bulk/enemy-redo', exist_ok=True); print(chunk(0, L), f'{time.time() - t:.0f} s', flush=True)
    N2 = {o['k']: o for o in json.load(open(R + '/bulk/enemy-redo/000.json'))}; n = 0
    for f in sorted(glob.glob(R + '/bulk/enemy/*.json')):
        O = json.load(open(f)); hit = [i for i, o in enumerate(O) if o['k'] in N2]
        if hit:
            for i in hit: O[i] = N2[O[i]['k']]; n += 1
            json.dump(O, open(f + '.part', 'w'), ensure_ascii=False); os.replace(f + '.part', f)
    print(n, 'of', len(L), 'put in their place', [u for u in L if u not in N2])
