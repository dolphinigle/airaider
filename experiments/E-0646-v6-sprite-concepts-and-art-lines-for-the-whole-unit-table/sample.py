"""Random people to read in full. python3 -B sample.py concept|art SEED N"""
import sys, random, glob, json, table as T
w, seed, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); X = [x for f in glob.glob(f'{T.HERE}/{w}/*/*.json') for x in json.load(open(f))]; K = T.concepts(); print(len(X), w)
for x in random.Random(seed).sample(X, n):
    a = T.get(x['id'])[0]; y = K[x['id']] if w == 'concept' else x; print(f"\n{x['id']} | {a['twist']} | {T.job(a)[:70]}"); print('  ' + ('\n  ' if w == 'art' else ' / ').join(f'{k}: {y[k]}' for k in (T.C if w == 'concept' else T.F)))
