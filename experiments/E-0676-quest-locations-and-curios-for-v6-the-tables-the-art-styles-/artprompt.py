"""E-0676: the third table. An art concept (art/<location>.py) with the shared lines (final.py) -> prompts/<id>.txt. artprompt.py <location> <short> [room names and curio pairs 'A + B' ..; all if none]
Ids: <short>-r<n> room n of the table; <short>-c<n>-<m> the sheet with curios n and m"""
import sys, re, yaml, runpy, final as F
KIN = {'wolfkin man': 'furry wolfman with a snout and fur all over', 'wolfkin men': 'furry wolfmen with snouts and fur all over', 'wolfkin woman': 'woman with a human face and skin, wolf ears and a wolf tail', 'wolfkin women': 'women with human faces and skin, wolf ears and wolf tails',
       'dragonkin man': 'scaled dragonman with a snout, horns and a tail', 'dragonkin men': 'scaled dragonmen with snouts, horns and tails', 'dragonkin woman': 'woman with a human face and skin, dragon horns and a scaled tail', 'dragonkin women': 'women with human faces and skin, dragon horns and scaled tails'}   # how a people looks (place-art.md pt 2593, art.md "Beastfolk in words")
KIN |= {'fairy man': 'beautiful fairy man with dragonfly wings', 'fairy men': 'beautiful fairy men with dragonfly wings', 'fairy woman': 'beautiful fairy woman with butterfly wings', 'fairy women': 'beautiful fairy women with butterfly wings'}   # enemy-types.md
for a, b in (('merfolk', 'fish scales, fins and gills'), ('sharkfolk', "a shark's grey skin, fins and gills")): KIN |= {f'{a} {n}': f'{n} with {b}, on two legs' for n in ('man', 'men', 'woman', 'women')}
for k in list(KIN):
    if 'wolf' in k: KIN[k.replace('wolfkin', 'catkin')] = KIN[k.replace('wolfkin', 'catfolk')] = KIN[k].replace('wolf', 'cat')
def kin(t): return re.sub(r'\b(?:wolfkin|catkin|catfolk|dragonkin|fairy|merfolk|sharkfolk) (?:man|men|woman|women)\b', lambda m: 'grown ' + KIN[m[0].lower()], t, flags=re.I)
def make(loc, short, want):
    d = yaml.safe_load(open(f'final/{loc}.yaml')); A = runpy.run_path(f'art/{loc}.py'); out = {}; cn = [c['name'] for c in d['curios']]
    for i, r in enumerate(d['rooms'], 1):
        if want and r['name'] not in want: continue
        v = A['R'][r['name']]; v = (v, None) if isinstance(v, str) else v; w, l, sky = kin(v[0]), v[1] or 'soft, even daylight', len(v) > 2   # a third part: the sky belongs to the place and is painted
        out[f'{short}-r{i}'] = F.room(dict(r, words=w + (f' The whole sky, {v[2]}, is painted solid.' if sky else ''), light=l), d)
    for p in [w for w in want if w not in {r['name'] for r in d['rooms']}]:   # 'A + B' on a square sheet; a trap or barrier alone on a wide one
        N = p.split(' + '); Q = []
        for n in N: c = d['curios'][cn.index(n)]; x = A['C'][n]; Q.append(dict(c, kind=x[3] if len(x) > 3 else c['kind'], concept=n + '.', words=dict(noname=1, before=kin(x[0]), after='The same, afterwards. ' + kin(x[1])) | ({'people': '1'} if re.search(r'\b(pirates?|men|man|woman|sailor|lady)\b', x[0]) else {})))
        Q[0]['words']['title'] = 'The thing:'; out[f'{short}-c{cn.index(N[0]) + 1}-{cn.index(N[1]) + 1}' if len(N) > 1 else f'{short}-w{cn.index(N[0]) + 1}'] = F.sheet(Q)
    for k, t in out.items(): open(f'prompts/{k}.txt', 'w').write(t)
    return out
if __name__ == '__main__':
    for k, t in make(sys.argv[1], sys.argv[2], sys.argv[3:]).items(): print(f'=== {k} ({len(t.split())} words)\n{t}\n')
