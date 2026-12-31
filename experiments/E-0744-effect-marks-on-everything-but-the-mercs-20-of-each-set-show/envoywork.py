"""How far work-b of an envoy is moved so that nobody jumps (as E-0737 pairs_all.py for the cast): python3 -B envoywork.py -> raw/game/envoy-work.json"""
import os, sys, json, glob; os.environ['SET'] = 'envoy'; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); sys.argv = ['x']; import units as U
from concurrent.futures import ProcessPoolExecutor as X
def one(u): fr = U.load(u)[0]; D = json.loads(json.dumps(U.read.build(u, '', fr), default=float)); return u, U.pairs.pair(u, fr, D['frames'], '')['work']['shift']
if __name__ == '__main__':
    U.people(72, 17); U.setup(); L = [o['k'] for f in sorted(glob.glob(H + '/raw/bulk/envoy/*.json')) for o in json.load(open(f))]
    with X(3) as ex: R = dict(ex.map(one, L))
    json.dump(R, open(H + '/raw/game/envoy-work.json', 'w')); print(len(R), list(R.items())[:3])
