"""look.py [id ...]: Haiku looks at each new picture twice: beside its faction's accepted one (left the accepted, right the new), then alone -> raw/look/<id>.txt. Skips what was looked at"""
import glob, pathlib, subprocess, sys
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parent.parent; HOME = pathlib.Path('/mnt/work/airaider/assets/v6/faction-homes')
from look_names import NAME
PAIR = '''Two fantasy paintings side by side, divided by a black bar. LEFT is the accepted home of a people. RIGHT is a new painting of another place of the same people: {c} Judge the RIGHT one, with the left as the measure. Each answer one short line:
1. Same painting style and finish as the left (linework, shading, richness)?
2. Clearly the same people's architecture, materials and colours? What does not fit?
3. Is it as GRAND as the left (size, height, depth)? Score left and right from 1 to 10.
4. Do the two look like the same view of the same place?'''
ALONE = '''This painting shows: {c} A large person will stand in front of its right third later. Look closely, also at small things. Each answer one short line, "none" or the exact fault and where it is:
1. Any writing, letters, numbers or pseudo-writing?
2. Any flags or banners: where, how many, do they look natural or stuck on? Any on a ship?
3. Who are the people (humans, elves, orcs, cat people ...)? Any malformed body, extra or missing limb, wrong head, odd tail?
4. Anybody who looks like a child? Anybody large and close to us?
5. Is the right third, above all its lower part, calm enough for a large person to stand in front?
6. Any Christian cross, modern thing, broken building, impossible ship or floating piece?
7. What one sees, in one sentence.'''
import json; T = {r['id']: r for r in json.load(open(here / 'table.json'))}; eye = next(root.glob('experiments/E-0792*')) / 'look.py'
(here / 'raw/look').mkdir(parents=True, exist_ok=True)
for i in sys.argv[1:] or sorted(p.stem for p in (here / 'raw/pics').glob('*.png')):
    out = here / f'raw/look/{i}.txt'
    if out.exists(): continue
    a = Image.open(HOME / f'{NAME[i.split("-")[0]]}.webp').convert('RGB'); b = Image.open(here / f'raw/pics/{i}.png').convert('RGB'); assert b.size == (1536, 1024), (i, b.size)
    p = Image.new('RGB', (1536 * 2 + 24, 1024)); p.paste(a, (0, 0)); p.paste(b, (1560, 0)); f = here / f'raw/look/{i}-pair.png'; p.save(f)
    eyes = lambda pic, q: subprocess.run(['nice', '-n', '19', 'python3', str(eye), str(pic), q.format(c=T[i]['concept'])], capture_output=True, text=True).stdout.strip()
    one, two = eyes(f, PAIR), eyes(here / f'raw/pics/{i}.png', ALONE); said = f'BESIDE THE ACCEPTED ONE\n{one}\nALONE\n{two}'
    if one and two: out.write_text(said)
    print(f'== {i}\n{said}', flush=True); f.unlink()
