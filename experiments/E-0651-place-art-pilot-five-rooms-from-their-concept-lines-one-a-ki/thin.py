"""Thin front pieces (the Prison's bars) come back a few pixels off when redrawn, so code cuts them out of the whole picture: they are where W and WB differ, near WF's shape.  python3 thin.py rooms/prison-T3 -> raw/cut/<id>-X-front.png, raw/shown/<id>-X.jpg"""
import sys, json, pathlib, numpy as np, fit as F; from PIL import Image; from scipy import ndimage as N
import land
back = lambda r: land.behind(pathlib.Path(r).name+'-WB', 'hills', 3, 0, None).resize((1672, 941), Image.LANCZOS)  # its windows over the panorama
for r in sys.argv[1:]:
    W, B = (np.asarray(Image.open(F.RAW/f'pics/{r}-{x}.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(float) for x in ('W', 'WB'))
    f = Image.open(F.RAW/f'pics/{r}-WF.png').convert('RGB').resize(W.shape[1::-1], Image.LANCZOS); q = F.K.key(np.asarray(f)); q = np.asarray(q[0] if isinstance(q, tuple) else q); near = N.binary_dilation(q[..., 3] > 128, iterations=7)
    d = N.gaussian_filter(np.abs(W-B).max(-1), .8); core = N.binary_closing((d > 34) & near, np.ones((5, 3))); lab, n = N.label(core); size = N.sum(core, lab, range(n+1)); core = size[lab] > 500
    a = N.gaussian_filter(core.astype(float), .8); out = np.dstack([W, (a*255).clip(0, 255)]).astype('uint8'); k = r+'-X'; img = Image.fromarray(out, 'RGBA'); img.save(F.RAW/f'cut/{k}-front.png')
    m = Image.new('RGBA', img.size, (255, 0, 255, 255)); m.alpha_composite(img); m.convert('RGB').save(F.RAW/f'pics/{k}-front.png')
    F.P.CAST[k] = F.CAST[r]; back(r).save(F.RAW/f'pics/{k}.png'); print(k, 'front covers', round(float(core.mean()), 3)); F.P.show(k)
