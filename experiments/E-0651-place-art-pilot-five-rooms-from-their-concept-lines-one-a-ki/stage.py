"""A finished room with our sprites: background (outdoors laid in), people at the places and sizes Haiku read (scale.py), the one foreground over them, lined up with the whole picture by code.  python3 stage.py <slug-T#k> ..."""
import sys, json, itertools, runpy, numpy as np, fit as F, land; from PIL import Image; from scipy import ndimage as N, signal
P = F.P; RAW = F.RAW; g = lambda im: (lambda a: np.hypot(N.sobel(a, 0), N.sobel(a, 1)))(N.gaussian_filter(np.asarray(im.convert('L')).astype(float), 1))
import importlib.util as iu; _s = iu.spec_from_file_location('place0', F.H/'place.py' if hasattr(F, 'H') else 'place.py'); _m = iu.module_from_spec(_s); _s.loader.exec_module(_m); P_CAST = _m.CAST
WHO = {'war-room': 'warroom-T3', 'bathhouse': 'bathhouse-T4'}
def front(r):   # the tool may give the piece back larger, smaller or stretched: the width, height and shift whose colours fit the whole picture best, coarse then fine
    f = P.lift(Image.open(RAW/f'pics/rooms/{r}-WF.png')).resize((1672, 941), Image.LANCZOS); w = Image.open(RAW/f'pics/rooms/{r}-W.png').convert('RGB'); bb = f.getbbox(); f = f.crop(bb)
    def best(z, KX, KY, near=None):
        W = np.asarray(w.resize((1672//z, 941//z), Image.LANCZOS)).astype(float); H_, W_ = W.shape[:2]; pad = 60//z*2; Wp = np.pad(W, ((pad, pad), (pad, pad), (0, 0)), constant_values=-300); b = (1e9,)
        for kx in KX:
            for ky in KY:
                s = np.asarray(f.resize((max(8, round(f.width*kx/z)), max(8, round(f.height*ky/z))), Image.LANCZOS)).astype(float); a = (s[..., 3] > 200).astype(float); h, l = a.shape
                if h > Wp.shape[0] or l > Wp.shape[1]: continue
                e = sum(signal.fftconvolve(Wp[..., c]**2, a[::-1, ::-1], 'valid')-2*signal.fftconvolve(Wp[..., c], (a*s[..., c])[::-1, ::-1], 'valid')+(a*s[..., c]**2).sum() for c in range(3))/a.sum()/3
                q = np.unravel_index(e.argmin(), e.shape)
                if e[q] < b[0]: b = (float(e[q]), kx, ky, (q[1]-pad)*z, (q[0]-pad)*z)
        return b
    _, kx, ky, _, _ = best(8, np.arange(.6, 1.42, .04), np.arange(.6, 1.42, .04)); e, kx, ky, x, y = best(4, np.arange(kx-.04, kx+.041, .01), np.arange(ky-.04, ky+.041, .01))
    o = Image.new('RGBA', (1672, 941)); o.paste(f.resize((round(f.width*kx), round(f.height*ky)), Image.LANCZOS), (x, y)); o.save(RAW/f'pics/rooms/{r}-FX.png'); print(r, f'foreground put back at {kx:.0%} by {ky:.0%}, from {bb[0]},{bb[1]} to {x},{y}; colours off by {e**.5:.0f} of 255'); return o
for r in sys.argv[1:]:
    j = json.loads((RAW/f'places/rooms/{r}-W.json').read_text()); P.LINE[r] = j['line']; b = r.rsplit('-', 1)[0]; key = f'rooms/{r}-X'; cast = P_CAST[WHO[b]] if b in WHO else F.CAST[f'rooms/{r[:-1]}']; F.CAST[f'rooms/{r}'] = P.CAST[key] = cast
    land.behind(r+'-WB', 'plains', 2, 1, None, 700).resize((1672, 941), Image.LANCZOS).save(RAW/f'pics/{key}.png'); fp = RAW/f'pics/{key}-front.png'; fp.unlink(missing_ok=True)
    if (RAW/f'pics/rooms/{r}-WF.png').exists(): front(r).save(fp)
    if b == 'prison': sys.argv = ['cells.py', r]; runpy.run_path('cells.py'); continue
    n = len(cast); ps = j['places']; gap = 17
    ok = [c for c in itertools.combinations(range(len(ps)), n) if min([abs(ps[a]['x']-ps[b_]['x']) for a, b_ in itertools.combinations(c, 2)] or [99]) >= gap] or [max(itertools.combinations(range(len(ps)), n), key=lambda c: min(abs(ps[a]['x']-ps[b_]['x']) for a, b_ in itertools.combinations(c, 2)))]
    c = ok[0]
    if b == 'bathhouse': c = sorted(c, key=lambda i: -ps[i]['y'])   # the attendant beside the bath, the mercs at it
    (RAW/f'places/{key}.json').write_text(json.dumps(dict(places=[dict(x=ps[i]['x'], y=ps[i]['y'], behind=False, why=ps[i]['beside']) for i in c]))); P.show(key); print('  sizes', [ps[i]['h'] for i in c])
