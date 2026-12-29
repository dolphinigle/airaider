"""Guess who, all sets.  guess.py deal: raw/guess/NN.txt (sets without names, everybody of their families to choose from).  guess.py score: raw/guess/NN-answer.txt against the names"""
import sys, json, random, collections, write, variety as V
O = V.H/'raw/guess'; O.mkdir(parents=True, exist_ok=True); GR = lambda n: {**write.DONE, **write.new()}
def people(n):
    S = write.DONE | write.new(); fam = [f for f in write.G[n] if isinstance(f, str)]; L = [k for k in write.names(n)]
    P = [(k, g) for k in L for g in ('man', 'woman') if (k, g) in S and 'Gagged' not in k]; random.Random('g'+n).shuffle(P); return S, [k for k, d in write.DOC.items() if d['family'] in fam and 'Gagged' not in k], P
def deal():
    for n in write.G:
        S, L, P = people(n); t = 'THE CHARACTERS TO CHOOSE FROM\n'+''.join(f"- {k}: {write.DOC[k]['who']} Talks: {write.DOC[k]['talks']}\n" for k in L)
        for i, w in enumerate(P, 1): t += f'\nPERSON {i}, a {w[1]}\n'+''.join(f"{k}: {' / '.join(x for x, _ in S[w][k])}\n" for k in V.KINDS if k not in V.FIGHT)
        (O/f'{n}.txt').write_text(t); print(n, len(L), 'names', len(P), 'people')
def score():
    a = b = tot = 0
    for n in write.G:
        f = O/f'{n}-answer.txt'
        if not f.exists(): continue
        _, L, P = people(n); A = {}
        for l in f.read_text().splitlines():
            x = l.split(':', 1)
            if len(x) == 2 and x[0].strip().isdigit(): A[int(x[0])] = [y.strip().lower() for y in x[1].split('|')]
        for i, w in enumerate(P, 1):
            g = A.get(i, []); tot += 1; one = g[:1] == [w[0].lower()]; two = w[0].lower() in g[:2]; a += one; b += two
            if not two: print(n, w, '->', g[:2])
    print(f'first pick right {a} of {tot}, among the first two {b}')
if __name__ == '__main__': {'deal': deal, 'score': score}[sys.argv[1]]()
