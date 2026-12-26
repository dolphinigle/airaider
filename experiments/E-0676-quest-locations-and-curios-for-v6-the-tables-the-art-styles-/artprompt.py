"""E-0676: the third table. An art concept (art/<location>.py) with the shared lines (final.py) -> prompts/<id>.txt. artprompt.py <location> <short> [room names and curio pairs 'A + B' ..; all if none]
Ids: <short>-r<n> room n of the table; <short>-c<n>-<m> the sheet with curios n and m"""
import sys, re, yaml, runpy, final as F
KIN = [(r'\b(a|an)? ?((?:\w+ )?)dragonkin woman', r'a \2grown woman with a human face and skin, dragon horns and a scaled tail'), (r'\b(a|an) ((?:\w+ )?)dragonkin man', r'a \2grown scaled dragonman with a snout, horns and a tail'),   # how a people looks (place-art.md pt 2593, art.md "Beastfolk in words")
       (r'\b(a|an) ((?:\w+ )?)(wolfkin|catkin|catfolk) woman', lambda m: f'a {m[2]}grown woman with a human face and skin, {"wolf" if m[3] == "wolfkin" else "cat"} ears and a tail'), (r'\b(a|an) ((?:\w+ )?)(wolfkin|catkin|catfolk) man', lambda m: f'a {m[2]}grown furry {"wolfman" if m[3] == "wolfkin" else "catman"}, fur all over, with a snout')]
def kin(t):
    for a, b in KIN: t = re.sub(a, b, t, flags=re.I)
    return t[:1].upper() + t[1:]
def make(loc, short, want):
    d = yaml.safe_load(open(f'final/{loc}.yaml')); A = runpy.run_path(f'art/{loc}.py'); out = {}; cn = [c['name'] for c in d['curios']]
    for i, r in enumerate(d['rooms'], 1):
        if want and r['name'] not in want: continue
        v = A['R'][r['name']]; w, l = (v, 'soft, even daylight') if isinstance(v, str) else v; out[f'{short}-r{i}'] = F.room(dict(r, words=w, light=l), d)
    for p in [w for w in want if ' + ' in w]:
        a, b = p.split(' + '); Q = []
        for n in (a, b): c = d['curios'][cn.index(n)]; x = A['C'][n]; Q.append(dict(c, concept=n + '.', words=dict(before=kin(x[0]), after='The same, afterwards. ' + kin(x[1])) | ({'people': '1'} if re.search(r'\b(pirates?|men|man|woman|sailor|lady)\b', x[0]) else {})))
        out[f'{short}-c{cn.index(a) + 1}-{cn.index(b) + 1}'] = F.sheet(Q)
    for k, t in out.items(): open(f'prompts/{k}.txt', 'w').write(t)
    return out
if __name__ == '__main__':
    for k, t in make(sys.argv[1], sys.argv[2], sys.argv[3:]).items(): print(f'=== {k} ({len(t.split())} words)\n{t}\n')
