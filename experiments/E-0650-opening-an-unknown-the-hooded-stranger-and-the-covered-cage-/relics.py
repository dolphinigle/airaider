# The mock's ten unknown relics: people.json 'relic', the v5 relic subtype pictures, and the three cover sets by star (r-<set>-<1..5>.webp)
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g); V5 = '../../v5/public/img/relics/sub/'
R = [('chair', 'Old Reading Chair', 1, 60, [('sk-cooking', 'Cooking', '+½')]), ('map', 'Smuggler\'s Map', 2, 180, [('sk-roguery', 'Roguery', '+1')]), ('tableware', 'Pewter Tankard', 1, 70, [('at-con', 'Hardy', '+½')]), ('gloves', 'Herder\'s Gloves', 2, 150, [('sk-nature', 'Nature', '+1')]), ('trophy', 'Boar\'s Head', 3, 420, [('sk-melee', 'Melee', '+1½')]),
     ('melee-weapon', 'Captain\'s Sword', 4, 900, [('sk-melee', 'Melee', '+2'), ('at-str', 'Strong', '+1½')]), ('book', 'Book of Tides', 3, 460, [('sk-magic', 'Magic', '+1½'), ('at-int', 'Clever', '+1')]), ('statue', 'The Weeping Queen', 5, 2100, [('at-cha', 'Charming', '+2½'), ('sk-artistry', 'Artistry', '+2½'), ('sk-spirit', 'Spirit', '+2')]), ('boots', 'Muddy Boots', 1, 50, [('sk-athletics', 'Athletics', '+½')]), ('lighting', 'Miner\'s Lamp', 2, 170, [('sk-smithing', 'Smithing', '+1')])]
def go(k):
    a = np.asarray(Image.open(f'raw/pics/c24-rel-{k}.png').convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=2)); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l)
    for i, cs in zip(sorted(np.argsort(s)[::-1][:4], key=lambda i: b[i - 1][1].start), ((1, 2), (3,), (4,), (5,))):
        m = K.copy(); m[l != i] = 0; im = Image.fromarray(m, 'RGBA'); im = im.crop(im.getbbox()); im = im.resize((round(im.width * .85), round(im.height * .85)), Image.LANCZOS)
        for c in cs: g['dye'](im, c).save(f'mock/art/r-{k}-{c}.webp', quality=90, method=5)
    return k
if __name__ == '__main__':
    P = json.load(open('mock/people.json')); miss = [m[0] for r in R for m in r[4] if not os.path.exists(f'mock/art/{m[0]}.webp')]; print('missing icons', miss)
    P['relic'] = [dict(id=i, n=n, c=c, w=w, mods=[m for m in ms if m[0] not in miss]) for i, n, c, w, ms in R]; json.dump(P, open('mock/people.json', 'w'), ensure_ascii=False)
    for r in R: Image.open(V5 + r[0] + '.png').save(f'mock/art/relic-{r[0]}.webp', quality=92, method=5)
    with PP(3) as ex: print(list(ex.map(go, ['crust', 'bundle', 'veil'])))
