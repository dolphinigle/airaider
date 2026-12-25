"""E-0658: rows with three or more points failed or made up are read once more; the better answer stays, the other goes to FX/raw/<sheet>-<row>@worse.json
  python3 -B mend.py"""
from fxlib import *; import read as R
from concurrent.futures import ThreadPoolExecutor
def bad(D, g): return sum(v in ('failed', 'fallback') for n in g if n in D['frames'] for v in D['frames'][n]['how'].values()) + 2 * sum(not i['ok'] for n in g if n in D['frames'] for i in D['frames'][n]['items']) + 20 * sum(n not in D['frames'] for n in g)
D = json.load(open(FX + '/points.json')); J = [(u, k, bad(d, g)) for u, d in D.items() for k, g in enumerate(R.G) if bad(d, g) >= 3]; print(len(J), 'rows', flush=True)
def one(j):
    u, k, was = j; fr = R.load(u)[0]; R.ask(u, k, fr, '@3'); f, h = f'{R.RAW}/{u}-{k}.json', f'{R.RAW}/{u}-{k}@3.json'
    if not os.path.exists(h): return j, None
    os.replace(f, f[:-5] + '@worse.json'); os.replace(h, f); now = bad(R.build(u), R.G[k])
    if now >= was: os.replace(f, h); os.replace(f[:-5] + '@worse.json', f); os.replace(h, f[:-5] + '@worse.json'); R.build(u)
    return j, now
with ThreadPoolExecutor(3) as X: O = list(X.map(one, J))
print('better', sum(n is not None and n < j[2] for j, n in O), 'as bad', sum(n is not None and n >= j[2] for j, n in O), 'bad points before', sum(j[2] for j, _ in O), 'after', sum(min(j[2], n if n is not None else 999) for j, n in O))
