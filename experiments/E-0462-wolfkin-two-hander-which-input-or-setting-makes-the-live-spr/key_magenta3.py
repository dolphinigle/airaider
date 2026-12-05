"""E-0462 follow-up (enclosed magenta pockets): key_magenta2's key plus pocket clearing.

key_magenta2 clears only magenta connected to the cell border (plus bright enclosed pockets whose median distance from the key is
under 60). Small background pockets walled in by the figure (between an arm and the body, inside a grip, between the legs) are
drawn darker or blended with the outline and keep their magenta. The prompt bans magenta and near-magenta hot pink on the
character, so every magenta-hued px on a sheet is background or a blend of background into the figure.

key(rgb) -> (rgba, info, masks), the same as key_magenta2.key, with step 2c added before the rim un-mix:
  2c. magenta hue (maghue): min(R, B) >= 30 (any brightness above ink), G < 0.3 * min(R, B) and hue 285-330 deg (purple below 285
      and rose above 330 stay figure colours); loose: the same with G < 0.6 * min(R, B) (a pocket drawn lighter, orchid
      229,86,227). Hysteresis: the 8-connected regions of loose px on the figure, outside key_magenta2's 2 px outer rim (which
      key_magenta2 already un-mixes), that hold at least one strict px, are pockets. A pocket's core is cleared like background: its strict px that are at
      least half key (t = P.K / |K|^2 >= 0.5, the share of the key along the ink-to-key line) and its px 2+ px from any clean
      figure px.
      A region over MAXPOCKET px is not keyed (a painted patch, not a pocket), nor is one within NEAR_PATCH px of such a
      region (a fragment of the same patch); both are listed in 'skipped'.
  Outside the pockets and 8 px round their cores the result is key_magenta2's, px for px.
  3-4. as key_magenta2, so the rim round every cleared pocket (2 px) gets the outer edge's un-mix, glow un-mix and despill; the
      pocket's own non-core px (the dark ink-and-magenta blend next to the outline) are added to the rim, and the outline colour
      C is taken only from clean px (not magenta-hued). One guard, in the pocket zone only (figure px whose nearest cleared px is
      a pocket core): a rim px is un-mixed only if it lies on the key-to-C line (residual within |C-K|/4), so a light fur or skin
      px next to a pocket keeps its alpha (the despill greys any tint). The despills are key_magenta2's, unchanged, so a purple
      or pink garment px within 3-6 px of a pocket is greyed exactly as key_magenta2 greys one at the outer edge.
info adds: pocketRegions (regions keyed), pocketCore (px cleared by 2c), pocketPx (px in the keyed regions), skipped (regions
over MAXPOCKET), regions (per keyed region: size, bbox, core px, ringDark = share of the clean 2 px ring with luminance <= 80).
Measures (measure3): key_magenta2's fringe / pale / interior / outline, plus
  magLeft      alpha > 0 px with min(R, B) > 70, G < 0.3 min(R, B), |R - B| < 0.5 max(R, B) (the brief's magenta-ish rule)
  magLeftDark  the same with min(R, B) 30-70 (dark plum)
  python3 key_magenta3.py <sheet.png> [...]   -> <dir>/sheet-keyed-k3.png and one JSON line each"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import key_magenta2 as K2  # noqa: E402
from key_magenta2 import is_mag, cyan_of, cells_of, measure_mask, NAMES, TOL  # noqa: E402,F401
MAXPOCKET = 400
HUE_LO, HUE_HI, MIN_RB, G_SHARE, G_LOOSE, NEAR_PATCH = 285, 330, 30, 0.3, 0.6, 12


def hue_of(rgb):
    r, g, b = (rgb[..., i].astype(float) for i in range(3))
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); c = mx - mn
    h = np.zeros_like(r); nz = c > 0
    hr = nz & (mx == r); hg = nz & (mx == g) & ~hr; hb = nz & ~hr & ~hg
    h[hr] = (60 * ((g - b)[hr] / c[hr])) % 360; h[hg] = 60 * ((b - r)[hg] / c[hg]) + 120; h[hb] = 60 * ((r - g)[hb] / c[hb]) + 240
    return h


def maghue(rgb, share=G_SHARE):
    r, g, b = (rgb[..., i].astype(float) for i in range(3)); mn = np.minimum(r, b); h = hue_of(rgb)
    return (mn >= MIN_RB) & (g < share * mn) & (h >= HUE_LO) & (h <= HUE_HI)


def magleft(rgba, lo=70, hi=1e9):
    r, g, b = (rgba[..., i].astype(float) for i in range(3)); mn = np.minimum(r, b); mx = np.maximum(r, b)
    return (rgba[..., 3] > 0) & (mn > lo) & (mn <= hi) & (g < 0.3 * mn) & (np.abs(r - b) < 0.5 * mx)


def key(rgb, tol=TOL):
    rgba2, _, _ = K2.key(rgb, tol)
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
    clear2 = bg | cyan
    # 2c. enclosed magenta pockets
    fig0 = ~clear2
    dist0 = ndimage.distance_transform_edt(fig0)
    strict = maghue(rgb)
    mh_all = maghue(rgb, G_LOOSE) & fig0
    mh = mh_all & (dist0 > 2)
    clean0 = fig0 & ~mh_all
    dclean = ndimage.distance_transform_edt(~clean0)
    t = (rgb @ K) / float(K @ K)
    labp, np_ = ndimage.label(mh, np.ones((3, 3)))
    lum = rgb @ [0.299, 0.587, 0.114]
    core = np.zeros_like(mh); keyed = np.zeros_like(mh); regs = []; skipped = []
    objs = ndimage.find_objects(labp)
    sizes = ndimage.sum(mh, labp, range(1, np_ + 1)) if np_ else np.zeros(0)
    big = np.isin(labp, 1 + np.where(sizes > MAXPOCKET)[0])
    nearbig = ndimage.binary_dilation(big, iterations=NEAR_PATCH) if big.any() else big
    for i, (ys, xs) in enumerate(objs, 1):
        y0, y1, x0, x1 = max(0, ys.start - 3), min(H, ys.stop + 3), max(0, xs.start - 3), min(W, xs.stop + 3)
        reg = labp[y0:y1, x0:x1] == i; size = int(reg.sum())
        if not (reg & strict[y0:y1, x0:x1]).any(): continue
        ring = ndimage.binary_dilation(reg, iterations=2) & ~reg & clean0[y0:y1, x0:x1]
        ringDark = round(float((lum[y0:y1, x0:x1][ring] <= 80).mean()), 2) if ring.any() else 1.0
        rec = {'size': size, 'bbox': [int(xs.start), int(ys.start), int(xs.stop), int(ys.stop)], 'ringDark': ringDark,
               'mean': rgb[y0:y1, x0:x1][reg].mean(0).round().astype(int).tolist()}
        if size > MAXPOCKET: skipped.append({**rec, 'why': 'big'}); continue
        if (reg & nearbig[y0:y1, x0:x1]).any(): skipped.append({**rec, 'why': 'nearPatch'}); continue
        c = reg & ((strict[y0:y1, x0:x1] & (t[y0:y1, x0:x1] >= 0.5)) | (dclean[y0:y1, x0:x1] >= 2))
        core[y0:y1, x0:x1] |= c; keyed[y0:y1, x0:x1] |= reg
        rec['core'] = int(c.sum())
        if rec['core']: regs.append(rec)
    clear = clear2 | core
    fig = ~clear
    dist, idxc = ndimage.distance_transform_edt(fig, return_indices=True)
    pz = fig & core[idxc[0], idxc[1]]  # figure px whose nearest cleared px is a pocket core: the pocket zone
    rim = fig & ((dist <= 2) | keyed)
    raw_fringe = fig & (dist <= 2) & is_mag(rgb)
    coreC = fig & (dist >= 3) & ~keyed
    if coreC.any():
        idx = ndimage.distance_transform_edt(~coreC, return_distances=False, return_indices=True)
        C = rgb[idx[0], idx[1]]
    else:
        C = rgb.copy()
    clean = fig & ~is_mag(rgb) & ~mh_all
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
    # key_magenta2's outer rim un-mixes every px; round a pocket only px on the key-to-outline line (residual within 1/4 of
    # |C-K|): a light fur or skin px next to a pocket is no blend of ink and key and keeps its alpha (the despill below greys any tint)
    resid = np.sqrt(((rgb - (K + a[..., None] * CK)) ** 2).sum(-1))
    use = rim & (den > 60 ** 2) & (~pz | (resid <= np.sqrt(den) / 4))
    alpha[use] = np.minimum(alpha[use], np.round(a[use] * 255))
    out[use] = C[use]
    # 3b, as key_magenta2 (the glow un-mix within 8 px of any cleared px, now pockets included)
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
    still = rim & is_mag(out)
    e = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1], 0, None)
    out[still, 0] -= e[still]; out[still, 2] -= e[still]
    alpha[alpha < 16] = 0
    vis = alpha > 0
    dv = ndimage.distance_transform_edt(vis)
    band = vis & (dv <= 6) & is_mag(out)
    e = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1], 0, None)
    out[band, 0] -= e[band]; out[band, 2] -= e[band]
    band = vis & (dv <= 3)
    e = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1], 0, None)
    out[band, 0] -= e[band]; out[band, 2] -= e[band]
    rgba = np.dstack([out, alpha]).round().clip(0, 255).astype(np.uint8)
    # away from the pockets the result is key_magenta2's, px for px
    aff = keyed | ndimage.binary_dilation(core, iterations=8) if core.any() else keyed
    rgba = np.where(aff[..., None], rgba, rgba2)
    info = {'K': K.round(1).tolist(), 'tol': tol, 'bgShare': round(float(bg.mean()), 3), 'pockets': pockets,
            'pocketRegions': len(regs), 'pocketCore': int(core.sum()), 'pocketPx': int(keyed.sum()), 'skipped': skipped, 'regions': regs}
    return rgba, info, {'raw_fringe': raw_fringe, 'cyan': cyan, 'clear': clear, 'clear2': clear2, 'pocket': keyed, 'core': core}


def measure3(rgba, cyan, raw_fringe, region):
    m = measure_mask(rgba, cyan, raw_fringe, region)
    m['magLeft'] = int((magleft(rgba) & region).sum()); m['magLeftDark'] = int((magleft(rgba, 30, 70) & region).sum())
    return m


def run(path, out_name='sheet-keyed-k3.png'):
    rgb = np.asarray(Image.open(path).convert('RGB'))
    rgba, info, m = key(rgb)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(os.path.dirname(path), out_name))
    cells, how = cells_of(rgb)
    per = {}
    for name, (y0, y1, x0, x1) in zip(NAMES, cells):
        reg = np.zeros(rgb.shape[:2], bool); reg[y0:y1, x0:x1] = True
        per[name] = measure3(rgba, m['cyan'], m['raw_fringe'], reg)
    tot = measure3(rgba, m['cyan'], m['raw_fringe'], np.ones(rgb.shape[:2], bool))
    tot['framesWithFringe'] = sum(1 for v in per.values() if v['fringe'] > 0)
    tot['outlineMin'] = min(v['outline'] for v in per.values() if v['outline'] is not None)
    tot['interiorShare'] = round(tot['interior'] / max(1, tot['figPx']), 5)
    return {'file': path, 'grid': how, **info, 'total': tot, 'cells': per}, rgba, m


if __name__ == '__main__':
    for p in sys.argv[1:]:
        r, _, _ = run(p)
        print(json.dumps({k: r[k] for k in ('file', 'grid', 'K', 'bgShare', 'pockets', 'pocketRegions', 'pocketCore', 'pocketPx', 'total')}))
