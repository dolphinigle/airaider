"""B37 against the accepted thrall lines, blind: python3 b37_compare.py   -> raw/b37/compare.json
grade: three lines of one voice at one moment, new and accepted mixed, graded 1-5 on voice, sense, spoken, fresh; who: single lines, the reader names the speaker among all thralls"""
import json, random, re, collections, pathlib
from concurrent.futures import ThreadPoolExecutor
import lines as L
from write import ask, slug, RAW, voice
NEW = ['thrall: Protector', 'thrall: Snitch', 'thrall: Enduring', 'thrall: Still in charge']; g = random.Random(7)
OLD = [v for v in L.SPEAK if L.thrall(v) and v not in NEW]
def rows(p):
    d = collections.defaultdict(list); [d[r['k']].append(r['t']) for r in map(json.loads, p.read_text().splitlines())]; return d
R = {v: rows(RAW / 'b37' / f'{slug(v)}.jsonl') for v in NEW}
for v in OLD:
    f = json.loads((L.H / 'final' / f'{slug(v)}.json').read_text()); d = R[v] = {}
    for k in L.keys(v):
        p = k.split('/', 3 if k.startswith('own/') else 2); d[k] = f['own'][p[1]][p[2]][p[3]] if p[0] == 'own' else f['lines'][f'{p[0]}/{p[2]}'][p[1]]
good = lambda v, k: len(R[v].get(k, [])) >= 3
sets = []
for i in range(80):
    v = NEW[i % 4]; k = g.choice([k for k in R[v] if good(v, k) and L.wants(k) >= 3]); o = g.choice([o for o in OLD if good(o, k)]); sets += [(v, k, g.sample(R[v][k], 3), 1), (o, k, g.sample(R[o][k], 3), 0)]
g.shuffle(sets)
card = lambda v: f"{v[8:]}. Who: {L.VOICES[v]['who']} Talks: {L.VOICES[v]['talks']}"
def grade(part):
    u = '\n\n'.join(f"{i}. SPEAKER: {card(v)}\nMOMENT: {L.base(k).split('/', 1)[1]}: {L.text(k, v)}\n" + '\n'.join('- ' + t for t in ts) for i, (v, k, ts, n) in enumerate(part))
    o, *_ , usd = ask("You are a demanding editor of a finished fantasy game sold on Steam. Lines are shown alone in a speech bubble over a thrall's head (a captive made to work in a fort). For each numbered set of three lines grade 1 to 5 (3 is ordinary, 5 is rare): voice (only this kind of person would say it), sense (understood at once, true at this moment), spoken (a real person says it aloud, not written or clever), fresh (three different, particular thoughts). Answer with JSON lines only: {\"n\": number, \"voice\": , \"sense\": , \"spoken\": , \"fresh\": , \"worst\": \"the weakest line of the three, if one is really weak, else empty\"}", u, 'opus', 'low', True)
    return [(part[int(j['n'])], j) for l in o.splitlines() if l.startswith('{') for j in [json.loads(l)]], usd
one = []
for v in NEW + OLD:
    for k in g.sample([k for k in R[v] if R[v][k] and k[:4] != 'own/'], 24 if v in NEW else 4): one.append((v, k, g.choice(R[v][k])))
g.shuffle(one); allc = '\n'.join(card(v) for v in NEW + OLD)
def who(part):
    o, *_, usd = ask("These are the kinds of thralls in a game:\n" + allc + "\n\nFor each numbered line name the three kinds most likely to say it, likeliest first. JSON lines only: {\"n\": number, \"who\": [\"..\", \"..\", \"..\"]}", '\n'.join(f"{i}. ({L.base(k).split('/', 1)[1]}) {t}" for i, (v, k, t) in enumerate(part)), 'opus', 'low', True)
    return [(part[int(j['n'])], j) for l in o.splitlines() if l.startswith('{') for j in [json.loads(l)]], usd
with ThreadPoolExecutor(12) as ex:
    A = [ex.submit(grade, sets[i:i + 20]) for i in range(0, len(sets), 20)]; B = [ex.submit(who, one[i:i + 50]) for i in range(0, len(one), 50)]; A = [a.result() for a in A]; B = [b.result() for b in B]
G = collections.defaultdict(list); W = collections.defaultdict(list); weak = []
for p, _ in A:
    for (v, k, ts, n), j in p:
        for key in ([v] if n else []) + ['NEW' if n else 'ACCEPTED']: G[key].append(j)
        if n and j['worst']: weak.append((v[8:], L.base(k)[:40], j['worst']))
for p, _ in B:
    for (v, k, t), j in p:
        for key in ([v] if v in NEW else []) + ['NEW' if v in NEW else 'ACCEPTED']: W[key].append((j['who'][0] == v[8:], v[8:] in j['who'], j['who'][0]))
for k, x in G.items(): print(k, len(x), {q: round(sum(j[q] for j in x) / len(x), 2) for q in ('voice', 'sense', 'spoken', 'fresh')}, 'weak', sum(bool(j['worst']) for j in x))
for k, x in W.items(): print(k, len(x), 'first guess right', f"{sum(a for a, *_ in x) / len(x):.0%}", 'in three', f"{sum(b for _, b, _ in x) / len(x):.0%}", collections.Counter(c for a, _, c in x if not a).most_common(4) if k not in ('NEW', 'ACCEPTED') else '')
print(*weak, sep='\n'); print('usd', sum(u for _, u in A + B))
