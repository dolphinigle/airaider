"""the Fae pilot's page (D-1103 point 2704): splashes of pilot-fae3, -fae2 and -fae -> /mnt/work/airaider-splash/pages/enemy2-fae/p"""
import html, json, os, re
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); W0 = '/mnt/work/airaider-splash/pages/enemy2-fae'; W = W0; O = W0 + '/p'; os.makedirs(O, exist_ok=True)
J = lambda f: {x['id']: x for x in json.load(open(f'{H}/../{PD}/table/{f}.json'))}; e = html.escape
R = [('Idle', 'idle', 'idle'), ('Hurt', 'hurt', 'hurt'), ('Torn', '', 'torn'), ('Debuffed', 'debuffed', 'debuffed'), ('Battle cry', 'cry', 'cry'), ('Wind-up', 'blow', 'windup'), ('Attack', '', 'attack'), ('Defeated', 'defeated', 'defeated')]
def fig(k, i, w, h, alt, v='out'):
    f = f'{W}/{v}/{k}-{i}.png'; k = k if v == 'out' else f'{v}-{k}'
    if not os.path.exists(f): return f'<div class="none" style="aspect-ratio:{w}/{h}">Not drawn yet</div>'
    Image.open(f).convert('RGB').save(f'{O}/{k}-{i}.webp', quality=90, method=4); return f'<button class="pic" aria-label="Enlarge"><img src="{k}-{i}.webp" width="{w}" height="{h}" alt="{e(alt)}"></button>'
B = ''
for PD, head in (('pilot-rest', 'The twelve that were missing'), ('pilot-fae3', 'Three more, from the finished tables'), ('pilot-fae2', 'Trolls and a redcap'), ('pilot-fae', 'The first three')):
    W = W0[:-3] + PD[6:]; C, S = map(J, ('concept', 'splash')); C = {i: x for i, x in C.items() if i.startswith('fae-')}; B += f'<h2 class="part">{head}</h2>'
    for i, x in C.items():
        if i == 'fae-shooter-elite-b': continue   # drawn human-sized twice; her row is written again
        s = S[i]; row = lambda a, b: f'<div><dt>{a}</dt><dd>{e(b[:1].upper() + b[1:])}</dd></div>'
        B += f'''<section><h3>{e(x['people'].capitalize())}: {e(x['archetype'])}, {x['rank']}</h3><p class="who">{e(x['who'])}</p><div class="solo">{fig('splash', i, 1024, 1024, x['who'])}</div>
    <details><summary>The text behind the picture</summary><dl>{row('Kind', x['people'] + ', ' + x['sex'])}{row('Look', x['look'])}{row('Wears', x['clothes'])}{row('Weapon', x['weapon'])}{row('Expression', x['expression'])}{row('Splash', s['pose'] + ' ' + s['place'][:1].upper() + s['place'][1:] + '.')}</dl>
    </details></section>'''
css = re.search(r'<style>(.*?)@media', open(H + '/three.html').read(), re.S).group(1)
open(O + '/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fae enemies</title>
<meta name="claude:search" content="Splashes of the Fae faction's enemies for a fantasy mercenary game: a fairy king and queen, knights, pixies, satyrs, trolls and a redcap.">
<style>{css}
section{{padding:30px 0;border-bottom:1px solid var(--line)}}.who{{font-size:19px;max-width:70ch}}.pics{{align-items:end;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}}.part{{margin-top:34px;font-size:36px}}.solo{{max-width:900px}}.pic{{padding:0;border:0;border-radius:0;display:block;width:100%;cursor:zoom-in}}.none{{display:grid;place-items:center;background:var(--soft);color:var(--dim)}}
summary{{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;color:var(--acc)}}dl{{margin:0 0 14px}}dl div{{display:grid;grid-template-columns:8em minmax(0,1fr);gap:12px;padding:5px 0;border-bottom:1px solid var(--line)}}dt{{font-weight:700}}dd{{margin:0}}
dialog{{width:auto;max-width:98vw;max-height:98vh;padding:8px}}dialog img{{width:auto;max-width:calc(98vw - 16px);max-height:calc(98vh - 16px);cursor:zoom-out}}
@media(max-width:760px){{.pics{{grid-template-columns:minmax(0,1fr)}}thead{{display:none}}tr{{display:block;border-bottom:1px solid var(--line);padding:8px 0}}td,td:first-child,td:nth-child(2){{display:block;width:auto;border:0;padding:1px 0}}}}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&family=Grenze+Gotisch:wght@600&display=swap"></head><body>
<header><div class="w"><h1>Fae enemies</h1><p>The twelve new splashes come first, so every kind of enemy now has one. The nine you have seen are below. Tap a picture to enlarge it.</p></div></header><main class="w">{B}</main><dialog id="v" aria-label="Enlarged picture"><img alt=""></dialog>
<script>const v=document.getElementById('v'),m=v.querySelector('img');document.querySelectorAll('.pic').forEach(b=>b.onclick=()=>{{const i=b.querySelector('img');m.src=i.src;m.alt=i.alt;v.showModal()}});v.onclick=()=>v.close()</script></body></html>'''); print(os.listdir(O))
