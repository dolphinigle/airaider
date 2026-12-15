# E-0534: the samples page for the designer ("can you put the samples in an artifact?"): raid-events.json + the pictures drawn so far
# -> artifact/index.html. The pictures are published beside it as pics/<ID>-t<k>.webp from ~/airaider/assets. python3 artifact/build.py
import json, os, html
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..', '..'))
IMG = os.path.expanduser('~/airaider/assets/v5/public/img/events')
E = json.load(open(os.path.join(root, 'v5/src/engine/data/raid-events.json')))
h = html.escape
WHO = ['men only', 'women only', 'men and women', 'men and women']
TYPES = [('Bandits', 'Outlaws of every people, after the stores.'), ('Slavers', 'They come for the people, not the goods.'),
         ('Soldiers', 'Deserters with drill, trenches and terms.'), ('Tribesmen', 'Hill warriors with drums, spears and a grudge.'),
         ('Beasts', 'Wolves, bears and boars, no talking to them.')]

def pic(e, k):
    n = f"{e['id']}-t{k+1}"
    return n if os.path.exists(os.path.join(IMG, n + '.webp')) else None

def figure(e, k):
    x, n = e['texts'][k], pic(e, k)
    return (f'<figure><img src="pics/{n}.webp" width="1536" height="1024" alt="Picture for {h(x["t"])}">'
            f'<figcaption><h3>{h(x["t"])}</h3><p>{h(x["l"])}</p><small>{e["id"]}, picture {k+1} of 4, {WHO[k]}</small></figcaption></figure>')

secs, drawn = [], []
for name, sub in TYPES:
    es = [e for e in E if e['raiders'] == name]
    figs = [(e, k) for e in es for k in range(4) if pic(e, k)]
    drawn += figs
    rows = ''.join(f'<section><h4>{h(e["ai"])}</h4><ul>' + ''.join(
        f'<li{" class=on" if pic(e, k) else ""}><b>{h(x["t"])}</b>{h(x["l"])}</li>' for k, x in enumerate(e['texts'])) + '</ul></section>' for e in es)
    secs.append(f'<article id="{name.lower()}" class="band"><header><h2>{name}</h2><p>{sub}</p></header>'
                f'<div class="figs n{len(figs)}">{"".join(figure(e, k) for e, k in figs)}</div><div class="evs">{rows}</div></article>')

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
.figs{display:grid;gap:28px}.n2{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
figure{margin:0}.n1 figure{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:28px;align-items:end}
figure img{display:block;width:100%;height:auto;border-radius:4px}
figcaption h3{font-size:30px;margin-top:14px}figcaption p{margin:8px 0;font-size:19px}small{font-size:14px;color:var(--soft)}
.evs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr));gap:32px 36px;margin-top:40px}
h4{margin:0 0 10px;font-size:18px;line-height:1.3;color:var(--hot)}ul{list-style:none;margin:0;padding:0}
li{padding:9px 0;border-top:1px solid var(--line);font-size:16px;line-height:1.45}li b{display:block;font-size:17px}
li.on b::after{content:" (drawn above)";color:var(--soft);font-weight:400;font-size:14px}
.ask{background:var(--hot);color:#25100c}.ask h2{margin-bottom:20px}
.ask ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:24px 40px;padding-left:1.2em;margin-block:0}
.ask li{border:0;padding:0 0 0 4px;font-size:17px}.ask b{font-size:20px;line-height:1.25;margin-bottom:6px}
@media(max-width:820px){.n1 figure{grid-template-columns:minmax(0,1fr);gap:0}}
'''
total, left = 4 * len(E), 4 * len(E) - len(drawn)
page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Raid event samples</title>
<meta name="claude:search" content="Samples of fantasy raid events for a mercenary company game: {len(drawn)} illustrations with their titles and news lines, then the full text of {len(E)} events grouped by raider type (bandits, slavers, soldiers, tribesmen, beasts). A reader looks through the art and the writing and answers three questions. Dark plum page with large pictures.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;700&family=Grenze:wght@600&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<div class="top"><img src="pics/RA-016-t1.webp" alt="Painted tribal warriors with spears on a hill at sunset, watched from the fort wall"><div><h1>Raiders at the gate</h1>
<p><span>{len(E)} raid events, five for each kind of raider, with every title and news line. {len(drawn)} of the {total} pictures are drawn; the other {left} wait for your word.</span></p></div></div>
<nav aria-label="Raiders">{"".join(f'<a href="#{n.lower()}">{n}</a>' for n, _ in TYPES)}<a href="#decide">Your call</a></nav>
{"".join(secs)}
<div id="decide" class="band ask"><h2>Your call</h2><ol>
<li><b>Are the pictures and the writing right?</b>A yes starts the other {left} pictures. Each event has four: men only, women only and two mixed, picked by two random people from your company.</li>
<li><b>Should Unknown enemies raid too?</b>They are left out because each quest deals them a random weakness. With them it is 30 events.</li>
<li><b>Should some raiders come later?</b>All five are equally likely all game. Beasts could come early and soldiers late.</li></ol></div>
</body></html>'''
open(os.path.join(here, 'index.html'), 'w').write(page)
print(len(page), 'bytes; pictures', [f"{e['id']}-t{k+1}" for e, k in drawn])
