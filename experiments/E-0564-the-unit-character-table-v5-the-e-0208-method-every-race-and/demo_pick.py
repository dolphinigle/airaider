"""A random demo sample by code (2026-12-22): one merc from each of the 18 tables, 6 thralls from 6 random tables (3 men, 3 women). Leaves out looks drawn before and large-bulge men (their prompt line is held). Writes demo24.json {table: [ids]}."""
import glob, json, os, random
r = random.Random(20261222); H = os.path.dirname(os.path.abspath(__file__)); S = {}
def pool(t, k):
    dr = {os.path.basename(g)[:-4] for g in glob.glob(f'{H}/tables/{t}/*/prompts*/*.txt')}
    return [x['id'] for f in sorted(glob.glob(f'{H}/tables/{t}/rows/*.json')) for x in json.load(open(f)) if x['kind'] == k and x['id'] not in dr and x.get('bulge') != 'large']
T = sorted(os.path.basename(p) for p in glob.glob(H + '/tables/*-*man') if os.path.isdir(p + '/rows'))
for t in T: S[t] = [r.choice(pool(t, 'merc'))]
for g in ('-man', '-woman'):
    for t in r.sample([t for t in T if t.endswith(g)], 3): S[t].append(r.choice(pool(t, 'thrall')))
json.dump(S, open(H + '/demo24.json', 'w'), indent=1); [print(t, *i) for t, i in S.items()]
