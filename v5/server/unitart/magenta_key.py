"""D-1245 (E-0462): the live sprite sheet's magenta key. The sheet is drawn opaque on flat magenta (#FF00FF) with a near-black outline
round every figure; this turns it into RGBA for cut.py. Copied word for word from E-0462's key_magenta2.py (key2: the border-connected
key, enclosed key-coloured pockets, the rim un-mix toward the outline, the glow un-mix and the despill) and key_magenta3.py (key: magenta
pockets inside the figure found by hue and cleared, their rim un-mixed with a guard); change them there first and re-measure.
  key_sheet(rgb) -> (rgba uint8 HxWx4 with the cyan separator lines kept opaque for cut.py's cell finder, info)"""
import numpy as np
from scipy import ndimage

TOL = 110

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
    cy = (g > 170) & (b > 170) & (r < 120)
    # only the layout's lines: long and straight. Pale blue eyes, gems and sashes are cyan too and were cut out of the figure (D-1103 point 3695)
    n = 61; u = cy.astype(np.uint8); run = np.zeros_like(u)
    for ax in (0, 1): run |= ndimage.maximum_filter1d(ndimage.minimum_filter1d(u, n, axis=ax, mode='constant'), n, axis=ax, mode='constant')
    return cy & (ndimage.maximum_filter(run, 9) > 0)


def key2(rgb, tol=TOL):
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
    rgba2, _, _ = key2(rgb, tol)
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


def key_sheet(rgb):
    """cut.py's call: the keyed sheet, the cyan separator lines put back opaque (cut.py finds the cells by them), and the key's info."""
    rgb = np.asarray(rgb)[..., :3]
    rgba, info = key(rgb)[:2]
    cy = cyan_of(rgb)
    rgba = rgba.copy()
    # the line's soft edge (cyan blended into magenta) is un-mixed by the key into faint figure-coloured px beside it, which cut.py's
    # line mask (cyan and teal) no longer sees: within 3 px of a line every px that is not solid figure is cleared (the live redraw's
    # ghost strips, alpha ~40, on the frames that touch a line)
    near = ndimage.distance_transform_edt(~cy) <= 3
    rgba[near & (rgba[..., 3] < 200), 3] = 0
    rgba[cy, :3] = rgb[cy]; rgba[cy, 3] = 255
    keep = ('K', 'bgShare', 'pockets', 'pocketRegions', 'pocketCore', 'pocketPx')
    return rgba, {**{k: info[k] for k in keep if k in info}, 'skipped': len(info.get('skipped', []))}
