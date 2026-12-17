# E-0553: the variety checker (points 1645, 1647, 1648). python3 check.py out/*.jsonl : broken lines, rule breaks, and what comes too often.
import json, sys, re, os, collections
here = os.path.dirname(os.path.abspath(__file__)); C = collections.Counter
D = {x['id']: x for x in map(json.loads, open(here + '/deals.jsonl'))}; P = {x['id']: x for x in map(json.loads, open(here + '/places.jsonl'))}
E, bad = [], []
for f in sys.argv[1:]:
    for n, l in enumerate(open(f), 1):
        if l.strip():
            try: E.append(json.loads(l))
            except Exception: bad.append(f'{f}:{n} not JSON')
GONE = {13, 21, 25, 26, 27, 28, 29, 30, 33, 35, 39}; seen, titles = set(), C()
for e in E:
    i = e.get('id'); m = e.get('moment', ''); titles[e.get('title', '').lower()] += 1
    if i not in D: bad.append(f'{i}: no such frame'); continue
    if i in seen: bad.append(f'{i}: twice')
    seen.add(i)
    if not 8 <= len(m.split()) <= 70: bad.append(f'{i}: moment has {len(m.split())} words')
    if not e.get('effects') or any(x.get('row') in GONE for x in e['effects']): bad.append(f'{i}: effects {e.get("effects")}')
    if '{B}' in m and '{B}' not in e.get('cast', ''): bad.append(f'{i}: B not in the cast')
    if re.search(r'\bcaptives?\b', m, re.I): bad.append(f'{i}: a captive')
bad += [f'title twice: {t}' for t, c in titles.items() if c > 1]
n = len(E); print(n, 'events,', len(bad), 'problems'); [print('  ', b) for b in bad[:40]]
def top(name, xs, cap):
    c = C(xs); over = [(k, v) for k, v in c.most_common() if v > max(2, cap * n)]; print(f'{name}: {len(c)} different; most {c.most_common(4)}', 'TOO OFTEN ' + str(over[:12]) if over else 'ok')
top('places', [D[e['id']]['place'] for e in E if e['id'] in D], .02); top('materials', [P[D[e['id']]['place']]['material'] for e in E if e['id'] in D], .2)
top('faces', [f.lower() for e in E for f in e.get('faces', [])], .04); top('tones', [D[e['id']]['tone'] for e in E if e['id'] in D], .12); top('effect rows', [x['row'] for e in E for x in e['effects']], .4)
top('title words', [w for e in E for w in set(re.findall(r"[a-z']{4,}", e['title'].lower()))], .03)
stop = set('that this with from they them their have been were when what into onto over then than only everyone company week while after before until there every other nobody somebody gains gain morale loses lose'.split())
top('story words', [w for e in E for w in set(re.findall(r"[a-z]{4,}", e['moment'].lower())) - stop], .08)
top('openings', [' '.join(e['moment'].split()[:2]).lower() for e in E], .04); print('frames changed', sum(bool(e.get('changed')) for e in E))
