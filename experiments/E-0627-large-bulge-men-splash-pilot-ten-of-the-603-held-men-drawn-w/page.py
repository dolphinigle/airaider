"""E-0627: the review page of drawn large-bulge men -> /mnt/work/airaider-bulge/page/ (index.html + pics as JPEG).  python3 -B page.py (tabs in page-tabs.json)"""
from PIL import Image
import glob, html, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); D = '/mnt/work/airaider-bulge'; O = D + '/page'; os.makedirs(O + '/pics', exist_ok=True)
R = {}
for f in glob.glob(HERE + '/../E-0564-*/tables/*/rows/*.json'):
    t = f.split('/tables/')[1].split('/')[0]
    for x in json.load(open(f)): R[f"{t}/{x['id']}"] = x
N = json.load(open(HERE + '/haiku-pilot.json')) if os.path.exists(HERE + '/haiku-pilot.json') else {}
def card(s):
    src = f'{D}/pics/{s}.png'; p = open(f'{D}/prompts/{s}.txt').read(); wear = re.search(r'He wears (.*?)\. He has', p, re.S).group(1); x = R[s]
    n = s.replace('/', '--') + '.jpg'
    if not os.path.exists(f'{O}/pics/{n}'): Image.open(src).convert('RGB').save(f'{O}/pics/{n}', quality=88)
    w = html.escape(wear).replace('whose crotch area bulges', '<mark>whose crotch area bulges').replace('never outlining its shape', 'never outlining its shape</mark>')
    h = f'<p class="h">Haiku: {html.escape(N[s])}</p>' if s in N else ''
    return f'<article><img src="pics/{n}" alt="{html.escape(x["name"])}" loading="lazy"><h2>{html.escape(x["name"])}</h2><p class="m">{html.escape(s)} · {x["kind"]} · {x["body"]}</p>{h}<p>He wears {w}.</p></article>'
def jpg(src, n):
    if not os.path.exists(f'{O}/pics/{n}'): Image.open(src).convert('RGB').save(f'{O}/pics/{n}', quality=88)
    return f'pics/{n}'
def trio(s):
    """the tight trial: the current picture, tight with the bulge line, tight without it"""
    tr = json.load(open(HERE + '/trial.json'))[s]; x = R[s]; b = s.replace('/', '--'); T = D + '/trial'
    imgs = [(jpg(f'{D}/pics/{s}.png', b + '.jpg'), 'Now: ' + tr[0] + ', with the bulge line')] + [(jpg(f'{T}/{k}/pics/{s}.png', f'{b}--{k}.jpg'), w) for k, w in (('tight', tr[1] + ', with the bulge line'), ('tight-nobulge', tr[1] + ', no bulge line')) if os.path.exists(f'{T}/{k}/pics/{s}.png')]
    return f'<div class="trio"><h2>{html.escape(x["name"])}</h2><p class="m">{html.escape(s)} · {x["kind"]} · {x["body"]}</p><div class="row">' + ''.join(f'<figure><img src="{i}" alt="" loading="lazy"><figcaption>{html.escape(c)}</figcaption></figure>' for i, c in imgs) + '</div></div>'
TABS = json.load(open(HERE + '/page-tabs.json'))   # [[tab id, tab name, intro, [ids]]]
tabs = ''.join(f'<a href="#{t}">{html.escape(n)}</a>' for t, n, _, _ in TABS)
secs = ''.join(f'<section id="{t}"><p class="intro">{html.escape(i)}</p><main class="{"wide" if t == "tight" else ""}">{"".join((trio if t == "tight" else card)(s) for s in ids)}</main></section>' for t, _, i, ids in TABS)
open(O + '/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Large-bulge men: pilot</title>
<meta name="claude:search" content="A review gallery of anime game splash pictures of fantasy men with a large bulge, each with its four face portraits and the outfit line its prompt used, in tabs: samples of the run and the pilot.">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f4f1ec,#15130f);--ink:light-dark(#1b1813,#ece6dc);--card:light-dark(#fff,#211e19);--mute:light-dark(#6b645a,#a69d90);--hi:light-dark(#ffe08a,#5a4a12);--ac:light-dark(#8a3b12,#f0a36b)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}}
header{{padding:20px 16px 0;max-width:1240px;margin:auto}}h1{{font-size:clamp(28px,4vw,44px);line-height:1.05;margin:0 0 12px}}
nav{{display:flex;gap:8px;flex-wrap:wrap}}nav a{{padding:10px 16px;border-radius:8px;background:var(--card);color:var(--ink);text-decoration:none;font-weight:600}}nav a.on{{background:var(--ac);color:var(--bg)}}
section{{display:none}}section.on{{display:block}}.intro{{max-width:1240px;margin:12px auto 0;padding:0 16px}}
main{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:18px;padding:16px;max-width:1240px;margin:auto}}
article{{background:var(--card);border-radius:10px;overflow:hidden}}img{{width:100%;display:block}}article h2,article p{{margin:8px 14px}}h2{{font-size:19px}}
.h{{font-weight:600}}main.wide{{display:block}}.trio{{background:var(--card);border-radius:10px;padding:10px 14px;margin-bottom:18px}}.trio .row{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}}@media(max-width:700px){{.trio .row{{grid-template-columns:1fr}}}}figure{{margin:0}}figcaption{{font-size:14px;color:var(--mute);padding:4px 2px}}.m{{color:var(--mute);font-size:14px}}mark{{background:var(--hi);color:inherit}}
</style></head><body><header><h1>Large-bulge men</h1><nav>{tabs}</nav></header>{secs}
<script>{{const show=()=>{{const h=location.hash.slice(1),ids=[...document.querySelectorAll('section')].map(s=>s.id),t=ids.includes(h)?h:ids[0];document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===t));document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+t))}};addEventListener('hashchange',show);show()}}</script></body></html>''')
print(sum(len(x[3]) for x in TABS), 'cards ->', O)
