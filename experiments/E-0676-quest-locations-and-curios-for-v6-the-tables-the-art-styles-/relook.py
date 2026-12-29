"""Haiku looks again at the named redrawn pictures, now (watch would come to them last): python3 relook.py ID...  -> raw/play/check/relook.json; state.json is watch's own"""
from pic import PIC
import json, os, sys; P = 'raw/play/check/relook' + os.environ.get('PART', '') + '.json'; I = [i for i in sys.argv[1:] if os.path.exists(PIC(f'raw/pics/{i}.png')) or print('NOT THERE', i)]; sys.argv = ['x']; os.environ['SET'] = '2'
import set1 as S, pilotlook as PL, watch as W; from concurrent.futures import ThreadPoolExecutor as X; PL.LOC |= S.LOC; R = json.load(open(P)) if os.path.exists(P) else {}
with X(6) as ex:
    for i, r in zip(I, ex.map(lambda i: (W.look(i, PL.rows(i)), W.FL.go(i) if '-r' in i else ''), I)): R[i] = r; print(i, r[0][:260].replace('\n', ' '), '| FLOOR ' + r[1][:120] if 'FAIL' in r[1] else '')
json.dump(R, open(P, 'w'))
