"""The pilot page of the new dispositions' events: python3 dispo_page.py -> raw/dispo/page/index.html, one file (new.jsonl, raw/dispo/pics)"""
import base64, html, io, json, os
from PIL import Image
import dispo_new as D
O = 'raw/dispo/page/'; os.makedirs(O, exist_ok=True); e = html.escape; P = {r['id']: r for r in map(json.loads, open('table/art/dispo1.jsonl'))}; NAMES = {'A a man': 'Tomas', 'A a woman': 'Ingrid', 'B a man': 'Pavel', 'B a woman': 'Maren'}
SAY = {'Protector': 'Speaks up for the other thralls and takes the blame for them.', 'Snitch': 'Tells on the other thralls, hoping to be treated better.', 'Oathbound': 'Lost a fair fight, gave their word, and keeps it.', 'Repentant': 'Did something terrible once, and believes being a thrall is the right price.', 'Seasoned': 'A thrall for so long that it is second nature.'}
def pic(i): m = Image.open(f'raw/dispo/pics/{i}.png').convert('RGB'); m.thumbnail((1536, 1024)); b = io.BytesIO(); m.save(b, 'JPEG', quality=86); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def fill(t, c, n=None):
    for u in 'AB': t = t.replace('{%s}' % u, (n or {}).get(u) or next((v for k, v in NAMES.items() if '{%s}' % k[0] + k[1:] in c['who']), u))
    return e(t)
EFF = {'{A} works less this week': 'the thrall works less this week', '{A} works more this week': 'the merc works more this week'}
def block(x):
    v = D.ART[x['thing']]; c = x['cards'][v - 1]; i = f"{x['id']}-{v}"; n = P[i]['names']
    rest = ''.join(f"<li><b>{e(q['title'])}.</b> {fill(q['text'], q)}</li>" for q in x['cards'] if q is not c)
    return f'''<section><button><img src="{pic(i)}" width="1536" height="1024" alt="{e(c['title'])}"></button><div><h2>{x['thing']}</h2><p class="w">{SAY[x['thing']]}</p><h3>{e(c['title'])}</h3><p>{fill(c['text'], c, n)}</p><p class="w">{x['star']}★ · {e(EFF.get(x['effect'], x['effect']))}</p><h4>The same event with other people</h4><ul>{rest}</ul></div></section>'''
s = open('both_page.py').read(); css = s[s.index('<style>') + 7:s.index('</style>')].replace('h3{font-size:16px;margin:18px 0 6px}', 'h3{font-size:19px;margin:16px 0 4px}h4{font-size:15px;margin:18px 0 6px}'); js = s[s.index('<dialog>'):s.index('</html>') + 7]
open(O + 'index.html', 'w').write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New Thrall Disposition Events</title><meta name="claude:search" content="Five pilot events for a fantasy mercenary game, one for each new thrall disposition: Protector, Snitch, Oathbound, Repentant, Seasoned. Each has a picture and four stories."><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap"><style>' + css + '</style></head><body><header><h1>New thrall disposition events</h1><p>One event for each of the five new dispositions. Click a picture to see it large.</p></header>' + ''.join(map(block, D.rd(D.O + 'new.jsonl'))) + js)
print(os.path.getsize(O + 'index.html') // 1024, 'KB')
