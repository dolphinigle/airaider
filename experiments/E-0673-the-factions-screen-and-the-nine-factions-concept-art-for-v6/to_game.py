"""What the game's Embassy takes from here -> the assets repo: the nine homes (v6/faction-homes/<faction>.webp, from the accepted pictures in docs/img) and the nine pennants,
on nothing (v6/pennants/hung.webp: the whole column, their tips lie over the next one's rod; <faction>-open.webp; places.json: each one's rows, its seal and tag, in shares of the column). python3 to_game.py"""
import glob, json, os, sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, glob.glob('../E-0675-*')[0] + '/mock'); from parts import pennants
OUT = '/mnt/work/airaider/assets/v6/'; HIGH = 716
NAMES = dict(jarldom='northern-jarldom', kingdom='western-kingdom', empire='eastern-empire', isles='southern-isles', tribes='wolfkin-tribes', bazaar='catfolk-bazaar', woods='elven-woods', throne='dragon-throne', horde='orc-horde')
for folder in ('faction-homes', 'pennants'): os.makedirs(OUT + folder, exist_ok=True)
for name in NAMES.values(): Image.open(f'../../docs/img/concept-art/factions/home-{name}.jpg').convert('RGB').save(f'{OUT}faction-homes/{name}.webp', quality=95, method=6)
cut = {}; at = pennants(lambda key, picture, quality: cut.__setitem__(key, picture), 'raw/pics/pen-closed-2.png', 'raw/pics/pen-open-2.png', list(NAMES))
def clear(column, rows): # the paper that flags, tips and rods shut in between them; what is white farther from a row's end belongs to a mark
    a = np.asarray(column).copy(); found, _ = nd.label((a[..., :3].min(2) > 238) & (a[..., 3] > 128))
    for i, where in enumerate(nd.find_objects(found)):
        middle = (where[0].start + where[0].stop) / 2
        if min(abs(middle - row) for row in rows) < 30 and (found[where] == i + 1).sum() > 100:
            hole = nd.gaussian_filter(nd.binary_dilation(found[where[0].start - 4:where[0].stop + 4, max(0, where[1].start - 4):where[1].stop + 4] == i + 1, iterations=2).astype(float), .7)
            part = a[where[0].start - 4:where[0].stop + 4, max(0, where[1].start - 4):where[1].stop + 4, 3]; part[:] = (part[:hole.shape[0], :hole.shape[1]] * (1 - hole[:part.shape[0], :part.shape[1]])).astype('u1')
            print('cleared', where[1].start, round(middle), int((found[where] == i + 1).sum()))
    return Image.fromarray(a)
clear(cut['pen'], [y * cut['pen'].height / HIGH for y in at['y'][1:-1]]).save(OUT + 'pennants/hung.webp', lossless=True)
places = {}
for i, (key, name) in enumerate(NAMES.items()):
    cut['pen-' + key].save(f'{OUT}pennants/{name}-open.webp', lossless=True)
    share = lambda box: [round(v, 4) for v in (box[0] / at['w'], box[1] / HIGH, (box[2] - box[0]) / at['w'], (box[3] - box[1]) / HIGH)]
    places[name] = dict(top=round(at['y'][i] / HIGH, 4), end=round(at['y'][i + 1] / HIGH, 4), seal=share(at['seal'][i]), tag=share(at['tag'][i]))
json.dump(places, open(OUT + 'pennants/places.json', 'w'), indent=1); print(at['w'], cut['pen'].size, cut['pen-jarldom'].size)
