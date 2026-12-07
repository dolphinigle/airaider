# E-0469: the mock's art, downsized into raw/mock/img: four location rooms (the posters' art window), four foe faces (the medallion),
# the cut seals, crests, pennants and props, and the paper stocks (posters 600 px tall, tickets 760 px wide, WebP).
#   python3 mock-art.py
import glob, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(HERE, 'raw', 'mock', 'img'); os.makedirs(M, exist_ok=True)
L = '/home/irvan/airaider/2/.enemy-art-run/locations/public'
F = '/home/irvan/airaider/assets/v5/public/img/units/foes'
picks = {'room1': 'mountains-frozen-north/bandits/cut/room-hideout.webp', 'room2': 'ruins/beasts/cut/room-arena-pit.webp',
         'room3': 'stronghold/constructs/cut/room-gear-hall.webp', 'room4': 'wilderness/beasts/cut/room-*.webp'}
for k, p in picks.items():
    src = sorted(glob.glob(os.path.join(L, p)))[0]
    im = Image.open(src).convert('RGBA'); w, h = im.size  # the rooms' clear sky (alpha) goes on a flat dusk blue, as the game's window draws a sky behind
    sky = Image.new('RGBA', im.size, (74, 92, 128, 255)); sky.alpha_composite(im); im = sky.convert('RGB')
    im.resize((640, round(h * 640 / w)), Image.LANCZOS).save(f'{M}/{k}.jpg', quality=80)
for k in ['humanoid', 'beast', 'construct', 'undead']:
    im = Image.open(f'{F}/{k}-face.webp').convert('RGBA'); im.thumbnail((200, 200)); im.save(f'{M}/foe-{k}.webp', quality=85)
import subprocess
CUT = glob.glob(os.path.join(HERE, '..', 'E-0384-*', 'cut-alpha.py'))[0]
NINE = 'jarldom,kingdom,empire,isles,tribes,bazaar,woods,throne,horde'
for sheet, names, n in [('seals-2', NINE, 3), ('crests-1', NINE, 3), ('pennants-1', NINE, 3), ('props-1', 'tack,nail,plainseal,tape', 2)]:
    png, out = os.path.join(HERE, 'raw', f'{sheet}.png'), os.path.join(HERE, 'raw', 'cut', sheet)
    if os.path.exists(png) and not os.path.isdir(out):
        os.makedirs(out); r = subprocess.run(['python3', CUT, png, out, names, str(n)], capture_output=True, text=True); print(sheet, r.stdout.strip(), r.stderr[-300:])
for d in glob.glob(os.path.join(HERE, 'raw', 'cut', '*')):
    for f in glob.glob(os.path.join(d, '*.png')):
        im = Image.open(f).convert('RGBA'); im.thumbnail((192, 192))
        im.save(f'{M}/{os.path.basename(d)}-{os.path.basename(f)[:-4]}.webp', quality=88)
import numpy as np
from scipy import ndimage
def clear_surround(im):
    """Some sheets came on a near-white surround (Haiku: plain, jarldom, empire, isles, tribes, horde tickets): the grey-white pixels
    joined to the image edge go clear (cream paper has more colour than the threshold), then the sheet is trimmed to what is left."""
    a = np.asarray(im.convert('RGB')).astype(int)
    white = (a.min(axis=2) > 212) & (a.max(axis=2) - a.min(axis=2) < 32)
    lab, n = ndimage.label(white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    clear = np.isin(lab, list(edge))
    rgba = np.dstack([a.astype(np.uint8), np.where(clear, 0, 255).astype(np.uint8)])
    out = Image.fromarray(rgba, 'RGBA')
    return out.crop(out.getchannel('A').getbbox()), clear.mean()
for f in glob.glob(os.path.join(HERE, 'raw', 'paper-*.png')) + glob.glob(os.path.join(HERE, 'raw', 'ticket-*.png')):
    im, share = clear_surround(Image.open(f)); w, h = im.size
    if share > 0.002: print(os.path.basename(f), f'surround cleared {share:.1%}')
    s = 600 / h if h > w else 760 / w
    im.resize((round(w * s), round(h * s)), Image.LANCZOS).save(f'{M}/{os.path.basename(f)[:-4]}.webp', quality=82)
print(sorted(os.listdir(M)))
