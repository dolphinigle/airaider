"""E-0462 follow-up (magenta, no effects drawn): Haiku blind (cut.py's Haiku CLI call), images under shuffled ids in raw/noeffects/blind/.
  fx:    every wind-up and attack cell (fx-*.png: the whole keyed cell on grey) of the four outputs, and of last round's WK-1, WK-2,
         XP-1, XP-2 (asked for "a short burst": the positive controls), each read twice: "is any visual effect drawn besides the
         character and its weapon?"
  pink:  edges-nf-*.png of the four outputs and the two hard-keyed positive controls (edges-hard-nf-*), magblind.py's ASK_PINK
  python3 nfblind.py   -> raw/noeffects/blind-key.json, blind-verdicts.json, blind-tally.json"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut  # noqa: E402
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
rng = random.Random(46209)
A = 'art/noeffects'; B = 'raw/noeffects/blind'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
ASK_PINK = open('magblind.py').read().split('ASK_PINK = """')[1].split('"""')[0]
ASK_FX = """The image shows one cut-out game sprite of a character on a plain grey background (the grey is only the background).
Is any visual effect drawn in the image besides the character itself, its clothes and what it holds (its weapon or tool)? Effects include a glow, aura, burst, flash, slash arc or swoosh, motion or speed lines, a trail behind the weapon, sparks, stars, smoke, dust, energy or magic.
Answer with only JSON: {"effect": "yes" or "no", "what": "none" or "<short list of the effects you see>", "note": "<one short sentence>"}"""
SYS = {'fx': 'You inspect game sprites and answer with JSON only.', 'pink': 'You inspect game sprite edges and answer with JSON only.'}
OUTS = ['WN-1', 'WN-2', 'XN-1', 'XN-2']; CTRL = ['mag-WK-1', 'mag-WK-2', 'mag-XP-1', 'mag-XP-2']
items = [(f'fx-{i}-{c}', r) for i in OUTS + CTRL for c in ('windup', 'attack') for r in (0, 1)]; rng.shuffle(items)
pk = [f'edges-nf-{i}' for i in OUTS] + ['edges-hard-nf-WN-1', 'edges-hard-nf-XN-1']; rng.shuffle(pk)
key, jobs = {'fx': {}, 'pink': {}}, []
for n, (f, r) in enumerate(items):
    q = f'f{n:02d}'; key['fx'][q] = f; shutil.copy(f'{A}/{f}.png', f'{B}/{q}.png'); jobs.append((q, f'{B}/{q}.png', ASK_FX, 'fx'))
for n, f in enumerate(pk):
    q = f'p{n:02d}'; key['pink'][q] = f; shutil.copy(f'{A}/{f}.png', f'{B}/{q}.png'); jobs.append((q, f'{B}/{q}.png', ASK_PINK, 'pink'))
json.dump(key, open('raw/noeffects/blind-key.json', 'w'), indent=1)


def run(job):
    q, p, ask, kind = job
    try:
        txt, _ = cut.haiku([(open(p, 'rb').read(), 'image/png')], ask, SYS[kind]); return q, cut.first_json(txt) or {'raw': txt}
    except Exception as e:
        return q, {'error': str(e)[:200]}


with ThreadPoolExecutor(4) as ex: V = dict(ex.map(run, jobs))
json.dump(V, open('raw/noeffects/blind-verdicts.json', 'w'), indent=1)
T = {'fx': {}, 'pink': {}}
for q, f in key['fx'].items(): T['fx'].setdefault(f, []).append({k: V[q].get(k) for k in ('effect', 'what', 'note')})
for q, f in key['pink'].items(): T['pink'][f] = {k: V[q].get(k) for k in ('pink', 'tiles', 'where', 'note')}
json.dump(T, open('raw/noeffects/blind-tally.json', 'w'), indent=1)
for f, v in sorted(T['fx'].items()): print('fx', f, [(x['effect'], x['what']) for x in v])
for f, v in sorted(T['pink'].items()): print('pink', f, v)
