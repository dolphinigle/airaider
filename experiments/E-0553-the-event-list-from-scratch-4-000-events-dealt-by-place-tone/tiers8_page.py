"""The page of all 318 tier-up events, two a tier-up, four variants each -> raw/tiers/page/index.html (pictures in e/). python3 tiers8_page.py [NEW-PICTURE-ID ..: only these on the first tab]"""
import html, json, os, sys
import tiers4 as T
from PIL import Image
q = html.escape; F = json.load(open('table/tiers8/final.json')); NAME = {f"{e['id']}-{k}": (T.BY[e['thing']][1]['tiers'][k - 2], T.BY[e['thing']][1]['tiers'][k - 1]) for e in T.STEP for k in (2, 3, 4)}; P = 'raw/tiers/page/'; W = {'1': 'Men only', '2': 'Women only', '3': 'Men × women', '4': 'Women × men'}; NEW = 'raw/tiers/two/pics/'; OLD = '/mnt/work/airaider-events/pics/'; only = sys.argv[1:]
order = sorted(F, key=lambda i: (NAME[i[:5] + '-2'][0], i)); os.makedirs(P + 'e', exist_ok=True)
def pic(i, ev):  # its picture: (page path, slot, new)
    b = i.replace('-', 't') + ('b' if ev == 'b' else '')
    for v in '4321' if ev == 'b' else '34':
        for f, new in ((f'{NEW}{b}-{v}.png', True), (f'{OLD}{b}-{v}.webp', False)):
            if os.path.exists(f):
                o = f'{P}e/{b}-{v}.jpg'
                if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): m = Image.open(f).convert('RGB'); m.thumbnail((1152, 768)); m.save(o, 'JPEG', quality=82)
                return f'e/{b}-{v}.jpg', ev + v, new or ev == 'b' and b + '-4' in PLAN
    return None, None, False
PLAN = {json.loads(l)['id'] for n in ('tw1', 'tw2', 'tw3') if os.path.exists(f'table/art/{n}.jsonl') for l in open(f'table/art/{n}.jsonl')}
img = lambda f, t: f'<button aria-label="Enlarge the picture"><img loading="lazy" src="{f}" width="1152" height="768" alt="{q(t)}"></button>'
new = ''; al = '<p class="jump">' + ' '.join(f'<a href="#b-{i[:5]}">{q(NAME[i][0])}</a>' for i in order if i.endswith('-2')) + '</p>'; n = 0; miss = 0
for i in order:
    D = F[i]; b, k = i.split('-')
    if k == '2': al += f'<h2 id="b-{b}">{q(NAME[i][0])}</h2>'
    al += f'<h3 class="step">Tier {k}: {q(NAME[i][1])}</h3>'
    for ev, name in (('a', 'First event'), ('b', 'Second event')):
        f, s, isnew = pic(i, ev); miss += not f
        al += f'<h4>{name}</h4><div class="ev">' + (img(f, D[s]['title']) if f else '<p class="nopic">Picture still to draw</p>') + '<div>' + ''.join(f'<p><small>{W[x[1]]}{" · in the picture" if x == s else ""}</small><br><b>{q(NAME[i][1].upper())} BUILT: {q(D[x]["title"])}.</b> {q(D[x]["text"])}</p>' for x in D if x[0] == ev) + '</div></div>'
        if isnew and (not only or os.path.basename(f)[:-4] in only): n += 1; new += f'<section>{img(f, D[s]["title"])}<h3>{q(NAME[i][1].upper())} BUILT: {q(D[s]["title"])}</h3><p>{q(D[s]["text"])}</p></section>'
HD = lambda e: q(e['head'].replace('{A}', '[NAME]').replace('{Difficulty}', 'HARD').replace('{Skill}', 'COOKING'))
MEM = [e for e in map(json.loads, open('table/final/one.jsonl')) if 'n0864' <= e['id'] <= 'n0886' and 't' not in e['id']]; me = ''; last = ''; pil = ''
for e in MEM:
    for c in e['cards']:
        f = f"raw/memories/pics/{e['id']}-{c['v']}.png"; o = f"e/{e['id']}-{c['v']}.jpg"
        if os.path.exists(f): m = Image.open(f).convert('RGB'); m.thumbnail((1152, 768)); m.save(P + o, 'JPEG', quality=82); pil += f'<section>{img(o, c["title"])}<h3>{HD(e)}: {q(c["title"])}</h3><p>{q(c["text"])}</p></section>'
    r = e['row'] + (f": {e['thing']}" if e['thing'] else '')
    if r != last: last = r; me += f'<h2>{q(last)} <small>{e["star"]}★</small></h2>'
    me += '<div class="four">' + ''.join(f'<article><p class="w">{W[str(c["v"])]}</p><h4>{HD(e)}: {q(c["title"])}</h4><p>{q(c["text"])}</p></article>' for c in e['cards']) + '</div>'
t = open('tiers8-shell.html').read().replace('@MEM@', ('<h2>The pictures</h2><div class="two">' + pil + '</div>' + me).replace('{A}', '<b>[Name]</b>')).replace('@M@', str(len(MEM)))
open(P + 'index.html', 'w').write(t.replace('@NEW@', f'<div class="two">{new}</div>').replace('@ALL@', al).replace('@N@', str(n))); print(n, 'new pictures on the page;', miss, 'events without a picture')
