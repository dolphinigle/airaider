"""The Port's entry on the effects page: port(folder of E-0755). Used by E-0744 page.py"""
WAS = 'painted'      # raw/port/painted: the pictures as they were accepted, before their sky was cut out
def port(D):
    import json, base64, io, glob; from PIL import Image
    u = lambda f, q=90, m='webp': 'data:image/%s;base64,' % m + base64.b64encode(open(f, 'rb').read() if q is None else (lambda b: (Image.open(f).save(b, m.upper(), quality=q, method=6, **({'exact': True} if m == 'webp' else {})), b.getvalue())[1])(io.BytesIO())).decode()
    e = json.load(open(D + '/../../v6/fort/rooms/effects.json')); e = e.get('rooms', e); out = []
    s = glob.glob(D + '/../E-0700-*')[0]; B = json.loads(__import__('re').search(r'SKYDATA=\{"clouds": (\[\[.*?\]\])', open('/mnt/work/airaider/airaider-splash/pages/fort-land/index.html').read())[1]); cl = u('/mnt/work/airaider/airaider-splash/pages/fort-land/sky/clouds.webp', None); import numpy as np
    for n, t in ((1, 'Dock, tier 1'), (2, 'Stone Dock, tier 2'), (3, 'Merchant Dock, tier 3'), (4, 'Port, tier 4')):
        o = {}
        for k, r in (('usual', f'port-t{n}'), ('winter', f'port-t{n}-winter')):
            sea = np.asarray(Image.open(f'{D}/raw/port/{r}-out.png'))[..., 1] > 127; w = sea.sum(1); hor = int(np.where(w > .3 * w.max())[0].min()) if k == 'usual' else hor
            E = e[r]['effects']; o[k] = dict(src=u(f'{D}/raw/port/{r}.webp', 88), out=u(f'{D}/raw/port/{r}-out.png', None, 'png'), was=u(f'{D}/../../v6/fort/rooms/{r}.webp' if not WAS else f'{D}/raw/port/{WAS}/{r}.webp', 82), E=E, lamps=[[*(q.get('start') or [q['x'], q['y']]), .42 if q['h'] > .18 else .3] for q in E if q['kind'] == 'glow' or q['kind'] == 'flame'])
        sky = np.asarray(Image.open(f'{D}/raw/port/port-t{n}.webp').convert('RGBA'))[..., 3] < 60; x = np.where(sky.any(0))[0]
        out.append(dict(t=t, c='', port=dict(w=1774, h=887, hor=hor, mid=round(float(np.median(np.where(sky)[1])) / 1774, 3), clouds=cl, boxes=B, **o)))
    out[0]['c'] = 'Only the sky was cut out; everything else is the picture you accepted. Press a weather, then an hour.'; return out
