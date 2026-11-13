# E-0211 review page: python3 page.py <out.html>   (reads trial-specs.json; shows each merc's sheet text and its poses in sheet order)
import json, os, sys, html
here = os.path.dirname(os.path.abspath(__file__))
S = {k: v for k, v in json.load(open(os.path.join(here, 'trial-specs.json'))).items() if not k.startswith('_')}
e = lambda s: html.escape(str(s or ''))
WIND = 'the template\'s own line: "the moment before the attack, the weapon or arm drawn back"'
cards = []
for id, s in S.items():
    p = s['poses']; r = p['rest']; w = p['work']
    boxes = [
        ('Idle', 'one cell', p['idle']),
        ('Leisure', 'one cell', p['leisure']),
        ('Rest A / B', 'one cell', f"{r['pose']}. <b>A</b> {e(r['a'])}. <b>B</b> {e(r['b'])}", True),
        ('Serious', 'one cell', p['serious']),
        ('Hurt', 'one cell, tears', p['hurt']),
        ('Victory', 'one cell', p['victory']),
        (f"Work A / B · {w['trade']}", 'one cell', f"{e(w['pose'])}. <b>A</b> {e(w.get('a', 'start'))}. <b>B</b> {e(w.get('b', 'end'))}", True),
        ('Wind-up', 'one cell', p.get('windup') or WIND),
        ('Attack', 'two cells, wide', p['attack']),
    ]
    bx = ''.join(f'<div class="box{" wide" if b[1].startswith("two") else ""}"><h4>{e(b[0])}<span>{e(b[1])}</span></h4><p>{b[2] if len(b) > 3 else e(b[2])}</p></div>' for b in boxes)
    faces = s.get('faces') or {}
    fc = ''.join(f'<li><b>{e(k)}</b> {e(v)}</li>' for k, v in faces.items())
    tf = f'<div><span class="k">beast form</span>{e(s["transform"])}</div>' if s.get('transform') else ''
    cards.append(f'''<article class="merc" id="{e(id)}">
  <header><div><span class="tbl">{e(s["table"])}</span><h2>{e(s["name"])}</h2></div><div class="sw">{''.join(f'<i style="background:{e(c[1])}" title="{e(c[0])}"></i>' for c in s["colors"])}</div></header>
  <div class="sheet">
    <div><span class="k">look</span>{e(s["body"])}; {e(s["face"])}; {e(s["details"])}</div>
    <div><span class="k">wears</span>{e(s["clothes"])}</div>
    <div><span class="k">carries</span>{e(s["gear"])}</div>{tf}
    <div><span class="k">persona</span>{e(s["persona"])}: {e(s["personality"])}</div>
  </div>
  <div class="splash"><h4>Splash<span>{e(s.get("posture") or "standing / moving")}</span></h4><p>{e(p["splash"])}</p><p class="ex"><span class="k">face</span>{e(s["expression"])}</p></div>
  <div class="boxes">{bx}</div>
  {f'<div class="faces"><span class="k">own faces</span><ul>{fc}</ul></div>' if fc else ''}
</article>''')
page = r'''<title>Pose Trial Eight</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: one card per merc; the sheet text, then the splash, then the sprite boxes in a grid where the attack spans two cells like the real sheet. */
:root { --bg:#f3f2ee; --panel:#fff; --fg:#1d1f24; --mute:#6a6d75; --line:#dcdad3; --accent:#b4532a; --soft:#f1ddd2;
  --f-display:"Chakra Petch","Segoe UI",system-ui,sans-serif; --f-body:"IBM Plex Sans",system-ui,sans-serif; --f-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg:#16171a; --panel:#1f2125; --fg:#e8e6e1; --mute:#9a9ca3; --line:#34363c; --accent:#e08a5e; --soft:#3a2a22; color-scheme:dark } }
:root[data-theme="dark"] { --bg:#16171a; --panel:#1f2125; --fg:#e8e6e1; --mute:#9a9ca3; --line:#34363c; --accent:#e08a5e; --soft:#3a2a22; color-scheme:dark }
body { background:var(--bg); color:var(--fg); font:14px/1.5 var(--f-body); }
.wrap { max-width:1100px; margin:0 auto; padding-left:max(16px, env(safe-area-inset-left, 0px)); padding-right:max(16px, env(safe-area-inset-right, 0px)); padding-block:24px 64px; display:grid; gap:22px; }
h1,h2,h4 { font-family:var(--f-display); margin:0; text-wrap:balance; }
h1 { font-size:28px; } h2 { font-size:20px; font-weight:600; }
p { margin:0; } .lede { color:var(--mute); max-width:75ch; }
nav { display:flex; flex-wrap:wrap; gap:6px; }
nav a { font:500 13px var(--f-body); padding:4px 10px; border:1px solid var(--line); border-radius:5px; background:var(--panel); color:var(--fg); text-decoration:none; }
nav a:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
.merc { background:var(--panel); border:1px solid var(--line); border-radius:8px; padding:16px; display:grid; gap:12px; min-width:0; }
.merc header { display:flex; justify-content:space-between; gap:12px; align-items:start; }
.tbl { font:500 11px var(--f-mono); text-transform:uppercase; letter-spacing:.06em; color:var(--accent); }
.sw { display:flex; gap:4px; } .sw i { width:22px; height:22px; border-radius:4px; border:1px solid var(--line); display:block; }
.sheet { display:grid; gap:3px; font-size:13px; color:var(--mute); }
.sheet div, .splash p, .box p { min-width:0; }
.k { font:500 10.5px var(--f-mono); text-transform:uppercase; letter-spacing:.06em; color:var(--mute); margin-right:6px; }
h4 { font-size:13px; font-weight:600; display:flex; gap:8px; align-items:baseline; justify-content:space-between; margin-bottom:3px; }
h4 span { font:400 11px var(--f-mono); color:var(--mute); }
.splash { background:var(--soft); border-radius:6px; padding:10px 12px; display:grid; gap:4px; }
.splash .ex { font-size:12.5px; }
.boxes { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:8px; }
.box { border:1px solid var(--line); border-radius:6px; padding:8px 10px; font-size:13px; }
.box.wide { grid-column:span 2; }
.faces ul { margin:4px 0 0; padding-left:18px; font-size:13px; }
@media (max-width:760px) { .boxes { grid-template-columns:repeat(2, minmax(0,1fr)); } }
@media (max-width:440px) { .boxes { grid-template-columns:1fr; } .box.wide { grid-column:auto; } }
</style>
<div class="wrap">
  <header style="display:grid;gap:8px">
    <h1>Pose Trial Eight</h1>
    <p class="lede">Step 2 of the unit art (E-0211): the poses for the eight trial mercs, written to the pose rules (D-0586). Each card shows the sheet text the image call gets, the splash, and the sprite boxes. Every box but the attack is one narrow cell. Walk and the second idle frame are fixed template text.</p>
  </header>
  <nav aria-label="Mercs">__NAV__</nav>
  __CARDS__
</div>'''
nav = ''.join(f'<a href="#{e(k)}">{e(v["name"].split(" ", 1)[1] if " " in v["name"] else v["name"])}</a>' for k, v in S.items())
open(sys.argv[1], 'w').write(page.replace('__NAV__', nav).replace('__CARDS__', '\n'.join(cards)))
print('ok', len(S))
