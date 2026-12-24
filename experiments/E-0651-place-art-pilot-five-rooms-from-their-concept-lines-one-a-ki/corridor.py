"""The rooms as the fort shows them: behind the accepted facade, with the walkway, a walker and the rail in front (E-0606's own pieces and places; T3 pieces for T1 to T3 rooms, T4 for T4).  python3 corridor.py <slug-T#s> ..."""
import sys, json, pathlib, numpy as np; from PIL import Image
E = next(pathlib.Path('..').glob('E-0606-*'))/'raw/parts'
for r in sys.argv[1:]:
    t4 = '-T4' in r; L = json.loads((E/('layout-broker.json' if t4 else 'layout-smithy.json')).read_text()); D = E/('demo-broker' if t4 else 'demo-smithy'); im = Image.new('RGBA', (L['W'], L['H']), L['bg'])
    rm = next(i for l in L['layers'] if l['key'] == 'room' for i in l['items']); ppl = [rm['x']+q['x']/100*rm['w'] for q in json.loads(pathlib.Path(f'raw/places/rooms/{r}-X.json').read_text())['places']]
    def put(src, it, x=None):
        f = next(D.glob(src.split('.')[0]+'.*')); p = Image.open(f).convert('RGBA').resize((it['w'], it['h']), Image.LANCZOS); im.alpha_composite(p.crop((0, 0, min(p.width, L['W']-(x or it['x'])), min(p.height, L['H']-it['y']))), (x or it['x'], it['y']))
    for l in L['layers']:
        for it in l['items']:
            if l['key'] == 'room' and 'src' in it: rx, ry = it['x'], it['y']; im.alpha_composite(Image.open(f'raw/shown/rooms/{r}-X.jpg').convert('RGBA').resize((it['w'], it['h']), Image.LANCZOS), (rx, ry))
            elif l['key'] in ('facade', 'walkway', 'rail'):
                if 'src' in it:
                    if it['x'] < L['W']: put(it['src'], it)
                    if l['key'] == 'facade': fa = np.asarray(Image.open(D/'facade.png').convert('RGBA').resize((it['w'], it['h'])))[ry-it['y']:, rx-it['x']:][:, :1672, 3] > 128; print(r, 'facade hides of the room: top 6%', f'{fa[:56].mean():.0%}', 'top fifth', f'{fa[:188].mean():.0%}')
                elif 'frames' in it: put(it['frames'][0], it, max(range(20, L['W']-it['w']-20, 10), key=lambda x: min(abs(x+it['w']/2-c) for c in ppl)))   # the walker in the widest gap, over nobody's face
    pathlib.Path('raw/shown/corridor').mkdir(exist_ok=True); im.convert('RGB').save(f'raw/shown/corridor/{r}.jpg', quality=92)
