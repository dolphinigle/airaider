"""Does each new row belong to its person? Race word, pronoun, and the words of what they were to become. python3 -B rowcheck.py"""
from rows import *
D = people(); N = done(); RW = {'northerner': 'nordic|slavic|northern', 'westerner': 'europe|roman|western', 'easterner': 'chinese|japanese|korean|eastern', 'southerner': 'desert|indian|island|tribal|mediterranean|southern', 'catkin': 'catkin|cat', 'wolfkin': 'wolf', 'dragonkin': 'dragon', 'elf': 'elf|elven', 'orc': 'orc'}
ST = set('a an the who and her his in of to with is for from by at on he she it that its him never every'.split()); W_ = lambda s: {w for w in re.findall('[a-z]+', s.lower()) if w not in ST}
own = collections.Counter(); flag = []
for i, x in N.items():
    race, g = i.split('/')[0].rsplit('-', 1); t = x['twist'] + ' ' + x['name']; b = []
    others = [r for r, p in RW.items() if r != race and re.search(rf'\b(?:{p})', t.lower())]
    if not re.search(rf'\b(?:{RW[race]})', t.lower()) or others: b.append(f'race words {others or "none"}')
    body = ' '.join(str(x[f]) for f in ('twist', 'clothes')); he, she = len(re.findall(r'\b(?:he|his|him)\b', body.lower())), len(re.findall(r'\b(?:she|her|hers)\b', body.lower()))
    if (g == 'man' and she > he) or (g == 'woman' and he > she): b.append(f'pronouns he {he} she {she}')
    q = {j: len(W_(D[j]['becomes']) & W_(t)) / max(1, len(W_(D[j]['becomes']))) for j in D}; best = max(q, key=q.get)
    if best != i and q[best] > q[i] + .15: b.append(f'reads like {best}')
    if b: flag.append((i, x['name'], b))
print(len(N), 'rows of', len(D), '|', len(flag), 'to look at'); [print(*f) for f in flag]
nm = collections.Counter(x['name'].lower() for x in N.values()); have = collections.Counter(r['name'].lower() for k, r in R.items() if k[1] not in N); print('names twice', [n for n, c in nm.items() if c + have[n] > 1])
