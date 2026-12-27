"""All woodcuts of the one-paper report from ONE drawing, so they are one hand (D-1103, after round 6).
python3 mock/one_hand.py guide -> raw/plan/hand-facts.png (the facts alone on clean paper) and hand-guide.png (where woodcuts go: the last painting's, with the facts as flat grey blocks)
python3 mock/one_hand.py plan  -> raw/plan/week-one-5.png: the facts with raw/pics/hand-woodcuts.png printed round them"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
P = np.array([252, 246, 226.]); q = np.array([251, 236, 208.])
def facts():
    s = np.asarray(Image.open('raw/plan/week-one-colour.png').convert('RGB')).astype(float); a = np.full_like(s, 0); a[:] = P
    edge = np.asarray(Image.open('raw/pics/week-one-4b.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(float); a[:12] = edge[:12]; a[928:] = edge[928:]; a[:, :16] = edge[:, :16]; a[:, 1655:] = edge[:, 1655:]
    def put(x0, y0, x1, y1, dx=0, dy=0): r = s[y0:y1, x0:x1]; a[y0 + dy:y1 + dy, x0 + dx:x1 + dx] = np.where((np.abs(r - q).max(2) < 8)[..., None], P, r)
    put(34, 20, 250, 74); put(34, 86, 416, 394); put(36, 420, 416, 602); put(36, 632, 416, 806); put(456, 26, 1086, 398); put(465, 420, 722, 586, 0, 22); put(764, 424, 1076, 608, -12, 22)
    put(1136, 26, 1642, 280); put(1136, 300, 1642, 366, 0, 18); put(1136, 388, 1642, 552, 0, 42); put(1136, 578, 1642, 672, 0, 22); put(452, 806, 1378, 918); put(1392, 804, 1650, 922); return a
def blocks(a, grow=9): # the facts' own areas, joined where they are close
    m = np.abs(a - P).max(2) > 26; m[:14] = m[926:] = False; m[:, :18] = m[:, 1653:] = False; m = nd.binary_closing(np.pad(m, 20), iterations=9)[20:-20, 20:-20]; l, n = nd.label(m); o = np.zeros_like(m)
    for b in nd.find_objects(l): o[max(0, b[0].start - grow):b[0].stop + grow, max(0, b[1].start - grow):b[1].stop + grow] = True
    return o
a = facts(); B = blocks(a)
if sys.argv[1] == 'guide':
    Image.fromarray(a.astype('u1')).save('raw/plan/hand-facts.png'); g = np.asarray(Image.open('raw/pics/week-one-4b.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(float); t = np.median(g[60:300, 1120:1130].reshape(-1, 3), 0); g = np.clip(g * 255 / t, 0, 255); g[:14] = g[926:] = 255; g[:, :18] = g[:, 1653:] = 255; g[B] = (222, 224, 228); Image.fromarray(g.astype('u1')).save('raw/plan/hand-guide.png'); print('blocks cover', round(float(B.mean()), 2))
else:
    w = np.asarray(Image.open('raw/pics/hand-woodcuts.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(float); m = w.min(2) < 215; F = blocks(a, 4); print('ink on the facts', round(float((m & F).sum() / m.sum()), 3), 'ink share', round(float(m.mean()), 3))
    ink = np.array([.700, .577, .453]) * 255; d = 255 - w; w = np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255); w[F] = 255; w[:14] = w[926:] = 255; w[:, :18] = w[:, 1653:] = 255
    Image.fromarray((a * w / 255).clip(0, 255).astype('u1')).save('raw/plan/week-one-5.png')
