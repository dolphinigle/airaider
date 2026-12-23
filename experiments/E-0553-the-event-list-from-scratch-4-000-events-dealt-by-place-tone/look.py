"""Haiku looks at N random pictures of the bulk run, one call a picture: arms and hands person by person, ages, the event. python3 look.py SEED N [SKIP_FIRST] -> raw/look/SEED.json and the flagged ones"""
import json, os, random, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
seed, n = int(sys.argv[1]), int(sys.argv[2]); B = '/mnt/work/airaider-events/'; os.makedirs('raw/look', exist_ok=True); W = os.path.abspath('raw/look')
seen = {i for f in os.listdir(W) if f.endswith('.json') for i in json.load(open(f'{W}/{f}'))}
L = [i for i, v in json.load(open('table/art/drawn.json')).items() if v == 'run' and i not in seen]; L = random.Random(seed).sample(L, min(n, len(L)))
def look(i):
    t = open(f'{B}prompts/{i}.txt').read(); ev = re.search(r'The event: (.*)', t)[1]
    q = f'''Read the picture {B}pics/{i}.png. It illustrates this game event: {ev}
Go through the people in it one by one, first the main ones, then those behind. For each, trace every arm from the shoulder and every hand you can see, and count them; a hand that belongs to nobody counts as a fault too.
A hidden or cropped arm or hand is no fault, and neither is a tail, a low neckline or a bare midriff. Report only what a player would notice as wrong.
Answer with one JSON object only, short: {{"people": [{{"who": "a few words", "arms": 2, "hands": 2, "legs_ok": true, "looks_age": 30}}], "stray_or_extra_limbs": "none, or what and where", "youngest_age": 30, "youngest_who": "", "contradicts_the_event": "no, or what in one sentence (something merely not shown is no fault)", "nudity": "no, or what", "text_or_letters": "none, or what", "other_fault": "none, or what"}}'''
    for _ in range(2):
        o = subprocess.run(['claude', '-p', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', B], stdin=subprocess.DEVNULL, capture_output=True, text=True, cwd=W, timeout=240).stdout
        m = re.search(r'\{.*\}', o, re.S)
        try: return i, json.loads(m[0])
        except Exception: pass
    return i, {'error': o[-200:]}
with ThreadPoolExecutor(10) as ex: R = dict(ex.map(look, L))
json.dump(R, open(f'{W}/{seed}.json', 'w'), indent=1, ensure_ascii=False); bad = 0
for i, r in R.items():
    f = [f'{k}: {r[k]}' for k in ('stray_or_extra_limbs', 'contradicts_the_event', 'nudity', 'text_or_letters', 'other_fault') if not re.match(r'(none|no|yes)\W*$', str(r.get(k, '')).strip(), re.I)] if 'error' not in r else [r['error']]
    f += [f'{p["who"]}: {p["arms"]} arms {p["hands"]} hands' for p in r.get('people', []) if (p.get('arms') or 0) > 2 or (p.get('hands') or 0) > 2 or p.get('legs_ok') is False]
    if (r.get('youngest_age') or 99) < 20: f.append(f'looks {r["youngest_age"]}: {r.get("youngest_who")}')
    if f: bad += 1; print(i, '|', ' | '.join(f))
print(len(R), 'looked at,', bad, 'flagged')
