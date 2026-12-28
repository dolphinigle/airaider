"""Do the captives' rooms show their restraints? Haiku on each picture of raw/r57.names that is there and not yet asked: restraints.py   -> raw/restraints.json (round 57)"""
import sys, os, re, json, glob; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, from_row as F; from concurrent.futures import ThreadPoolExecutor as X
J = 'raw/restraints.json'; old = json.load(open(J)) if os.path.exists(J) else {}; N = [l.strip() for l in open('raw/r57.names') if l.strip()]
def one(n):
    b, t, u = re.match(r'(.+) (\d)( below)?$', n).groups(); p = f'raw/pics/solo-{F.slug(b, int(t), bool(u))}.png'
    if not os.path.exists(p) or n in old and old[n][0] == os.path.getmtime(p): return
    r = F.row(b, int(t), bool(u))
    try: old[n] = [os.path.getmtime(p), L.ask([p], f'An empty room of a medieval fantasy RPG where grown prisoners are kept. It should show: {r["space"]}. {r["big"]}. Small: {r["things"]}. 1. Which restraints (cuffs, collars, chains for people, barred gates) show, and is that BIG, SMALL or NONE at a glance? 2. Real faults only: a main thing missing, something melted, tangled, floating, modern or silly, a person, letters. 3. Is a big thing standing on the floor at the bottom edge, in the left or the right third? At most 70 words.').strip()]; print('==', n, '|', old[n][1].replace('\n', ' '), flush=True)
    except Exception as e: print('==', n, repr(e)[:100])
with X(6) as x: list(x.map(one, N))
json.dump(old, open(J, 'w'), indent=1)
