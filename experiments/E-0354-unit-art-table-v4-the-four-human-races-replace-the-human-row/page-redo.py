# E-0354 gallery of run redo1, old beside new: python3 page-redo.py <out dir>  ->  <out>/index.html, <out>/img/*.webp
# The mercs in checks/redo1-list.json; for each, run full (old) and run redo1 (new), splash beside sheet, the old check's reason and the
# new check's verdict (checks/redo1-*.json, when written). Styles from page-full-template.html.
import glob, html, json, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
e = html.escape
H = 260
L = json.load(open(os.path.join(here, 'checks', 'redo1-list.json')))['redo']
P = json.load(open(os.path.join(here, 'checks', 'reroll-proposal.json')))['must_redo']
new = {}
for f in glob.glob(os.path.join(here, 'checks', 'redo1-*.json')):
    if f.endswith('redo1-list.json'): continue
    for i, v in json.load(open(f)).items():
        for kind in ('splash', 'sheet'):
            if kind in v: new.setdefault(i, {})[kind] = v[kind]
def img(run, fid):
    dst = os.path.join(out, 'img', f'{run}__{fid}.webp')
    S, Sh = (os.path.join(here, 'raw', run, fid + x) for x in ('-splash.png', '-sheet.png'))
    parts = [Image.open(p).convert('RGB') for p in (S, Sh) if os.path.exists(p)]
    if not parts: return None
    parts = [q.resize((q.width * H // q.height, H), Image.LANCZOS) for q in parts]
    w = sum(q.width for q in parts) + 6 * (len(parts) - 1); im = Image.new('RGB', (w, H), (40, 38, 46)); x = 0
    for q in parts: im.paste(q, (x, 0)); x += q.width + 6
    im.save(dst, quality=60, method=6); return f'img/{run}__{fid}.webp', w
def pic(run, fid, label):
    r = img(run, fid)
    if not r: return f'<div class="miss">{label}: not drawn</div>'
    src, w = r
    return f'<figure><figcaption>{label}</figcaption><a href="{src}" target="_blank" rel="noopener"><img src="{src}" alt="{label}" loading="lazy" width="{w}" height="{H}"></a></figure>'
groups, counts = {}, {}
for i, v in L.items():
    t, k = i.split('/'); fid = f'{t}__{k}'
    sp = json.load(open(os.path.join(here, 'specs', t + '.json')))[k]
    nv = new.get(i, {}); verdicts = [x.get('verdict') for x in nv.values()]
    state = 'must' if 'redo' in verdicts else 'opt' if 'optional' in verdicts else ''
    counts[state or 'pass'] = counts.get(state or 'pass', 0) + 1
    chips = f'<span class="chip">{"new splash and sheet" if v["stage"] == "splash" else "new sheet (old splash)"}</span>'
    if nv: chips += f'<span class="chip {state}">{"still redo" if state == "must" else "optional" if state == "opt" else "pass"}</span>'
    why = f'<p class="why"><b>Before:</b> {e(P[i]["reason"])}</p>'
    for kind, x in nv.items():
        if x.get('verdict') != 'pass' or x.get('reason'): why += f'<p class="why"><b>After ({kind}, {e(x.get("verdict", ""))}):</b> {e(x.get("reason", ""))}</p>'
    groups.setdefault(t, []).append(f'<article class="merc {state}" id="{e(fid)}"><header><h3>{e(sp["name"])}</h3><p class="meta">{e(t)} · {e(sp["skill"])}</p><p class="chips">{chips}</p>{why}</header>{pic("full", fid, "before (run full)")}{pic("redo1", fid, "after (run redo1)")}</article>')
nav = ''.join(f'<a href="#g-{k}">{e(k.replace("-", " ").title())}</a>' for k in groups)
body = ''.join(f'<section id="g-{k}"><h2>{e(k.replace("-", " ").title())} ({len(v)})</h2>{"".join(v)}</section>' for k, v in groups.items())
tpl = open(os.path.join(here, 'page-full-template.html')).read()
lede = (f'The {len(L)} must-redo mercs of E-0354, redrawn in run <code>redo1</code> on the Batch API after the prompt and spec fixes. '
        'Each card shows before (run full) and after, splash beside sprite sheet; click for the full image.')
legend = '<span><b style="color:var(--must)">Red edge</b>: still a must redo after the check.</span><span><b style="color:var(--opt)">Amber edge</b>: optional defect.</span>'
import re
tpl = re.sub(r'<p class="lede">.*?</p>', f'<p class="lede">{lede}</p>', tpl, flags=re.S)
tpl = re.sub(r'<p class="legend">.*?</p>', f'<p class="legend">{legend}</p>', tpl, flags=re.S)
tpl = re.sub(r'<title>.*?</title>', '<title>Human Redo Gallery</title>', tpl).replace('{{NAV}}', nav).replace('{{BODY}}', body)
tpl = tpl.replace('</head>', '<style>article.merc figure{display:inline-block;margin:0 8px 8px 0;vertical-align:top}article.merc figcaption{font-size:12px;opacity:.75}article.merc img{max-width:100%;height:auto}</style></head>', 1)
open(os.path.join(out, 'index.html'), 'w').write(tpl)
print(len(L), 'mercs', counts)
