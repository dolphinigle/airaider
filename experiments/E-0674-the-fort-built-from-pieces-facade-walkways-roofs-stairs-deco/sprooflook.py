"""Every redrawn roof against the picture it came from: size, outline, foot, darkness, and one Haiku look.  python3 sprooflook.py s|sw [tier 3 on: against its plan]"""
import sys, os, sproof as S, look as L, numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
k = sys.argv[1]; TT = sys.argv[2] if len(sys.argv) > 2 else ''; src = 'p' if k == 's' else 's'
def mask(f): a = np.asarray(Image.open(f).convert('RGB').resize((1086, 362))).astype(int); return ~((a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)), a
def one(i):
    A, B = f'raw/plan/{i}.png' if TT and k == 's' else f'raw/pics/{i}{src}.png', f'raw/pics/{i}{k}.png'; (p, _), (s, a) = mask(A), mask(B); iou = (p & s).sum()/(p | s).sum(); x = [np.flatnonzero(m[250:330].mean(0) > .5) for m in (p, s)]; dark = 100*(a.mean(-1)[s] < 55).mean()
    q = 'A roof for a fort in a fantasy game, on magenta. One line, five parts divided by |: shiny gold metal or gold trim on it (no, or a little, or a lot; lit windows and lanterns do not count) | '+('is it whole, nothing cut off at the picture edge' if k == 's' else 'snow lies on it in a natural way') + ' | does any object float loose beside it | prettiness 1-10 | worst fault in eight words.'
    return i, Image.open(A).size == Image.open(B).size, iou, x[1][0]-x[0][0], x[1][-1]-x[0][-1], dark, L.ask([Image.open(B).convert('RGB')], q)
with T(6) as t:
    for i, same, iou, l, r, d, a in t.map(one, [f't{TT}-{i}' for i in __import__('tiers').words(int(TT))]+[f't{TT}-s-1b'] if TT else S.ALL): print(f'{i+k:9} {"" if same else "SIZE!"} outline {iou:.2f}{" LOW" if iou < .84 else ""} ends {l} {r} dark {d:.0f}% :: {a.strip()[:230]!r}')
