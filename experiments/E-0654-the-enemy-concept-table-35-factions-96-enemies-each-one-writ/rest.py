"""what is not drawn yet, made ready to draw; draws nothing itself (D-1103 point 2402). Run keep.py first, so that drawn/ is up to date.
  PILOT=pilot-rest python3 -B rest.py splash all|one [FACTION...]   enemies without a splash -> prompts and splash.json
  PILOT=pilot-rest python3 -B rest.py sheet  all|one [FACTION...]   enemies with a splash and no sprite sheet -> prompts and sheet.json
one: a single enemy for each faction and archetype that has none; all: every enemy. Then draw, on the designer's word:
  Codex: twenty.py draw splash|sheet N     paid API: api.py all N | sheet_api.py N      (all with the same PILOT)"""
import json, os, sys, twenty as T
E, J, H = T.E, T.E.J, T.HERE; kind, how = sys.argv[1:3]; assert kind in ('splash', 'sheet') and how in ('all', 'one') and E.HERE.endswith('pilot-rest'), __doc__
D = __import__('drawn').load(); F = sys.argv[3:] or [t['id'] for t in E.DATA]; V = '/mnt/work/airaider-enemies-v6/splash'; C, S, A = [], [], []; role = lambda k: k.rsplit('-', 2)[0]
for i in F:
    X = J(f'{H}/table/{i}.json'); s, a = ({x['id']: x for x in J(f'{H}/{t}/{i}.json')} for t in ('splash', 'art')); got = lambda x: (d := D.get(f"{i}-{x['id']}")) and (kind == 'splash' or d['art']); seen = {role(x['id']) for x in X if got(x)}
    for x in X:
        n = f"{i}-{x['id']}"
        if x['id'] not in s: continue   # not written yet (versions c and d)
        if got(x) or (kind == 'sheet' and n not in D) or (how == 'one' and role(x['id']) in seen): continue
        seen.add(role(x['id'])); C.append(T.row(i, x)); S.append({**(D[n]['splash'] if n in D else s[x['id']]), 'id': n}); A.append({**(a[x['id']] if kind == 'sheet' else a.get(x['id'], {})), 'id': n}); o = f'{T.W}/out/splash-{n}.png'
        if kind == 'sheet' and not os.path.exists(o): (os.symlink(f'{V}/{n}.png', o) if os.path.exists(f'{V}/{n}.png') else __import__('PIL.Image').Image.open(f'{V}/{n}.webp').save(o))   # a sheet is drawn from a PNG
for o, f in ((C, 'concept'), (S, 'splash'), (A, 'art')): json.dump(o, open(f'{E.HERE}/table/{f}.json', 'w'), indent=1, ensure_ascii=False)
if C:
    sys.stdout = open(os.devnull, 'w'); E.splashes() if kind == 'splash' else E.sheets(); sys.stdout = sys.__stdout__
    if kind == 'sheet': f = T.W + '/sheet.json'; json.dump({k: v for k, v in J(f).items() if k.startswith('sheet-')}, open(f, 'w'), indent=1)   # every enemy has a splash now, the sheets from words alone are not wanted
print(len(C), kind, 'to draw, about $%.0f on the API' % (len(C) * {'splash': .0545, 'sheet': .0667}[kind]))
