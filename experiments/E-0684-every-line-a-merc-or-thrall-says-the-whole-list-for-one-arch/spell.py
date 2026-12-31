"""Point 4047: the two brainwashed voices are under a spell. Keeps every finished line that fits (raw/b49/<voice>.jsonl), leaves out what an Opus reader named (raw/b49/read.json: people trained, punished or cleaned them) and one plain line at some moments, so that the spell is heard about once in ten: python3 spell.py   then b49.sh"""
import json, random, re, collections, lines as L
from write import RAW, slug
D = RAW / 'b49'; D.mkdir(exist_ok=True); BAD = json.loads((D / 'read.json').read_text()); MAGIC = re.compile(r'\bspell|magic|enchant|dream|asleep|\bwak|curse', re.I); PEOPLE = re.compile(r"\bthey (said|used|told|liked|took|made|kept|never|put|gave)\b|told me|taught|lesson|train", re.I); PLAIN = 260
for v in ('brainwashed', 'thrall: Brainwashed'):
    q = json.loads((L.H / 'final' / f'{slug(v)}.json').read_text()); R = [(f"{k.split('/')[0]}/{s}/{k.split('/', 1)[1]}", t) for k, d in q['lines'].items() for s, x in d.items() for t in x] + [(f'own/{a}/{s}/{m}', t) for a, d in q['own'].items() for s, x in d.items() for m, y in x.items() for t in y]
    keys = set(L.keys(v)); assert {k for k, _ in R} == keys, (v, list({k for k, _ in R} ^ keys)[:4]); bad = {x[3] for x in BAD[slug(v)]}; out = [(k, t) for k, t in R if t in bad]; used = {k for k, _ in out}
    rest = [(k, t) for k, t in R if t not in bad and not MAGIC.search(t) and not k.startswith('curio/')]; random.Random(4047).shuffle(rest); rest.sort(key=lambda x: not PEOPLE.search(x[1])); n = 0
    for k, t in rest:
        if n < PLAIN and k not in used: used.add(k); out.append((k, t)); n += 1
    go = set(out); (D / 'read').mkdir(exist_ok=True); (D / 'read' / f'{slug(v)}.jsonl').write_text(''.join(json.dumps(dict(k=k, t=t, fault=None, why=None), ensure_ascii=False) + '\n' for k, t in R if (k, t) not in go))   # read and accepted long ago
    (D / f'{slug(v)}.jsonl').write_text(''.join(json.dumps(dict(k=k, t=t), ensure_ascii=False) + '\n' for k, t in R if (k, t) not in go)); print(v, len(R), 'lines,', len(go), 'go, of them named by the reader', len(bad), '; moments', len(used))
