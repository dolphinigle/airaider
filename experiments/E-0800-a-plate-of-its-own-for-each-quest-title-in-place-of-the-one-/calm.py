"""calm.py: the calm area of each plate (where words may stand), as shares of the plate: for some widths the tallest level rectangle about the plate's middle column with hardly any drawing in it. Writes quest-plates/calm.json."""
import glob, json, os, numpy as np; from PIL import Image; from scipy import ndimage
D = '/mnt/work/airaider/airaider-data/quest-plates/'; out = {}
for f in sorted(glob.glob(D + 'plate-*.webp')):
    k = os.path.basename(f)[6:-5]; im = Image.open(f).convert('RGBA'); im = im.resize((500, round(im.height * 500 / im.width)), Image.LANCZOS); P = np.asarray(im).astype(float); h, w = P.shape[:2]
    mid = np.median(P[int(h * .4):int(h * .65), int(w * .35):int(w * .65), :3].reshape(-1, 3), 0); far = np.abs(P[..., :3] - mid).max(-1); bad = (far > 62) | (P[..., 3] < 250); bad = ndimage.binary_opening(bad, np.ones((2, 2)))
    L = []
    for share in (.5, .56, .62, .68, .74):
        a, b = int(w * (.5 - share / 2)), int(w * (.5 + share / 2)); rows = bad[:, a:b].mean(1) < .012; lab, n = ndimage.label(rows)
        if not n: continue
        s = max(ndimage.find_objects(lab), key=lambda o: o[0].stop - o[0].start)[0]; L.append([share, round(s.start / h, 3), round(s.stop / h, 3)])
    out[k] = L; print(k, f'{w}x{h}', L)
json.dump(out, open(D + 'calm.json', 'w'))
