"""Keys the magenta behind the four faces of a splash with the game's own sprite key (v5/server/unitart/magenta_key.py); the painted scene is not touched. python3 facekey.py IN.png OUT.png
Prints: the line, the share of the face column cleared, magenta left at the edges, magenta-hued pixels kept inside the faces."""
import os, sys
import numpy as np
from scipy import ndimage
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../../v5/server/unitart'); import magenta_key as K
def keyed(src):
    a = np.asarray(Image.open(src).convert('RGB')); h, w = a.shape[:2]; cy = K.cyan_of(a); cols = np.where(cy[:, int(w * .6):int(w * .85)].mean(0) > .6)[0] + int(w * .6); assert len(cols), 'no cyan line'
    x = cols[-1] + 2; f, info = K.key_sheet(a[:, x:]); f = f.copy(); rows = np.where(cy[:, x:].mean(1) > .5)[0]
    for y in rows: f[max(0, y - 3):y + 4, :, 3] = 0
    # dark violet hair and cloth inside the figure are the character's own, never background: solid again in the drawn colour (E-0620)
    r = a[:, x:]; own = (f[..., 3] > 10) & (f[..., 3] < 250) & (ndimage.distance_transform_edt(f[..., 3] > 10) > 5) & (np.abs(r.astype(int) - np.array(info['K']).astype(int)).sum(2) > 150); f[own, :3] = r[own]; f[own, 3] = 255
    # a puff of breath or steam drawn see-through white over the magenta: pale pink patches touching the cleared ground become white at that alpha
    c = a[:, x:].astype(int); g = (f[..., 3] > 0) & (c[..., 0] > 225) & (c[..., 2] > 225) & (c[..., 1] > 25) & (c[..., 1] < 215); lab, n = ndimage.label(ndimage.binary_dilation(g, iterations=2)); clear = ndimage.binary_dilation(f[..., 3] == 0, iterations=3)
    for i in range(1, n + 1):
        m = (lab == i) & g
        if m.sum() >= 40 and (m & clear).any(): f[m, :3] = 255; f[m, 3] = c[m][:, 1].clip(0, 255)
    f[:, :3, 3] = 0; out = np.dstack([a, np.full((h, w), 255, np.uint8)]); out[:, x:] = f; vis = f[..., 3] > 0
    return Image.fromarray(out), dict(line=int(x), lines=len(np.split(rows, np.where(np.diff(rows) > 4)[0] + 1)) if len(rows) else 0, clear=round(float((f[..., 3] == 0).mean()), 2), half=round(float(((f[..., 3] > 10) & (f[..., 3] < 230)).mean()), 3), magentaLeft=int((vis & K.is_mag(f[..., :3])).sum()), key=info['K'])
if __name__ == '__main__': im, i = keyed(sys.argv[1]); im.save(sys.argv[2]); print(os.path.basename(sys.argv[1])[:-4].ljust(28), i)
