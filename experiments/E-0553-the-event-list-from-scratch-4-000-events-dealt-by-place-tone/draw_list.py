"""What the bulk run draws: one story an event, always the mixed one (men and women; the designer, 2026-12-23). python3 draw_list.py -> table/art/draw.json, in random order (run once)
Four versions (v1 men, v2 women, v3 and v4 mixed): v3 or v4, the one whose plan shows both a man and a woman, else either. Events without versions: a story with a man and a woman if there is one, else any; one story, that one."""
import collections, glob, json, random
import art_lean as A
R = random.Random(6539); D = json.load(open(A.D + 'drawn.json')); P = {r['id']: (f, r) for f in sorted(glob.glob(A.D + 'run/r0??.jsonl') + glob.glob(A.D + 'rest/s*.jsonl')) for r in A.load(f)}
both = lambda i: len({p[2] for p in P[i][1]['people']}) > 1; out = []; c = collections.Counter()
for e in A.everything():
    C = e.get('cards') or [e]; ids = [f'{e["id"]}-{k + 1}' for k in range(len(C))]; ver = bool(C[0].get('v')); mix = [i for i, x in zip(ids, C) if x.get('v') in (3, 4)] if ver else ids
    if any(i in D for i in mix): c['has its picture'] += 1; continue
    i = R.choice([i for i in mix if both(i)] or mix); c['mixed version' if ver else 'no versions, both sexes' if both(i) else 'no versions'] += 1; c[f'v{C[ids.index(i)].get("v")}'] += 1; c['shows both'] += both(i); out.append(dict(id=i, plan=P[i][0][len(A.D):-6]))
R.shuffle(out); json.dump(out, open(A.D + 'draw.json', 'w'), indent=0); print(len(out), 'to draw', dict(c))
V = {f'{e["id"]}-{k + 1}': x.get('v') for e in A.everything() for k, x in enumerate(e.get('cards') or [e])}; print('drawn before as men only or women only, their events get the mixed picture too:', sum(V[i] in (1, 2) for i in D))
