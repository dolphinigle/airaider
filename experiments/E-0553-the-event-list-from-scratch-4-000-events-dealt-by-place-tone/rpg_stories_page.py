"""The 30 written classic RPG events (table/rpg/written.jsonl) and their pictures so far -> raw/rpg/stories/index.html, ID.webp. Made-up names stand for {A} and {B}."""
import html, json, os, re
from PIL import Image
h = html.escape; O = 'raw/rpg/stories/'; os.makedirs(O, exist_ok=True)
SHOW = set(json.load(open('raw/rest/rpg-show.json')))  # the pictures that are checked and may be on the page
has = lambda i: i in SHOW and os.path.exists(f'raw/gentle/pics/{i}.png')
EV = [{'id': f'e{8204 + n}', **json.loads(l)} for n, l in enumerate(list(open('table/rpg/written.jsonl')) + list(open('table/rpg/written2.jsonl')) + list(open('table/rpg/written3.jsonl')))]
SEX = {1: 'mm', 2: 'ww', 3: 'mw', 4: 'wm'}; N = {'Am': 'Anselm', 'Aw': 'Maren', 'Bm': 'Rukhan', 'Bw': 'Vashka'}; WHO = {1: 'Men', 2: 'Women', 3: 'A man leads', 4: 'A woman leads'}
def text(c): a, b = SEX[c['v']]; t = c['text'].replace('{A}', N['A' + a]).replace('{B}', N['B' + b]); return h(re.sub(r'\{([^}]+)\}', r'\1', t))
def pic(e, c, big):
    i = f"{e['id']}-{c['v']}"; p = f'raw/gentle/pics/{i}.png'
    if not has(i): return ''
    w = f'{O}{i}.webp'
    if not os.path.exists(w) or os.path.getmtime(w) < os.path.getmtime(p): Image.open(p).convert('RGB').save(w, 'WEBP', quality=90)
    return f'<img src="{i}.webp" alt="{h(c["title"])}" width=1536 height=1024 loading=lazy>'
def ver(e, c, big=0): return f'<div class=v>{pic(e, c, big)}<h3>{h(c["title"])}</h3><p>{text(c)}</p></div>'
def card(e):
    pics = [c for c in e['cards'] if has(f"{e['id']}-{c['v']}")]; first = pics[0] if pics else e['cards'][0]; rest = [c for c in e['cards'] if c is not first]
    need = re.sub(r'\{A\}', 'somebody', re.sub(r'\{B\} is', 'somebody else is', re.sub(r'\{A\} and \{B\}', 'two of ours', e['needs']))) or 'nothing'
    return f'<li class="{"wide" if pics else ""}">{ver(e, first)}<p class=o><b>{e["star"]}★ {e["side"]}:</b> {h(e["effect"].replace("{A} and {B}", "both").replace("{A}", "that person"))}<br><b>Comes when:</b> {h(need)}</p><details><summary>The other three versions</summary>{"".join(ver(e, c) for c in rest)}</details></li>'
P = [e for e in EV if any(has(f"{e['id']}-{v}") for v in range(1, 5))]; LAST = sorted(EV[64:], key=lambda e: not any(has(f"{e['id']}-{v}") for v in range(1, 5))); NEW = sorted(EV[30:64], key=lambda e: not any(has(f"{e['id']}-{v}") for v in range(1, 5))); P = [e for e in P if e not in NEW + LAST]; Q = [e for e in EV[:30] if e not in P]
open(O + 'index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Classic RPG events</title>
<meta name="claude:search" content="Ninety-one short written events for a fantasy mercenary game, each a role-playing classic such as a chest that bites, a fake married couple or a kiss that breaks a curse. Each has four versions by who is in it, its size in stars, what it gives or costs and when it can come; most have a picture.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Almendra:wght@700&family=Alegreya+Sans:wght@400;700&display=swap"><style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#0d3a3f;color:#fff3e6;font:17px/1.5 "Alegreya Sans",sans-serif;color-scheme:dark;overflow-x:clip}}
h1,h2,h3{{font-family:Almendra,Georgia,serif;line-height:1.1;margin:0;text-wrap:balance}}h1{{font-size:clamp(34px,6vw,52px)}}h2{{font-size:clamp(28px,5vw,40px);margin:44px 0 24px}}h3{{font-size:24px}}
.in{{max-width:1240px;margin:auto;padding:0 max(5vw,16px)}}header{{background:#f2c14e;color:#2b0a16;padding:36px 0 30px}}header p{{max-width:66ch;margin:12px 0 0}}main{{padding-bottom:64px}}
ul{{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:40px}}ul.p{{grid-template-columns:repeat(auto-fill,minmax(min(100%,480px),1fr))}}
img{{display:block;width:100%;height:auto;margin-bottom:14px;border-radius:4px}}.v p{{margin:7px 0 0}}.o{{color:#ffd98a;font-size:16px;margin:10px 0 0}}details .v{{margin-top:20px}}summary{{cursor:pointer;padding:12px 0;font-weight:700}}summary:focus-visible{{outline:3px solid #fff;outline-offset:3px}}
</style></head><body><header><div class=in><h1>Classic RPG events</h1><p>All {len(EV)} that you picked, written: first the {len(LAST)} newest with one picture each, then the {len(NEW)} before them, then the first 30. Each has four versions that tell roughly the same story; the names stand for whichever of our people it happens to.</p></div></header>
<main class=in><h2>The {len(LAST)} newest</h2><ul class=p>{"".join(map(card, LAST))}</ul><h2>The {len(NEW)} before them</h2><ul>{"".join(map(card, NEW))}</ul><h2 id=pics>The first 30, with pictures so far</h2><ul class=p>{"".join(map(card, P))}</ul>{"<h2>Not drawn yet</h2><ul>" + "".join(map(card, Q)) + "</ul>" if Q else ""}</main></body></html>''')
print({k: (sum(any(has(f"{e['id']}-{v}") for v in range(1, 5)) for e in L), 'of', len(L)) for k, L in dict(newest=LAST, before=NEW, first=EV[:30]).items()})
