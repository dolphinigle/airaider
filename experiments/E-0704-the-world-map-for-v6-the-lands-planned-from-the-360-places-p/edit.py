"""python3 edit.py < changes: 'id > land' moves a place; 'id @ stands' changes where it stands; 'id = line' what is drawn."""
import re, sys
def exp(t):
    o = []
    for q in t.split(): a, *b = q.split('-'); o += range(int(a), int(b[0]) + 1) if b else [int(a)]
    return o
mv, st, lk = {}, {}, {}
for r in sys.stdin:
    m = re.match(r'(\d+) ([>@=]) (.+)', r.strip())
    if m: {'>': mv, '@': st, '=': lk}[m[2]][int(m[1])] = m[3]
o = []
for l in open('areas.py').read().split('\n'):
    c = [x.strip() for x in l.split(' | ')]
    if len(c) == 6 and re.match(r'^[a-z]+$', c[0]): c[5] = ' '.join(map(str, sorted([p for p in exp(c[5]) if p not in mv] + [p for p, k in mv.items() if k == c[0]]))); l = ' | '.join(c)
    o.append(l)
open('areas.py', 'w').write('\n'.join(o)); o = []
for l in open('looks.txt').read().split('\n'):
    c = l.split(' | ')
    if len(c) == 3 and c[0].isdigit(): p = int(c[0]); l = f"{p} | {st.get(p, c[1])} | {lk.get(p, c[2])}"
    o.append(l)
open('looks.txt', 'w').write('\n'.join(o)); print(len(mv), 'moved', len(st), 'stand elsewhere', len(lk), 'drawn anew')
