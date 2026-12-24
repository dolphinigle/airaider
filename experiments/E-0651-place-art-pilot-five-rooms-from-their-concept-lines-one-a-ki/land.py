"""Lays v5's own panorama (a land and a season; the sky by code) behind the open rooms.  python3 land.py -> raw/shown/rooms/<id>-land.jpg"""
import sys, pathlib, numpy as np, importlib.util
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; RAW = H/'raw'; PANO = H.parents[1]/'v5/public/img/hold/pano'
s = importlib.util.spec_from_file_location('cutopen', H/'open.py'); O = importlib.util.module_from_spec(s); s.loader.exec_module(O)
SKY = {1: ((112, 178, 232), (214, 236, 246)), 2: ((74, 156, 230), (196, 230, 250)), 3: ((120, 160, 206), (248, 222, 190)), 4: ((150, 176, 206), (228, 236, 244))}
def room(name):  # the background with a sure alpha: the tool leaves the walls a few percent thin, so nearly solid becomes solid and nearly empty becomes empty; between them is glass
    r = Image.open(RAW/f'pics/rooms/{name}.png')
    if r.mode != 'RGBA' or (a := np.asarray(r)[..., 3].astype(float)).min() > 60: return O.cut(name)[0]   # the older magenta pictures
    r = r.copy(); r.putalpha(Image.fromarray((np.clip((a-20)/(205-20), 0, 1)*255).astype('uint8'))); return r
def behind(name, land, season, up=0, front=None, x=900):
    r = room(name); W, h = r.size; a, b = (np.array(c, float) for c in SKY[season]); g = np.linspace(0, 1, h)[:, None]**.8
    im = Image.fromarray(np.repeat((a+(b-a)*g)[:, None], W, 1).astype('uint8'), 'RGB').convert('RGBA')
    p = Image.open(PANO/f'{land}-s{season}.webp').convert('RGBA'); k = (.62 if up else .75)*h/p.height; p = p.resize((round(p.width*k), round(p.height*k)), Image.LANCZOS)
    im.alpha_composite(p.crop((x, 0, x+W, p.height)), (0, round(h*(.98 if up else .86))-p.height)) if h*(.98 if up else .86) >= p.height else None
    im.alpha_composite(r)
    if front:
        im.alpha_composite(Image.open(RAW/f'pics/rooms/{front}.png').convert('RGBA').resize((W, h), Image.LANCZOS))
    return im.convert('RGB')
JOBS = [(f'{r}-WB-{s}', 'plains', i, 0, f'{r}-WF', 900) for r in ('farm-T1', 'pasture-T2') for i, s in enumerate(('spring', 'summer', 'autumn', 'winter'), 1)] + [
 (f'{r}-WB{w}', l, i, up, None, 700) for r, l, up in (('guard-post-T1', 'hills', 1), ('pillory-square-T3', 'forest', 1), ('archery-range-T2', 'plains', 1), ('work-yard-T1', 'forest', 1), ('discipline-yard-T2', 'hills', 1), ('gate-T3', 'plains', 0)) for w, i in (('', 2), ('-winter', 4))] + [
 ('garden-T4-WB', 'plains', 4, 0, None, 700), ('thrall-yard-T2-WB', 'desert', 2, 1, None, 700)]
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    def one(j): behind(*j[:5], x=j[5]).save(RAW/f'shown/rooms/{j[0]}-land.jpg', quality=90); return j[0]
    todo = [j for j in JOBS if (len(sys.argv) < 2 or j[0] in sys.argv[1:]) and (RAW/f'pics/rooms/{j[0]}.png').exists()]
    print('missing', [j[0] for j in JOBS if j not in todo])
    for j in todo: one(j)
    print(len(todo), 'done')
