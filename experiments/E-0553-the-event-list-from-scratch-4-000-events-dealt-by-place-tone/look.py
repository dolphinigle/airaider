"""Haiku looks at N random pictures of the bulk run, one call a picture: arms and hands person by person, the event. python3 look.py SEED N [STORY ..] -> raw/look/SEED.json and the flagged ones"""
import json, os, random, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from final_pic import final
seed, n = int(sys.argv[1]), int(sys.argv[2]); B = '/mnt/work/airaider-events/'; os.makedirs('raw/look', exist_ok=True); W = os.path.abspath('raw/look')
seen = {i for f in os.listdir(W) if f.endswith('.json') for i in json.load(open(f'{W}/{f}'))}
L = [i for i, v in json.load(open('table/art/drawn.json')).items() if v in ('run', 'men', 'mixed') and i not in seen]; L = random.Random(seed).sample(L, min(n, len(L)))
if sys.argv[3:]: L = sys.argv[3:]  # these stories instead
CHILD = '''Read the picture %s. Is there a child in it, in front or behind? Judge by the body, not by a smooth or pretty anime face, which every grown woman here has: a child is clearly shorter than the grown-ups standing at the same distance, with a large head on a small body, narrow shoulders and no grown-up figure. Somebody who is sitting, kneeling, bending, far away or half hidden is not a child for that reason. Answer first CHILD or NO CHILD, then who and where in at most 25 words.'''  # never ask Haiku for an age (point 2193); tested: 8 of 8 on two pictures with a child, 0 of 20 false alarms
def ask(q): return subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', B], stdin=subprocess.DEVNULL, capture_output=True, text=True, cwd=W, timeout=240).stdout.strip()
def child(i):
    o = ask(CHILD % final(i)); return i, 'no' if re.match(r'\W*NO CHILD', o) else o or 'no answer'
def places():
    try: import event_places as P; return {k: f' It happens at this place, or right beside it: {x["concept"]}' for k, x in P.T.items()}
    except Exception: return {}
PLACE = places()  # the v6 places' looks (D-1103 point 2752)
def look(i):
    t = open(f'{B}prompts/{i}.txt').read(); ev = re.search(r'The event: (.*)', t)[1] + PLACE.get(i.rsplit('-', 1)[0], '')
    q = f'''Read the picture {final(i)}. It illustrates this game event: {ev}
Go through the people in it one by one, first the main ones, then those behind. For each, trace every arm from the shoulder and every hand you can see, and count them; a hand that belongs to nobody counts as a fault too.
A hidden or cropped arm or hand is no fault, and neither is a tail, a low neckline or a bare midriff. Report only what a player would notice as wrong.
Answer with one JSON object only, short: {{"people": [{{"who": "a few words", "arms": 2, "hands": 2, "legs_ok": true}}], "stray_or_extra_limbs": "none, or what and where", "contradicts_the_event": "no, or what in the picture contradicts the event or its place, in one sentence (something merely not shown is no fault)", "text_or_letters": "none, or what", "other_fault": "none, or what"}}'''
    for _ in range(2):
        o = subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', B], stdin=subprocess.DEVNULL, capture_output=True, text=True, cwd=W, timeout=240).stdout
        m = re.search(r'\{.*\}', o, re.S)
        try: return i, json.loads(m[0])
        except Exception: pass
    return i, {'error': o[-200:]}
ONLY = os.environ.get('ONLY') == 'child'  # ONLY=child: the grown-ups check alone
with ThreadPoolExecutor(10) as ex:
    K = ex.map(child, L); R = {i: {} for i in L} if ONLY else dict(ex.map(look, L))
    for i, o in K: R[i]['child'] = o
num = lambda x: int(m[0]) if (m := re.search(r'\d+', str(x))) else 0
json.dump(R, open(f'{W}/{seed}.json', 'w'), indent=1, ensure_ascii=False); bad = 0
for i, r in R.items():
    f = [f'{k}: {r[k]}' for k in ('child', 'stray_or_extra_limbs', 'contradicts_the_event', 'text_or_letters', 'other_fault') if k in r and not re.match(r'(none|no|yes)\W*$', str(r[k]).strip(), re.I)] if 'error' not in r else [r['error']]
    f += [f'{p["who"]}: {p["arms"]} arms {p["hands"]} hands' for p in r.get('people', []) if num(p.get('arms')) > 2 or num(p.get('hands')) > 2 or p.get('legs_ok') is False]
    if f: bad += 1; print(i, '|', ' | '.join(f))
print(len(R), 'looked at,', bad, 'flagged')
