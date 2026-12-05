"""E-0462 follow-up (magenta with black outlines): a proper magenta key with despill, and the fringe / outline / interior measures.

key(rgb) -> (rgba, info)
  1. the key colour: the median of the px within 60 of #FF00FF (the model draws 246,4,250-ish, not exact #FF00FF);
  2. background = px within TOL (RGB distance) of that colour AND connected to the image border or a cyan line (the cells' own
     background), plus enclosed key-coloured pockets (between an arm and the body, between hair strands, inside a fist) of 3+ px whose median distance is under 60;
     cyan lines are cleared too;
  3. un-mix the 2 px rim: each rim px P is a blend of the outline C (the darkest clean, not magenta-hued, figure px within 3 px;
     else the nearest solid px 3+ px in) and the key K;
     a = (P-K).(C-K) / |C-K|^2 gives its alpha, its colour becomes C (the outline colour pulled over the magenta part);
  3b. a soft glow (an effect drawn with no outline) fading into the key over more than 2 px: within 8 px of the background, a
     magenta-tinted px (R and B over G by 10+) on the line from K to the nearest clean px (within 1/6 of their distance) becomes
     that clean colour at alpha a (a colour-difference un-mix); tinted px off that line (a pink tongue) are left to step 4;
  4. despill: any rim px still magenta / pink / purple (is_mag) takes C's colour; if still so (a purple-tinted outline), R and B
     lose their excess over G (the classic magenta despill); alpha under 16 is cleared; last, the same despill on every
     magenta-hued px within 6 px of the final alpha edge (gaps under 3 px wide are all blend and never keyed), and on every px
     within 3 px of it whose R and B both exceed G (pale spill: a glow or light fur over magenta).
Measures (the target is fringe 0):
  rawFringe   px within 2 px of the cut edge that are magenta-hued right after step 2 (what the model drew next to the key)
  fringe      the same after steps 3-4 (alpha > 0 px within 2 px of the alpha edge, is_mag)
  paleFringe  alpha > 0 px within 2 px of the alpha edge whose R and B both exceed G by 20+ (pale pink: a glow or light fur
              blended into magenta, which is_mag's saturation floor misses; Haiku saw it on the first key)
  interior    alpha 255 px more than 2 px inside the figure that are is_mag (magenta on the character itself)
  outline     the share of the figure's edge px (next to keyed background, not next to a cyan line or the image edge) that have a
              dark px (luminance <= 80) within 2 px inside the figure: is the black outline there all round
is_mag: hue within 300 +- 25 deg with saturation > 0.35 and value > 0.25, or R > 150, B > 150, G < 110.
  python3 key_magenta2.py <sheet.png> [<sheet.png> ...]   -> <dir>/sheet-keyed.png and one JSON line each (per cell and total)"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lines import lines_arr  # noqa: E402
TOL = 110
NAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']


def is_mag(rgb):
    r, g, b = (rgb[..., i].astype(float) for i in range(3))
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); c = mx - mn
    s = np.where(mx > 0, c / np.maximum(mx, 1e-6), 0); v = mx / 255.0
    h = np.zeros_like(r); nz = c > 0
    hr = nz & (mx == r); hg = nz & (mx == g) & ~hr; hb = nz & ~hr & ~hg
    h[hr] = (60 * ((g - b)[hr] / c[hr])) % 360; h[hg] = 60 * ((b - r)[hg] / c[hg]) + 120; h[hb] = 60 * ((r - g)[hb] / c[hb]) + 240
    return ((np.abs(h - 300) <= 25) & (s > 0.35) & (v > 0.25)) | ((r > 150) & (b > 150) & (g < 110))


def cyan_of(rgb):
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    return (g > 170) & (b > 170) & (r < 120)


def key(rgb, tol=TOL):
    rgb = rgb[..., :3].astype(float); H, W = rgb.shape[:2]
    d0 = np.sqrt(((rgb - [255, 0, 255]) ** 2).sum(-1))
    K = np.median(rgb[d0 < 60], 0) if (d0 < 60).sum() > 100 else np.array([255.0, 0, 255])
    d = np.sqrt(((rgb - K) ** 2).sum(-1))
    cyan = cyan_of(rgb); cand = d < tol
    lab, n = ndimage.label(cand | cyan)
    seed = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1], lab[cyan]]); seed = seed[seed > 0]
    bg = np.isin(lab, seed) & cand
    lab2, n2 = ndimage.label(cand & ~bg)
    pockets = 0
    if n2:
        sz = ndimage.sum(np.ones_like(d), lab2, range(1, n2 + 1)); md = ndimage.median(d, lab2, range(1, n2 + 1))
        ok = 1 + np.where((sz >= 3) & (md < 60))[0]; pockets = int(len(ok))
        bg |= np.isin(lab2, ok)
    clear = bg | cyan
    fig = ~clear
    dist = ndimage.distance_transform_edt(fig)
    rim = fig & (dist <= 2)
    raw_fringe = rim & is_mag(rgb)
    # steps 3-4: un-mix and despill the rim toward the outline: C = the darkest clean (not magenta-hued) figure px within 3 px;
    # where there is none, the nearest solid px 3+ px in
    core = fig & (dist >= 3)
    if core.any():
        idx = ndimage.distance_transform_edt(~core, return_distances=False, return_indices=True)
        C = rgb[idx[0], idx[1]]
    else:
        C = rgb.copy()
    lum = rgb @ [0.299, 0.587, 0.114]
    clean = fig & ~is_mag(rgb)
    L = np.where(clean, lum, 1e9); best = np.full(L.shape, 1e9); bc = C.copy()
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            Ls = np.full(L.shape, 1e9); Cs = np.zeros_like(rgb)
            ys0, ys1 = max(0, dy), L.shape[0] + min(0, dy); xs0, xs1 = max(0, dx), L.shape[1] + min(0, dx)
            Ls[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx] = L[ys0:ys1, xs0:xs1]
            Cs[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx] = rgb[ys0:ys1, xs0:xs1]
            b = Ls < best; best[b] = Ls[b]; bc[b] = Cs[b]
    C = np.where((rim & (best < 1e9))[..., None], bc, C)
    out = rgb.copy(); alpha = np.where(fig, 255.0, 0.0)
    CK = C - K; den = (CK ** 2).sum(-1)
    a = np.clip(((rgb - K) * CK).sum(-1) / np.maximum(den, 1e-6), 0, 1)
    use = rim & (den > 60 ** 2)
    alpha[use] = np.minimum(alpha[use], np.round(a[use] * 255))
    out[use] = C[use]
    # 3b, a soft glow (an effect drawn with no outline) fades into the key over more than 2 px: within 8 px of the background, a
    # magenta-tinted px (R and B over G by 10+) that lies on the line from the key to the nearest clean px (G not below R or B by
    # more than 5) within 1/6 of their distance is that clean colour at partial alpha; a tinted px off the line (a pink tongue,
    # a pink highlight) stays for the despill below
    exc = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    cleanpx = fig & (exc <= 5)
    if cleanpx.any():
        idx2 = ndimage.distance_transform_edt(~cleanpx, return_distances=False, return_indices=True)
        C2 = rgb[idx2[0], idx2[1]]
        CK2 = C2 - K; den2 = (CK2 ** 2).sum(-1)
        a2 = np.clip(((rgb - K) * CK2).sum(-1) / np.maximum(den2, 1e-6), 0, 1)
        res = np.sqrt(((rgb - (a2[..., None] * C2 + (1 - a2[..., None]) * K)) ** 2).sum(-1))
        glow = fig & ~rim & (dist <= 8) & (exc > 10) & (den2 > 60 ** 2) & (res <= np.sqrt(den2) / 6)
        alpha[glow] = np.minimum(alpha[glow], np.round(a2[glow] * 255)); out[glow] = C2[glow]
    still = rim & is_mag(out)
    out[still] = C[still]
    # where the outline itself is tinted (C magenta-ish too), the classic magenta despill: R and B lose their excess over G
    still = rim & is_mag(out)
    e = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1], 0, None)
    out[still, 0] -= e[still]; out[still, 2] -= e[still]
    alpha[alpha < 16] = 0
    # the un-mix can clear a rim px and so move the alpha edge 1 px in; and a key-coloured gap under 3 px wide (between fur
    # strands) is all blend, never keyed: one more despill on every magenta-hued px within 6 px of the final alpha edge
    vis = alpha > 0
    dv = ndimage.distance_transform_edt(vis)
    band = vis & (dv <= 6) & is_mag(out)
    e = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1], 0, None)
    out[band, 0] -= e[band]; out[band, 2] -= e[band]
    # pale spill (a white glow or light fur blended into magenta: pale pink, too unsaturated for is_mag): within 3 px of the alpha
    # edge every px whose R and B both exceed G loses that excess (the classic despill, applied to the whole edge band)
    band = vis & (dv <= 3)
    e = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1], 0, None)
    out[band, 0] -= e[band]; out[band, 2] -= e[band]
    rgba = np.dstack([out, alpha]).round().clip(0, 255).astype(np.uint8)
    info = {'K': K.round(1).tolist(), 'tol': tol, 'bgShare': round(float(bg.mean()), 3), 'pockets': pockets}
    return rgba, info, {'raw_fringe': raw_fringe, 'cyan': cyan, 'clear': clear}


def measure_mask(rgba, cyan, raw_fringe, region):
    al = rgba[..., 3]; vis = al > 0
    dist = ndimage.distance_transform_edt(vis)
    edge2 = vis & (dist <= 2)
    mag = is_mag(rgba[..., :3])
    fringe = edge2 & mag & region
    ex = np.minimum(rgba[..., 0].astype(int), rgba[..., 2].astype(int)) - rgba[..., 1].astype(int)
    pale = edge2 & (ex >= 20) & region
    interior = (al == 255) & (dist > 2) & mag & region
    solid = al >= 128
    bnd = solid & ~ndimage.binary_erosion(solid)
    near_cyan = ndimage.binary_dilation(cyan, iterations=3)
    border = np.zeros_like(solid); border[:3] = border[-3:] = True; border[:, :3] = border[:, -3:] = True
    bnd &= ~near_cyan & ~border & region
    lum = rgba[..., :3].astype(float) @ [0.299, 0.587, 0.114]
    dark = solid & (lum <= 80)
    darknear = ndimage.binary_dilation(dark, iterations=2)
    return {'rawFringe': int((raw_fringe & region).sum()), 'fringe': int(fringe.sum()), 'paleFringe': int(pale.sum()), 'interior': int(interior.sum()),
            'figPx': int((solid & region).sum()), 'edgePx': int(bnd.sum()),
            'outline': round(float(darknear[bnd].mean()), 3) if bnd.sum() else None}


def cells_of(rgb):
    """the 14 cells (y0, y1, x0, x1) from the sheet's own cyan lines, else t-v76's grid at full size"""
    H, W = rgb.shape[:2]
    try:
        rows, bands, cols = lines_arr(np.dstack([rgb[..., :3], np.full(rgb.shape[:2], 255)]))
        assert len(bands) == 3
        out = []
        for (y0, y1), cs in zip(bands, cols):
            b = sorted(set([0] + cs + [W]))
            xs = [(x0, x1) for x0, x1 in zip(b, b[1:]) if x1 - x0 > 60]
            out += [(y0, y1, x0, x1) for x0, x1 in xs]
        assert len(out) == 14
        return out, 'lines'
    except Exception:
        from standins import ROWS, COLS
        out = [(2 * y0, 2 * y1, 2 * x0, 2 * x1) for (y0, y1), cs in zip(ROWS, COLS) for x0, x1 in cs]
        return out, 'grid'


def run(path):
    rgb = np.asarray(Image.open(path).convert('RGB'))
    rgba, info, m = key(rgb)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(os.path.dirname(path), 'sheet-keyed.png'))
    cells, how = cells_of(rgb)
    per = {}
    for name, (y0, y1, x0, x1) in zip(NAMES, cells):
        reg = np.zeros(rgb.shape[:2], bool); reg[y0:y1, x0:x1] = True
        per[name] = measure_mask(rgba, m['cyan'], m['raw_fringe'], reg)
    tot = measure_mask(rgba, m['cyan'], m['raw_fringe'], np.ones(rgb.shape[:2], bool))
    tot['framesWithFringe'] = sum(1 for v in per.values() if v['fringe'] > 0)
    tot['framesWithRawFringe'] = sum(1 for v in per.values() if v['rawFringe'] > 0)
    tot['outlineMin'] = min(v['outline'] for v in per.values() if v['outline'] is not None)
    tot['interiorShare'] = round(tot['interior'] / max(1, tot['figPx']), 5)
    return {'file': path, 'mode': Image.open(path).mode, 'grid': how, **info, 'total': tot, 'cells': per}


if __name__ == '__main__':
    for p in sys.argv[1:]:
        r = run(p)
        print(json.dumps({k: r[k] for k in ('file', 'mode', 'grid', 'K', 'bgShare', 'pockets', 'total')}))
