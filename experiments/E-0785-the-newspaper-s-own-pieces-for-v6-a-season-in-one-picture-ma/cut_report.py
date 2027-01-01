"""The weekly report's ink (E-0669, accepted at points 2932, 2944; four dividers drawn here): cut out of their white into see-through brown, for the
game's own pieces. Run again at any time: python3 cut_report.py [folder]"""
import glob, sys
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
FIRST = Path(glob.glob(str(HERE.parent / 'E-0669-*'))[0]) / 'raw/pics'
OWN = HERE / 'raw/pics'
TO = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[1] / 'v6/apps/game/Kit/printed'
INK = (150, 92, 38)
# Twice as wide as they are shown on a screen of 1920 x 1080: 440, 720 and 590 (the report's three columns), and the two lines between the columns.
PIECES = {
    'divider-coins': (OWN, 'thin-coins', 880), 'divider-castle': (OWN, 'thin-castle', 880),
    'divider-tools': (FIRST, 'thin-tools', 1440),
    'divider-cart': (FIRST, 'thin-cart', 1180), 'divider-chain': (FIRST, 'thin-chain-2', 1180), 'divider-book': (OWN, 'thin-book', 1180), 'divider-logs': (FIRST, 'thin-logs', 1180),
    'divider-down': (FIRST, 'thin-v', 29),
    'scene-tavern': (FIRST, 'tavern-three', 880), 'scene-castle': (FIRST, 'low-land', 1440), 'scene-forest': (FIRST, 'low-forest', 1180),
}


def ink(path):
    """What is dark is ink, and how dark it is says how thick the ink lies."""
    strength = Image.open(path).convert('L').point(lambda v: 0 if v > 232 else min(255, round((232 - v) * 1.7)))
    strength = strength.crop(strength.point(lambda v: 255 if v > 70 else 0).getbbox())
    piece = Image.new('RGBA', strength.size, (*INK, 255))
    piece.putalpha(strength)
    return piece


# Coloured woodcuts for weeks with little to tell; their white is the paper (E-0690).
COLOURED = Path(glob.glob(str(HERE.parent / 'E-0690-*'))[0]) / 'raw/pics'
SCENES = {'scene-dog': ('goth-dog', 1280), 'scene-gate': ('goth-gate', 1180), 'scene-road': ('goth-road', 1116)}


def woodcut(path):
    picture = Image.open(path).convert('RGB')
    return picture.crop(picture.convert('L').point(lambda v: 255 if v < 225 else 0).getbbox())


TO.mkdir(parents=True, exist_ok=True)
made = {name: (ink(folder / f'{source}.png'), wide) for name, (folder, source, wide) in PIECES.items()}
made |= {name: (woodcut(COLOURED / f'{source}.png'), wide) for name, (source, wide) in SCENES.items()}
for name, (piece, wide) in made.items():
    piece = piece.resize((wide, round(piece.height * wide / piece.width)), Image.LANCZOS)
    piece.save(TO / f'{name}.webp', lossless=True, method=6)
    print(name, piece.size, (TO / f'{name}.webp').stat().st_size >> 10, 'KB')
