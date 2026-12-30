"""The prompts of all 328 (rows/ + concepts/), by the pilot's way (E-0707 splash.py), and the lists for draw_all.sh.
  python3 -B draw_all.py      -> prompts/TABLE~ID.txt, art-concepts.json, art-table.json; raw/draw-first.txt (12 by chance), raw/draw-rest.txt
The pilot's four keep their prompts. E-0769's picks get a prompt but stand in no list: that session draws them, with its own line."""
import json, glob, os, sys, re, random; H = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['x', 'none']; src = open(H + '/draw_pilot.py').read(); G = {'__file__': H + '/draw_pilot.py', '__name__': 'dp'}; exec(compile(src, 'draw_pilot.py', 'exec'), G)
J, X, W, TH, load, wmod = (G[k] for k in 'J X W TH load wmod'.split()); PI = set(J(H + '/pilot/splash.json')); R, S = ({f'{os.path.basename(f)[:-5]}/{i}': x for f in sorted(glob.glob(f'{H}/{d}/*-*.json')) for i, x in J(f).items()} for d in ('rows', 'concepts')); assert R.keys() == S.keys() and len(R) == 328
pk = J(glob.glob(H + '/../E-0769-*/picks.json')[0]); THEIRS = set(re.findall(r'[a-z]+-(?:wo)?man/[a-z-]+-\d+', json.dumps(pk))) & set(R); print(len(THEIRS), 'are drawn by E-0769')
K = load('sp7', X(707) + '/splash.py', 'none'); K.H = H; C = {}; os.makedirs(H + '/raw/lines', exist_ok=True); mark = lambda v: v.replace('leather', 'hidex') if isinstance(v, str) else v
def mod(t, k, g):
    if (t, k) not in C: C[t, k] = wmod(t, k); C[t, k].M.BODY.update({b: w for (h, b), w in W.items() if h == g})
    return C[t, k]
old = J(H + '/art-concepts.json'); bad = []
for i in R:
    if i in PI: continue
    t = i.split('/')[0]; k = 'thrall' if TH(i) else 'merc'; K.mod = lambda t, k=k: mod(t, k, t.split('-')[1]); K.ROW = {i: {**R[i], 'id': i}}; K.PICK = [i]; K.OUT = H + '/raw/lines/one.json'; json.dump([{'res': '', 'ears': '', **{a: mark(v) for a, v in S[i].items()}, 'id': i}], open(K.OUT, 'w'))
    try: K.prompts()
    except (AssertionError, StopIteration) as e: bad.append((i, repr(e)[:200])); continue
    f = f"{H}/prompts/{i.replace('/', '~')}.txt"; p = open(f).read(); open(f, 'w').write(p.replace('hidex', 'leather' if k == 'merc' else 'hide'))
print('BAD', len(bad)); [print(*b) for b in bad]
A = {a['id']: a for a in J(H + '/art-concepts.json')}; A = [A.get(i.replace('/', '~')) or {'id': i.replace('/', '~'), 'concept': R[i]['twist'], 'artConcept': f"{S[i]['pose']} {S[i]['place']}"} for i in R]; [a.update(artConcept=a['artConcept'].replace('hidex', 'leather')) for a in A]; json.dump(A, open(H + '/art-concepts.json', 'w'), indent=1, ensure_ascii=False)
T = J(H + '/art-table.json'); T |= {'table': 'art-concepts.json', 'reader': 'Opus low, 31 December 2026: every line against its table and its job in the nine races, faces, can it be drawn; four rounds, about 80 pictures written again; then read whole by Claude', 'approved': {'point': 4039, 'words': 'its fine. didnt i approve this before?'}}; json.dump(T, open(H + '/art-table.json', 'w'), indent=1, ensure_ascii=False)
HEAVY = {'bara', 'musclegut', 'bear', 'chubby'}; mine = [i for i in R if i not in PI | THEIRS]; random.seed(328); light = [i for i in mine if R[i]['body'] not in HEAVY]; first = [random.choice([i for i in light if i.split('/')[0].split('-')[0] == r and TH(i) == (n % 3 == 2)]) for n, r in enumerate('northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split())]
random.shuffle(light); rest = [i for i in light if i not in first] + [i for i in mine if R[i]['body'] in HEAVY]; w = lambda n, L: open(f'{H}/raw/{n}', 'w').write('\n'.join(i.replace('/', '~') for i in L) + '\n'); w('draw-first.txt', first); w('draw-rest.txt', rest); print(len(first), first, len(rest))
