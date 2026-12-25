"""Reads table.txt and checks it against icons.txt: python3 table.py"""
import os, re, sys, collections, difflib
os.chdir(os.path.dirname(os.path.abspath(__file__))); import count
T = collections.OrderedDict()
for l in open('table.txt'):
    l = l.strip()
    if not l or l[0] == '#': continue
    if l[:3] == '== ': g = T[l[3:]] = collections.OrderedDict(); continue
    n, w = l.split(' | '); assert n not in g, n; g[n] = w
T['Personality and mood'] = collections.OrderedDict(l.strip().split(' | ') for l in open('concepts.txt') if ' | ' in l and l[0] != '#')
if __name__ == '__main__':
    own = {(g, n): w for g, d in T.items() for n, w in d.items() if w[:2] != '= '}; bad = 0
    for G in count.G:
        a = {re.sub(r' \(.*?\)', '', x) for x in G['draw'] + G['opt'] + G['done']}; b = {re.sub(r' \(.*?\)', '', x) for x in T.get(G['name'], {})}
        if a != b: bad = 1; print(G['name'], 'no line:', a - b, 'not on the list:', b - a)
    for g, d in T.items():
        for n, w in d.items():
            if w[:2] == '= ' and tuple(w[2:].split(' / ')) not in own: bad = 1; print('shares nothing:', g, n, w)
    print('lines', sum(map(len, T.values())), 'own', len(own), 'shared', sum(map(len, T.values())) - len(own), 'bad', bad, 'longest', max(len(w.split()) for w in own.values()))
    if '-s' in sys.argv:
        I = [(k, w) for k, w in own.items() if 'tiles' not in k[0]]; st = lambda w: set(re.findall(r'[a-z]+', w)) - set('a an the of with its in on and two one three big small from it round his by out over beside behind up'.split())
        for i, (k, w) in enumerate(I):
            for k2, w2 in I[:i]:
                x, y = st(w), st(w2)
                if len(x & y) / min(len(x), len(y)) >= .6 and len(x & y) > 1: print(k2, w2, '<>', k, w)
