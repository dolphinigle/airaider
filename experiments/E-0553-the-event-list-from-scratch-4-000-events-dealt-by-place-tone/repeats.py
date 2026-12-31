"""New stories against the whole list and each other: python3 repeats.py table/raids/raids.json raids/ [how many]. The file is a list of events with id and cards; the second word is their `src` prefix in the list, so that they are not compared with themselves. Prints the nearest pairs: read them; over about 0.45 is usually the same idea."""
import collections, json, math, re, sys
R = json.load(open(sys.argv[1])); PRE = sys.argv[2]; TOP = int(sys.argv[3]) if len(sys.argv) > 3 else 26
STOP = set('the a an and of to our in on is are was were they them their it he she his her we us at for with that who had has have not all from by as but so up out be this now one into while then more week mercs men women'.split())
tk = lambda c: {w[:5] for w in re.findall(r'[a-z]+', (c['title'] + ' ' + c['text']).lower()) if w not in STOP and len(w) > 2}
L = [(e['id'], c['v'], c['text'], tk(c)) for l in open('table/final/four.jsonl') for e in [json.loads(l)] if not str(e.get('src', '')).startswith(PRE) for c in e['cards']]
df = collections.Counter(w for x in L for w in x[3]); W = lambda s: sum(math.log(len(L) / (1 + df[w])) ** 2 for w in s); nm = lambda s: math.sqrt(W(s)) or 1
new = [(e['id'], c['v'], c['text'], tk(c)) for e in R for c in e['cards']]; LN = [nm(x[3]) for x in L]; out = []
for i, a in enumerate(new):
    na = nm(a[3]); s, j = max((W(a[3] & x[3]) / na / LN[j], j) for j, x in enumerate(L)); out.append((s, a, L[j])); out += [(W(a[3] & b[3]) / na / nm(b[3]), a, b) for b in new[i + 1:] if b[0] != a[0]]
print(len(new), 'new against', len(L))
for s, a, b in sorted(out, key=lambda x: -x[0])[:TOP]: print(round(s, 2), f'{a[0]}-{a[1]}', a[2], '\n     =', f'{b[0]}-{b[1]}', b[2])
