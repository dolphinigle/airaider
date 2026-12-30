"""The Port's entry on the effects page: port(folder of E-0755). Used by E-0744 page.py"""
def port(D):
    import json, base64, io, glob; from PIL import Image
    u = lambda f, q=90, m='webp': 'data:image/%s;base64,' % m + base64.b64encode(open(f, 'rb').read() if q is None else (lambda b: (Image.open(f).save(b, m.upper(), quality=q, method=6, **({'exact': True} if m == 'webp' else {})), b.getvalue())[1])(io.BytesIO())).decode()
    e = json.load(open(D + '/../../v6/fort/rooms/effects.json')); e = e.get('rooms', e); o = {}
    for k, r in (('usual', 'port-t1'), ('winter', 'port-t1-winter')):
        E = e[r]['effects']; o[k] = dict(src=u(f'{D}/raw/port/{r}.webp', 92), out=u(f'{D}/raw/port/{r}-out.png', None, 'png'), was=u(f'{D}/../../v6/fort/rooms/{r}.webp', 88), E=E, lamps=[[*q['start'], .42 if q['h'] > .18 else .3] for q in E if q['kind'] == 'glow'])
    s = glob.glob(D + '/../E-0700-*')[0]; B = json.loads(__import__('re').search(r'SKYDATA=\{"clouds": (\[\[.*?\]\])', open('/mnt/work/airaider/airaider-splash/pages/fort-land/index.html').read())[1])
    return [dict(t='The first Port', c='A new company starts with this one. Only the sky was cut out; the cave, the boat, the sea and the islands are the picture you accepted. Press a weather, then an hour.', port=dict(w=1774, h=887, hor=333, clouds=u('/mnt/work/airaider/airaider-splash/pages/fort-land/sky/clouds.webp', None), boxes=B, **o))]
