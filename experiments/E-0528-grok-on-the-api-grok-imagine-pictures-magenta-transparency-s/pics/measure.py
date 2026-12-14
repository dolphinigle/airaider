"""E-0528 part A: the magenta key's quality on a keyed RGBA cut-out (and the GPT set splash for comparison).
  magenta_left: opaque-ish pixels (alpha>32) whose colour is magenta-like (r,b high, g low): bg colour the key missed
  fringe_px / fringe_share: pixels on the figure's outer edge (alpha>0 touching alpha==0) that read magenta-tinted (r+b-2g>90 with r,b>120)
  soft_edge: share of edge pixels with partial alpha (1..254): a soft, anti-aliased edge vs a hard stair-step
  enclosed_gaps: transparent regions fully enclosed by the figure (gaps between limbs, or parts the key ate), their count and largest area
  touches: which frame sides the figure touches (cut off)
"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

def measure(path):
    im = np.asarray(Image.open(path).convert('RGBA')).astype(int)
    r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
    fig = a > 0
    mag = (r > 150) & (b > 150) & (g < 0.55 * np.minimum(r, b))
    left = int((mag & (a > 32)).sum())
    er = fig & ~ndimage.binary_erosion(fig)
    edge = er & ndimage.binary_dilation(~fig)
    tint = (r + b - 2 * g > 90) & (r > 120) & (b > 120)
    fr = int((edge & tint).sum()); ne = int(edge.sum()) or 1
    soft = float(((a > 0) & (a < 255) & edge).sum()) / ne
    holes = ndimage.binary_fill_holes(fig) & ~fig
    lab, n = ndimage.label(holes); sizes = ndimage.sum(holes, lab, range(1, n + 1)) if n else []
    big = [int(s) for s in sizes if s >= 30]
    ys, xs = np.where(fig); h, w = fig.shape
    touches = [s for s, c in (('top', ys.min() <= 1), ('bottom', ys.max() >= h - 2), ('left', xs.min() <= 1), ('right', xs.max() >= w - 2))] if len(ys) else ['empty']
    return {'size': f'{w}x{h}', 'figure_share': round(float(fig.mean()), 3), 'magenta_left_px': left, 'fringe_px': fr, 'edge_px': ne, 'fringe_share': round(fr / ne, 4),
            'soft_edge': round(soft, 3), 'enclosed_gaps': len(big), 'largest_gap_px': max(big) if big else 0, 'touches': touches}

def raw_bg(path):
    """The xAI raw image's background: the outer ring's mean colour and its spread (JPEG noise on the flat magenta)."""
    im = np.asarray(Image.open(path).convert('RGB')).astype(int); h, w, _ = im.shape
    ring = np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3), im[:, :6].reshape(-1, 3), im[:, -6:].reshape(-1, 3)])
    m = ring.mean(0); d = np.abs(ring - m).sum(1)
    return {'raw_size': f'{w}x{h}', 'raw_format': Image.open(path).format, 'bg_mean': [round(x) for x in m], 'bg_spread_mean': round(float(d.mean()), 1), 'bg_spread_p99': round(float(np.percentile(d, 99)), 1)}

if __name__ == '__main__':
    for p in sys.argv[1:]: print(p, json.dumps(measure(p)))
