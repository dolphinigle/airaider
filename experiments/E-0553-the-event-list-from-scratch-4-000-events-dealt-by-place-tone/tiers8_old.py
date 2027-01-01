"""Which older pictures, set aside, still show the accepted room (Haiku; D-1103 point 3400: reuse what we have). -> table/tiers8/old.json"""
import glob, json, os, subprocess, re, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import tiers4 as T
W = tempfile.mkdtemp(); B = '/mnt/work/airaider-events/taken-out/'; A = json.load(open('table/tiers/all.json')); O = {e['id']: e for e in T.rd(T.OUT)}; used = {r['card']: r['v'] for L in A.values() for r in L if r.get('card')}; J = []
for f in sorted(glob.glob(B + '*.webp')):
    c = os.path.basename(f)[:-5]; b, j = c.split('-')
    if 't' in b or used.get(c) == 3 or O.get(b, {}).get('row') != T.S.STEP: continue
    J.append((c, O[b]['cards'][int(j) - 1]))
def one(j):
    c, r = j; p = f'{W}/{c}.jpg'; Image.open(f'{B}{c}.webp').convert('RGB').save(p)
    q = f'''Look at the picture {p}. It was drawn for this story: "{r['title']}: {r['text']}" The room or place was designed anew later, and should be: "{T.ROOM[r['to']]}" Does the picture still pass for that place: the same kind of space, the same wall colour where walls are seen, nothing large that contradicts it? If the story plays somewhere else than in this room, say elsewhere. One JSON line only: {{"place":"what the picture shows, under 25 words","passes":0-10,"elsewhere":true or false,"men":n,"women":n,"why":"under 15 words"}}'''
    o = subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', W], stdin=subprocess.DEVNULL, capture_output=True, text=True).stdout; m = re.search(r'\{.*\}', o, re.S)
    try: return dict(card=c, to=r['to'], v=used.get(c), title=r['title'], **json.loads(m[0]))
    except Exception: return dict(card=c, to=r['to'], title=r['title'], error=o[:200])
with ThreadPoolExecutor(3) as ex: X = list(ex.map(one, J))
json.dump(X, open('table/tiers8/old.json', 'w'), ensure_ascii=False, indent=1); [print(x) for x in X]
