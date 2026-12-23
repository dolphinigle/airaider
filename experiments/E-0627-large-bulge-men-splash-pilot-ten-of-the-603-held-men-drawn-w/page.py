"""E-0627: the review page of drawn large-bulge men -> /mnt/work/airaider-bulge/page/ (index.html + pics as JPEG).  python3 -B page.py TABLE/ID.."""
from PIL import Image
import glob, html, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); D = '/mnt/work/airaider-bulge'; O = D + '/page'; os.makedirs(O + '/pics', exist_ok=True)
R = {}
for f in glob.glob(HERE + '/../E-0564-*/tables/*/rows/*.json'):
    t = f.split('/tables/')[1].split('/')[0]
    for x in json.load(open(f)): R[f"{t}/{x['id']}"] = x
N = json.load(open(HERE + '/haiku-pilot.json')) if os.path.exists(HERE + '/haiku-pilot.json') else {}
cards = []
for s in sys.argv[1:]:
    src = f'{D}/pics/{s}.png'; p = open(f'{D}/prompts/{s}.txt').read(); wear = re.search(r'He wears (.*?)\. He has', p, re.S).group(1); x = R[s]
    if os.path.exists(src):
        n = s.replace('/', '--') + '.jpg'; Image.open(src).convert('RGB').save(f'{O}/pics/{n}', quality=88); img = f'<img src="pics/{n}" alt="{html.escape(x["name"])}" loading="lazy">'
    else: img = '<div class="miss">Not drawn (refused or failed)</div>'
    w = html.escape(wear).replace('whose crotch area bulges', '<mark>whose crotch area bulges').replace('never outlining its shape', 'never outlining its shape</mark>')
    cards.append(f'<article>{img}<h2>{html.escape(x["name"])}</h2><p class="m">{html.escape(s)} · {x["kind"]} · {x["body"]}</p><p class="h">Haiku: {html.escape(N.get(s, "-"))}</p><p>He wears {w}.</p></article>')
open(O + '/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Large-bulge men: pilot</title>
<meta name="claude:search" content="A review gallery of anime game splash pictures of fantasy men with a large bulge, each with its four face portraits and the outfit line its prompt used. Scroll the cards and check each picture.">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f4f1ec,#15130f);--ink:light-dark(#1b1813,#ece6dc);--card:light-dark(#fff,#211e19);--mute:light-dark(#6b645a,#a69d90);--hi:light-dark(#ffe08a,#5a4a12)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}}
header{{padding:24px 16px 8px;max-width:1240px;margin:auto}}h1{{font-size:clamp(28px,4vw,44px);line-height:1.05;margin:0 0 8px}}
main{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:18px;padding:16px;max-width:1240px;margin:auto}}
article{{background:var(--card);border-radius:10px;overflow:hidden}}img{{width:100%;display:block}}article h2,article p{{margin:8px 14px}}h2{{font-size:19px}}

.h{{font-weight:600}}.m{{color:var(--mute);font-size:14px}}mark{{background:var(--hi);color:inherit}}.miss{{aspect-ratio:1;display:grid;place-items:center;color:var(--mute)}}
</style></head><body><header><h1>Large-bulge men: the pilot of ten</h1>
<p>Ten of the 603 men held out of the splash run, drawn with the agreed bulge line (highlighted in each outfit), otherwise exactly as the splash run draws everyone. Is the bulge fine and not sexual? Your word decides the other 593. Under each: what a Haiku look saw at the crotch (none showed genitals), then the outfit line of the prompt.</p></header>
<main>{''.join(cards)}</main></body></html>''')
print(len(cards), 'cards ->', O)
