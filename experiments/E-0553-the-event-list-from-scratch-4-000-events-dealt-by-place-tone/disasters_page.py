"""Five of the 69 rewritten disasters with the pictures they have (D-1103 point 4129): python3 disasters_page.py -> raw/disasters/page/"""
import html, json, os, re, shutil
from PIL import Image
import buildings
O = 'raw/disasters/page/'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'pics'); P = '/mnt/work/airaider/airaider-events/pics/'; e = html.escape
E = {x['id']: x for x in map(json.loads, open('table/final/four.jsonl'))}; WHO = ['men only', 'women only', 'man, with women', 'woman, with men']; N = {1: 'Tomas', 2: 'Ingrid', 3: 'Tomas', 4: 'Ingrid'}
S = [('e4283', 'Food', 'we have a Dock', 'a quarter of all our food goods', 'Before: the Dock made far less for a week.'),
     ('e1605', 'Clothing', 'any week', 'half of all our clothing goods', 'Before: only cloaks.'),
     ('e1308', 'The thralls\u2019 discipline', 'we have at least one thrall', 'half of all goods for the thralls\u2019 discipline: chains, ropes, cages and the like', 'Before: only chains.'),
     ('e4467', 'Smithy', 'we have a Smithy', 'half of all goods made at the Smithy, and it makes half as much for two weeks', 'Before: this week\u2019s quest had stronger foes and paid more.'),
     ('e1212', 'Studio', 'we have a Studio and a proud merc', 'a quarter of all goods made at the Studio, and it makes a quarter less for a week', 'Before: only jewelry.')]
def fill(s, v): return e(buildings.show(s).replace('{A}', N[v]))
def story(i, c):
    v = c['v']; t = fill(c['title'], v); m = Image.open(f'{P}{i}-{v}.webp').convert('RGB'); m.thumbnail((1200, 800)); m.save(f'{O}pics/{i}-{v}.webp', quality=82)
    return f'<article><button class="pic" aria-label="Enlarge the picture"><img src="pics/{i}-{v}.webp" alt="{t}" width="{m.width}" height="{m.height}" loading="lazy"></button><h4>{t}</h4><p>{fill(c["text"], v)}</p><p class="dim">{WHO[v - 1]}</p></article>'
old = open('raw/recovery/page/index.html').read(); css = re.search(r'<style>(.*?)</style>', old, re.S)[1]; tail = old[old.rindex('</main>'):]; font = re.search(r'<link href="https://fonts[^>]+>', old)[0]
body = ''.join(f'<section id="{i}"><h2 class="t">{n}, {E[i]["star"]}★</h2><dl><dt>Takes</dt><dd><b>{x}</b></dd><dt>Comes when</dt><dd>{w}</dd></dl><p class="dim">{b}</p><div class="four">{"".join(story(i, c) for c in sorted(E[i]["cards"], key=lambda c: c["v"]))}</div></section>' for i, n, w, x, b in S)
D = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Big disasters</title><meta name="claude:search" content="Five rewritten disaster events of 4 and 5 stars for a fantasy mercenary game, each with four stories and their pictures. Each takes part of the goods of a whole need or of a whole workshop.">{font}<style>{css} .t{{margin:0 0 10px;font-size:28px}}</style></head><body><main><h1>Five of the 69 big disasters</h1><p>Each one now takes a part of everything for a whole need, or of everything made at a whole building. The stories have new endings. The pictures are the ones we already had, and nothing new was drawn.</p>{body}{tail}'''
open(O + 'index.html', 'w').write(D); print(len(D) // 1024, 'KB', len(os.listdir(O + 'pics')), 'pictures', 'braces', re.findall(r'\{[a-zA-Z\' ]+\}', re.sub(r'<style>.*?</style>|<script>.*?</script>', '', D, flags=re.S)))
