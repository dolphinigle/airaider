"""The company's people back in the drawn rooms, on the anchor room's own spots (E-0651 spots.py), the outdoors laid into the magenta windows.  python3 stage.py -> raw/shown/<id>.jpg
The barkeep stands behind the bar: the new picture's own pixels under the shape of the accepted bar go over them (raw/front-T#.txt = no: bar moved, leave the barkeep out)."""
import sys, os, json, pathlib, shutil
H = pathlib.Path(__file__).resolve().parent; O = next(H.parent.glob('E-0651-*')); os.chdir(O); sys.path.insert(0, str(O)); sys.argv = sys.argv[:1]+['']
import spots as S; from PIL import Image
D = O/'raw/pics/rooms'; (H/'raw/shown').mkdir(exist_ok=True)
SKIP = set((H/'no-barkeep.txt').read_text().split()) if (H/'no-barkeep.txt').exists() else set()
for k, name in (('tavern', 'tavern'), ('torture-chamber', 'torture')):
    sp = json.loads((O/f'raw/places/spots/{k}.json').read_text()); old = S.ROOMS[k]; front0 = Image.open(D/f'{old[0]}-front.png').convert('RGBA').resize((1672, 941), Image.LANCZOS) if k == 'tavern' else None
    for n in [f'{i}{v}' for i in range(1, 7) for v in ('', 'b', 'c')]:
        p = H/f'raw/pics/{name}-T{n}.png'
        if (H/f'raw/shown/{name}-T{n}.jpg').exists(): continue
        if not p.exists(): p = H/f'raw/ref/{name}-T{n}.png'
        if not p.exists(): continue
        f = f'six-{name}-T{n}n2'; Image.open(p).convert('RGB').resize((1672, 941), Image.LANCZOS).save(D/f'{f}.png'); S.ROOMS[k] = (f, *old[1:]); im = S.room(k)[0]; im.convert('RGB').save(H/f'raw/shown/{name}-T{n}-empty.jpg', quality=92)
        bar = None
        if front0: bar = im.copy(); bar.putalpha(front0.getchannel('A'))
        for q, (who, _, u, fr) in sorted(zip(sp['chosen'], old[3]), key=lambda t: t[0]['y']):
            if who == 'Barkeep' and f'T{n}' in SKIP: continue
            S.paste(im, u, fr, q['x'], q['y'], 48*q['size']/100, S.LIGHT[k][1])
            if who == 'Barkeep': im.alpha_composite(bar)
        im.convert('RGB').save(H/f'raw/shown/{name}-T{n}.jpg', quality=92); print(name, n)
    S.ROOMS[k] = old
