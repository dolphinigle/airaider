"""The pilot's page: python3 page.py RUN -> raw/page/index.html + pictures"""
import glob, html, json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page'; os.makedirs(O, exist_ok=True); S = '/mnt/work/airaider/airaider-splash-v6/keyed/'
NAME = dict(l.split() for l in """northerner-woman/fae-4 Sigrun
elf-woman/tailoring-2 Liriel
wolfkin-woman/thrall-survival-2 Raska
dragonkin-woman/thrall-mining-4 Amarra
wolfkin-woman/cooking-4 Fenna
southerner-man/dual-wield-1 Tariq
catkin-woman/thrall-cooking-4 Pella
dragonkin-woman/artistry-4 Sylvara
easterner-woman/thrall-doctor-3 Eunji
northerner-woman/two-handed-graceful-1 Astrid
northerner-man/spirit-unorthodox-3 Halvard
catkin-woman/thrall-mining-3 Nyssa
catkin-woman/spirit-nature-4 Tika
northerner-woman/crafting-3 Gudrun
catkin-man/mining-2 Jasper
dragonkin-woman/elemental-1 Vesperine
dragonkin-man/thrall-alchemy-2 Orrin
catkin-woman/animal-handling-4 Sabela""".splitlines())
C = []
for f in sorted(glob.glob(f'{H}/raw/{sys.argv[1]}/*.json')):
    A = json.load(open(f))
    for i, p in enumerate(A['people']):
        if p['id'] not in NAME: continue
        n = NAME[p['id']]; k = p['id'].replace('/', '-') + '.webp'
        im = Image.open(S + p['id'] + '.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((560, 640)); im.save(f'{O}/{k}', quality=88)
        st = [s for s in A['stories'] if s['p'] == i + 1]; e = html.escape
        C.append(f'''<article><img src="{k}" alt="{e(p['who'])}" width="{im.width}" height="{im.height}" loading="lazy"><div><h2>{n}</h2><p class="who">{e(st[0]['trade'].capitalize())}, {'thrall' if p['held'] else 'merc'}</p>{''.join(f"<p>{e(s['bio'].replace('{n}', n))}</p>" for s in st)}</div></article>''')
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Background stories pilot</title><meta name="claude:search" content="A page to read: 18 drawn characters of the fantasy mercenary game Fort Misfits, each with three possible background stories beside the picture, on brown and cream paper. A writing sample to judge before the rest is written.">
<style>
:root{color-scheme:light dark;--bg:light-dark(#d9c7a0,#241c14);--pap:light-dark(#f6eedb,#33291d);--ink:light-dark(#2d2115,#efe3cb);--dim:light-dark(#6a5338,#c9b48c)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Merriweather,Georgia,serif;overflow-x:clip}
header,main{max-width:1100px;margin:auto;padding:28px 20px}header{padding-bottom:0}h1{font-size:36px;line-height:1.1;margin:0 0 10px}header p{margin:0;max-width:65ch}
main{display:grid;gap:22px}article{background:var(--pap);border-radius:6px;display:grid;grid-template-columns:300px minmax(0,1fr);gap:26px;padding:22px;align-items:center}
img{width:100%;height:auto;max-height:420px;object-fit:contain}h2{font-size:26px;line-height:1.1;margin:0}.who{color:var(--dim);margin:4px 0 14px;font-size:15px}article div p:not(.who){margin:0;padding:12px 0;border-top:1px solid color-mix(in srgb,var(--dim) 45%,transparent);max-width:66ch}
@media(max-width:680px){article{grid-template-columns:minmax(0,1fr);padding:18px}img{max-height:300px}h1{font-size:30px}}
</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap"></head><body>
<header><h1>Background stories: the pilot</h1><p>Eighteen people, picked by chance. Each has three different lives, and a game shows only one of them. The names are samples.</p></header><main>''' + '\n'.join(C) + '</main></body></html>')
print(len(C), sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) >> 10, 'KB'); print(json.dumps([dict(**{'as': x, 'path': os.path.realpath(f'{O}/{x}')}) for x in sorted(os.listdir(O))]))
