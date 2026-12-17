# E-0553: the variety checker (points 1645-1655). python3 check.py out/*.jsonl : broken lines, rule breaks, what comes too often, and the races.
import json, sys, re, os, collections
here = os.path.dirname(os.path.abspath(__file__)); C = collections.Counter
D = {x['id']: x for x in [json.loads(l) for f in ('deals.jsonl', 'deals-gifts.jsonl') for l in open(f'{here}/{f}')]}; P = {x['id']: x for x in map(json.loads, open(here + '/places.jsonl'))}
SEEN = {'wolfkin': r'\bwolf', 'catfolk': r'\bcat', 'elf': r'\belf|\belven|pointed ears', 'orc': r'\borc|tusk|green skin', 'dragonkin': r'dragon|horn|scale'}
GONE = {13, 21, 25, 26, 27, 28, 29, 30, 33, 35, 39}; E, bad, titles = {}, [], C()
for f in sys.argv[1:]:
    for n, l in enumerate(open(f), 1):
        if not l.strip(): continue
        try: e = json.loads(l)
        except Exception: bad.append(f'{f}:{n} not JSON'); continue
        i = e.get('id')
        if i not in D or i in E: bad.append(f'{i}: no such frame, or twice'); continue
        E[i] = e
T = []  # (id, frame telling, written telling)
for i, e in E.items():
    if len(e.get('tellings', [])) != len(D[i]['tellings']): bad.append(f'{i}: not {len(D[i]["tellings"])} tellings'); continue
    if not e.get('effects') or any(x.get('row') in GONE for x in e['effects']): bad.append(f'{i}: effects {e.get("effects")}')
    for k, (d, t) in enumerate(zip(D[i]['tellings'], e['tellings']), 1):
        T.append((i, d, t)); titles[t['title'].lower()] += 1; w = len(t['text'].split()); s = len(t['scene'].split())
        if not 10 <= w <= 45: bad.append(f'{i}-{k}: text has {w} words')
        if not 45 <= s <= 145: bad.append(f'{i}-{k}: scene has {s} words')
        if 'gives' not in D[i] and re.search(r'\bcaptives?\b', t['text'] + t['scene'], re.I): bad.append(f'{i}-{k}: a captive')
        if re.search(r'\{[AB]\}', t['scene']): bad.append(f'{i}-{k}: a name slot in the scene')
        for r in {p['race'] for p in d['people']} & set(SEEN):
            if not re.search(SEEN[r], t['scene'], re.I): bad.append(f'{i}-{k}: the {r} is not in the scene')
        if d['people'] and len(t.get('faces', [])) < min(2, len(d['people'])): bad.append(f'{i}-{k}: faces missing')
GRIEF = re.compile(r"\b(dead|dying|died|death|graves?|funeral|mourn\w*|grie[fv]\w*|widow\w*|coffins?|tombs?|wept|weep\w*|in tears|late (?:father|mother|husband|wife|brother|sister|friend))\b", re.I)
sad = [(f'{i}', t['title']) for i, _, t in T if GRIEF.search(t['title'] + ' ' + t['text'])]
if len(sad) > max(1, .02 * len(T)): bad.append(f'{len(sad)} stories about death or grief, at most 1 in 50 (point 1663): {sad[:20]}')
bad += [f'title twice: {t}' for t, c in titles.items() if c > 1]
n = len(T); print(len(E), 'events,', n, 'tellings,', len(bad), 'problems'); [print('  ', b) for b in bad[:40]]
def top(name, xs, cap, of=None):
    c = C(xs); of = of or n; over = [(k, v) for k, v in c.most_common() if v > max(2, cap * of)]; print(f'{name}: {len(c)} different; most {c.most_common(4)}', 'TOO OFTEN ' + str(over[:12]) if over else 'ok')
for f, cap in (('place', .02), ('tone', .12), ('kind', .07), ('light', .12), ('frame', .14), ('cast', .4)): top(f, [d[f] for _, d, _ in T], cap)
top('material', [P[d['place']]['material'] for _, d, _ in T], .15)
faces = [f.lower() for *_, t in T for f in t.get('faces', [])]; top('faces', faces, .04, len(faces))
print('smiling faces', round(100 * sum(bool(re.search(r'smil|grin|laugh|happy|joy|delight|beam', f)) for f in faces) / max(1, len(faces))), '%')
for g in ('man', 'woman'):  # every race even, orc women at half (point 1655): flagged when a race is a third off its share and more than 3 people
    c = C(p['race'] for i, d, _ in T for k, p in enumerate(d['people']) if p['gender'] == g and not ('gives' in D[i] and k == 0)); m = sum(c.values()); w = {r: .5 if (g, r) == ('woman', 'orc') else 1 for r in SEEN.keys() | {'northerner', 'westerner', 'easterner', 'southerner'}}
    off = [(r, c[r], round(m * x / sum(w.values()))) for r, x in w.items() if abs(c[r] - m * x / sum(w.values())) > max(3, m * x / sum(w.values()) / 3)]; print('races,', g, dict(c.most_common()), 'OFF ' + str(off) if off else 'ok')
top('effect rows', [x['row'] for e in E.values() for x in e['effects']], .4, len(E)); top('title words', [w for *_, t in T for w in set(re.findall(r"[a-z']{4,}", t['title'].lower()))], .03)
stop = set('that this with from they them their have been were when what into onto over then than only everyone company week while after before until there every other nobody somebody gains gain morale loses lose both'.split())
top('story words', [w for *_, t in T for w in set(re.findall(r"[a-z]{4,}", t['text'].lower())) - stop], .08); top('openings', [' '.join(t['text'].split()[:2]).lower() for *_, t in T], .04)
print('frames changed', sum(bool(t.get('changed')) for *_, t in T), 'of', n)
