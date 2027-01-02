"""treasures_draw.py [sheet ...]: draws treasures-all.json, two places (four treasures) a sheet, into raw/pics/treasures/NNN.png on the Codex subscription, 4 at a time.
Skips what exists, so it goes on where it stopped; ends with exit 3 when Codex refuses for quota, 1 when sheets are missing. The six trial places keep their accepted pictures (E-0791 own-a..c).
As a unit: systemd-run --user --unit=airaider-treasures --collect -p Nice=19 -p IOSchedulingClass=idle --setenv=PATH="$PATH" --working-directory="$PWD" bash -c 'python3 -u treasures_draw.py >> raw/treasures.log 2>&1' """
import glob, json, os, pathlib, re, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
here = pathlib.Path(__file__).resolve().parent; old = next(here.parent.glob('E-0791*'))
TRIAL = {'own-a': ('the-crypt', 'the-pirate-cove'), 'own-b': ('the-frozen-fjord', 'the-robbers-woods'), 'own-c': ('the-wizards-tower', 'the-empty-abbey')}
T = json.load(open(here / 'treasures-all.json')); rest = [k for k in T if not any(k in v for v in TRIAL.values())]
SHEETS = {f'{i // 2 + 1:03}': tuple(rest[i:i + 2]) for i in range(0, len(rest), 2)}
# drawn again one by one, four a sheet: their first picture was wrong (numerals, a whole knight, a chest for a trapdoor, no whale)
FIX = {'fix-1': ('the-dried-up-sea-1', 'the-melted-city-2', 'the-outlaw-ruins-2', 'the-webbed-forest-1'),
       'fix-2': ('the-outlaw-ruins-2', 'the-great-whirlpool-2', 'the-iceberg-sea-2', 'the-treetop-village-1')}
def names(s): return list(FIX[s]) if s in FIX else [f'{k}-{i}' for k in {**SHEETS, **TRIAL}[s] for i in (1, 2)]
REF = f'../{old.name}/raw/pics/hoard-a.png'; stop = threading.Event()
def head():
    src = (old / 'treasures.py').read_text()
    t = src[src.index("HEAD = '''") + 10:src.index("'''\nfor key")].replace('as the treasure chest and loot sack of the attached pictures', 'as the treasures in the attached picture, but these are other treasures')
    return t.replace('{rows}, in that order', 'They are loot carried home from a quest: the gold, silver and gems in them stand out bright and rich, seen from far off.\n\n{rows}, in that order')
def draw(s):
    png = here / f'raw/pics/treasures/{s}.png'
    if stop.is_set() or png.exists(): return
    out = subprocess.run(['nice', '-n', '19', 'bash', str(here / 'draw.sh'), f'treasures/{s}', REF], capture_output=True, text=True).stdout.strip(); print(out[-600:], flush=True)
    if png.exists():  # Codex keeps a second copy of each picture: take it away
        data = png.read_bytes(); new = png.stat().st_mtime - 1200
        for f in glob.glob(str(pathlib.Path.home() / '.codex/generated_images/*/*.png')):
            try:
                if os.path.getsize(f) == len(data) and os.path.getmtime(f) > new and pathlib.Path(f).read_bytes() == data: os.unlink(f)
            except FileNotFoundError: pass  # another session tidies the same folder
    else:
        said = ''.join((here / f'raw/logs/treasures/{s}.{x}').read_text(errors='replace')[-3000:] for x in ('out', 'err'))
        if re.search(r'usage limit|hit your limit|rate limit|quota|too many requests|\b429\b', said, re.I): print('QUOTA: Codex refuses, the run stops', flush=True); stop.set()
if __name__ == '__main__':
    (here / 'prompts/treasures').mkdir(parents=True, exist_ok=True); H = head()
    for s in [*SHEETS, *FIX]:
        four = [T[n[:-2]][int(n[-1]) - 1] for n in names(s)]
        (here / f'prompts/treasures/{s}.txt').write_text(H.format(n='four', rows='Two rows of two', size='each about 430 pixels wide and at most 430 high, at least 40 pixels from the edge of the picture', who='\n'.join(f'{n}. {w[0].upper() + w[1:]}.' for n, w in enumerate(four, 1))))
    todo = sys.argv[1:] or [*SHEETS, *FIX]; print('sheets', len(SHEETS) + len(FIX), 'to draw', sum(not (here / f'raw/pics/treasures/{s}.png').exists() for s in todo), flush=True)
    with ThreadPoolExecutor(4) as pool: list(pool.map(draw, todo))
    left = [s for s in todo if not (here / f'raw/pics/treasures/{s}.png').exists()]; print('END left', len(left), left[:20], flush=True)
    sys.exit(3 if stop.is_set() else 1 if left else 0)
