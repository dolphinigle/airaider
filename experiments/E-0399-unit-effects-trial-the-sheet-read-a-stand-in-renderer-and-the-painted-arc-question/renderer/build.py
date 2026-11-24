"""E-0399 step 2: the stand-in renderer's builder. Copies each read set's frames, scaled to about 300 px tall (one scale per set, so a
set's shared registration holds), and writes data.json: the reads (reads/<set>.fx.json, written by tools/fx-read.py) with every pixel
coordinate scaled to match, plus each set's kind, height in cm, material, body colour and each frame's foot band (the opaque columns in
the lowest 6% of the figure, for the contact shadow). The page is index.html + app.js + particles.js (a copy of docs/design/particles.js).

  python3 experiments/E-0399-*/renderer/build.py
"""
import glob, json, os, shutil
import numpy as np
from PIL import Image, ImageColor

HERE = os.path.dirname(os.path.abspath(__file__))
EXP = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(EXP, '..', '..'))
E0393 = glob.glob(os.path.join(REPO, 'experiments', 'E-0393-*', 'samples', 'frames'))[0]
FOE1 = os.path.join(REPO, 'v5', 'public', 'img', 'units', 'foes', 'type')
UNITS = os.path.join(REPO, 'v5', 'public', 'img', 'units')
TARGET_H = 300

MERCS = {'m-shield': 'northerner-man/weapon-and-shield', 'm-bow': 'elf-woman/bow', 'm-fire': 'southerner-woman/fire-magic',
         'm-companion': 'wolfkin-man/animal-companion', 'm-mining': 'dragonkin-man/mining', 'm-heavy': 'orc-woman/two-handed-heavy',
         # the ranged casters (D-1103 point 257)
         'm-frost': 'catkin-woman/frost-magic', 'm-lightning': 'westerner-man/lightning-magic', 'm-dark': 'elf-man/dark-magic',
         'm-holy': 'easterner-woman/holy', 'm-nature': 'northerner-woman/nature', 'm-elemental': 'dragonkin-woman/elemental-magic'}
LABEL = {'m-shield': 'Northerner, sword and shield', 'm-bow': 'Elf, bow', 'm-fire': 'Southerner, fire magic', 'm-companion': 'Wolfkin, animal companion',
         'm-mining': 'Dragonkin, mining', 'm-heavy': 'Orc, two-handed heavy', 'm-frost': 'Catkin, frost magic', 'm-lightning': 'Westerner, lightning magic',
         'm-dark': 'Elf, dark magic', 'm-holy': 'Easterner, holy', 'm-nature': 'Northerner, nature', 'm-elemental': 'Dragonkin, elemental magic'}
MATERIAL = {'skeletons': 'bone', 'constructs': 'stone', 'plants': 'plant', 'slimes': 'slime', 'ghosts': 'spirit'}  # every other set is flesh
FOE3 = ['greenskins', 'dragons', 'slimes', 'beasts', 'skeletons']
FOE1S = ['cultists', 'mermen', 'constructs', 'plants', 'soldiers', 'inquisitors', 'demons', 'ghosts']
PAINTED = [f'p-{t}-{v}' for t in ['greenskins', 'skeletons', 'dragons'] for v in ['slight', 'clean']]


def source(name, role):
    if name in MERCS: return os.path.join(UNITS, f'{MERCS[name]}-{role}.webp')
    if name.startswith('p-'): return os.path.join(EXP, 'frames', f'{name[2:]}-{role}.webp')
    if name in FOE3: return os.path.join(E0393, f'{name}-{role}.webp')
    return os.path.join(FOE1, f'{name}-{role}.webp')


def cm_of(name):
    if name in MERCS:
        return json.load(open(os.path.join(REPO, 'v5', 'src', 'web', 'unit-art.json')))['v3'][MERCS[name]]['cm']
    base = name[2:].rsplit('-', 1)[0] if name.startswith('p-') else name
    if base in FOE3: return json.load(open(os.path.join(E0393, 'foe-art.json')))[base]['cm']
    return json.load(open(os.path.join(REPO, 'v5', 'src', 'web', 'foe-art.json')))[base]['cm']


def hexcolor(c):
    """The read answers some colours as names ('orange', 'pink-gold'); particles.js wants a hex code. A name is converted, a compound
    name takes its first word, anything else is dropped (the type's own colour is used)."""
    if isinstance(c, str) and len(c) == 7 and c.startswith('#'): return c
    for name in ([c, c.split('-')[0]] if isinstance(c, str) else []):
        try: return '#%02x%02x%02x' % ImageColor.getrgb(name)[:3]
        except ValueError: pass
    return None


def scale_pts(o, s):
    if isinstance(o, list) and len(o) == 2 and all(isinstance(v, (int, float)) for v in o): return [round(o[0] * s, 1), round(o[1] * s, 1)]
    if isinstance(o, list) and len(o) == 4 and all(isinstance(v, (int, float)) for v in o): return [round(v * s, 1) for v in o]
    return o


def main():
    names = FOE3 + FOE1S + list(MERCS) + PAINTED
    fdir = os.path.join(HERE, 'frames'); shutil.rmtree(fdir, ignore_errors=True); os.makedirs(fdir)
    out = {'v': 1, 'targetH': TARGET_H, 'sets': {}, 'missing': []}
    for name in names:
        rp = os.path.join(EXP, 'reads', f'{name}.fx.json')
        if not os.path.exists(rp): out['missing'].append(name); continue
        rd = json.load(open(rp))
        H0 = next(iter(rd['frames'].values()))['size'][1]
        s = TARGET_H / H0
        frames = {}
        body = None
        for role, f in rd['frames'].items():
            src = source(name, role)
            im = Image.open(src).convert('RGBA')
            assert list(im.size) == f['size'], (name, role, im.size, f['size'])
            w, h = round(im.width * s), round(im.height * s)
            small = im.resize((w, h), Image.LANCZOS)
            fn = f'{name}-{role}.webp'
            small.save(os.path.join(fdir, fn), 'WEBP', quality=82, method=4)
            a = np.asarray(im.getchannel('A')) > 40
            x0, y0, x1, y1 = f['box']
            band = a[max(y0, int(y1 - 0.06 * (y1 - y0))):y1 + 1, :]
            cols = np.nonzero(band.any(axis=0))[0]
            foot = [round(cols.min() * s, 1), round(cols.max() * s, 1)] if len(cols) else [x0 * s, x1 * s]
            if role == 'idle':  # the body colour round the chest (a slime's splat takes it)
                cx, cy = f['points']['chest']; r = int(0.06 * (y1 - y0))
                px = np.asarray(im)[max(0, int(cy) - r):int(cy) + r, max(0, int(cx) - r):int(cx) + r].reshape(-1, 4)
                px = px[px[:, 3] > 200][:, :3]
                if len(px): body = '#%02x%02x%02x' % tuple(int(v) for v in np.median(px, axis=0))
            items = [{k: ([[round(c[0] * s, 1), round(c[1] * s, 1), round(c[2] * s, 1)] for c in v] if k == 'glow' else scale_pts(v, s)) for k, v in it.items()} for it in f['items']]
            pts = {k: (v if k.startswith('_') else scale_pts(v, s)) for k, v in f['points'].items()}
            frames[role] = {'src': f'frames/{fn}', 'size': [w, h], 'box': scale_pts(f['box'], s), 'points': pts, 'items': items,
                            'sources': [dict(src, color=hexcolor(src.get('color'))) if hexcolor(src.get('color')) else {k: v for k, v in src.items() if k != 'color'} for src in f['sources']],
                            'foot': foot}
        arcs = {k: {kk: scale_pts(vv, s) if kk in ('from', 'to', 'via', 'pivot', 'gripFrom', 'gripTo', 'baseFrom', 'baseTo') else vv for kk, vv in a.items()} for k, a in rd['arcs'].items()}
        base = name[2:].rsplit('-', 1)[0] if name.startswith('p-') else name
        kind = 'merc' if name in MERCS else 'painted' if name.startswith('p-') else 'foe'
        label = LABEL.get(name) or (f'{base} ({name.rsplit("-", 1)[1]} painted arc)' if kind == 'painted' else base)
        out['sets'][name] = {'name': name, 'label': label, 'kind': kind, 'layout': rd['layout'], 'base': base, 'scale': round(s, 5), 'srcH': H0,
                             'cm': cm_of(name), 'material': 'flesh' if kind == 'merc' else MATERIAL.get(base, 'flesh'), 'body': body or '#7fd16a',
                             'frames': frames, 'arcs': arcs, 'flags': rd['checks']['flags']}
    json.dump(out, open(os.path.join(HERE, 'data.json'), 'w'), separators=(',', ':'))
    shutil.copy(os.path.join(REPO, 'v5', 'src', 'web', 'stage', 'particles.js'), os.path.join(HERE, 'particles.js'))
    tot = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(HERE) for f in fs)
    print(f'{len(out["sets"])} sets, missing {out["missing"]}, folder {tot / 1e6:.2f} MB')


if __name__ == '__main__':
    main()
