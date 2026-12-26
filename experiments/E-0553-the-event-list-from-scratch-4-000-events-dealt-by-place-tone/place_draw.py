"""The pictures of the v6 places and the 13 Greenskins and Fae events on the bulk run's own list: one an event, always a mixed version (v3 or v4, one whose plan shows a man and a woman), as draw_list.py does (D-1103 points 2742, 2752). Run once: python3 place_draw.py dry | go
go: the pictures of stories that are gone move to /mnt/work/airaider-events/old-places/ (nothing is deleted) and leave drawn.json; the new ones join draw.json; the pilots go in. Then: python3 draw_run.py 5"""
import collections, glob, json, os, random, shutil, subprocess, sys
import art_lean as A, place_art as PA
B = '/mnt/work/airaider-events/'; PIL = ['e1548-4', 'e5363-4', 'e5364-4', 'e0215-4']; R = random.Random(2743); D = json.load(open(A.D + 'drawn.json')); W = json.load(open(A.D + 'draw.json')); ev = lambda i: i.rsplit('-', 1)[0]
L = json.load(open(glob.glob('../E-0676*/events-todo.json')[0])); gone = [f"{x['id']}-{v}" for x in L for v in x['picture'] if x['stories'][str(v)] == 'rewrite'] + PA.NINE; gone = [i for i in gone if i in D]
plan = {r['id']: ('places/' + t, r) for t in PA.tables() for r in A.load(f'{A.D}places/{t}.jsonl')}; E = {e['id']: e for e in A.everything()}; new = [i for i, e in E.items() if any(str(s or '').startswith(('f54/', 'o20/')) for s in [e.get('src')] + [c.get('src') for c in e.get('cards') or []])]
out, c = [], collections.Counter()
for i in dict.fromkeys([ev(g) for g in gone] + new):
    C = E[i]['cards']; ver = bool(C[0].get('v')); ids = [f'{i}-{k + 1}' for k in range(len(C))]; mix = [s for s, x in zip(ids, C) if not ver or x['v'] in (3, 4)]
    if any(s in D and s not in gone for s in mix): c['keeps a mixed picture'] += 1; continue
    P = [s for s in mix if s in plan]; both = [s for s in P if len({p[2] for p in plan[s][1]['people']}) > 1]; assert P, i
    s = next((s for s in PIL + PA.NINE if s in P), None) or R.choice(both or P); c['both sexes' if s in both else 'one sex'] += 1; c['with versions' if ver else 'no versions'] += 1; out.append(dict(id=s, plan=plan[s][0]))
R.shuffle(out); print(len(gone), 'pictures leave,', len(out), 'events get one', dict(c), 'crocodiles', sum(any(p[4].startswith('crocodile') for p in plan[x['id']][1]['people']) for x in out)); assert len({ev(x['id']) for x in out}) == len(out)
if sys.argv[1:] == ['go']:
    os.makedirs(B + 'old-places', exist_ok=True)
    for g in gone:
        D.pop(g)
        for x in ('png', 'webp'):
            if os.path.exists(f'{B}pics/{g}.{x}'): shutil.move(f'{B}pics/{g}.{x}', f'{B}old-places/{g}.{x}')
    mine = {ev(x['id']) for x in out}; W = [x for x in W if ev(x['id']) not in mine] + out
    json.dump(W, open(A.D + 'draw.json', 'w'), indent=0); json.dump(D, open(A.D + 'drawn.json', 'w'), indent=1); subprocess.run([sys.executable, 'take_in.py', *('PL-' + i for i in PIL)], check=True)
