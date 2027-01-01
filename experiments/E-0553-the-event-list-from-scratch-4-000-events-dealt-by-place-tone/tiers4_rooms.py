"""Do the tier-ups' mixed pictures that stand show the accepted room? Haiku, one call a picture: python3 tiers4_rooms.py -> table/tiers/rooms.jsonl (kept answers are skipped)"""
import json, os, re, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import tiers4 as T, tiers4_rest as R
A = json.load(open('table/tiers/all.json')); D = json.load(open('table/art/drawn.json')); DEMO = ['n0266-4', 'n0010-3', 'n0241-4', 'n0250-4', 'n0022-3']; F = 'table/tiers/rooms.jsonl'; have = {r['id'] for r in T.rd(F)} if os.path.exists(F) else set(); W = tempfile.mkdtemp()
J = [(i, next(r for r in L if r['v'] == 3 and r.get('card') in D and not r.get('mended'))) for i, L in A.items() if i not in DEMO and any(r['v'] == 3 and r.get('card') in D and not r.get('mended') for r in L)]
def one(j):
    i, r = j; p = f'{W}/{i}.jpg'; Image.open(f"/mnt/work/airaider-events/pics/{r['card']}.webp").convert('RGB').resize((1152, 768)).save(p)
    q = f'''Read the picture {p}. It belongs to this story: "{r['text']}"
The room of that story looks like this in the game: {R.CARD[i].split('Now it has: ')[1]}
Does the picture show that room, or a corner of it? Small things may be missing or stand elsewhere. "clash" is how surely a player who knows the room would say "that is another room": 0 none, 10 surely (other walls and colours, indoors instead of outdoors, its big thing replaced by another). If the moment happens elsewhere (at supper, in the yard), clash is 0. Answer with one JSON line only: {{"seen":"the walls' colour and the big things you see, under 20 words","clash":0-10,"why":"under 15 words"}}'''
    for _ in range(3):
        o = subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', W], stdin=subprocess.DEVNULL, capture_output=True, text=True).stdout; m = re.search(r'\{.*\}', o, re.S)
        try: a = json.loads(m[0]); break
        except Exception: a = None
    if a: open(F, 'a').write(json.dumps(dict(id=i, card=r['card'], **a), ensure_ascii=False) + '\n')
    else: print('no answer', i)
with ThreadPoolExecutor(5) as ex: list(ex.map(one, [j for j in J if j[0] not in have]))
X = sorted(T.rd(F), key=lambda r: -float(r['clash'])); print(len(X), 'of', len(J)); [print(r['id'], r['card'], r['clash'], '|', r['seen'], '|', r['why']) for r in X if float(r['clash']) >= 4]
