"""Rooms drawn again, cut and with their rows, into a folder of their own before the designer has seen them: stage.py <folder> "Pasture 1" "Farm 3" ..   (then ROOMS=<folder>/ E-0796 order.py; after the word, into the assets: put_again.py)"""
import sys, json, pathlib, re, export_rooms as E
from concurrent.futures import ProcessPoolExecutor
E.A = pathlib.Path(sys.argv[1])
def go(n): b, t, u = re.match(r'(.+) (\d)( below)?$', n).groups(); return E.one((b, int(t), bool(u)))
if __name__ == '__main__':
    with ProcessPoolExecutor(2) as p: R = list(p.map(go, sys.argv[2:]))
    J = E.A/'rooms.json'; d = json.loads(J.read_text()) if J.exists() else {}; d.update({s: o for s, o, _ in R}); J.write_text('{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in sorted(d.items()))+'\n}\n'); [print(s, o['open'], c) for s, o, c in R]
