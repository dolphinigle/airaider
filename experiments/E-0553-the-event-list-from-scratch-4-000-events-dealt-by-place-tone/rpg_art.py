"""Pictures of the classic RPG events (D-1103 points 4317, 4320), by the steps of rest_art.py. Ids e8204 to e8233, in the order of table/rpg/written.jsonl.
python3 rpg_art.py prompts SET ID..   plan, reader, prompts -> table/art/gentle/SET, raw/gentle/prompts/ID.txt (SET never starts with r and a figure: rest_draw.py would draw it)
python3 rpg_art.py draw SET [LANES]   -> raw/gentle/pics/ID.png"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import rest_art as R
FIRST = 8204; PT = 4320; WORDS = 'pilot 4 images'
EV = [{'id': f'e{FIRST + n}', 'kind': 'drawn', 'cat': 'Classic adventures', 'row': '', 'thing': '', **json.loads(l)} for n, l in enumerate(open('table/rpg/written.jsonl'))]
R.ALL = R.ALL + EV; R.E.update({e['id']: R.free(e) for e in EV})
NOTE = ". A classic of role-playing games, light, warm and a little sexy, safe for work. Our own people are the picture: grown, very attractive adults of popular peoples with hot bodies, seen from head to knee at least. Who is bare-chested or in underclothes is so because the story says it, and everything that must be covered is covered by opaque cloth. Simple poses: every person has their own two arms free of the others'"
old = R.G.rows
def rows(ids):
    out = old(ids)
    for r in out: r['why'] += NOTE
    return out
R.G.rows = rows
def prompts(s, *ids):
    os.makedirs(R.D + s, exist_ok=True); json.dump(list(ids), open(f'{R.D}{s}/ids.json', 'w')); R.A.AP.SEEN.at = s
    if not os.path.exists(f'{R.D}{s}/read.json'): R.G.plan(s, *ids)
    R.G.prompts(s, PT, WORDS)
def draw(s, lanes='4'):
    P, O = os.path.abspath('raw/gentle/prompts'), os.path.abspath('raw/gentle/pics')
    def one(i):
        if os.path.exists(f'{O}/{i}.png'): return
        if subprocess.run(['node', '../../tools/art-gate.mjs', f'{R.D}{s}', i]).returncode: return
        print(subprocess.run(['./draw.sh', i], env={**os.environ, 'P': P, 'O': O}, capture_output=True, text=True).stdout.strip()[:400], flush=True)
    with ThreadPoolExecutor(int(lanes)) as ex: list(ex.map(one, json.load(open(f'{R.D}{s}/ids.json'))))
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
