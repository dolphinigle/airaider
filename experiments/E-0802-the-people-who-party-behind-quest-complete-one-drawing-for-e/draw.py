"""draw.py [--sheets 1,2]: draws party.json, six a sheet, into raw/pics/NNN.png on the Codex subscription, 4 at a time; skips what exists; exit 3 when Codex refuses for quota.
A sheet mixes races and genders, so that six different people stand on it. Order fixed by the table, so sheet numbers hold."""
import json, pathlib, re, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
here = pathlib.Path(__file__).resolve().parent; old = next(here.parent.glob('E-0791*')); T = json.load(open(here / 'party.json'))
def order():
    by = {}
    for t in T: by.setdefault((t['people'], t['gender']), []).append(t['id'])
    keys = sorted(by, key=lambda k: (k[1], k[0])); keys = [keys[i // 2 + (i % 2) * 9] for i in range(18)]; out = []
    for n in range(max(map(len, by.values()))): out += [by[k][(n + 7 * i) % len(by[k])] for i, k in enumerate(keys) if n < len(by[k])]
    return out
IDS = order(); assert sorted(IDS) == sorted(t['id'] for t in T); SHEETS = {f'{i // 6 + 1:03}': IDS[i:i + 6] for i in range(0, len(IDS), 6)}
PLACE = {f'{s}-{n}': k for s, v in SHEETS.items() for n, k in enumerate(v, 1)}; FIX = json.loads((here / 'fix.json').read_text()) if (here / 'fix.json').exists() else {}  # people drawn a second time: sheet F01 ... -> their first places
SHEETS |= {s: [PLACE[p] for p in v] for s, v in FIX.items()}
ROW = {t['id']: t for t in T}; stop = threading.Event(); REF = 'raw/ref.png'  # the accepted sheet E-0791 party-2-m without its earrings (point 4521)
HEAD = '''A sheet of {n} separate paper cut-outs for a finished medieval fantasy mercenary company game, in exactly the colour woodcut art of the attached sheet: bold carved dark brown outlines, flat ochre, brick red, muted blue, green and cream. They are {n} mercenaries of the same company at the same victory party, each an adult, attractive, seen from the front from the head down to the thighs, as large as those on the attached sheet. All of them are new people:

{who}

Two rows of three, in that order, evenly spaced, all the same scale, with wide empty space between them, also between the upper row and the heads of the lower row: no piece touches another or the edge. Each piece is cut out of paper closely along its outline with a thin cream paper border, each person with two arms and everything held whole; only elves and orcs have pointed ears, human people have small round human ears; nobody wears earrings, every ear is bare; the bottom of each is one straight cut across the thighs; only someone who stands on their hands or shows a foot is drawn whole, smaller. Everything outside the borders is one flat, even, pure magenta, #FF00FF, edge to edge, also in every gap that shows through a piece: no glow, no shadow, no loose paper on it. Nothing in the pieces is pink or purple; lightning is yellow. No words.
'''
def draw(s):
    if stop.is_set() or (here / f'raw/pics/{s}.png').exists(): return
    g = subprocess.run(['node', str(here.parent.parent / 'tools/art-gate.mjs'), str(here), s], capture_output=True, text=True)
    if g.returncode: print(g.stderr.strip(), flush=True); stop.set(); return
    subprocess.run(['nice', '-n', '19', 'bash', str(here / 'draw.sh'), s, REF], capture_output=True, text=True); ok = (here / f'raw/pics/{s}.png').exists(); print(s, 'ok' if ok else 'missing', flush=True)
    if not ok and re.search(r'usage limit|hit your limit|rate limit|quota|too many requests|\b429\b', ''.join(f.read_text(errors='replace')[-3000:] for f in (here / 'raw/logs').glob(f'{s}.*')), re.I): print('QUOTA: Codex refuses, the run stops', flush=True); stop.set()
if __name__ == '__main__':
    (here / 'prompts').mkdir(exist_ok=True); todo = sys.argv[2].split(',') if '--sheets' in sys.argv else list(SHEETS)
    human = {'northerner', 'westerner', 'easterner', 'southerner'}
    for s, ids in SHEETS.items(): (here / f'prompts/{s}.txt').write_text(HEAD.format(n='six', who='\n'.join(f"{n}. {ROW[i]['artConcept']}{' A human with round ears.' if ROW[i]['people'] in human else ''}" for n, i in enumerate(ids, 1))))
    if '--prompts' in sys.argv: sys.exit()
    with ThreadPoolExecutor(4) as pool: list(pool.map(draw, todo))
    left = [s for s in todo if not (here / f'raw/pics/{s}.png').exists()]; print('END left', len(left), left[:20], flush=True); sys.exit(3 if stop.is_set() else 1 if left else 0)
