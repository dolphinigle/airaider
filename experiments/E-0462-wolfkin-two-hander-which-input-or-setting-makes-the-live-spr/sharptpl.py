"""E-0462 follow-up (very sharp templates): the three templates, full or half size, same layout as t-v76.
  K  raw/sharp/inputs/t-K.png  t-v76.png unchanged (640x504), as the live call sends it
  L  raw/sharp/inputs/t-L.png  1280x1008: t-v76's cyan lines scaled 2x nearest (exact), each stand-in redrawn as clean line art: its
                               colours posterised to t-v76's own 7 k-means tones (the near-black texture specks folded into the nearest
                               fill), each tone's map and the silhouette upscaled 8x (Lanczos, a 0.6 source-px Gaussian, then argmax /
                               threshold), a near-black outline by distance (3.5 px outer, 1.5 px between tones), box-downsampled 4x:
                               flat fills, one-pixel anti-aliased hard edges, no texture or jaggies
  M  raw/sharp/inputs/t-M.png  1280x1008: the same lines; each stand-in replaced by the matching in-game wolfkin two-hander frame
                               (v5/public/img/units/wolfkin-man/two-handed-heavy-<frame>.webp, the prompt's cell order), Lanczos-scaled
                               at one scale for all (the idle stand-in's height / the idle frame's: the stand-ins' own heights differ by
                               pose), feet on the stand-in's bottom, alpha-mass centre on the stand-in's (the attack: left edges aligned)
  python3 sharptpl.py   (also prints and writes raw/sharp/templates.json: measure of each template's stand-ins)"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.cluster.vq import kmeans2
from standins import standins, cyan_mask, T76, NAMES
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'raw/sharp/inputs'; os.makedirs(OUT, exist_ok=True)
INGAME = '/home/irvan/airaider/1/v5/public/img/units/wolfkin-man/two-handed-heavy-{}.webp'
INK = np.array([22, 18, 20.0])

t = np.asarray(Image.open(T76).convert('RGBA'))
cy = cyan_mask(t)
H2, W2 = 2 * t.shape[0], 2 * t.shape[1]


def lines_full():
    """t-v76's cyan lines at 2x, nearest (exact), on a clear 1280x1008 canvas"""
    m = np.kron(cy, np.ones((2, 2), bool))
    can = np.zeros((H2, W2, 4), np.uint8); can[m] = (0, 255, 255, 255)
    return can, m


def up(img_f, s, sigma):
    """a float map upscaled s times with Lanczos, then a Gaussian of sigma (output px)"""
    im = Image.fromarray(img_f.astype(np.float32), 'F').resize((img_f.shape[1] * s, img_f.shape[0] * s), Image.LANCZOS)
    return ndimage.gaussian_filter(np.asarray(im), sigma)


def make_L():
    fig = (t[..., 3] >= 128) & ~cy
    lab, n = ndimage.label(fig); sz = ndimage.sum(fig, lab, range(1, n + 1))
    fig = np.isin(lab, 1 + np.where(sz >= 20)[0])                     # specks under 20 px dropped
    rgb = t[..., :3].astype(float)
    cen, _ = kmeans2(rgb[fig], 7, seed=1, minit='++')
    lum = cen @ [0.299, 0.587, 0.114]
    fill_ids = [i for i in range(len(cen)) if lum[i] >= 45]          # the near-black tone is texture and old outline: folded away
    d = ((rgb[..., None, :] - cen[None, None, fill_ids]) ** 2).sum(-1)
    cls = np.argmin(d, -1)
    ink = fig & (((rgb[..., None, :] - cen[None, None]) ** 2).sum(-1).argmin(-1) == int(np.argmin(lum)))
    # every ink px takes the nearest fill px's tone
    idx = ndimage.distance_transform_edt(ink | ~fig, return_distances=False, return_indices=True)
    cls = cls[idx[0], idx[1]]
    S = 8                                                              # 8x the half-size template = 4x the full-size output
    sil = up(np.where(cy, 0, t[..., 3] / 255.0) * ((t[..., 3] >= 1) & ~cy) * 1.0, S, 0.6 * S) >= 0.5
    sil &= up(fig.astype(float), S, 0.6 * S) >= 0.35                    # specks stay dropped
    maps = np.stack([up((cls == k) & fig, S, 0.6 * S) for k in range(len(fill_ids))])
    big = np.argmax(maps, 0); del maps
    col = cen[fill_ids][big]
    # outline: outer by distance from the background, inner where the tone changes
    dout = ndimage.distance_transform_edt(sil)
    edge = np.zeros_like(sil)
    edge[:, 1:] |= big[:, 1:] != big[:, :-1]; edge[1:, :] |= big[1:, :] != big[:-1, :]
    din = ndimage.distance_transform_edt(~edge)
    q = S // 2                                                         # big px per output px
    inkm = sil & ((dout <= 3.5 * q) | (din <= 0.75 * q))
    col = np.where(inkm[..., None], INK, col)
    rgba = np.dstack([col * sil[..., None], sil * 255.0])
    # box-downsample 4x (premultiplied) -> 1280x1008
    Hh, Ww = rgba.shape[0] // q, rgba.shape[1] // q
    r4 = rgba.reshape(Hh, q, Ww, q, 4).mean((1, 3))
    a = r4[..., 3:]; c = np.where(a > 0, r4[..., :3] * 255.0 / np.maximum(a, 1e-6), 0)
    out = np.dstack([c, a]).round().clip(0, 255).astype(np.uint8)
    can, m = lines_full(); out[m] = can[m]
    return out


def make_M():
    can, m = lines_full()
    out = np.zeros_like(can)
    sis = standins(t)
    ia = np.asarray(Image.open(INGAME.format('idle')).convert('RGBA'))[..., 3]
    ys = np.where((ia >= 128).sum(1) >= 1)[0]
    s_i = sis[0][2]; scale = 2 * (s_i[1] - s_i[0]) / (ys[-1] + 1 - ys[0])
    place = {}
    for name, (y0, y1, x0, x1), (st, sb, sl, sr) in sis:
        im = Image.open(INGAME.format(name)).convert('RGBA')
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        a = np.asarray(im); al = a[..., 3]
        ys = np.where((al >= 128).sum(1) >= 1)[0]; xs = np.where((al >= 128).sum(0) >= 1)[0]
        fb, fl = ys[-1] + 1, xs[0]
        sa = (t[st:sb, sl:sr, 3] >= 128) & ~cy[st:sb, sl:sr]
        if name == 'attack':
            ox = 2 * sl - fl
        else:
            fcx = (al.astype(float).sum(0) * np.arange(al.shape[1])).sum() / al.sum()
            scx = 2 * sl + 2 * (sa.sum(0) * np.arange(sa.shape[1])).sum() / sa.sum()
            ox = round(scx - fcx)
        oy = 2 * sb - fb
        # keep inside the cell (6 px clear of each line)
        X0, X1, Y0 = 2 * x0 + 6, 2 * x1 - 6, 2 * y0 + 6
        ox = int(min(max(ox, X0 - fl), X1 - (xs[-1] + 1)))
        oy = int(max(oy, Y0 - ys[0]))
        L = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); L.paste(im, (ox, oy), im)
        cell = np.zeros((H2, W2), bool); cell[2 * y0:2 * y1, 2 * x0:2 * x1] = True
        la = np.asarray(L); out = np.where((cell & (la[..., 3] > 0))[..., None], la, out)
        place[name] = {'x': ox, 'y': oy}
    out[m] = can[m]
    return out, round(float(scale), 4), place


def measure(path):
    """per stand-in (the template's own scale): partial-alpha share of the edge ring, Laplacian variance of the luminance over the
    solid interior (alpha >= 250, eroded 2 px), hard edge share (measure.py's Sobel steps, over the whole stand-in), alpha edge width
    (mean px of partial alpha crossed per silhouette px of perimeter)"""
    a = np.asarray(Image.open(path).convert('RGBA')).astype(float)
    k = a.shape[1] // 640
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    L = ndimage.laplace(lum)
    st = np.hypot(ndimage.sobel(lum, 1), ndimage.sobel(lum, 0)) / 4.0
    cyf = cyan_mask(a.astype(int))
    rows = []
    for name, (y0, y1, x0, x1), _ in standins(t):
        sl = (slice(k * y0 + 4 * k, k * y1 - 4 * k), slice(k * x0 + 4 * k, k * x1 - 4 * k))
        al = a[..., 3][sl]; cm = cyf[sl]
        fig = (al > 0) & ~cm
        solid = ndimage.binary_erosion((al >= 250) & ~cm, iterations=2)
        part = (al > 0) & (al < 250) & ~cm
        ring = fig & ~ndimage.binary_erosion(fig, iterations=1)
        perim = ((al >= 128) & ~cm) & ~ndimage.binary_erosion((al >= 128) & ~cm)
        hm = ndimage.binary_erosion((al >= 250) & ~cm, iterations=1)
        anyE = hm & (st[sl] >= 8); hard = hm & (st[sl] >= 48)
        rows.append({'cell': name, 'lapVar': round(float(L[sl][solid].var()), 1), 'hardEdge': round(float(hard.sum() / max(1, anyE.sum())), 3),
                     'partialOfEdge': round(float((ring & part).sum() / max(1, ring.sum())), 3), 'edgeWidth': round(float(part.sum() / max(1, perim.sum())), 2),
                     'partialShare': round(float(part.sum() / max(1, fig.sum())), 3)})
    agg = {key: round(float(np.mean([r[key] for r in rows])), 3) for key in ('lapVar', 'hardEdge', 'partialOfEdge', 'edgeWidth', 'partialShare')}
    return {'file': path, 'size': [a.shape[1], a.shape[0]], 'mean': agg, 'cells': rows}


if __name__ == '__main__':
    Image.open(T76).save(f'{OUT}/t-K.png')
    Image.fromarray(make_L(), 'RGBA').save(f'{OUT}/t-L.png')
    mm, scale, place = make_M(); Image.fromarray(mm, 'RGBA').save(f'{OUT}/t-M.png')
    res = {'K': measure(f'{OUT}/t-K.png'), 'L': measure(f'{OUT}/t-L.png'), 'M': measure(f'{OUT}/t-M.png'), 'M_scale': scale, 'M_place': place}
    json.dump(res, open('raw/sharp/templates.json', 'w'), indent=1)
    for k in 'KLM': print(k, res[k]['size'], res[k]['mean'])
    print('M scale', scale)
