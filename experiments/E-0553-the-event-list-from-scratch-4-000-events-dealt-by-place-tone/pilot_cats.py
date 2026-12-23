"""Two events at random of every category, with the plans of the first run: python3 pilot_cats.py SEED -> table/art/cats(-in.json, .jsonl), raw/cats.json {category: [ids]}, prompts/aw-*.txt"""
import collections, glob, json, random, sys
import art_lean as A
R = random.Random(int(sys.argv[1])); E = {e['id']: e for e in A.everything()}; P = {}; I = {}
for f in sorted(glob.glob(A.D + 'run/r0??.jsonl')): P.update({r['id']: r for r in A.load(f)}); I.update({e['id']: e for e in json.load(open(f[:-6] + '-in.json'))})
seen = {x.rsplit('-', 1)[0] for f in ('raw/av-ids.txt', 'raw/ap-ids.txt') for x in open(f).read().split()}; C = collections.defaultdict(list)
for i in P:
    ev = i.rsplit('-', 1)[0]
    if ev not in seen: C[E[ev].get('cat') or 'Our fame grows'].append(i)
C = {c: R.sample(C[c], 2) for c in sorted(C, key=lambda c: -len(C[c]))}; ids = [i for v in C.values() for i in v]
json.dump(C, open('raw/cats.json', 'w'), indent=1); A.save('cats', [I[i] for i in ids]); open(A.D + 'cats.jsonl', 'w').write('\n'.join(json.dumps(P[i], ensure_ascii=False) for i in ids) + '\n'); A.prompts('cats', 'aw', ids)
for c, v in C.items(): print(c, '|', ' / '.join(f"{i} {I[i]['title']}" for i in v))
