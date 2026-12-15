# E-0534: the samples page for the designer, round 2 ("for raiders at the gate, the direction feels wrong. do NOT always show the fort, vary it"
# / "pls redo the artifact"; round 1's page is in git, 6683c6677): round2.py's ten pilots and the ideas of all 25 -> artifact/out/index.html
# and artifact/out/pics/<ID>.webp (from E-0516 pics/raw). python3 artifact/build.py
import html, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(here))
from round2 import IDEAS, PILOT
RAW = os.path.join(here, '..', '..', 'E-0516-event-concepts-the-full-list-2-000-by-family-with-variations', 'pics', 'raw')
OUT = os.path.join(here, 'out'); os.makedirs(os.path.join(OUT, 'pics'), exist_ok=True)
h = html.escape
for p in PILOT:
    Image.open(os.path.join(RAW, p[0] + '.png')).convert('RGB').save(os.path.join(OUT, 'pics', p[0] + '.webp'), 'WEBP', quality=90, method=6)

secs = []
for name, ideas in IDEAS.items():
    ps = [p for p in PILOT if p[1] == name]; drawn = {p[2] for p in ps}
    figs = ''.join(f'<figure><img src="pics/{p[0]}.webp" width="1536" height="1024" alt="{h(ideas[p[2]-1])}"><figcaption><h3>{h(p[5])}</h3><p>{h(p[6])}</p></figcaption></figure>' for p in ps)
    rest = ''.join(f'<span>{h(x)}</span>' for i, x in enumerate(ideas) if i + 1 not in drawn)
    secs.append(f'<article id="{name.lower()}" class="band"><header><h2>{name}</h2></header><div class="figs two">{figs}</div><div class="more"><b>Also planned:</b>{rest}</div></article>')

CSS = '''
:root{color-scheme:dark;--bg:#211528;--deep:#170e1d;--ink:#f6ecf1;--soft:#cdb6c8;--line:#4a3353;--hot:#ff7d5c}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Alegreya Sans",Candara,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:"Grenze",Georgia,serif;line-height:1.05;margin:0;text-wrap:balance}
.band{padding:clamp(32px,5vw,72px) max(5vw,16px)}.band>*{max-width:1240px;margin-inline:auto}
.top{background:var(--deep)}
.top img{display:block;width:100%;height:clamp(240px,46vw,560px);object-fit:cover}
.top div{padding:28px max(5vw,16px) 32px}.top div>*{max-width:1240px;margin-inline:auto}
h1{font-size:clamp(36px,5vw,52px)}.top p{margin-block:12px 0;color:var(--soft);font-size:19px}.top span{display:block;max-width:66ch}
nav{position:sticky;top:0;z-index:2;background:var(--deep);border-block:1px solid var(--line);display:flex;gap:4px;overflow-x:auto;padding-inline:max(calc(5vw - 14px),2px)}
nav a{flex:none;color:var(--ink);text-decoration:none;padding:12px 14px;min-height:48px;font-weight:700}nav a:hover{color:var(--hot)}
a:focus-visible{outline:3px solid var(--hot);outline-offset:-3px}
article:nth-of-type(even){background:var(--deep)}
h2{font-size:clamp(32px,4vw,46px)}header p{margin:6px 0 24px;color:var(--soft);font-size:19px}
.figs{display:grid;gap:28px}.two{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
figure{margin:0}
figure img{display:block;width:100%;height:auto;border-radius:4px}
figcaption h3{font-size:30px;margin-top:14px}figcaption p{margin:8px 0;font-size:19px}small{font-size:14px;color:var(--soft)}
.more{margin-top:28px;padding-top:16px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:4px 28px;font-size:18px}.more b{color:var(--hot)}.ask li b{display:block}
.ask{background:var(--hot);color:#25100c}.ask h2{margin-bottom:20px}
.ask ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:24px 40px;padding-left:1.2em;margin-block:0}
.ask li{border:0;padding:0 0 0 4px;font-size:17px}.ask b{font-size:20px;line-height:1.25;margin-bottom:6px}
'''
page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Raid event samples</title>
<meta name="claude:search" content="Second round of sample art for fantasy raid events in a mercenary company game: {len(PILOT)} large illustrations of raiders out in the world (bandits, slavers, soldiers, tribesmen and beasts), each with a title and a news line, and a list of the ideas still to draw. Dark plum page, two pictures for each kind of raider.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;700&family=Grenze:wght@600&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<div class="top"><img src="pics/R2-05.webp" alt="Raiding soldiers charge across a rain-slick stone bridge"><div><h1>The raiders, on the rampage</h1>
<p><span>The raid pictures now show the raiders themselves, out in the world, doing harm on their way to you. None of these ten happens at the fort. The news says what they did and that they are coming.</span></p></div></div>
<nav aria-label="Raiders">{"".join(f'<a href="#{n.lower()}">{n}</a>' for n in IDEAS)}<a href="#decide">Your call</a></nav>
{"".join(secs)}
<div id="decide" class="band ask"><h2>Your call</h2><ol>
<li><b>Is this the right direction?</b>A yes replaces the old fort-gate raids: 25 events, each with four different pictures and its own news lines.</li>
<li><b>Should Unknown enemies raid too?</b>They are left out because each quest deals them a random weakness. With them it is 30 events.</li>
<li><b>Should some raiders come later?</b>All five are equally likely all game. Beasts could come early and soldiers late.</li></ol></div>
</body></html>'''
open(os.path.join(OUT, 'index.html'), 'w').write(page)
print(len(page), 'bytes,', len(PILOT), 'pictures')
