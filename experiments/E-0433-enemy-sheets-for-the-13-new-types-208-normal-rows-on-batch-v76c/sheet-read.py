"""E-0433: one Haiku read per sheet (handover section 5; E-0431 cut.py Q's eight sheet questions, the idle ruler read being the cutter's),
through server/unitart/cut.py's haiku() and ask_checks(). Answers accumulate in sheet-reads.json (a sheet read once is skipped).
Reported, never re-rolled (point 170).   python3 sheet-read.py [key ...]    READS=n parallel (default 4)"""
import importlib.util, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.join(H, '..', '..', 'v5')
spec = importlib.util.spec_from_file_location('ua', os.path.join(V5, 'server', 'unitart', 'cut.py')); ua = importlib.util.module_from_spec(spec); spec.loader.exec_module(ua)
Q = ("The image is an enemy's sprite sheet for a game, shown on a plain mid-grey background, which is where the image is transparent. It should have three rows of equal height: the top row four narrow cells; the middle and bottom rows two narrow cells and then one wide cell. Answer each with yes or no and one short sentence saying what you see.",
     [('Do the cyan lines only separate the cells (no border around the image, no box around a cell), each running all the way to the image edge or to another cyan line?', 'separators only'),
      ('Are the three rows the same height?', 'rows equal'),
      ("Does every figure stand or lie with its feet or body on its cell's bottom edge, not floating above it?", 'on the ground'),
      ('Does every figure, weapon and prop stay inside its cell, touching no cyan line and no image edge (feet on the bottom edge allowed)? Name the cells that break this.', 'inside its cell'),
      ('Is the background transparent (grey) in every cell, with no painted backdrop and no leftover plain stand-in figure?', 'clean background'),
      ('Is it the same character at the same size in every cell? Name any cell where it is clearly bigger or smaller.', 'one character, one size'),
      ('Is the sheet free of painted effects (bursts, trails, glows, beams) around the figures?', 'no effects'),
      ('Does the bottom-left cell show the character clearly dead (not asleep), and the two wide cells an attack and a second move to the right?', 'dead corpse, two moves')])
OUT = os.path.join(H, 'sheet-reads.json'); res = json.load(open(OUT)) if os.path.exists(OUT) else {}
keys = sys.argv[1:] or sorted(f[:-10] for f in os.listdir(os.path.join(H, 'raw', 'arch')) if f.endswith('-sheet.png') and f[:-10] not in res)
def read(k): return k, ua.ask_checks([(ua.on_grey(Image.open(os.path.join(H, 'raw', 'arch', k + '-sheet.png'))), 'image/png')], Q, False)
with ThreadPoolExecutor(int(os.environ.get('READS', 4))) as ex:
    for k, a in ex.map(read, keys):
        res[k] = a; json.dump(dict(sorted(res.items())), open(OUT, 'w'), indent=1)
        print(k, 'error' if a.get('error') else [x['label'] for x in a.get('no', [])])
from collections import Counter
c = Counter(x['label'] for v in res.values() for x in v.get('no', []))
print('read', len(res), 'sheets; "no" answers:', dict(c), '; list cost $', round(sum(v.get('cli_cost_usd', 0) for v in res.values()), 3))
