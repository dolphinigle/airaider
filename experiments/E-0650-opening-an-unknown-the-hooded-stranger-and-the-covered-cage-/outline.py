# The rarity outline round a half-draped cage: only its outside, never round the gaps between the bars (everything else takes its outline from CSS). mock/art/f-capline-<person>.webp
import json, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
C = {1: (214, 208, 196), 2: (111, 191, 90), 3: (95, 155, 240), 4: (178, 116, 238), 5: (255, 192, 68)}; P = json.load(open('mock/people.json'))['captive']
def go(i):
    im = Image.open(f'mock/art/f-cap-short-{i}.webp').convert('RGBA'); r = max(3, round(im.height * .0075)); e = r + 2; B = Image.new('RGBA', (im.width + 2 * e, im.height + e)); B.paste(im, (e, e)); a = np.asarray(B)[..., 3] > 100
    m = N.binary_fill_holes(N.binary_closing(np.pad(a, 40), iterations=12))[40:-40, 40:-40] | a; d = N.distance_transform_edt(~m); al = np.clip(r + .5 - d, 0, 1); al[m & ~a] = 0; al[N.binary_erosion(m, iterations=3) & ~a] = 0
    L = np.zeros((*a.shape, 4), 'uint8'); L[..., :3] = C[P[i]['c']]; L[..., 3] = al * 255; L = Image.fromarray(L, 'RGBA'); L.alpha_composite(B); L.save(f'mock/art/f-capline-{i}.webp', quality=92, method=5); return im.size
if __name__ == '__main__':
    with PP(3) as ex: print(list(ex.map(go, range(10))))
