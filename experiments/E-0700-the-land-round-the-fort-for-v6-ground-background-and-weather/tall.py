"""A tall fort, five floors above ground and two below, of 20 different finished buildings (E-0691), for tiers 1 to 4 (its Gate's tier): python3 tall.py <page folder of pack4.py> -> <folder>/m/*, <folder>/tall.json. Nothing is written into E-0674 or E-0691's own folders but E-0691's cache of cut windows."""
import sys, os, glob, json, pathlib, shutil; H = os.path.dirname(os.path.abspath(__file__)); D = os.path.abspath(sys.argv[1]); S = glob.glob(H + '/../E-0691-*')[0]; sys.path.insert(0, S); os.chdir(S); import infort as I
I.N = D + '/m'; os.makedirs(I.N, exist_ok=True)
# column (0 to 4), floor (0 the ground): the room; the columns are uneven, as a player's fort is (point 1845); the Smithy is left out, its drawings are older than infort.py's rows
F = {'2,0': 'Gate {t}', '0,0': 'Pasture 2', '1,0': 'Market 3', '3,0': 'Kitchen 2', '4,0': 'Farm 1',
     '0,1': 'Prison 2', '1,1': 'Inn 3', '2,1': 'Guild Hall 3', '3,1': 'War Room 4', '4,1': 'Armory 3',
     '1,2': 'Museum 3', '2,2': 'Embassy 4', '3,2': 'Laundry 3',
     '1,3': 'Shrine 3', '2,3': 'Tournament Grounds 2', '2,4': 'Watchtower 1',
     '1,-1': 'Port 4 below', '2,-1': 'Library 4 below', '3,-1': 'Garden 4 below', '2,-2': 'Alchemy Lab 4 below'}
R, bad = {}, []
def get(n):
    try: q = I.room(n)
    except Exception as e: q = None; print('NO', n, repr(e)[:200])
    if not q: bad.append(n)
    return q
C = {n: get(n) for n in {v.format(t=t) for v in F.values() for t in (1, 2, 3, 4)}}
for t in (1, 2, 3, 4): R[t] = {k: C[v.format(t=t)] for k, v in F.items() if C[v.format(t=t)]}
s = json.dumps({'forts': R, 'sprites': I.FR}, separators=(',', ':')).replace('"n/', '"m/'); open(D + '/tall.json', 'w').write(s); print({t: len(r) for t, r in R.items()}, 'rooms', len(I.FR), 'people, missing:', bad)
