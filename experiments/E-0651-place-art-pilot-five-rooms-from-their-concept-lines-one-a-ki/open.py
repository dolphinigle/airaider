"""Cuts the outdoors (flat magenta in the background picture) out of a room and lays the game's own panorama behind it.
  python3 open.py <slug-T#[-WB[-season]]> ... -> raw/cut/rooms/<id>-open.png; prints the see-through share and what is left of the magenta
Its own key, not magenta_key.py: that one is for figures; here only flat, near-exact magenta goes, so pink flowers stay."""
import sys, pathlib, numpy as np
from PIL import Image; from scipy import ndimage as N
RAW = pathlib.Path(__file__).resolve().parent/'raw'
GLASSLESS = ('gate', 'archery-range', 'farm', 'pasture', 'hunters-lodge', 'work-yard', 'pillory-square', 'guard-post', 'discipline-yard', 'thrall-yard')   # open to the air; every other room's outdoors is seen through panes
def glass(im):  # the same pane everywhere: a pale tint, half see-through, with slanting streaks of shine
    a = np.asarray(im).astype(float); h, w = a.shape[:2]; y, x = np.mgrid[:h, :w]; u = (x+y*.55)/w*1672; k = np.zeros((h, w))
    for at, wide in ((0, 46), (74, 14), (330, 22), (380, 60)): k = np.maximum(k, np.clip(1-np.abs((u % 520)-at-wide/2)/(wide/2), 0, 1)**.5)
    ga = .2+.22*k; al = a[..., 3]/255; na = al+(1-al)*ga; rgb = (a[..., :3]*al[..., None]+np.array([214, 236, 244])*((1-al)*ga)[..., None])/np.maximum(na, 1e-6)[..., None]
    return Image.fromarray(np.dstack([rgb, na*255]).clip(0, 255).astype('uint8'), 'RGBA')
def cut(name):
    a = np.asarray(Image.open(RAW/f'pics/rooms/{name}.png').convert('RGB')).astype(float); d = np.sqrt(((a-[255, 0, 255])**2).sum(-1))
    K = np.median(a[d < 90], 0) if (d < 90).sum() > 500 else np.array([255., 0, 255]); d = np.sqrt(((a-K)**2).sum(-1))
    lab, n = N.label(d < 105)                                                       # a patch goes when it holds true magenta, the small gaps between spokes and beams too
    core = (N.sum(d < 48, lab, range(n+1)) >= 5)[lab] & (d < 105) if n else d < 0
    core &= lab > 0; band = N.binary_dilation(core, iterations=3) & ~core          # the soft edge: how much of it is magenta
    solid = ~(core | band); i = N.distance_transform_edt(~solid, return_distances=False, return_indices=True); F = a[i[0], i[1]]
    v = K-F; m = np.clip(((a-F)*v).sum(-1)/np.maximum((v*v).sum(-1), 1), 0, 1); al = np.where(core, 0, np.where(band, 1-m, 1)); rgb = np.where(band[..., None], F, a)
    near = N.distance_transform_edt(~core) < 9; ex = np.minimum(rgb[..., 0], rgb[..., 2])-rgb[..., 1]; hue = near & (ex > 12) & (np.abs(rgb[..., 0]-rgb[..., 2]) < 70)   # magenta light left on thin branches beside the cut
    rgb = np.where(hue[..., None], np.dstack([rgb[..., 0]-ex, rgb[..., 1], rgb[..., 2]-ex]), rgb)
    left = ((rgb[..., 0]-rgb[..., 1] > 70) & (rgb[..., 2]-rgb[..., 1] > 70) & (d < 130) & (al > .5)).mean()
    out = Image.fromarray(np.dstack([rgb, al*255]).clip(0, 255).astype('uint8'), 'RGBA'); (RAW/'cut/rooms').mkdir(parents=True, exist_ok=True); out = out if name.replace('try-', '').startswith(GLASSLESS) else glass(out); out.save(RAW/f'cut/rooms/{name}-open.png'); return out, float((al < .5).mean()), float(left)
if __name__ == '__main__':
    for x in sys.argv[1:]: _, s, l = cut(x); print(f'{x}: see-through {s:.1%}, magenta left {l:.2%}')
