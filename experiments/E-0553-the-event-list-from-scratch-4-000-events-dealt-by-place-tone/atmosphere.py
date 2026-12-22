# Tag each written event with one atmosphere (Opus low), then count by star. Usage: python3 atmosphere.py RUN [STARS]   e.g. full 2345 / slice 1
import json, glob, sys, os, re, collections as C
from concurrent.futures import ThreadPoolExecutor
from llm import ask
here = os.path.dirname(os.path.abspath(__file__)); run, stars = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else '12345'
KINDS = {'cosy': 'warm and homely: rest, food, kindness, friendship', 'funny': 'comic or wry: mishaps, teasing, silly habits', 'lively': 'high spirits: songs, games, contests, feasts, crowds', 'calm': 'quiet or wistful: a view, a memory, homesickness, an hour alone',
         'proud': 'success and honour: good work, a win, a reward, glory', 'romance': 'love, flirting, jealousy, weddings', 'sad': 'loss, quarrels, hurt feelings, regret', 'tense': 'danger, fights, theft, threats, storms, urgent trouble',
         'dark': 'cruelty, fear, punishment, grim hardship', 'wonder': 'magic, omens, the strange or uncanny'}
SYS = 'You sort the events of a fantasy mercenary-company game by atmosphere: what a player feels reading the event. Choose the ONE that fits its cards best:\n' + '\n'.join(f'- {k}: {v}' for k, v in KINDS.items()) + '\nAnswer one line an event and nothing else: id atmosphere'
E = [e for f in sorted(glob.glob(f'{here}/table/{run}/*.jsonl')) for l in open(f) if l.strip() for e in [json.loads(l)] if str(e['star']) in stars]
def one(part):
    txt = '\n'.join(f'{e["id"]} | {e["side"]} | {e["general"]} | cards: ' + '; '.join(v['incident'] for v in e['variations']) for e in part)
    a = ask(SYS, txt, 'low')[0]
    return dict(re.findall(r'^\W*([a-z]+-\d+)\W+(' + '|'.join(KINDS) + r')\b', a, re.M))
parts = [E[i:i + 90] for i in range(0, len(E), 90)]; T = {}
with ThreadPoolExecutor(6) as x:
    for r in x.map(one, parts): T.update(r)
json.dump(T, open(f'{here}/table/{run}/atmosphere.json', 'w'), indent=0)
print('tagged', len(T), 'of', len(E))
for s in stars:
    c = C.Counter(T[e['id']] for e in E if str(e['star']) == s and e['id'] in T); n = sum(c.values()) or 1
    print(s, n, {k: round(100 * c[k] / n) for k in KINDS})
print('casts', {s: dict(C.Counter(e['cast'] for e in E if str(e['star']) == s)) for s in stars}); print('triggers', {s: dict(sorted(C.Counter(len(e['triggers']) for e in E if str(e['star']) == s).items())) for s in stars})
