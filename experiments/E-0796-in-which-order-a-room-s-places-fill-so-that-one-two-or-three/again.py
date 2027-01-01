"""E-0796: again.py <folder>: order and facing for the rooms of a stage folder (E-0691 stage.py), written into its rooms.json once; pictures with 1, 2, 3 people beside it in p/"""
import os, sys, json; D = sys.argv[1]; os.environ['ROOMS'] = D + '/rooms/'
import order as O; from concurrent.futures import ThreadPoolExecutor
def one(n):
    o = O.both(n)
    if not o: return n, None
    for m in (1, 2, 3): O.scene(n, o['order'][:m], 1000, dict(enumerate(o['mirrored']))).save(f'{D}/p/{n}-{m}.webp', quality=88)
    return n, o
if __name__ == '__main__':
    O.KNOWN.clear(); P = D + '/orders.json'; got = json.load(open(P)) if os.path.exists(P) else {}
    with ThreadPoolExecutor(3) as p:
        for n, o in p.map(one, [n for n in O.R if n not in got]): got[n] = o; print(n, o and (o['order'], o['mirrored'], o['why'][:90]), flush=True)
    json.dump({k: v for k, v in got.items() if v}, open(P, 'w'), indent=0)
