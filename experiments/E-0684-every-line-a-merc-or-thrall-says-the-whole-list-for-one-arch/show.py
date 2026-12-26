"""python3 show.py TAG N SEED [--group a,b] [--voices "a;b"]   N lines at random by code, spread over voices and moments;  --all VOICE GROUP: every line of a group;  --book: the whole tag, to read;  --pairs N SEED: a man's five beside a woman's five, voice and moment picked by code"""
import sys, json, random, collections
import lines as L
from write import RAW, slug, opt
from final import best
def rows(tag): return best({v: [json.loads(l) for l in (RAW / tag / f'{slug(v)}.jsonl').read_text().splitlines()] for v in L.SPEAK if (RAW / tag / f'{slug(v)}.jsonl').exists()})
def spread(tag, n, seed, groups=None, voices=None):  # turn by turn through the voices, a random group, a random moment of it, a random line
    R = {v: r for v, r in rows(tag).items() if not voices or v in voices}; g = random.Random(seed); out = []; used = set(); V = list(R); g.shuffle(V); left = {}
    for i in range(n):
        v = V[i % len(V)]; by = collections.defaultdict(lambda: collections.defaultdict(list))
        for r in R[v]:
            x = r['k'].split('/')[0]
            if (not groups or x in groups) and (v, r['t']) not in used: by[x][r['k']].append(r['t'])
        if not left.get(v): left[v] = list(by); g.shuffle(left[v])
        x = left[v].pop(); k = g.choice(list(by[x])); t = g.choice(by[x][k]); used.add((v, t)); out.append((v, k, t))
    return out
if __name__ == '__main__':
    a = sys.argv
    if '--all' in a:
        i = a.index('--all'); cur = None
        for r in sorted((r for r in rows(a[1])[a[i + 1]] if r['k'].split('/')[0] == a[i + 2]), key=lambda r: L.keys(a[i + 1]).index(r['k'])):
            if r['k'] != cur: cur = r['k']; print('#', cur.split('/', 1)[1])
            print('  ', r['t'])
    elif '--pairs' in a:
        i = a.index('--pairs'); g = random.Random(int(a[i + 2])); R = rows(a[1]); V = [v for v in R if len(L.genders(v)) == 2]
        for v in g.sample(V, min(len(V), int(a[i + 1]))):
            by = collections.defaultdict(lambda: collections.defaultdict(list)); [by[L.base(r['k'])][L.sex(r['k'])].append(r['t']) for r in R[v]]
            k = g.choice(sorted(k for k in by if len(by[k]['man']) == 5 == len(by[k]['woman']))); print(f'\n{v} | {k}'); [print(f'  {x}: ' + ' / '.join(by[k][x])) for x in ('man', 'woman')]
    elif '--book' in a:
        G = opt('--group'); G = G and G.split(',')
        for v, r in rows(a[1]).items():
            r = [x for x in r if not G or x['k'].split('/')[0] in G]
            print(f'\n\n######## {v} ({len(r)} lines)'); by = collections.defaultdict(list); [by[x['k']].append(x['t']) for x in r]
            for k in L.keys(v):
                if k in by: print(f'\n[{k}]' + (' (placeholder)' if k.startswith('curio') else '')); print('\n'.join(by[k]))
    else:
        G = opt('--group'); V = opt('--voices')
        for v, k, t in spread(a[1], int(a[2]), int(a[3]), G and G.split(','), V and V.split(';')): print(f'{v} ({L.sex(k)}) | {L.base(k)} | {t}')
