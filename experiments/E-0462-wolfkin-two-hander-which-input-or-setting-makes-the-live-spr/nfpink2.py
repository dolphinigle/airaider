"""E-0462 follow-up (magenta, no effects drawn): a second blind pink-edge read of the same six crops (new shuffle), since read 1
called XN-2's tile 3 "a faint lavender tint inside, low confidence".  python3 nfpink2.py -> raw/noeffects/pink2-key.json, pink2-verdicts.json"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut  # noqa: E402
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
rng = random.Random(46210); A = 'art/noeffects'; B = 'raw/noeffects/blind-pink2'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
ASK = open('magblind.py').read().split('ASK_PINK = """')[1].split('"""')[0]
pk = [f'edges-nf-{i}' for i in ('WN-1', 'WN-2', 'XN-1', 'XN-2')] + ['edges-hard-nf-WN-1', 'edges-hard-nf-XN-1']; rng.shuffle(pk)
key = {}
for i, e in enumerate(pk): key[f'p{i:02d}'] = e; shutil.copy(f'{A}/{e}.png', f'{B}/p{i:02d}.png')
json.dump(key, open('raw/noeffects/pink2-key.json', 'w'), indent=1)
def run(q):
    txt, _ = cut.haiku([(open(f'{B}/{q}.png', 'rb').read(), 'image/png')], ASK, 'You inspect game sprite edges and answer with JSON only.'); return q, cut.first_json(txt) or {'raw': txt}
with ThreadPoolExecutor(4) as ex: V = dict(ex.map(run, list(key)))
json.dump({key[q]: v for q, v in V.items()}, open('raw/noeffects/pink2-verdicts.json', 'w'), indent=1)
for q in sorted(key, key=lambda q: key[q]): print(key[q], V[q])
