"""The year's page (E-0722, accepted at point 3494): its drawn sheets cut into the pieces the game shows. Run again at any time: python3 cut_year.py
Ink alone (season's halves, the cart) keeps its strength as see-through brown; a coloured piece loses the white around it, and its inner white becomes paper."""
import glob, json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

FROM = Path(glob.glob(str(Path(__file__).parents[1] / 'E-0722-*'))[0]) / 'raw/pics'
TO = Path('/mnt/work/airaider/assets/v6/paper-screens/year')
INK, PAPER = (62, 40, 22), (245, 234, 208)
SEASONS = 'spring summer autumn winter'.split()


def save(picture, name, high=None):
    if high: picture = picture.resize((round(picture.width * high / picture.height), high), Image.LANCZOS)
    picture.save(TO / f'{name}.webp', lossless=True, method=6)


def ink(sheet, box):
    strength = Image.open(FROM / f'{sheet}.png').convert('L').crop(box).point(lambda v: 0 if v > 225 else min(255, round((225 - v) * 1.45)))
    strength = strength.crop(strength.point(lambda v: 255 if v > 60 else 0).getbbox())
    piece = Image.new('RGBA', strength.size, (*INK, 255))
    piece.putalpha(strength)
    return piece


def loose(sheet, box, on_paper=True):
    piece = Image.open(FROM / f'{sheet}.png').convert('RGB').crop(box)
    white = Image.merge('RGB', [piece.getchannel('B')] * 3).point(lambda v: 255 if v > 236 else 0)
    ImageDraw.floodfill(white, (0, 0), (255, 0, 0))
    around = Image.new('L', piece.size)
    around.putdata([255 if p == (255, 0, 0) else 0 for p in white.getdata()])
    strength = piece.convert('L').point(lambda v: min(255, round((255 - v) * 1.3)))
    solid = Image.composite(strength, Image.new('L', piece.size, 255), around.filter(ImageFilter.MaxFilter(5)))
    solid = Image.composite(Image.new('L', piece.size, 0), solid, around)
    if on_paper: piece = ImageChops.multiply(piece, Image.new('RGB', piece.size, PAPER))
    piece.putalpha(solid)
    return piece.crop(solid.getbbox())


TO.mkdir(parents=True, exist_ok=True)
save(loose('ribbon-pieces', (90, 45, 1446, 270), on_paper=False), 'ribbon', 94)
# By the kind of box they stand on (Records' BoxKind).
for name, box in {'injured': (80, 332, 382, 576), 'healed': (382, 332, 734, 576), 'level-up': (734, 332, 1134, 576), 'learned': (1134, 332, 1500, 576),
                  'lent-out': (146, 656, 565, 976), 'made-thrall': (565, 656, 940, 976), 'goods-sold': (940, 656, 1404, 976)}.items():
    save(loose('ribbon-pieces', box), f'box-{name}', 120)
save(loose('ribbon-pieces-2', (0, 0, 512, 512)), 'box-star-up', 120)
save(ink('notice-scenes', (484, 512, 1020, 1024)), 'goods', 240)
rows = (0, 264, 512, 768, 1024)
for i, season in enumerate(SEASONS):
    for side, left, right in (('left', 0, 764), ('right', 764, 1536)): save(ink('season-strips', (left, rows[i], right, rows[i + 1])), f'{season}-{side}', 224)
inside = json.loads((FROM / 'fr/fr.json').read_text())
awards = {'fighter': 'best-fighter', 'worker': 'best-worker', 'thrall': 'best-thrall', 'tough': 'toughest', 'thinker': 'quick-thinker', 'star': 'rising-star', 'hurt': 'most-hurt', 'loaner': 'best-loaner'}
frames = {}
for old, name in awards.items():
    frame = Image.open(FROM / f'fr/{old}.png').convert('RGBA')
    save(frame, name)
    frames[name] = dict(shape=round(frame.width / frame.height, 3), **dict(zip(('top', 'bottom', 'left', 'right'), inside[old])))
# What of each frame is empty, as shares of it, and its width for its height.
(TO / 'frames.json').write_text(json.dumps(frames, indent=1) + '\n')
for one in sorted(TO.iterdir()): print(one.name, one.stat().st_size >> 10, 'KB')
