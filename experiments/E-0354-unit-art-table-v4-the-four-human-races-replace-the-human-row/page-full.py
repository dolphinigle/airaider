# E-0354 gallery of the full run (from page3.py): python3 page-full.py <run> <out dir> <ids file>  ->  <out>/index.html, <out>/img/*.webp
# One image per merc (splash beside its sheet) to keep the file count and the page size down; checks/reroll-proposal.json marks the proposed re-rolls.
import html, json, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); run, out, idf = sys.argv[1], sys.argv[2], sys.argv[3]
ids = open(idf).read().split()
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
e = html.escape
SHOWN = {'northerner': 'Northern human', 'westerner': 'Western human', 'easterner': 'Eastern human', 'southerner': 'Southern human', 'wolfkin': 'Wolfkin', 'orc': 'Orc', 'elf': 'Elf', 'catkin': 'Catkin', 'dragonkin': 'Dragonkin'}
H = 300  # image height: the splash is H square, the sheet H tall
prop = {}
pf = os.path.join(here, 'checks', 'reroll-proposal.json')
if os.path.exists(pf):
    p = json.load(open(pf))
    for i, r in p.get('must_redo', {}).items(): prop[i] = ('must', r)
    for i, r in p.get('frame_optional', {}).items(): prop.setdefault(i, ('opt', r))
def img(fid):
    dst = os.path.join(out, 'img', fid + '.webp')
    if os.path.exists(dst) and not os.environ.get('REBUILD'): return 'img/' + fid + '.webp'  # REBUILD=1 to re-encode
    S, Sh = (os.path.join(here, 'raw', run, fid + x) for x in ('-splash.png', '-sheet.png'))
    parts = [Image.open(S).convert('RGB').resize((H, H), Image.LANCZOS)] if os.path.exists(S) else []
    if os.path.exists(Sh): parts.append(Image.open(Sh).convert('RGB').resize((H * 1280 // 1024, H), Image.LANCZOS))
    if not parts: return None
    w = sum(x.width for x in parts) + 6 * (len(parts) - 1); im = Image.new('RGB', (w, H), (40, 38, 46)); x = 0
    for q in parts: im.paste(q, (x, 0)); x += q.width + 6
    im.save(os.path.join(out, 'img', fid + '.webp'), quality=55, method=6); return 'img/' + fid + '.webp'
groups = {}
for i in ids:
    t, k = i.split('/'); fid = f'{t}__{k}'; race, g = t.rsplit('-', 1)
    sp = json.load(open(os.path.join(here, 'specs', t + '.json')))[k]; sh = sp.get('_sheet', {})
    src = img(fid)
    mark = prop.get(i)
    chips = f'<span class="chip">{e(sh.get("body", ""))}</span>'
    if g == 'man' and sh.get('bulge'): chips += f'<span class="chip {"hot" if sh["bulge"] == "large" else ""}">bulge {e(sh["bulge"])}</span>'
    if sh.get('body_hair'): chips += f'<span class="chip">body hair {e(sh["body_hair"])}</span>'
    if sh.get('heritage'): chips += f'<span class="chip">{e(sh["heritage"])} · {e(sh.get("skin", ""))}</span>'
    if mark: chips += f'<span class="chip {"must" if mark[0] == "must" else "opt"}">{"must redo" if mark[0] == "must" else "frame (optional)"}</span>'
    cls = 'merc' + (' must' if mark and mark[0] == 'must' else ' opt' if mark else '')
    pic = f'<a href="{src}" target="_blank" rel="noopener"><img src="{src}" alt="{e(sp["name"])}: splash and sprite sheet" loading="lazy" width="{H + 6 + H * 1280 // 1024}" height="{H}"></a>' if src else '<div class="miss">not drawn</div>'
    why = f'<p class="why">{e(mark[1]["reason"])}</p>' if mark else ''
    if mark and mark[1].get('spec_change_first'): why += f'<p class="why"><b>Change the spec first:</b> {e(mark[1]["spec_change_first"])}</p>'
    key = 'nonhuman' if race not in ('northerner', 'westerner', 'easterner', 'southerner') else t
    groups.setdefault(key, []).append((mark[0] if mark else '', f'<article class="{cls}" id="{e(fid)}"><header><h3>{e(sp["name"])}</h3><p class="meta">{e(SHOWN.get(race, race))} · {e(g)} · {e(sp["skill"])} · {sp["height_cm"]} cm</p><p class="chips">{chips}</p>{why}</header>{pic}</article>'))
TITLES = {'nonhuman': 'Non-human bulge redraws (48)'}
nav = ''.join(f'<a href="#g-{k}">{e(TITLES.get(k, k.replace("-", " ").title()))}</a>' for k in groups)
body = ''.join(f'<section id="g-{k}"><h2>{e(TITLES.get(k, k.replace("-", " ").title()))}</h2>{"".join(x[1] for x in v)}</section>' for k, v in groups.items())
nm = sum(1 for v in prop.values() if v[0] == 'must'); no = sum(1 for v in prop.values() if v[0] == 'opt')
tpl = open(os.path.join(here, 'page-full-template.html')).read()
open(os.path.join(out, 'index.html'), 'w').write(tpl.replace('{{NAV}}', nav).replace('{{BODY}}', body).replace('{{N}}', str(len(ids))).replace('{{NM}}', str(nm)).replace('{{NO}}', str(no)))
print(len(ids), 'mercs,', nm, 'must,', no, 'optional')
