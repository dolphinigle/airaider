"""Lays v5's own panorama (a land and a season; the sky by code) behind the open rooms.  python3 land.py -> raw/shown/rooms/<id>-land.jpg"""
import sys, pathlib, importlib.util, numpy as np
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; RAW = H/'raw'; PANO = H.parents[1]/'v5/public/img/hold/pano'
s = importlib.util.spec_from_file_location('cutopen', H/'open.py'); O = importlib.util.module_from_spec(s); s.loader.exec_module(O)
SKY = {1: ((112, 178, 232), (214, 236, 246)), 2: ((74, 156, 230), (196, 230, 250)), 3: ((120, 160, 206), (248, 222, 190)), 4: ((150, 176, 206), (228, 236, 244))}
def behind(name, land, season, up=0, front=None, x=900):
    r, _, _ = O.cut(name); W, h = r.size; a, b = (np.array(c, float) for c in SKY[season]); g = np.linspace(0, 1, h)[:, None]**.8
    im = Image.fromarray(np.repeat((a+(b-a)*g)[:, None], W, 1).astype('uint8'), 'RGB').convert('RGBA')
    p = Image.open(PANO/f'{land}-s{season}.webp').convert('RGBA'); k = (.62 if up else .75)*h/p.height; p = p.resize((round(p.width*k), round(p.height*k)), Image.LANCZOS)
    im.alpha_composite(p.crop((x, 0, x+W, p.height)), (0, round(h*(.98 if up else .86))-p.height)) if h*(.98 if up else .86) >= p.height else None
    im.alpha_composite(r)
    if front:
        f = RAW/f'pics/rooms/{front}.png'; sys.path.insert(0, str(H.parents[1]/'v5/server/unitart')); import magenta_key as K
        q = K.key(np.asarray(Image.open(f).convert('RGB').resize((W, h), Image.LANCZOS))); im.alpha_composite(Image.fromarray(np.asarray(q[0] if isinstance(q, tuple) else q).astype('uint8'), 'RGBA'))
    return im.convert('RGB')
JOBS = [(f'{r}-WB-{s}', 'plains', i, 0, f'{r}-WF', 900) for r in ('farm-T1', 'pasture-T2') for i, s in enumerate(('spring', 'summer', 'autumn', 'winter'), 1)] + [
 ('guard-post-T1-WB', 'hills', 2, 1, None, 700), ('guard-post-T1-WB-winter', 'hills', 4, 1, None, 700), ('pillory-square-T3-WB', 'forest', 3, 1, None, 700), ('archery-range-T2-WB', 'plains', 2, 1, None, 700),
 ('thrall-yard-T2-WB', 'desert', 2, 1, None, 700), ('work-yard-T1-WB', 'forest', 1, 1, None, 700), ('garden-T4-WB', 'plains', 4, 0, None, 700), ('gate-T3-WB', 'plains', 1, 0, None, 700), ('port-T2-WB', 'waterside', 2, 0, None, 700), ('library-T4-WB', 'hills', 3, 1, None, 700), ('dormitory-T2-WB', 'forest', 2, 1, None, 700)]
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    def one(j): behind(*j[:5], x=j[5]).save(RAW/f'shown/rooms/{j[0]}-land.jpg', quality=90); return j[0]
    todo = [j for j in JOBS if (len(sys.argv) < 2 or j[0] in sys.argv[1:]) and (RAW/f'pics/rooms/{j[0]}.png').exists()]
    print('missing', [j[0] for j in JOBS if j not in todo])
    for j in todo: one(j)
    print(len(todo), 'done')
