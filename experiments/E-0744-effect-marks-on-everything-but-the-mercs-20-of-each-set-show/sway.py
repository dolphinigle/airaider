"""Cloth, tails and hair that move by themselves (the designer, 30 December: "it looks really weird that its not swaying"). The thing is cut out along its own drawn outline (a watershed from a line through its middle, against lines on what is not it), what lies behind is filled in from around it (only a thin rim of that is ever seen), and a shader waves the cut-out alone.
  python3 -B sway.py -> the page's sway.js (data) ; swayplay.js moves it"""
import json, os, io, base64, glob, sys; import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); P = '/mnt/work/airaider/airaider-splash/pages/effect-marks'; Q = os.environ.get('CLAUDE_JOB_DIR', '/tmp') + '/tmp/sw/'
def draw(size, lines, w):
    m = Image.new('L', size, 0); d = ImageDraw.Draw(m)
    for l in lines: d.line([tuple(p) for p in l], fill=255, width=w, joint='curve') if len(l) > 1 else d.ellipse((l[0][0] - w, l[0][1] - w, l[0][0] + w, l[0][1] + w), fill=255)
    return np.asarray(m) > 0
def grow(rgb, ok, need, n=400):
    """rgb with the places in need filled from the ok ones round them: nearest colour, then smoothed (harmonic)"""
    y, x = np.flatnonzero(need.any(1)), np.flatnonzero(need.any(0)); s0 = np.s_[max(0, y[0] - 80):y[-1] + 80, max(0, x[0] - 80):x[-1] + 80]; full = rgb.astype(np.float32); rgb, ok, need = rgb[s0], ok[s0], need[s0]
    i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); o = rgb[i[0], i[1]].astype(np.float32)
    for s in (16, 8, 4):
        for _ in range(4): b = nd.gaussian_filter(o, (s, s, 0), truncate=2.5); o[need] = b[need]
    full[s0] = o; return full
def url(a, q=88, fmt='WEBP'): f = io.BytesIO(); q = int(os.environ.get('WEBPQ', q)); Image.fromarray(a).save(f, fmt, **({'quality': q, 'alpha_quality': 95, 'exact': True} if fmt == 'WEBP' else {})); return 'data:image/%s;base64,' % fmt.lower() + base64.b64encode(f.getvalue()).decode()
def soft(m, s=.7): return np.clip(nd.gaussian_filter(m.astype(np.float32), s), 0, 1)
def part(rgb, mask, w, alpha=None, m=16, w2=None, **more):
    """one moving piece: its picture with colour carried a little past its edge (no fringe), and w (0 where it is held, 1 at its free end), carried out over the whole box"""
    y, x = np.flatnonzero(mask.any(1)), np.flatnonzero(mask.any(0)); H0, W0 = mask.shape; b = [max(0, x[0] - m), max(0, y[0] - m), min(W0, x[-1] + m), min(H0, y[-1] + m)]; s = np.s_[b[1]:b[3], b[0]:b[2]]; inner = nd.binary_erosion(mask[s], iterations=1) | (mask[s] & ~nd.binary_dilation(nd.binary_erosion(mask[s], iterations=1), iterations=2)); i = nd.distance_transform_edt(~inner, return_distances=False, return_indices=True); c = rgb[s][i[0], i[1]]; a = soft(mask[s]) * (1 if alpha is None else alpha[s] / 255.)
    j = nd.distance_transform_edt(~mask[s], return_distances=False, return_indices=True); v = nd.gaussian_filter(w[s][j[0], j[1]].astype(np.float32), 3); e8 = lambda v: (np.clip(v, 0, 1) * 255).round().astype(np.uint8); v8 = e8(v); f8 = v8 if w2 is None else e8(nd.gaussian_filter(w2[s][j[0], j[1]].astype(np.float32), 3))      # red: how much it moves; green: how far along it lies (the end follows later)
    return dict(box=[int(t) for t in b], src=url(np.dstack([c.astype(np.uint8), (a * 255).astype(np.uint8)])), w=url(np.dstack([v8, f8, v8]), fmt='PNG'), **more)
