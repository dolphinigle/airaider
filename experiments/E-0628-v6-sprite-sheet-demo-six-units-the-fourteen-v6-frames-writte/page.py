"""E-0628: the demo page -> raw/page/ (index.html + JPEG sheets and splashes).  python3 -B page.py"""
import html, json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page'; os.makedirs(O + '/pics', exist_ok=True)
NAMES = [('idle', 'Idle'), ('sad', 'Sad'), ('leisure', 'Leisure'), ('rest', 'Rest'), ('talk', 'Talk'), ('angry', 'Angry'), ('surprised', 'Surprised'), ('celebrate', 'Celebrate'), ('workA', 'Work A'), ('workB', 'Work B'), ('windup', 'Wind-up'), ('attack', 'Attack')]
cards = []
for x in json.load(open(H + '/poses.json')):
    n = x['id'].replace('/', '--')
    Image.open(f'{H}/raw/pics/{n}.png').convert('RGB').save(f'{O}/pics/{n}.jpg', quality=90)
    s = Image.open(f'{H}/raw/inputs/{n}.png').convert('RGB'); s.thumbnail((420, 600)); s.save(f'{O}/pics/{n}-splash.jpg', quality=85)
    rows = ''.join(f'<tr><th>{b}</th><td>{html.escape(x[a])}</td></tr>' for a, b in NAMES)
    cards.append(f'''<section><h2>{html.escape(x['id'])}</h2><div class="pair"><img class="sheet" src="pics/{n}.jpg" alt="sprite sheet"><img class="splash" src="pics/{n}-splash.jpg" alt="splash"></div>
<details><summary>The writer's lines</summary><p><b>Who:</b> {html.escape(x['who'])}</p><p><b>Work props:</b> {html.escape(x['props'])}</p><table>{rows}<tr><th>Walk A, B</th><td>stock: a long stride, then the passing step</td></tr></table></details></section>''')
open(O + '/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>v6 sprite sheets: demo</title>
<meta name="claude:search" content="A demo gallery of six fourteen-frame anime RPG sprite sheets for a fantasy mercenary game, each beside the splash picture it was drawn from, with the pose lines written for each frame.">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f3f0ea,#14120f);--ink:light-dark(#1b1813,#ece6dc);--card:light-dark(#fff,#211e19);--mute:light-dark(#6b645a,#a69d90)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}}
header,main{{max-width:1300px;margin:auto;padding:16px}}h1{{font-size:clamp(28px,4vw,44px);line-height:1.05;margin:8px 0}}
section{{background:var(--card);border-radius:10px;padding:12px;margin-bottom:22px}}h2{{font-size:19px;margin:4px 4px 10px}}
.pair{{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,1fr);gap:10px;align-items:start}}.pair img{{width:100%;display:block;border-radius:6px}}
@media(max-width:700px){{.pair{{grid-template-columns:1fr}}}}
table{{border-collapse:collapse;width:100%}}th{{text-align:left;padding:4px 10px 4px 0;vertical-align:top;white-space:nowrap;color:var(--mute)}}td{{padding:4px 0}}summary{{cursor:pointer;margin-top:10px;font-weight:600}}
</style></head><body><header><h1>v6 sprite sheets: the first six</h1>
<p>Fourteen frames in Shaded Mini G, drawn from each unit's splash (right). Top row: idle, sad, leisure, rest, talk. Middle: angry, surprised (also the hit frame, clothes torn), celebrate, work A, work B. Bottom: walk A, walk B, wind-up, attack. One Opus writer wrote each unit's poses from its table row and splash line. Sad is my draft rule: standing, head and shoulders down, never seated.</p></header>
<main>{''.join(cards)}</main></body></html>''')
print(len(cards), 'cards')
