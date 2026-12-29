"""voices.txt -> rows; `python3 voices.py write` puts them into docs/design/archetypes.md (after Talks) and tools/pools/archetypes.json"""
import json, re, sys, pathlib, collections
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]; DOC = json.loads((R/'tools/pools/archetypes.json').read_text())
def full(s, sex):
    if not s: return ''
    a, t = s.split(': ', 1); w = {'e': 'early ', 'l': 'late ', 'm': 'mid-'}.get(a[0], ''); n = {'20': 'twenties', '30': 'thirties', '40': 'forties', '50': 'fifties', '60': 'sixties', '70': 'seventies'}[a[-2:]]
    return f"A {'man in his' if sex == 'm' else 'woman in her'} {w}{n} {t}."
V = collections.OrderedDict()
for l in (H/'voices.txt').read_text().splitlines():
    if l.startswith('#'): continue
    k, m, w = [x.strip() for x in l.split('|')]; V[k] = (full(m, 'm'), full(w, 'w'))
if __name__ == '__main__':
    print('missing', set(DOC)-set(V), 'unknown', set(V)-set(DOC))
    for k, (m, w) in V.items():
        g = DOC[k]['gender']
        if bool(m) != (g != 'woman') or bool(w) != (g != 'man'): print('gender', k, g)
    A = [(k, x) for k, p in V.items() for x in p if x]; c = collections.defaultdict(list)
    for k, x in A: c[x].append(k)
    print(len(A), 'voices; same words twice:', [v for v in c.values() if len(v) > 1]); n = [len(x.split()) for _, x in A]; print('words', min(n), max(n), sum(n)/len(n)); print('accents', sum('accent' in x for _, x in A), collections.Counter(re.search(r'([\w-]+(?: European)?) accent', x)[1] for _, x in A if 'accent' in x)); print(collections.Counter(re.search(r'\w+(?=,? with)', x)[0] for _, x in A))
    if sys.argv[1:] == ['write']:
        p = R/'docs/design/archetypes.md'; out = []; th = False; cur = None
        for l in p.read_text().split('\n'):
            if l.startswith('## '): th = l.startswith('## Thralls'); cur = None
            m = re.match(r'### (.+?)(?: \((.+) only\))?$', l)
            if m: cur = ('thrall: ' if th else '')+m[1]
            if l.startswith('**Voice, '): 
                if out and out[-1] == '': out.pop()
                continue
            out.append(l)
            if l.startswith('**Talks:**') and cur in V: out += ['', '\\\n'.join(f'**Voice, {s}:** {x}' for s, x in zip(('him', 'her'), V[cur]) if x)]
        p.write_text('\n'.join(out))
        for k, (m, w) in V.items(): DOC[k]['voice'] = {s: x for s, x in (('man', m), ('woman', w)) if x}
        (R/'tools/pools/archetypes.json').write_text(json.dumps(DOC, ensure_ascii=False, indent=1))
