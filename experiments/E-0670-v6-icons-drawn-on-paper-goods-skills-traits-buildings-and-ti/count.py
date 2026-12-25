"""Counts icons.txt and checks it against v5's names: python3 count.py [--json]"""
import re, sys, json, os, collections
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G = []
for l in open('icons.txt'):
    l = l.strip()
    if l.startswith('== '): n, s, w = [x.strip() for x in l[3:].split('|')]; G.append(dict(name=n, set=s, where=w, draw=[], opt=[], done=[], same=[], code=[], have=[])); continue
    if not l or not G: continue
    g = G[-1]
    if l[:5] in ('# NOT', '# WOR', '# REL', '# LAT'): continue
    if l[0] in '~#*' and l[1] == ' ': g[{'~': 'same', '#': 'code', '*': 'have'}[l[0]]].append(l[2:]); continue
    o = l[:2] == '? '; l = l[2:] if o else l
    if g['set'] == 'tiles':
        b, r = l.split(': ', 1); it = [f'{b}: {x}' for x in r.split(', ')]
    else: it = [re.sub(r' \(.*?\)', '', x) for x in l.split('; ')]
    for x in it: g['done' if x[-1] == '*' else 'opt' if o else 'draw'].append(x.rstrip('*'))
if __name__ == '__main__':
    if '--json' in sys.argv: print(json.dumps(G)); sys.exit()
    T = collections.Counter()
    for g in G:
        T[g['set']] += len(g['draw']); T[g['set'] + ' maybe'] += len(g['opt']); T[g['set'] + ' done'] += len(g['done'])
        print(f"{g['set'][:9]:10}{g['name']:36}{len(g['draw']):4}{len(g['opt']) or '':>5}{len(g['done']) or '':>4}")
        d = [k for k, v in collections.Counter(g['draw'] + g['opt'] + g['done']).items() if v > 1]
        if d: print('   TWICE', d)
    print(dict(T)); a = sum(T[k] for k in ('things', 'interface', 'tiles')); m = sum(v for k, v in T.items() if 'maybe' in k)
    for n, t in (('needed', a), ('with the maybes', a + m)): s = -(-t // 4); print(n, t, 'sheets', s, f'1024: ${s*.054*1.1:.0f}  2048: ${s*.108*1.1:.0f} with a tenth redrawn')
    allr = {x for g in G for x in g['draw'] + g['opt'] + g['done']}; low = {x.lower() for x in allr}
    L = json.load(open('../../v5/src/engine/data/ledger.json')); gd = {x['name'] for x in L['goods']}
    print('goods missing', gd - low, 'extra', {x.lower() for g in G if g['name'] == 'Goods' for x in g['draw']} - gd)
    tl = {f"{s['building']}: {x['name']}".lower() for x in L['goods'] for s in x['sources']}; mine = {x.lower() for g in G if g['name'] == 'Goods tiles' for x in g['draw'] + g['done']}; print('tiles missing', tl - mine, 'extra', mine - tl)
    tr = {re.sub(r'^\w+?-', '', f[:-4]).replace('-', ' ') for f in os.listdir('../../v5/public/img/traits')}; n = {x.lower().replace('-', ' ').replace(',', '') for x in low}; print('traits missing', tr - n)
    nm = collections.defaultdict(list)
    for g in G:
        if g['set'] != 'tiles':
            for x in g['draw'] + g['opt']: nm[x.lower()].append(g['name'])
    print('same name in two groups:', {k: v for k, v in nm.items() if len(v) > 1})
