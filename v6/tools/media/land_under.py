"""What lies below the painted lower edge of a land's layers: python3 land_under.py <assets>/v6/land [land ...]
Whoever looks out from the top of a high fort sees the farther layers sink less than the nearer ones (docs/design/land-and-sky.md), and there a layer
would end. Each gets a strip that lies behind it and goes on where it stops: its last rows turned over, softer the farther down. The painted pictures stay as
they are. Writes <season>-<layer>-under.webp and the "under" of each season in lands.json."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

UNITS, TOP = 2332, -47           # a picture is so many units wide and begins at this row
PIXELS = 1920                    # the strips are soft: half the pictures' size is enough
GOES_ON = 240                    # units below the picture's own end
TURNED = 90                      # so many units of it are turned over, again and again
SOLID = 200
A_UNIT = PIXELS / UNITS


def strip(path):
    picture = Image.open(path).convert('RGBA')
    picture = np.asarray(picture.resize((PIXELS, round(picture.height * PIXELS / picture.width)), Image.LANCZOS)).astype(float)
    high, solid = picture.shape[0], picture[:, :, 3] > SOLID
    rows = np.arange(high)[:, None]
    lowest = np.where(solid.any(0), np.where(solid, rows, -1).max(0), -1)
    columns = np.arange(PIXELS)
    has = lowest > 0
    lowest = np.interp(columns, columns[has], lowest[has])
    # A thin twig that hangs lower than its neighbours isn't where the land ends.
    lowest = ndimage.minimum_filter1d(ndimage.median_filter(lowest, 9), 5).astype(int) - 2
    first, end = max(0, int(lowest.min()) - 4), high + round(GOES_ON * A_UNIT)
    down = np.arange(first, end)[:, None]
    beyond = np.maximum(down - lowest[None, :], 0)
    turn = round(TURNED * A_UNIT)
    back = beyond % (2 * turn)
    source = np.clip(lowest[None, :] - np.where(back > turn, 2 * turn - back, back), 0, high - 1)
    colour = picture[:, :, :3] * (picture[:, :, 3:] / 255)
    weight = picture[:, :, 3] / 255
    taken = colour[source, columns[None, :]]
    share = weight[source, columns[None, :]]
    # What is clear in between takes the colour of what is round it.
    for _ in range(4):
        taken = np.where(share[..., None] > .5, taken, ndimage.gaussian_filter(taken, (6, 6, 0)) / np.maximum(ndimage.gaussian_filter(share, 6), 1e-3)[..., None])
        share = np.maximum(share, (ndimage.gaussian_filter(share, 6) > .02) * 1.)
    soft = ndimage.gaussian_filter(taken, (9, 9, 0))
    fades = np.clip(beyond / (60 * A_UNIT), 0, 1)[..., None]
    taken = taken * (1 - fades) + soft * fades
    alpha = np.where(down >= lowest[None, :] - 2, 255, 0)
    return Image.fromarray(np.dstack([np.clip(taken, 0, 255), alpha]).astype('uint8'), 'RGBA'), first / A_UNIT + TOP


def main(folder, only):
    table = os.path.join(folder, 'lands.json')
    lands = json.load(open(table))
    for name, land in lands['lands'].items():
        if only and name not in only: continue
        for season, files in land['seasons'].items():
            under = {}
            for layer in ('far', 'middle', 'close', 'ground'):
                if layer not in files: continue
                picture, top = strip(os.path.join(folder, files[layer]))
                file = files[layer].replace('.webp', '-under.webp')
                picture.save(os.path.join(folder, file), quality=82, method=6)
                under[layer] = {'file': file, 'top': round(top, 1)}
            files['under'] = under
        print(name, flush=True)
    lands['under_is'] = 'A strip behind a layer that goes on below its painted edge, for the view from a high fort: made by airaider v6/tools/media/land_under.py. top: its first row in units.'
    open(table, 'w').write(json.dumps(lands, indent=1, ensure_ascii=False))


if __name__ == '__main__': main(sys.argv[1], sys.argv[2:])
