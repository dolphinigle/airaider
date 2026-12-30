"""The four Ports into the game's files (D-1103 point 3927): python3 -B portgame.py
  v6/fort/rooms/port-t<n>[-winter].webp       the sky open (as the Gate's), all else as accepted; the pictures as painted: raw/port/painted/
  v6/fort/rooms/outside/port-t<n>[-winter].webp   red: how much of the day's light falls on a point; green: water; blue: land outside. outside.json: the horizon, the middle of the opening
  v6/fort/cloth/port-t1, -t3[-winter].webp             the rooms without their cloth, opened the same way (behind the sails is cave rock, no sky)"""
import json, os, shutil; import numpy as np; from PIL import Image; from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); V = os.path.realpath(H + '/../../v6/fort'); P = H + '/raw/port'; os.makedirs(P + '/painted', exist_ok=True); os.makedirs(V + '/rooms/outside', exist_ok=True); C = json.load(open(V + '/cloth/cloth.json')); O = {}
for n in (1, 2, 3, 4):
    for s in ('', '-winter'):
        r = f'port-t{n}{s}'; g = f'{V}/rooms/{r}.webp'
        if not os.path.exists(f'{P}/painted/{r}.webp'): assert np.asarray(Image.open(g).convert('RGBA'))[..., 3].min() == 255, r + ': already open'; shutil.copy(g, f'{P}/painted/{r}.webp')
        o = np.asarray(Image.open(f'{P}/{r}-out.png').convert('RGB')); Image.fromarray(o).save(f'{V}/rooms/outside/{r}.webp', 'WEBP', lossless=True, method=6); a = np.asarray(Image.open(f'{P}/{r}.webp').convert('RGBA')); shutil.copy(f'{P}/{r}.webp', g)
        w = (o[..., 1] > 127).sum(1); x = np.where(a[..., 3] < 60)[1]; O[r] = dict(horizon=int(np.where(w > .3 * w.max())[0].min()), middle=int(np.median(x)))
for r in ('port-t1', 'port-t3', 'port-t1-winter', 'port-t3-winter'):
    f = f'{V}/cloth/{r}.webp'; k = f'{P}/painted/{r}-cloth.webp'; os.path.exists(k) or shutil.copy(f, k); b = np.asarray(Image.open(k).convert('RGBA')).copy(); a = np.asarray(Image.open(f'{P}/{r}.webp').convert('RGBA')); painted = np.asarray(Image.open(f'{P}/painted/{r}.webp').convert('RGB')).astype(float); al = a[..., 3].astype(float) / 255
    c = b[..., :3].astype(float); same = np.abs(c - painted).max(2) < 40; new = nd.binary_opening(~same, iterations=1); new = nd.binary_dilation(new, iterations=3)     # where cloth hung
    al[new] = np.where(al[new] < .2, 1, al[new]) if r.startswith('port-t3') else al[new]
    m = ~new & (al < 1); c[m] = a[..., :3][m]; Image.fromarray(np.dstack([c, al * 255]).round().clip(0, 255).astype('uint8'), 'RGBA').save(f, 'WEBP', quality=95, method=6, exact=True)
    print(r, 'cloth hung on', int(new.sum()), 'open there', int((new & (al < .5)).sum())); g = Image.new('RGB', (1774, 887), '#ff8800'); z = Image.open(f); g.paste(z, (0, 0), z); g.save(f'{H}/raw/tmp/{r}-cloth.jpg', quality=93)
json.dump(dict(what="Rooms whose opening shows the game's own sky, sea light and weather (airaider D-1103 points 3916, 3926, 3927; docs/design/land-and-sky.md 'The Port'). <room>.webp: red = how much of the day's light falls on a point, green = water, blue = land outside. horizon and middle of the opening in pixels of the 1774 x 887 picture", rooms=O), open(V + '/rooms/outside/outside.json', 'w'), indent=1); print(O)
