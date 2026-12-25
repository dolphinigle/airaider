"""concepts.txt + picture.txt (the picture table) + prompt-sample.txt -> raw/concepts/index.html, the page of the room concepts being written again. Exit 1 on a bad row."""
import html, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
B = []
for l in open(f'{here}/concepts.txt'):
    l = l.strip()
    if not l or l[0] == '#': continue
    p = [x.strip() for x in l.lstrip('= ').split('|')]
    if l[0] == '=': B.append((*p, []))
    else: B[-1][3].append(p)
names = {}
for l in open(f'{here}/tiers.txt'):
    if l.startswith('= '): cur = names.setdefault(l[2:].split('>')[0].strip(), [])
    elif m := re.match(r'([1-6]) (.+?) \|', l): cur.append(m[2])
bad = [f'{b[0]}: names differ from tiers.txt' for b in B if [t[0] for t in b[3]] != names.get(b[0], [])[:4]]
bad += [f'{t[0]}: {len(t[1].split())} words' for b in B for t in b[3] if not 10 <= len(t[1].split()) <= 26]
P, F = {}, {}
for l in open(f'{here}/picture.txt'):
    l = l.strip()
    if not l or l[0] == '#': continue
    p = [x.strip() for x in l.lstrip('= ').split('|')]
    if l[0] == '=': b = p[0]; F[b] = p[1:]
    else: P[b, p[0]] = p[1:]
S = [(b[0], t[0]) for b in B if b[1] == 'sample' for t in b[3]]
bad += [f'{k}: no picture row' for k in S if len(P.get(k, [])) != 3] + [f'{k}: row without a concept' for k in P if k not in S]
bad += [f'{k}: {n} props' for k, v in P.items() if (n := len(v[2].split(','))) != 6]
if bad: sys.exit('\n'.join(bad))
e = html.escape
rows = ''.join(f'<section><h2>{e(n)}</h2><p>{e(why)} <b>In the background:</b> {e(F[n][0])}. <b>In front of people:</b> {e(F[n][1])}.</p><ol>' + ''.join(
    f'<li class=t{i}><h3>{e(a)}</h3><p class=c>{e(b)}</p>' + ''.join(f'<h4>{h}</h4><p>{e(x)}</p>' for h, x in zip(('Where each person stands', 'Mood and light', 'Extra props (only some of them)'), P[n, a])) + '</li>' for i, (a, b) in enumerate(ts, 1)) + '</ol></section>'
    for n, st, why, ts in B if st == 'sample')
page = open(f'{here}/concepts.src.html').read().replace('{{ROWS}}', rows)
for k, x in zip(('{{AI}}', '{{FIXED}}'), open(f'{here}/prompt-sample.txt').read().split('---')): page = page.replace(k, ''.join(f'<p>{e(q)}</p>' for q in x.strip().split('\n\n')))
os.makedirs(f'{here}/raw/concepts', exist_ok=True)
open(f'{here}/raw/concepts/index.html', 'w').write(page)
print(sum(b[1] == 'sample' for b in B), 'sample buildings,', os.path.realpath(f'{here}/raw/concepts/index.html'))
