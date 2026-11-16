# E-0359 sample page: python3 page.py <run> <out dir> [id ...]  ->  <out>/index.html, <out>/img/*.jpg (splash beside its sheet, the table row under it)
import html, json, os, sys, glob
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); run, out = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(out, 'img'), exist_ok=True); e = html.escape
rows = {r['id']: r for f in glob.glob(os.path.join(here, 'table', '*.json')) for r in json.load(open(f))}
ids = sys.argv[3:] or sorted(rows)
SHOWN = {'northerner': 'Northern human', 'westerner': 'Western human', 'easterner': 'Eastern human', 'southerner': 'Southern human'}
def jpg(src, dst):
    Image.open(src).convert('RGB').save(os.path.join(out, 'img', dst), quality=86, optimize=True); return 'img/' + dst
cards = []
for i in ids:
    f = i.replace('/', '__'); d = os.path.join(here, 'raw', run); S, H = (os.path.join(d, f + x) for x in ('-splash.png', '-sheet.png'))
    if not os.path.exists(S): continue
    r = rows[i]; race = r['race']
    sp = jpg(S, f + '-splash.jpg'); sh = jpg(H, f + '-sheet.jpg') if os.path.exists(H) else ''
    rs = '' if r['weight'] == 'none' else f'<dt>Restraints</dt><dd>{e(r["restraints"])}</dd>'
    cards.append(f'''<article class="pair"><header><h3>{e(r["name"])}</h3><p class="meta">{e(SHOWN.get(race, race.capitalize()))} · {e(r["gender"])} · {e(r["skill"])} · <b>{e(r["temperament"])}</b> · restraints {e(r["weight"])}{" · bulge" if r.get("bulge") == "large" else ""}</p></header>
<div class="pics"><figure><a href="{sp}" target="_blank" rel="noopener"><img src="{sp}" alt="splash" loading="lazy"></a><figcaption>Splash</figcaption></figure>{f'<figure><a href="{sh}" target="_blank" rel="noopener"><img src="{sh}" alt="sprite sheet" loading="lazy"></a><figcaption>Sprite sheet</figcaption></figure>' if sh else ''}</div>
<dl><dt>Before</dt><dd>{e(r["before"])}</dd><dt>Rags</dt><dd>{e(r["rags"])}</dd>{rs}<dt>Keepsake</dt><dd>{e(r["keepsake"])}</dd><dt>Job piece</dt><dd>{e(r["job_piece"])}</dd></dl></article>''')
tpl = open(os.path.join(here, 'page-template.html')).read()
open(os.path.join(out, 'index.html'), 'w').write(tpl.replace('{{CARDS}}', ''.join(cards)).replace('{{N}}', str(len(cards))))
print(len(cards), 'cards')
