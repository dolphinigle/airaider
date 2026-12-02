"""E-0433: the results page (handover section 5, after E-0431 page.py): every new sheet's ten game frames in a strip at one scale, with
the code checks, the height read and Haiku's sheet read. Images are separate files (208 strips would pass the 16 MB inline limit):
page/index.html, page/s/<key>.webp (the frames, 2.2773 px a cm x 0.30, cropped to their figure), page/w/<key>.webp (the sheet as drawn,
640 wide, on nothing: grey only behind its own pixels, point 882).   python3 page.py"""
import html, json, os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); ARCH = '/home/irvan/airaider-assets/foes/arch'; OUT = os.path.join(H, 'page')
NAMES = ['idle', 'idle-b', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'cast-windup', 'cast']; SCALE, GROUND = 0.30, 757
for d in ('s', 'w'): os.makedirs(os.path.join(OUT, d), exist_ok=True)
specs = json.load(open(os.path.join(H, 'specs.json'))); rep = json.load(open(os.path.join(H, 'cut-report.json')))
reads = json.load(open(os.path.join(H, 'sheet-reads.json'))) if os.path.exists(os.path.join(H, 'sheet-reads.json')) else {}
cost = json.load(open(os.path.join(H, 'cost.json'))) if os.path.exists(os.path.join(H, 'cost.json')) else []
esc = lambda s: html.escape(str(s))

def strip(key):
    out = []
    for n in NAMES:
        p = os.path.join(ARCH, f'{key}-{n}.webp')
        if not os.path.exists(p): continue
        f = Image.open(p).convert('RGBA'); a = np.asarray(f)[..., 3] > 20; xs = np.where(a.any(0))[0]
        if not len(xs): continue
        c = f.crop((max(0, xs.min() - 8), max(0, GROUND - 600), min(f.width, xs.max() + 9), GROUND + 10))
        out.append(c.resize((max(1, round(c.width * SCALE)), round(c.height * SCALE)), Image.LANCZOS))
    W = sum(o.width for o in out) + 8 * (len(out) - 1); s = Image.new('RGBA', (W, max(o.height for o in out))); x = 0
    for o in out: s.paste(o, (x, s.height - o.height)); x += o.width + 8
    s.save(os.path.join(OUT, 's', key + '.webp'), 'WEBP', quality=85, method=6); return s.size

types = {}
for key, sp in specs.items():
    if key not in rep: continue
    types.setdefault(sp['type'], []).append(key)
cards, tally = [], {'sheets': 0, 'clear': 0, 'frames': 0, 'haiku_read': 0, 'flags': 0}
for t in sorted(types):
    rows = []
    for key in sorted(types[t], key=lambda k: specs[k]['row']):
        sp, r = specs[key], rep[key]
        if 'failed' in r: rows.append(f'<div class="row bad"><b>{esc(sp["archetype"])}</b> {esc(sp["name"])}: cut failed ({esc(r["failed"])})</div>'); continue
        w, h = strip(key); tally['sheets'] += 1; tally['frames'] += r['frames_clear']; tally['clear'] += r['frames_clear'] == 10
        tally['haiku_read'] += r['read']['source'] == 'haiku'; tally['flags'] += bool(r['notes'])
        src = os.path.join(H, 'raw', 'arch', key + '-sheet.png'); im = Image.open(src).convert('RGBA'); im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
        im.save(os.path.join(OUT, 'w', key + '.webp'), 'WEBP', quality=82, method=6)
        rd = reads.get(key, {}); no = [x for x in rd.get('no', [])]
        notes = ''.join(f'<li>{esc(n)}</li>' for n in r['notes']) + ''.join(f'<li class="hk">Haiku: not {esc(x["label"])}: {esc(x["why"])}</li>' for x in no)
        rows.append(f'''<div class="row{' flag' if r['notes'] or no else ''}"><div class="head"><b>{esc(sp['archetype'])}</b> <span>{esc(sp['name'])}</span>
<span class="meta">{sp['height_cm']} cm · {r['frames_clear']}/10 clear · lines {r['lines_matched']}/7 · read {esc(r['read']['source'])}</span></div>
<img class="strip" loading="lazy" src="s/{key}.webp" width="{w}" height="{h}" alt="{esc(sp['name'])}: ten frames">
<details><summary>The sheet as drawn{', notes' if notes else ''}</summary><img loading="lazy" src="w/{key}.webp" width="640" alt="sheet">{f'<ul>{notes}</ul>' if notes else ''}</details></div>''')
    cards.append(f'<section id="{esc(t.lower().replace(" ", "-"))}"><h2>{esc(t)}</h2>{"".join(rows)}</section>')
spent = sum(e['cost'] for e in cost)
nav = ' '.join(f'<a href="#{esc(t.lower().replace(" ", "-"))}">{esc(t)}</a>' for t in sorted(types))
page = f'''<title>New Enemy Sheets</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600&family=Inter:wght@400;600&display=swap">
<style>
:root {{ --bg:#f3f4f6; --panel:#fff; --ink:#1b2230; --muted:#5b6474; --line:#d9dde4; --flag:#b23a2e; --shade:#8a8f99; --acc:#3c5a99; }}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{ --bg:#12161d; --panel:#1a2029; --ink:#e6e9ef; --muted:#98a1b1; --line:#2c3441; --flag:#ef7b6e; --shade:#6c717b; --acc:#8eaaf0; color-scheme:dark; }} }}
:root[data-theme="dark"] {{ --bg:#12161d; --panel:#1a2029; --ink:#e6e9ef; --muted:#98a1b1; --line:#2c3441; --flag:#ef7b6e; --shade:#6c717b; --acc:#8eaaf0; color-scheme:dark; }}
body {{ background:var(--bg); color:var(--ink); font:14px/1.5 Inter, system-ui, sans-serif; margin:0; }}
.wrap {{ max-width:1200px; margin:0 auto; padding-block:32px 64px; padding-left:max(16px, env(safe-area-inset-left, 0px)); padding-right:max(16px, env(safe-area-inset-right, 0px)); display:flex; flex-direction:column; gap:24px; }}
h1, h2 {{ font-family:"Barlow Condensed", "Arial Narrow", sans-serif; margin:0; }} h1 {{ font-size:40px; }} h2 {{ font-size:26px; border-bottom:2px solid var(--ink); padding-bottom:4px; }}
p {{ margin:0; max-width:80ch; }} .muted {{ color:var(--muted); }}
nav {{ display:flex; flex-wrap:wrap; gap:4px 14px; }} a {{ color:var(--acc); text-decoration:none; }}
section {{ display:flex; flex-direction:column; gap:10px; }}
.row {{ background:var(--panel); border:1px solid var(--line); border-radius:10px; padding:10px 12px; display:flex; flex-direction:column; gap:6px; min-width:0; }}
.row.flag {{ border-left:4px solid var(--flag); }} .row.bad {{ color:var(--flag); }}
.head {{ display:flex; flex-wrap:wrap; gap:4px 10px; align-items:baseline; }} .meta {{ color:var(--muted); font-size:12.5px; }}
.strip {{ max-width:100%; height:auto; background:var(--shade); align-self:flex-start; }}
details img {{ background:var(--shade); max-width:100%; height:auto; display:block; margin-top:6px; }}
ul {{ margin:6px 0 0; padding-left:18px; }} li.hk {{ color:var(--muted); }}
.kpi {{ display:flex; flex-wrap:wrap; gap:10px; }} .kpi div {{ background:var(--panel); border:1px solid var(--line); border-radius:10px; padding:8px 14px; }} .kpi b {{ font-size:20px; display:block; }}
</style>
<div class="wrap">
<header style="display:flex;flex-direction:column;gap:10px"><span class="muted">airaider v5 · E-0433 · D-1222, D-1218 · 2026-12-02</span><h1>New Enemy Sheets</h1>
<p>The thirteen new enemy types' 208 normal sheets, drawn on Batch on the v76c setup with no re-rolls, and cut into the game's frames. Each strip is one sheet's ten frames as the game shows them, at one scale: idle, idle B, hurt, battle cry, injured, wind-up, attack, defeated, cast wind-up, cast. Grey shows only behind each image's own pixels. Flagged rows (red edge) list what the code checks or Haiku's sheet read found.</p>
<div class="kpi"><div><b>{tally['sheets']}</b>sheets cut</div><div><b>{tally['clear']}</b>with all 10 frames clear</div><div><b>{tally['haiku_read']}</b>scaled by Haiku's read</div><div><b>{tally['flags']}</b>with a code note</div><div><b>${spent:.2f}</b>images on Batch</div></div>
<nav>{nav}</nav></header>
{''.join(cards)}
</div>'''
open(os.path.join(OUT, 'index.html'), 'w').write(page); print('page', tally, f'${spent:.3f}')
