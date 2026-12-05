"""E-0462: cut and measure one sprite sheet (any background), or one in-game webp set.

Per sheet: the idle, hurt and attack cells (the old 1280x1024 layout: rows of 341 px; t-v76's 1280x1008: rows of 336 px; idle row 0
col 0, hurt row 1 col 1, attack row 2 cols 3-4), each cut to its figure:
  - real alpha when the cell is mostly transparent;
  - else the background is keyed: magenta by keysplash.key (soft alpha, un-mixed edges); a drawn grey-and-white "transparency"
    checkerboard by a flood of its neutral tones from the cell border (hard key); any other flat colour by its distance from
    the median colour of the cell's border ring; only background-like regions of 60+ px count, so a patch inside the figure stays;
  - cyan lines and the old template's yellow dashed head line (rows where pure yellow spans 30%+ of the cell) are background;
  - specks under 2% of the biggest part are dropped.
Measures at the sheet's own resolution (no cut scaling):
  headSharp  variance of the 4-neighbour Laplacian of the luminance over the solid figure (alpha >= 250, eroded 2 px) in the head band,
             the top 22% of the figure's alpha box (E-0461 measure.py); figSharp the same over the whole figure
  hardEdge   in the same head band: of the pixels with any edge (Sobel step >= 8 grey levels a px), the share with a hard edge
             (step >= 48): soft, smeared lines spread their step over more px and score lower
  headRatio  E-0461 measure.py head_rows: the neck notch's depth below the alpha top / the figure height (3.5 heads ~ 0.29)
Writes the cut figures (RGBA) to <out>/<frame>.png.
  python3 measure.py <sheet.png> <outdir>          python3 measure.py --webp <prefix> <outdir>   (prints one JSON line)"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from keysplash import key as key_magenta  # noqa: E402

A_SOLID = 250


def erode(m, r):
    return ndimage.binary_erosion(m, iterations=r) if r else m


def lap_var(lum, mask):
    L = ndimage.laplace(lum)
    m = mask.copy(); m[0, :] = m[-1, :] = m[:, 0] = m[:, -1] = False
    v = L[m]
    return float(v.var()) if v.size > 50 else None


def sobel_step(lum):
    gx = ndimage.sobel(lum, 1); gy = ndimage.sobel(lum, 0)
    return np.hypot(gx, gy) / 4.0  # a 1 px step of k grey levels reads about k


def box(alpha):
    m = alpha >= 128
    rows = np.where(m.sum(1) >= 3)[0]; cols = np.where(m.sum(0) >= 3)[0]
    return int(rows[0]), int(rows[-1]) + 1, int(cols[0]), int(cols[-1]) + 1


def head_rows(alpha, top, bot):
    m = alpha >= 128; h = bot - top; widths = []
    for y in range(top, bot):
        xs = np.where(m[y])[0]
        if xs.size == 0: widths.append(0); continue
        d = np.diff(xs); cuts = np.where(d > 2)[0]
        starts = np.r_[xs[0], xs[cuts + 1]]; ends = np.r_[xs[cuts], xs[-1]]
        widths.append(int((ends - starts + 1).max()))
    w = np.convolve(np.array(widths, float), np.ones(5) / 5, mode='same')
    a, b, below = int(0.08 * h), int(0.45 * h), max(3, int(0.15 * h))
    best, by = 9.0, None
    for y in range(a, b):
        up, dn = w[:y].max(), w[y:y + below].max()
        if up <= 0 or dn <= 0: continue
        sc = w[y] / min(up, dn)
        if sc < best: best, by = sc, y
    return by


KEYS = []


def cut_cell(rgba):
    """the cell's figure as RGBA (background clear); the key used is appended to KEYS"""
    a = rgba.astype(float); rgb = a[..., :3]; al = a[..., 3]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if (al < 128).mean() > 0.2:
        out = rgba.copy(); KEYS.append('alpha')
    else:
        ring = np.zeros(al.shape, bool); ring[:6] = ring[-6:] = True; ring[:, :6] = ring[:, -6:] = True
        cyan = (g > 170) & (b > 170) & (r < 120)
        bgc = np.median(rgb[ring & ~cyan], 0)
        if bgc[0] > 180 and bgc[2] > 180 and bgc[1] < 90:  # magenta
            out = key_magenta(rgba[..., :3]); KEYS.append('magenta')
        elif (np.abs(rgb[ring & ~cyan] - rgb[ring & ~cyan].mean(-1, keepdims=True)).max(-1) < 10).mean() > 0.6 and (rgb[ring & ~cyan].mean(-1)).std() > 15:
            # a drawn "transparency" checkerboard (the live prompt's 'transparent' with the opaque mode): neutral squares of two or three
            # light tones; the background is every neutral px in that tone range connected to the cell border; a hard key, the
            # figure's 1 px rim cleared (as E-0461 key_magenta)
            lum = rgb.mean(-1); rl = lum[ring & ~cyan]
            lo, hi = np.percentile(rl, 2) - 12, np.percentile(rl, 98) + 12
            neutral = (np.abs(rgb - rgb.mean(-1, keepdims=True)).max(-1) < 10) & (lum >= lo) & (lum <= hi)
            lab, n = ndimage.label(neutral)
            edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); edge = edge[edge > 0]
            bg = np.isin(lab, edge)
            fig = ndimage.binary_erosion(~bg, iterations=1)
            out = np.dstack([rgb, fig * 255.0]).round().astype(np.uint8); KEYS.append('checker')
        else:
            d = np.abs(rgb - bgc).max(-1)
            near = d < 40
            lab, n = ndimage.label(near)
            sz = ndimage.sum(near, lab, range(1, n + 1))
            bg = np.isin(lab, 1 + np.where(sz >= 60)[0])
            alpha = np.where(bg, np.clip((d - 12) / 28, 0, 1), 1.0)
            out = np.dstack([rgb, alpha * 255]).round().astype(np.uint8); KEYS.append('flat')
    out = out.copy()
    r, g, b = (out[..., i].astype(int) for i in range(3))
    cyan = (g > 170) & (b > 170) & (r < 120) & (np.abs(g - b) < 60)
    yel = (r > 215) & (g > 215) & (b < 70)
    rows = np.where(yel.sum(1) >= 0.3 * out.shape[1])[0]
    kill = cyan.copy()
    for y in rows: kill[max(0, y - 2): y + 3] |= yel[max(0, y - 2): y + 3]
    out[..., 3] = np.where(kill, 0, out[..., 3])
    m = out[..., 3] >= 128
    lab, n = ndimage.label(m)
    if n:
        sz = ndimage.sum(m, lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.where(sz >= 0.02 * sz.max())[0])
        keep = ndimage.binary_dilation(keep, iterations=2)
        out[..., 3] = np.where(keep, out[..., 3], 0)
    return out


def crop_fig(out, pad=4):
    t, b, l, r = box(out[..., 3])
    H, W = out.shape[:2]
    return out[max(0, t - pad): min(H, b + pad), max(0, l - pad): min(W, r + pad)]


def measures(fig):
    a = fig.astype(float); al = a[..., 3]
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    solid = erode(al >= A_SOLID, 2)
    t, b, l, r = box(al); h = b - t
    head = np.zeros_like(solid); head[t:t + int(0.22 * h)] = True
    st = sobel_step(lum); hm = erode(al >= A_SOLID, 1) & head
    anyE = hm & (st >= 8); hard = hm & (st >= 48)
    neck = head_rows(al, t, b)
    return {'h': h, 'figSharp': round(lap_var(lum, solid) or 0, 1), 'headSharp': round(lap_var(lum, solid & head) or 0, 1),
            'hardEdge': round(float(hard.sum() / max(1, anyE.sum())), 3), 'headRatio': round(neck / h, 3) if neck else None}


def cells(sheet):
    """the idle, hurt and attack cells from the sheet's own cyan lines (lines.py; the models move them by up to 20 px and some draw
    double lines), else the fixed grid of thirds"""
    H, W = sheet.shape[:2]
    try:
        from lines import lines_arr
        rows, bands, cols = lines_arr(sheet)
        def cellx(cs):
            b = sorted(set([0] + cs + [W])); out = []
            for x0, x1 in zip(b, b[1:]):
                if x1 - x0 > 60: out.append((x0, x1))
            return out
        assert len(bands) == 3
        c0, c1, c2 = cellx(cols[0]), cellx(cols[1]), cellx(cols[2])
        (y0, y1), (y2, y3), (y4, y5) = bands
        i0, i1, i2 = c0[0], c1[1], c2[-1]
        assert 180 < i0[1] - i0[0] < 300 and 180 < i1[1] - i1[0] < 300 and i2[1] - i2[0] > 400
        P = 5
        return {'idle': sheet[y0 + P:y1 - P, i0[0] + P:i0[1] - P], 'hurt': sheet[y2 + P:y3 - P, i1[0] + P:i1[1] - P], 'attack': sheet[y4 + P:y5 - P, i2[0] + P:i2[1] - P], '_grid': 'lines'}
    except Exception:
        rh = H / 3; R = lambda y: int(round(y))
        return {'idle': sheet[3:R(rh) - 3, 3:253], 'hurt': sheet[R(rh) + 3:R(2 * rh) - 3, 259:509], 'attack': sheet[R(2 * rh) + 3:H - 3, 771:W - 3], '_grid': 'thirds'}


def run_sheet(path, outdir):
    im = np.asarray(Image.open(path).convert('RGBA'))
    os.makedirs(outdir, exist_ok=True)
    res = {'file': path, 'size': list(im.shape[1::-1]), 'alpha0': round(float((im[..., 3] == 0).mean()), 3)}
    cs = cells(im); res['grid'] = cs.pop('_grid')
    for k, c in cs.items():
        fig = crop_fig(cut_cell(np.ascontiguousarray(c)))
        Image.fromarray(fig, 'RGBA').save(os.path.join(outdir, f'{k}.png'))
        res[k] = measures(fig); res[k]['key'] = KEYS[-1]
    return res


def run_webp(prefix, outdir):
    os.makedirs(outdir, exist_ok=True)
    res = {'file': prefix}
    for k in ('idle', 'hurt', 'attack'):
        fig = crop_fig(np.asarray(Image.open(f'{prefix}-{k}.webp').convert('RGBA')))
        Image.fromarray(fig, 'RGBA').save(os.path.join(outdir, f'{k}.png'))
        res[k] = measures(fig)
    return res


if __name__ == '__main__':
    if sys.argv[1] == '--webp': print(json.dumps(run_webp(sys.argv[2], sys.argv[3])))
    else: print(json.dumps(run_sheet(sys.argv[1], sys.argv[2])))
