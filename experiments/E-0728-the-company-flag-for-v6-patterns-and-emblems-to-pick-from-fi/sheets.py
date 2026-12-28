"""python3 sheets.py   the 88 emblems of emblems.txt not drawn in the demo, six on a sheet, neighbours in the list on different sheets: art-concepts.json (for the art gate), art-table.json, prompts/e-<n>.txt and sheets.json (which name stands where)"""
import json, re
R = []; g = ''
for l in open('emblems.txt').read().split('\n')[1:]:
    if l.startswith('## '): g = l[3:]
    elif l: n, d = [x.strip() for x in l.split('|')]; R.append((n.rstrip('*'), d, n[-1] == '*', g))
key = lambda n: re.sub(r'[^a-z]+', '-', n.lower()).strip('-')
json.dump([{'id': key(n), 'concept': n+' ('+g+')', 'artConcept': d} for n, d, _, g in R], open('art-concepts.json', 'w'), indent=1)
json.dump({'table': 'art-concepts.json', 'reader': 'A fresh Opus reader, 29 December 2026, read all 100 side by side for look-alikes, unclear words and missing classics; 15 rows changed', 'approved': {'point': 3617, 'words': 'yup looks fine. go ahead'}}, open('art-table.json', 'w'), indent=1)
todo = [(key(n), d) for n, d, done, _ in R if not done]; assert len(todo) == 88
S = [todo[i::15] for i in range(15)]; extra = [(k+'-2', d) for k, d in todo if k in ('medusa', 'goblin')]; i = 0
for s in S:
    if len(s) < 6: s.append(extra.pop())
T = open('prompts/emblems-1.txt').read().split('\n'); k = next(i for i, l in enumerate(T) if l.startswith('Top row:')); low = lambda d: d[0].lower()+d[1:].rstrip('.')
for n, s in enumerate(S, 1):
    t = list(T); t[k] = 'Top row: '+'; '.join(low(d) for _, d in s[:3])+'. Bottom row: '+'; '.join(low(d) for _, d in s[3:])+'.'; open(f'prompts/e-{n}.txt', 'w').write('\n'.join(t))
json.dump({f'e-{n}': [k for k, _ in s] for n, s in enumerate(S, 1)}, open('sheets.json', 'w'), indent=1); print(json.dumps([[k for k, _ in s] for s in S]))
