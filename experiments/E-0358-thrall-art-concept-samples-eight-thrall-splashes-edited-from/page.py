# E-0358 review page: python3 page.py <run> <out dir>  ->  <out>/index.html, <out>/img/*  (each merc splash beside its thrall splash)
import html, json, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); run, out = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
e = html.escape
SHOWN = {'northerner': 'Northern human', 'westerner': 'Western human', 'easterner': 'Eastern human', 'southerner': 'Southern human'}
T = json.load(open(os.path.join(here, 'thrall-specs.json')))
NOTES = json.load(open(os.path.join(here, 'notes.json')))
def jpg(src, dst):
    Image.open(src).convert('RGB').save(os.path.join(out, 'img', dst), quality=88, optimize=True); return 'img/' + dst
cards, news = [], []
runs = sys.argv[3:] or [run]
for i, t in T.items():
    if i.startswith('_'): continue
    tab, k = i.split('/'); f = f'{tab}__{k}'
    run = next((r for r in runs if os.path.exists(os.path.join(here, 'raw', r, f.replace('#', '-') + '-thrall.png'))), runs[0]); race, g = tab.rsplit('-', 1)
    f = f.replace('#', '-'); d = os.path.join(here, 'raw', run)
    if not os.path.exists(os.path.join(d, f + '-thrall.png')): continue
    if t.get('new'):
        news.append(dict(id=i, name=t['name'], shown=SHOWN.get(race, race.capitalize()), g=g, temp=t['temperament'], weight=t['weight'], clothes=t['clothes'], note=NOTES.get(i, ''),
                         th=jpg(os.path.join(d, f + '-thrall.png'), f + '-thrall.jpg'))); continue
    cards.append(dict(id=i, name=t['name'], shown=SHOWN[race], g=g, temp=t['temperament'], weight=t['weight'], clothes=t['clothes'], note=NOTES.get(i, ''),
                      m=jpg(os.path.join(d, f + '-merc.png'), f + '-merc.jpg'), th=jpg(os.path.join(d, f + '-thrall.png'), f + '-thrall.jpg')))
grid = ''.join(f'<figure class="cell"><a href="#{e(c["id"])}"><img src="{c["th"]}" alt="{e(c["name"])}" loading="lazy"></a><figcaption><b>{e(c["temp"])}</b><span class="sub">{e(c["shown"])} {"♂" if c["g"] == "man" else "♀"} · {e(c["weight"])}</span></figcaption></figure>' for c in cards)
det = ''.join(f'''<article class="pair" id="{e(c["id"])}"><header><h3>{e(c["name"])}</h3><p class="meta">{e(c["shown"])} · {e(c["g"])} · <b>{e(c["temp"])}</b> · restraints {e(c["weight"])}</p></header>
<div class="pics"><figure><a href="{c["m"]}" target="_blank" rel="noopener"><img src="{c["m"]}" alt="merc splash" loading="lazy"></a><figcaption>Merc (E-0354)</figcaption></figure><figure><a href="{c["th"]}" target="_blank" rel="noopener"><img src="{c["th"]}" alt="thrall splash" loading="lazy"></a><figcaption>Thrall</figcaption></figure></div>
<p class="note">{e(c["note"])}</p><details><summary>Thrall outfit as written</summary><p>{e(c["clothes"])}</p></details></article>''' for c in cards)
T20 = json.load(open(os.path.join(here, 'temperaments.json')))
ORDER = [k for k in T20 if not k.startswith('_')]
pick = {}
for c in news:
    if c['id'].endswith('#t2') and c['temp'] == 'Defiant': continue  # the t2 wolf, redone angry in t3
    pick[c['temp']] = c if c['temp'] not in pick or c['id'].endswith('#t3') else pick[c['temp']]
temps = [pick[k] for k in ORDER if k in pick]
extra = [c for c in news if c['id'].endswith('#t4')]
tgrid = ''.join(f'<figure class="cell"><a href="{c["th"]}" target="_blank" rel="noopener"><img src="{c["th"]}" alt="{e(c["name"])}" loading="lazy"></a><figcaption><b>{e(c["temp"])}</b><span class="sub">{e(c["name"])} · {e(c["shown"])} {"♂" if c["g"] == "man" else "♀"} · restraints {e(c["weight"])}</span><span class="sub">{e(c["note"])}</span></figcaption></figure>' for c in temps)
xgrid = ''.join(f'<figure class="cell"><a href="{c["th"]}" target="_blank" rel="noopener"><img src="{c["th"]}" alt="{e(c["name"])}" loading="lazy"></a><figcaption><b>{e(c["temp"])}</b><span class="sub">{e(c["name"])} · {e(c["shown"])} {"♂" if c["g"] == "man" else "♀"}</span><span class="sub">{e(c["note"])}</span></figcaption></figure>' for c in extra)
sheets = []
for sid, note in NOTES.get('_sheets', {}).items():
    tab, k = sid.split('/'); f = f'{tab}__{k}'.replace('#', '-'); src = os.path.join(here, 'raw', 's1', f + '-sheet.png')
    if not os.path.exists(src): continue
    t = T[sid]; race, g = tab.rsplit('-', 1)
    splash = next((os.path.join(here, 'raw', r, f + '-thrall.png') for r in sorted(os.listdir(os.path.join(here, 'raw'))) if os.path.exists(os.path.join(here, 'raw', r, f + '-thrall.png'))), None)
    sheets.append(dict(name=t['name'], temp=t['temperament'], weight=t['weight'], shown=SHOWN.get(race, race.capitalize()), g=g, note=note,
                       sh=jpg(src, f + '-sheet.jpg'), sp=jpg(splash, f + '-thrall.jpg') if splash else ''))
sgrid = ''.join(f'''<article class="pair"><header><h3>{e(c["name"])}</h3><p class="meta">{e(c["shown"])} · {e(c["g"])} · <b>{e(c["temp"])}</b> · restraints {e(c["weight"])}</p></header>
<div class="pics sheetpics"><figure><a href="{c["sp"]}" target="_blank" rel="noopener"><img src="{c["sp"]}" alt="splash" loading="lazy"></a><figcaption>Splash</figcaption></figure><figure><a href="{c["sh"]}" target="_blank" rel="noopener"><img src="{c["sh"]}" alt="sprite sheet" loading="lazy"></a><figcaption>Sprite sheet</figcaption></figure></div>
<p class="note">{e(c["note"])}</p></article>''' for c in sheets)
ngrid = ''.join(f'<figure class="cell"><a href="{c["th"]}" target="_blank" rel="noopener"><img src="{c["th"]}" alt="{e(c["name"])}" loading="lazy"></a><figcaption><b>{e(c["name"])}</b><span class="sub">{e(c["shown"])} {"♂" if c["g"] == "man" else "♀"} · {e(c["temp"])} · restraints {e(c["weight"])}</span><span class="sub">{e(c["note"])}</span></figcaption></figure>' for c in news)
tpl = open(os.path.join(here, 'page-template.html')).read()
open(os.path.join(out, 'index.html'), 'w').write(tpl.replace('{{GRID}}', grid).replace('{{DETAIL}}', det).replace('{{FINDINGS}}', NOTES['_findings']).replace('{{N}}', str(len(cards))).replace('{{NEWGRID}}', ngrid).replace('{{FINDINGS2}}', NOTES.get('_findings2', '')).replace('{{NN}}', str(len(news))).replace('{{TGRID}}', tgrid).replace('{{FINDINGS3}}', NOTES.get('_findings3', '')).replace('{{TN}}', str(len(temps))).replace('{{XGRID}}', xgrid).replace('{{FINDINGS4}}', NOTES.get('_findings4', '')).replace('{{SGRID}}', sgrid))
print(len(cards), 'pairs', len(news), 'new', len(temps), 'temperaments')
