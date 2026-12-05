"""E-0462 follow-up (magenta): the pink-edge read again after the pale-spill despill was added to key_magenta2.py (round 1, in
blind-verdicts.json, saw a pale pink rim on the attack's glow that is_mag's saturation floor missed). Same question (magblind.py
ASK_PINK), same crops rebuilt by magart.py, new shuffle, the three hard-key positive controls again.
  python3 magpink.py [round]   -> raw/magenta/blind-pink<round>/, pink<round>-key.json, pink<round>-verdicts.json
  round 2: after the pale-spill despill; round 3: after the glow un-mix (step 3b)"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut  # noqa: E402
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
ASK = open('magblind.py').read().split('ASK_PINK = """')[1].split('"""')[0]
SYS = 'You inspect game sprite edges and answer with JSON only.'
rng = random.Random(46208 + int(sys.argv[1]) if len(sys.argv) > 1 else 46208); A = 'art/magenta'; R = sys.argv[1] if len(sys.argv) > 1 else '2'
B = f'raw/magenta/blind-pink{R}'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
ids = ['WK-1', 'WK-2', 'WM-1', 'WM-2', 'WP-1', 'WP-2', 'XM-1', 'XM-2', 'XP-1', 'XP-2', 'PH-1', 'm17-A1', 'm17-A2', 'm17-D1']
pk = [f'edges-mag-{i}' for i in ids] + ['edges-hard-WK-1', 'edges-hard-WM-1', 'edges-hard-XP-1']; rng.shuffle(pk)
key = {}
for i, e in enumerate(pk): key[f'p{i:02d}'] = e; shutil.copy(f'{A}/{e}.png', f'{B}/p{i:02d}.png')
json.dump(key, open(f'raw/magenta/pink{R}-key.json', 'w'), indent=1)
def run(q):
    txt, _ = cut.haiku([(open(f'{B}/{q}.png', 'rb').read(), 'image/png')], ASK, SYS); return q, cut.first_json(txt) or {'raw': txt}
with ThreadPoolExecutor(4) as ex: V = dict(ex.map(run, list(key)))
json.dump({key[q]: v for q, v in V.items()}, open(f'raw/magenta/pink{R}-verdicts.json', 'w'), indent=1)
for q in sorted(key, key=lambda q: key[q]): print(key[q], V[q])
