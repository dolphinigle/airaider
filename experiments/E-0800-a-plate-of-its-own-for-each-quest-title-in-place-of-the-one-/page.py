"""page.py: the nine banners of quest-plates/play.html as one file with its pictures inside, for an artifact: airaider-data/quest-plates/one.html."""
import re, json, base64, io, os; from PIL import Image
D = '/mnt/work/airaider/airaider-data/'; Q = D + 'quest-plates/'; t = open(Q + 'play.html').read(); pl = open(Q + 'plates.js').read(); rows = open(D + 'place-banners/rows.js').read()
KEYS = {'crypt': 'Crypt', 'blood-moon': 'Blood Moon', 'dread-fog': 'Dread Fog', 'place/forest': 'Forest', 'place/ice': 'Ice', 'place/coast': 'Coast', 'place/castle': 'Castle', 'place/otherworld': 'Otherworld', 'bounty-on-an-enemy': 'Bounty'}
R = json.loads(rows.split('=', 1)[1].rstrip().rstrip(';')); R.update(json.loads(pl[pl.index('{'):pl.index(');\n')])); R = {k: {**R[k], 'sounds': []} for k in KEYS}
def file(n):
    if n.startswith('plate-'): return Q + n + '.webp'
    if re.match(r'(danger|good|rise|bounty|faction|banner|emblem|i)-', n): return D + f'quest-banners-page/five/{n}.webp'
    return D + ('quest-banners-page/' if re.match(r'(moon|fog)-', n) else 'place-banners/') + n + '.webp'
names = {'stage-moon', 'w-strip', 'i-foe', 'i-gold'} | {p[k] for r in R.values() for p in r['pieces'] for k in ('picture', 'or') if p.get(k)} | set(re.findall(r'pic:"([^"]+)"', pl)); pics, small = {}, {}
for n in sorted(names):
    im = Image.open(file(n)); w = im.width; f = 1 if n in ('stage-moon',) else min(1, 900 / w if n.startswith('plate-') else 420 / w)
    wide = max((p.get('wide') or 0) for r in R.values() for p in r['pieces'] if n in (p['picture'], p.get('or'))) if any(n in (p['picture'], p.get('or')) for r in R.values() for p in r['pieces']) else 0
    if n == 'stage-moon': im = im.convert('RGB'); im.thumbnail((1600, 900))
    elif f < 1: im = im.resize((round(w * f), round(im.height * f)), Image.LANCZOS); small[n] = f
    b = io.BytesIO(); im.save(b, 'WEBP', quality=86, method=4); pics[n] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
t = t[:t.index('<script src="../place-banners/rows.js">')] + '<script>window.ROWS=' + json.dumps(R) + ';\n' + pl[pl.index('const PLATES'):] + 'const PICS=' + json.dumps(pics) + ',SMALL=' + json.dumps(small) + ';</script>' + t[t.index('<script>{\n'):]
t = re.sub(r'const src=n=>.*?,snd=n=>[^;]*;', 'const src=n=>PICS[n],snd=n=>"";', t, count=1, flags=re.S)
t = t.replace('p.wide?p.wide/W:p.scale??1', 'p.wide?p.wide/W:(p.scale??1)/(SMALL[n]||1)')
t = t.replace("const s=R.strip,P=PLATES[key]||", "const s=R.strip,P=(!window.__old&&PLATES[key])||")
t = t.replace("(PLATES[key]||{pic:'w-strip'}).pic,", "'w-strip',(PLATES[key]||{pic:'w-strip'}).pic,")
css = '''<style>body{margin:0;background:#2b1d16;color:#fff3da;font:400 17px/1.5 Merriweather,Georgia,serif}header,nav,footer{padding:14px max(16px,3vw)}h1{font-size:clamp(28px,4vw,42px);line-height:1.1;margin:0 0 6px}p{margin:0;max-width:70ch}nav{display:flex;flex-wrap:wrap;gap:8px;padding-top:0}canvas{display:block;width:100%;height:auto;max-height:72vh;object-fit:contain;cursor:pointer}button{font:700 16px Merriweather,Georgia,serif;min-height:44px;padding:8px 16px;border:2px solid #f0b93a;border-radius:5px;background:none;color:#fff3da;cursor:pointer}button[aria-pressed=true]{background:#f0b93a;color:#2b1206}button:focus-visible{outline:3px solid #fff3da;outline-offset:2px}</style>'''
head = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quest banners</title><meta name="claude:search" content="Nine moving quest title banners for a fantasy game, each with a plate of its own: crypt stone, blood moon, dread fog, forest log, ice, ship board, iron, night sky, leather. Design mock to review.">''' + css + '</head><body>'
bar = '<header><h1>Quest banners</h1><p>Each title has its own plate now. Press a name to play it over a quest.</p></header><nav>' + ''.join(f'<button data-k="{k}" aria-pressed="{str(k == "crypt").lower()}">{v}</button>' for k, v in KEYS.items()) + '</nav>'
body = t[t.index('<canvas'):].replace('</canvas><div>', '</canvas><nav style="padding-top:12px">').replace('</button></div>', '</button><button id="old" aria-pressed="false">Show the old strip</button></nav>', 1).replace("'place/forest';R=", "'crypt';R=")
body = body.replace('addEventListener(\'hashchange\',go);go();', '''const load=async k=>{location.hash;KEY=k;await go();play(1)};document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-k]').forEach(x=>x.setAttribute('aria-pressed',x===b));load(b.dataset.k)});const o=document.getElementById('old');o.onclick=()=>{window.__old=!window.__old;o.setAttribute('aria-pressed',!!window.__old);play(1)};go();''').replace("decodeURIComponent(location.hash.slice(1))||'crypt'", 'KEY').replace('let R,key,', "let KEY='crypt',R,key,")
open(Q + 'one.html', 'w').write(head + bar + body); print(round(os.path.getsize(Q + 'one.html') / 1e6, 1), 'MB', len(pics), 'pictures')
