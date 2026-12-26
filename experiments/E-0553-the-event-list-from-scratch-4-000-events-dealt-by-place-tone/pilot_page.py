"""The pilot of the v6 places: four events with their pictures, and twelve more events at random to read -> /mnt/work/airaider-splash/pages/events-pilot/ (index.html, ID.webp). python3 pilot_page.py"""
import glob, html, json, os, random, re
from PIL import Image
import event_places as P
O = '/mnt/work/airaider-splash/pages/events-pilot/'; os.makedirs(O, exist_ok=True); e = html.escape; F = {x['id']: x for x in P.rd('table/final/four.jsonl')}
PIC = ['e1548-4', 'e5363-4', 'e5364-4', 'e0215-4']; NEW = {'e5363': ('Our fort', 'Greenskins', ''), 'e5364': ('The enemy: Fae', 'Fae', '')}
css = re.search(r'<style>(.*?)@media', open(glob.glob('../E-0654*/page/three.html')[0]).read(), re.S).group(1)
def slot(t):  # {arena} is the building's name in the game; the page shows it plainly
    return re.sub(r'\{([^{}|]+)(\|[^{}]*)?\}', lambda m: m[1], t)
def head(i):
    x = F[i]; n, foe, look = NEW.get(i) or (P.T[i]['name'], P.T[i]['enemy'], P.T[i]['concept'])
    return f'<h2>{e(n)}</h2><p class="lead">Enemy: {e(foe)}. {"★" * x["star"]}. Comes when: {e(slot(x["needs"]))}. Effect: <b>{e(slot(x["effect"]))}</b>.{" The place: " + e(look) if look else ""}</p>'
def card(c, pic=''): return f'<article class="c{" pic" if pic else ""}">{pic}<h3>{e(slot(c["title"]))} <span>{e(c["who"])}</span></h3><p>{e(slot(c["text"]))}</p></article>'
a = b = ''
for s in PIC:
    i, v = s.split('-'); src = f'raw/pics/PL-{s}.png'; Image.open(src).convert('RGB').save(f'{O}{s}.webp', quality=92, method=4); C = F[i]['cards']; c = C[int(v) - 1]
    a += head(i) + card(c, f'<button class="big" aria-label="Enlarge {e(c["title"])}"><img src="{s}.webp" alt="{e(c["title"])}" width="1536" height="1024"></button>') + '<div class="g">' + ''.join(card(x) for x in C if x is not c) + '</div>'
for i in random.Random(2742).sample([i for i in P.WHOLE if i not in {s[:5] for s in PIC}], 12): b += head(i) + '<div class="g four">' + ''.join(map(card, F[i]['cards'])) + '</div>'
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Events at the new places: pilot</title>
<meta name="claude:search" content="Four pilot events with pictures at the new quest places, and twelve more events to read: mermaid lagoon with a crocodile merc, a greenskin raid, a fae lord, the moon palace.">
<style>{css}
.g{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0 44px}}.g.four{{grid-template-columns:repeat(4,minmax(0,1fr))}}.c{{border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 22%,transparent);border-radius:8px;padding:12px 14px}}.c h3{{margin:0 0 6px;font:700 1.1rem/1.25 "Alegreya Sans","Segoe UI",sans-serif}}main h2{{margin-top:18px}}.c h3 span{{font-weight:400;font-size:.8rem;opacity:.75}}.c p{{margin:0;line-height:1.5}}.pic{{max-width:1100px}}.pic h3{{margin-top:12px}}.big{{display:block;min-height:0;border-radius:6px;width:100%;padding:0;border:0;background:none;cursor:zoom-in}}.big img{{display:block;width:100%;height:auto;border-radius:6px}}
dialog{{border:0;padding:0;background:#000;max-width:100vw;max-height:100vh}}dialog::backdrop{{background:rgba(0,0,0,.85)}}dialog img{{display:block;max-width:98vw;max-height:96vh;width:auto;height:auto;cursor:zoom-out}}
@media(max-width:900px){{.g,.g.four{{grid-template-columns:1fr 1fr}}}}@media(max-width:560px){{.g,.g.four{{grid-template-columns:1fr}}}}</style></head><body><header><div class="w"><h1>Events at the new places: pilot</h1><p class="lead">Four events with one picture each, drawn from the story under it. The event's other three stories are below it.</p>
<div role="tablist"><button role="tab" id="t-a" aria-controls="a" aria-selected="true">Four with pictures</button><button role="tab" id="t-b" aria-controls="b" aria-selected="false">Twelve more to read</button></div></div></header><main class="w">
<section role="tabpanel" id="a" aria-labelledby="t-a">{a}</section><section role="tabpanel" id="b" aria-labelledby="t-b" hidden><p class="lead">Picked at random from the 181 events that were written whole.</p>{b}</section></main>
<dialog aria-label="Picture"><img alt=""></dialog>
<script>const T=[...document.querySelectorAll('[role=tab]')];T.forEach(t=>t.onclick=()=>T.forEach(u=>{{const on=u===t;u.setAttribute('aria-selected',on);document.getElementById(u.getAttribute('aria-controls')).hidden=!on}}));const d=document.querySelector('dialog'),m=d.querySelector('img');document.querySelectorAll('.big').forEach(b=>b.onclick=()=>{{const i=b.querySelector('img');m.src=i.src;m.alt=i.alt;d.showModal()}});d.onclick=()=>d.close()</script></body></html>'''
open(O + 'index.html', 'w').write(page); print(len(page), 'letters', os.listdir(O))
