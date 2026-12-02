"""E-0436: the page's images and data. raw/<id>-splash.png, raw/<id>-sheet.png and raw/cut/*.webp -> raw/page-img/*.webp (full size, WebP q92),
page/data.json (rows.json, runs.json, checks/, the types' cast colours from E-0432's quotas). Publish page/index.html, page/data.json and raw/page-img as img/."""
import glob, json, os
from PIL import Image
rows = json.load(open('rows.json')); runs = json.load(open('runs.json')); casts = {}
for g in ['g1', 'g2', 'g3']:
    casts.update({k: v['cast'] for k, v in json.load(open(glob.glob('../E-0432-*/quotas-%s.json' % g)[0])).items()})
SLUG = {'hammer-deep-forge': 'dragon-throne', 'grinning-debt': 'devils', 'seo-yeon-iron-wall': 'eastern-empire', 'ulfgar': 'wolfkin-tribes', 'earthwork': 'golems'}
os.makedirs('raw/page-img', exist_ok=True); data = []
for sid, r in rows.items():
    sp = Image.open(f'raw/{sid}-splash.png'); sp.save(f'raw/page-img/{sid}-splash.webp', 'WEBP', quality=92, method=6)
    sh = Image.open(f'raw/{sid}-sheet.png'); sh.save(f'raw/page-img/{sid}-sheet.webp', 'WEBP', quality=92, method=6)
    for f in glob.glob(f'raw/cut/{sid}-*.webp'): Image.open(f).save('raw/page-img/' + os.path.basename(f), 'WEBP', quality=92, method=6)
    ck = json.load(open(f'checks/{sid}.json')); rr = [x for x in runs if x['id'] == sid]; sec = lambda k: [x['seconds'] for x in rr if x['kind'] == k]
    data.append({'id': sid, 'name': r['name'], 'type': r['type'], 'arch': r['archetype'], 'race': r['race'], 'gender': r['gender'], 'cm': r['height_cm'],
                 'twist': r['twist'], 'gear': r['gear'], 'cast': casts[SLUG[sid]][1], 'splashSize': list(sp.size), 'sheetSize': list(sh.size),
                 'splashS': sec('splash')[-1], 'sheetS': sec('sheet')[-1], 'sheetTries': len(sec('sheet')), 'framesPass': ck['frames_pass'],
                 'lines': ck['lines_matched']})
json.dump(data, open('page/data.json', 'w'), indent=1)
