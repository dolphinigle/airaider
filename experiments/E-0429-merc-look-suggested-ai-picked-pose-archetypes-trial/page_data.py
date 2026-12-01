"""E-0429: the gallery data (splash and faces from the split redraw, split.mjs + cut2.py; frames from the first sheets) for the Unit Art Pipeline page. Writes out/<tag>-splash.webp (the cut splash, long side 768), out/<tag>-faces.webp
(the four faces in a row), out/<tag>-strip.webp (the 14 cut frames in sheet order side by side on one ground line, each at the sheet's
read scale), out/<tag>-sheet.webp (the whole sheet as drawn, long side 768), all transparent; and page-data.json.
  python3 page_data.py <tag> ...      (the regenerate demo's tag is "<merc>-regen")"""
import json, os, sys
import numpy as np
from PIL import Image
from common import *

OUT = os.path.join(HERE, 'out'); CUT = os.path.join(HERE, 'raw', 'cut'); os.makedirs(OUT, exist_ok=True)
ORDER = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
SLOT_OF = {'idle': 'idle', 'idle-b': 'idle', 'leisure': 'leisure', 'rest': 'rest', 'rest-b': 'rest', 'serious': 'serious', 'hurt': 'hurt', 'celebrate': 'victory',
           'work': 'work', 'work-b': 'work', 'walk': None, 'walk-b': None, 'windup': 'windup', 'attack': 'attack'}


def webp(im, path): im.save(path, 'WEBP', quality=88, method=5); return os.path.relpath(path, HERE)


def images(tag, k):
    sp = Image.open(os.path.join(CUT, f'{tag}-splash.webp')).convert('RGBA'); f = 768 / max(sp.size)
    paths = {'splash': webp(sp.resize((round(sp.width * f), round(sp.height * f)), Image.LANCZOS), os.path.join(OUT, f'{tag}-splash.webp'))}
    faces = [Image.open(os.path.join(CUT, f'{tag}-{n}.webp')).convert('RGBA') for n in ['face', 'face-happy', 'face-serious', 'face-shocked']]
    row = Image.new('RGBA', (256 * 4 + 24, 256))
    for i, im in enumerate(faces): row.paste(im, (i * 264, 0))
    paths['faces'] = webp(row, os.path.join(OUT, f'{tag}-faces.webp'))
    frames, s = [], 0.75 * k  # the strip: each 512-tall canvas at 75% times the read scale, cropped to its figure across, feet on one line
    for n in ORDER:
        im = Image.open(os.path.join(CUT, f'{tag}-{n}.webp')).convert('RGBA'); a = np.asarray(im)[..., 3] > 20
        xs = np.where(a.any(0))[0]; x0, x1 = max(0, xs.min() - 12), min(im.width, xs.max() + 13)
        im = im.crop((x0, 0, x1, im.height)); frames.append(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS))
    H = max(f.height for f in frames); W = sum(f.width for f in frames) + 16 * (len(frames) - 1)
    strip = Image.new('RGBA', (W, H)); x = 0
    for f in frames: strip.paste(f, (x, H - f.height)); x += f.width + 16
    paths['strip'] = webp(strip, os.path.join(OUT, f'{tag}-strip.webp')); paths['strip_order'] = ORDER
    sh = Image.open(os.path.join(HERE, 'raw', 'art', f'{tag}-sheet.png')).convert('RGBA'); f = 768 / max(sh.size)
    paths['sheet'] = webp(sh.resize((round(sh.width * f), round(sh.height * f)), Image.LANCZOS), os.path.join(OUT, f'{tag}-sheet.webp'))
    return paths


def entry(tag):
    M = {m['id']: m for m in json.load(open(os.path.join(HERE, 'mercs.json')))}
    L = json.load(open(os.path.join(HERE, 'looks', tag + '.json')))
    dpath = os.path.join(HERE, 'deals', tag + '.json'); D = json.load(open(dpath))
    m = M[tag.split('-')[0]] | D.get('merc_edit', {})
    luna = json.load(open(os.path.join(HERE, 'raw', 'luna', tag + '.json')))
    C = [c for c in json.load(open(os.path.join(HERE, 'cost.json'))) if c['tag'] in (tag, 'splash-' + tag, 'sheet-' + tag, 'splash2-' + tag, 'faces2-' + tag)]
    sp = L.get('spec_drawn') or L['spec']; written = L['spec']; ps = L['pose_sources']; chk = L.get('check', {})
    poses = []
    for slot in ['splash', 'idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure', 'rest', 'work', 'face-neutral', 'face-happy', 'face-serious', 'face-shocked']:
        if slot.startswith('face-'): wl, dl = written['faces'].get(slot[5:]), sp['faces'].get(slot[5:])
        else: wl, dl = written['poses'].get(slot), sp['poses'].get(slot)
        poses.append({'slot': slot, 'dealt': [a['name'] for a in D['poses'].get(slot, [])], 'from': ps[slot]['from'], 'archetype': ps[slot]['archetype'],
                      'written': wl, 'drawn': dl, 'fell_back': slot in chk.get('fallback', []), 'check_errors': chk.get('by_slot', {}).get(slot, [])})
    return {'tag': tag, 'merc': {k: m.get(k) for k in ['id', 'name', 'race', 'gender', 'background', 'body_traits', 'mark', 'personality', 'mood', 'work_skills', 'battle',
                                                       'fight_style', 'weapon', 'improvised', 'archetypes', 'persona', 'voice', 'bio', 'lore', 'source']},
            'deal': {'dealt': D['dealt'], 'temperaments': D['temperaments'], 'kit': D['kit'], 'seed': D['seed'], 'suggest': D['suggest']},
            'picked': L['look'], 'written': {k: written.get(k) for k in ['name', 'body', 'face', 'details', 'expression', 'posture', '_kit']},
            'clothes_drawn': sp['clothes'], 'bulge_anchored': L.get('bulge_anchored'), 'poses': poses,
            'spec_check': {k: chk.get(k) for k in ['errors_first', 'warnings', 'fallback', 'errors_after', 'slots_total', 'slots_passed_first']},
            'scale': L.get('scale'), 'cut': L.get('cut'), 'split_check': L.get('split_check'),
            'cost': {'items': [{'what': c['tag'], 'model': c.get('model'), 'usd': c['cost'], 'seconds': c.get('seconds')} for c in C] +
                     ([{'what': 'read-' + tag, 'model': 'gpt-6-luna', 'usd': L['scale']['read_usd'], 'seconds': L['scale']['read_seconds']}] if L.get('scale') else []),
                     'luna_tokens': luna['usage']},
            'images': images(tag, (L.get('scale') or {}).get('scale', 1.0)), 'spec_path': f'specs/{tag}.json',
            'prompts': {'luna': f'raw/luna/{tag}.json', 'splash': f'raw/art2/{tag}-splash-prompt.txt', 'faces': f'raw/art2/{tag}-faces-prompt.txt',
                        'sheet': f'raw/art/{tag}-sheet-prompt.txt', 'splash_v1_with_faces': f'raw/art/{tag}-splash-prompt.txt'}}


if __name__ == '__main__':
    p = os.path.join(HERE, 'page-data.json'); data = json.load(open(p)) if os.path.exists(p) else {'mercs': []}
    for tag in sys.argv[1:]:
        e = entry(tag); data['mercs'] = [x for x in data['mercs'] if x['tag'] != tag] + [e]; print(tag, 'ok', e['images'])
    json.dump(data, open(p, 'w'), indent=1, ensure_ascii=False)
