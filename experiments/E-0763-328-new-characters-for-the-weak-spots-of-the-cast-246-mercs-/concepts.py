"""The art concepts (moment, pose, place, faces) of everybody, by the accepted briefs of E-0620; the pilot's four stay.
  python3 -B concepts.py TABLE     -> concepts/TABLE.json {id: line}; goes on where it stopped"""
import sys, os, json, glob, importlib.util, collections as C, re; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-0{n}-*')[0]; J = lambda f: json.load(open(f)); TH = lambda i: i.startswith('thrall-'); os.makedirs(H + '/concepts', exist_ok=True)
def wmod(t, k):
    a = sys.argv; sys.argv = ['x', t, k]; s = importlib.util.spec_from_file_location('w' + k, X(620) + '/write.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = a; return m
def main(t):
    f = f'{H}/concepts/{t}.json'; R = J(f'{H}/rows/{t}.json'); S = J(f) if os.path.exists(f) else {k.split('/')[1]: v for k, v in J(H + '/pilot/splash.json').items() if k.startswith(t + '/')}
    for k in ('merc', 'thrall'):
        ids = [i for i in R if TH(i) == (k == 'thrall') and i not in S]
        if not ids: continue
        m = wmod(t, k); had = m.lines() if t != 'wolfkin-man' else {x['id']: x for g in glob.glob(X(614 if k == 'merc' else 619) + '/batches/*.json') for x in J(g)}
        for a in range(0, len(ids), 8):
            q = [{**R[i], 'body': R[i]['bodyText']} for i in ids[a:a + 8]]; m.R.update({r['id']: r for r in q})
            new = '\n\nThe other new people of this table have these pictures; other ones than theirs:\n' + '\n'.join(f"- {y['plan']} ({y['shape']}). {y['place']}" for y in S.values()) if S else ''
            S |= {x['id']: x for x in m.run(q, m.told(had) + new, f'{t} {k} {a}')}; json.dump({i: S[i] for i in R if i in S}, open(f, 'w'), indent=1, ensure_ascii=False)
    print(t, len(S), 'of', len(R), dict(C.Counter(x['kind'] for x in S.values())), flush=True)
if __name__ == '__main__': main(sys.argv[1])
