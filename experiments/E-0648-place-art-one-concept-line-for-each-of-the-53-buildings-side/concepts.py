"""concepts.txt -> raw/concepts/index.html, the page of the room concepts being written again. Exit 1 on a bad row."""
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
if bad: sys.exit('\n'.join(bad))
e = html.escape
rows = ''.join(f'<section><h2>{e(n)}</h2><p>{e(why)}</p><ol>' + ''.join(
    f'<li class=t{i}><h3>{e(a)}</h3><p>{e(b)}</p></li>' for i, (a, b) in enumerate(ts, 1)) + '</ol></section>'
    for n, st, why, ts in B if st == 'sample')
page = open(f'{here}/concepts.src.html').read().replace('{{ROWS}}', rows)
os.makedirs(f'{here}/raw/concepts', exist_ok=True)
open(f'{here}/raw/concepts/index.html', 'w').write(page)
print(sum(b[1] == 'sample' for b in B), 'sample buildings,', os.path.realpath(f'{here}/raw/concepts/index.html'))
