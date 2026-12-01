"""E-0429, the designer's separator test: cut and check the -sep images.
  python3 cut_sep.py <merc ...>    (tags <merc>-sep)
Splash and faces (raw/sep/<merc>-sep.png): the separator is the strongest run of mostly-cyan columns between 55% and 90% of the width; its
drawn width is that run's width (and the median per-row cyan run there). Splash = everything left of it (alpha > 40, cyan near the line
dropped), cut by its alpha box; faces = everything right of it, split into rows by empty-row gaps (else by shapes grouped at their largest
vertical gaps) into four. Edge check: fail when more than 3 px of the figure lie on the outer 2 px: the splash on the image top, bottom and
left; a face on the image top and right (the bottom of the image allowed: the last face's chest). Touching the separator: figure pixels within
2 px of it; crossing: figure pixels inside it.
Sheet (raw/art/<merc>-sep-sheet.png): the merc cutter (cut-unit-v3.py, as cut_read.py) cuts the frames; the edge check is per box: figure
pixels (non-cyan, alpha > 40) on the 3 px just inside each box's edge, more than 3 = touches. The same check runs on the first sheet
(raw/art/<merc>-sheet.png) for comparison. Writes looks/<merc>-sep.json "sep_check"."""
import json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage
from common import *
OUT = os.path.join(HERE, 'raw', 'cut')
FACES = ['face', 'face-happy', 'face-serious', 'face-shocked']


def cyanm(rgb, a):
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    return (b > 150) & (g > 100) & (b - r > 50) & a


def runs(idx):
    g = []
    for x in idx:
        if g and x - g[-1][-1] <= 1: g[-1].append(x)
        else: g.append([x])
    return [(q[0], q[-1]) for q in g]


def splash_faces(merc):
    im = np.asarray(Image.open(os.path.join(HERE, 'raw', 'sep', f'{merc}-sep.png')).convert('RGBA')); H, W = im.shape[:2]
    a = im[..., 3] > 40; cy = cyanm(im[..., :3], a)
    frac = cy.mean(0); cand = [x for x in range(int(0.55 * W), int(0.9 * W)) if frac[x] > 0.3]
    res = {}
    if not cand: res['separator'] = {'found': False}; return res, None
    rr = max(runs(cand), key=lambda r: frac[r[0]:r[1] + 1].sum()); sx0, sx1 = rr
    per_row = [int(cy[y, max(0, sx0 - 10):sx1 + 11].sum()) for y in range(H) if cy[y, max(0, sx0 - 10):sx1 + 11].any()]
    res['separator'] = {'found': True, 'x': [int(sx0), int(sx1)], 'width_px': int(sx1 - sx0 + 1), 'median_row_width_px': float(np.median(per_row)),
                        'rows_drawn': f'{len(per_row)}/{H}', 'other_cyan_px': int(cy.sum() - cy[:, max(0, sx0 - 10):sx1 + 11].sum())}
    fig = a & ~(cy & (np.abs(np.arange(W) - (sx0 + sx1) / 2) < (sx1 - sx0) / 2 + 12)[None, :])
    inside = fig[:, sx0:sx1 + 1]; near_l = fig[:, max(0, sx0 - 2):sx0]; near_r = fig[:, sx1 + 1:sx1 + 3]
    res['separator'].update({'figure_px_inside_line': int(inside.sum()), 'touch_px_left': int(near_l.sum()), 'touch_px_right': int(near_r.sum())})
    # the splash
    L = fig[:, :sx0]; ys, xs = np.where(L)
    e = {'top': int(L[:2].sum()), 'bottom': int(L[-2:].sum()), 'left': int(L[:, :2].sum()), 'separator': int(L[:, -2:].sum())}
    res['splash'] = {'edges_px': e, 'pass': e['top'] <= 3 and e['bottom'] <= 3 and e['left'] <= 3 and e['separator'] <= 3,
                     'margins_px': {'top': int(ys.min()), 'bottom': int(H - 1 - ys.max()), 'left': int(xs.min()), 'separator': int(sx0 - 1 - xs.max())}}
    p = 8; crop = im[max(0, ys.min() - p):ys.max() + p + 1, max(0, xs.min() - p):min(sx0, xs.max() + p + 1)].copy()
    cm = fig[max(0, ys.min() - p):ys.max() + p + 1, max(0, xs.min() - p):min(sx0, xs.max() + p + 1)]; crop[..., 3] = np.where(cm | (crop[..., 3] <= 40), crop[..., 3], 0)
    Image.fromarray(crop, 'RGBA').save(os.path.join(OUT, f'{merc}-sep-splash.webp'), 'WEBP', quality=90, method=4)
    # the faces
    R = fig[:, sx1 + 1:]; RW = R.shape[1]; rows = np.where(R.any(1))[0]
    bands = [(b0, b1) for b0, b1 in runs(rows.tolist()) if b1 - b0 > 40]
    how = 'empty-row gaps'
    if len(bands) != 4:  # shapes, grouped at their three largest vertical gaps
        lab, n = ndimage.label(ndimage.binary_closing(R, iterations=2)); objs = ndimage.find_objects(lab)
        sz = ndimage.sum(R, lab, range(1, n + 1)); big = sorted([o for o, s in zip(objs, sz) if s > 300], key=lambda o: o[0].start)
        if len(big) >= 4:
            gaps = sorted(range(1, len(big)), key=lambda i: big[i][0].start - max(o[0].stop for o in big[:i]), reverse=True)[:3]
            cuts = sorted(gaps); edges_ = [0] + cuts + [len(big)]
            bands = [(min(o[0].start for o in big[edges_[k]:edges_[k + 1]]), max(o[0].stop for o in big[edges_[k]:edges_[k + 1]]) - 1) for k in range(4)]
            how = 'shapes grouped at the largest gaps'
    res['faces_split'] = {'how': how, 'bands': [[int(b0), int(b1)] for b0, b1 in bands]}
    res['faces'] = {}
    for k, name in enumerate(FACES):
        if k >= len(bands): res['faces'][name] = {'pass': False, 'why': 'not found'}; continue
        b0, b1 = bands[k]; m = np.zeros_like(R); m[b0:b1 + 1] = R[b0:b1 + 1]
        e = {'top': int(m[:2].sum()), 'right': int(m[:, -2:].sum()), 'separator': int(m[:, :2].sum()), 'bottom': int(m[-2:].sum())}
        gap_above = int(b0 - (bands[k - 1][1] if k else -1) - 1)
        res['faces'][name] = {'edges_px': e, 'pass': e['top'] <= 3 and e['right'] <= 3 and e['separator'] <= 3, 'rows': [int(b0), int(b1)], 'gap_above_px': gap_above}
        ys, xs = np.where(m); side = max(ys.max() - ys.min(), xs.max() - xs.min()) + 12; cy0, cx0 = (ys.min() + ys.max()) // 2, (xs.min() + xs.max()) // 2
        src = im[:, sx1 + 1:].copy(); src[..., 3] = np.where(m, src[..., 3], 0)
        sq = np.zeros((side, side, 4), np.uint8); sy, sx = cy0 - side // 2, cx0 - side // 2
        y0, x0, y1, x1 = max(0, sy), max(0, sx), min(H, sy + side), min(RW, sx + side)
        sq[y0 - sy:y1 - sy, x0 - sx:x1 - sx] = src[y0:y1, x0:x1]
        Image.fromarray(sq, 'RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, f'{merc}-sep-{name}.webp'), 'WEBP', quality=90, method=4)
    res['pass'] = res['splash']['pass'] and len(bands) == 4 and all(f['pass'] for f in res['faces'].values())
    return res, im


def box_edges(path):
    """Per box, as the merc cutter crops it (3 px inside the cyan line, the line's fringe at the box edge removed): figure pixels
    (alpha > 128) on the crop's outer 2 px, more than 3 on a side = the frame touches its cell edge."""
    import cut_read; C = cut_read.cutter; old = C.old
    rgb, alpha = old.load_sheet(path); bx = C.boxes(rgb); out = {}
    for (x0, y0, x1, y1), n in zip(bx, C.NAMES):
        c = old.to_rgba(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3], None if alpha is None else alpha[y0 + 3:y1 - 3, x0 + 3:x1 - 3])
        band = np.zeros(c.shape[:2], bool); band[:6] = band[-6:] = True; band[:, :6] = band[:, -6:] = True
        c[C.cyan(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]) & band, 3] = 0
        f = c[..., 3] > 128
        e = {'top': int(f[:2].sum()), 'bottom': int(f[-2:].sum()), 'left': int(f[:, :2].sum()), 'right': int(f[:, -2:].sum())}
        out[n] = {'edges_px': e, 'pass': all(v <= 3 for v in e.values())}
    border = {k: round(float(C.cyan(v).mean()), 3) for k, v in {'top': rgb[:3], 'bottom': rgb[-3:], 'left': rgb[:, :3], 'right': rgb[:, -3:]}.items()}
    return {'boxes_found': len(bx), 'frames': out, 'frames_pass': sum(v['pass'] for v in out.values()), 'cyan_on_outer_3px': border}


if __name__ == '__main__':
    for merc in sys.argv[1:]:
        tag = merc + '-sep'; os.makedirs(os.path.join(HERE, 'out', 'raw'), exist_ok=True)
        res, im = splash_faces(merc)
        Image.open(os.path.join(HERE, 'raw', 'sep', f'{merc}-sep.png')).save(os.path.join(HERE, 'out', 'raw', f'{tag}-raw.webp'), 'WEBP', quality=90, method=4)
        sheet = os.path.join(HERE, 'raw', 'art', f'{merc}-sep-sheet.png')
        if os.path.exists(sheet):
            res['sheet'] = box_edges(sheet); res['sheet_first_run'] = box_edges(os.path.join(HERE, 'raw', 'art', f'{merc}-sheet.png'))
            Image.open(sheet).save(os.path.join(HERE, 'out', 'raw', f'{tag}-sheet.webp'), 'WEBP', quality=90, method=4)
        lp = os.path.join(HERE, 'looks', tag + '.json'); L = json.load(open(lp)) if os.path.exists(lp) else json.load(open(os.path.join(HERE, 'looks', merc + '.json')))
        L['sep_check'] = res; json.dump(L, open(lp, 'w'), indent=1)
        print(json.dumps({'tag': tag, 'pass': res['pass'], 'separator': res['separator'], 'splash': res['splash'], 'faces_split': res['faces_split'],
                          'faces': {k: (v['pass'], v.get('edges_px'), v.get('gap_above_px')) for k, v in res['faces'].items()},
                          **({'sheet': {k: v for k, v in res['sheet'].items() if k != 'frames'} | {'fails': {k: v['edges_px'] for k, v in res['sheet']['frames'].items() if not v['pass']}},
                              'sheet_first_run_pass': res['sheet_first_run']['frames_pass']} if 'sheet' in res else {})}, indent=None))
