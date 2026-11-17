# E-0359 gallery of the full run (from E-0354 page-full.py): python3 page-gallery.py <run> <out dir>  ->  <out>/index.html, <out>/img/*.webp
# One image per thrall (splash beside its sheet). No per-image check (thralls are rarely seen; the designer picks re-rolls from this page).
import html, json, os, sys, glob
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); run, out = sys.argv[1], sys.argv[2]
only = set(open(sys.argv[3]).read().split()) if len(sys.argv) > 3 else None  # optional ids file
os.makedirs(os.path.join(out, 'img'), exist_ok=True); e = html.escape
SHOWN = {'northerner': 'Northern human', 'westerner': 'Western human', 'easterner': 'Eastern human', 'southerner': 'Southern human', 'wolfkin': 'Wolfkin', 'orc': 'Orc', 'elf': 'Elf', 'catkin': 'Catkin', 'dragonkin': 'Dragonkin'}
H = 300
def img(fid):
    dst = os.path.join(out, 'img', fid + '.webp')
    if os.path.exists(dst) and not os.environ.get('REBUILD'): return 'img/' + fid + '.webp'
    S, Sh = (os.path.join(here, 'raw', run, fid + x) for x in ('-splash.png', '-sheet.png'))
    parts = [Image.open(S).convert('RGB').resize((H, H), Image.LANCZOS)] if os.path.exists(S) else []
    if os.path.exists(Sh): parts.append(Image.open(Sh).convert('RGB').resize((H * 1280 // 1024, H), Image.LANCZOS))
    if not parts: return None
    w = sum(x.width for x in parts) + 6 * (len(parts) - 1); im = Image.new('RGB', (w, H), (40, 38, 46)); x = 0
    for q in parts: im.paste(q, (x, 0)); x += q.width + 6
    im.save(dst, quality=55, method=6); return 'img/' + fid + '.webp'
rows = {r['id']: r for f in glob.glob(os.path.join(here, 'table', '*.json')) for r in json.load(open(f))}
groups = {}; n = 0
for t in sorted({i.split('/')[0] for i in rows}):
    specs = json.load(open(os.path.join(here, 'specs', t + '.json')))
    for k, sp in specs.items():
        if k.startswith('_'): continue
        i = f'{t}/{k}'; r = rows.get(i, {}); fid = f'{t}__{k}'; race, g = t.rsplit('-', 1)
        if only is not None and i not in only: continue
        src = img(fid); n += 1
        chips = f'<span class="chip">{e(r.get("temperament", ""))}</span><span class="chip">restraints {e(r.get("weight", ""))}</span>'
        if sp.get('_redo'): chips += ''.join(f'<span class="chip hot">{e(x)}</span>' for x in [sp['_redo']['main']] + [k2 for k2 in ('loincloth', 'over_shirt', 'scars') if sp['_redo'].get(k2)])
        if r.get('bulge') == 'large': chips += '<span class="chip hot">bulge large</span>'
        pic = f'<a href="{src}" target="_blank" rel="noopener"><img src="{src}" alt="{e(sp["name"])}: splash and sprite sheet" loading="lazy" width="{H + 6 + H * 1280 // 1024}" height="{H}"></a>' if src else '<div class="miss">not drawn</div>'
        groups.setdefault(t, []).append(f'<article class="merc" id="{e(fid)}"><header><h3>{e(sp["name"])} <code>{e(i)}</code></h3><p class="meta">{e(SHOWN.get(race, race))} · {e(g)} · {e(r.get("skill", k))}</p><p class="chips">{chips}</p></header>{pic}</article>')
nav = ''.join(f'<a href="#g-{k}">{e(k.replace("-", " ").title())}</a>' for k in groups)
body = ''.join(f'<section id="g-{k}"><h2>{e(k.replace("-", " ").title())}</h2>{"".join(v)}</section>' for k, v in groups.items())
tpl = open(os.path.join(here, os.environ.get('TPL', 'page-gallery-template.html'))).read()
open(os.path.join(out, 'index.html'), 'w').write(tpl.replace('{{NAV}}', nav).replace('{{BODY}}', body).replace('{{N}}', str(n)))
print(n, 'thralls')  # page title and lede come from the template; pass TPL=<file> for another
