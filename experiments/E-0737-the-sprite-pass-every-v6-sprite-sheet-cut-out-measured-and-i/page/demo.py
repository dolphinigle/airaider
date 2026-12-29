"""The pilot moving: python3 -B page/demo.py -> raw/page/index.html; each unit's work pair and wind-up/attack pair, laid on the body's middle and lined up. Plain CSS steps."""
import sys, os, json, html; ME = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(ME)); os.chdir(os.path.dirname(ME))
from pairs import *; OUT = FX + '/page'; o = []
def two(u, fr, k, sh):
    a, b, _ = PAIRS[k]; A, B = fr[a]['im'], fr[b]['im']; dx, dy = round(sh[0]), round(sh[1]); x0, y0 = min(0, dx), min(0, dy); W, H = max(A.width, B.width + dx) - x0, max(A.height, B.height + dy) - y0; r = []
    for im, x, y in ((A, 0, 0), (B, dx, dy)): c = Image.new('RGBA', (W, H)); c.paste(im, (x - x0, y - y0)); r.append(c)
    return r
for u in PILOT:
    fr = load(u)[0]; d = pair(u, fr); p = PEOPLE[u.replace('--', '/', 1)]; s = ''
    for k, t in (('work', 'Work'), ('windup', 'Attack')):
        c = []
        for w, sh in (('before', d[k]['body']), ('after', d[k]['shift'])):
            for n, im in enumerate(two(u, fr, k, sh)): im.save(f'{OUT}/{u}-{k}-{w}-{n}.webp', quality=92, method=4)
            c.append(f'<figure><div class="m" style="aspect-ratio:{im.width}/{im.height};max-width:{im.width}px">' + ''.join(f'<img src="{u}-{k}-{w}-{n}.webp" width="{im.width}" height="{im.height}" alt="{html.escape(p["name"])}, {t.lower()} picture {n + 1}">' for n in (0, 1)) + f'</div><figcaption>{t}, {"not lined up" if w == "before" else "lined up"}</figcaption></figure>')
        s += ''.join(c)
    o.append(f'<article><h2>{html.escape(p["name"])}</h2><div class="r">{s}</div></article>')
open(OUT + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sprites moving: 20 units</title>
<meta name="claude:search" content="Twenty fantasy game characters cut out of their sprite sheets, each switching between its two work pictures and between wind-up and attack, before and after the pictures are lined up.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500;800&display=swap" rel="stylesheet"><style>
:root{color-scheme:light dark;--bg:light-dark(#e9efe6,#18211a);--ink:light-dark(#182318,#eaf2e6);--dim:light-dark(#4d5f4d,#a9bba6);--floor:light-dark(#b7c8b0,#2f3f31)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:500 17px/1.5 "Alegreya Sans",system-ui,sans-serif;overflow-x:clip}header{background:#24472c;color:#fff;padding:clamp(22px,3vw,40px) max(4vw,16px)}header>*,main{max-width:1320px;margin-inline:auto}h1{font-size:clamp(32px,5vw,48px);line-height:1.05;margin-block:0 8px;font-weight:800}p{margin-block:0}
main{padding:clamp(22px,3vw,40px) max(2vw,16px)}article{padding-block:22px;border-top:1px solid var(--floor)}article:first-child{border:0}h2{font-size:25px;line-height:1.1;margin:0 0 12px;font-weight:800}.r{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;align-items:end}@media(max-width:760px){.r{grid-template-columns:1fr 1fr}}
figure{margin:0}.m{position:relative;width:100%;border-bottom:3px solid var(--floor)}.m img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:left bottom}.m img:last-child{animation:s 1.8s steps(1,end) infinite}.m img:first-child{animation:s 1.8s steps(1,end) infinite -.9s}@keyframes s{0%{opacity:0}50%{opacity:1}}
figcaption{color:var(--dim);margin-top:6px}figure:nth-child(even) figcaption{color:var(--ink);font-weight:800}</style></head><body><header><h1>Sprites moving: 20 units</h1><p>Cut out, and switching between their two work pictures and between wind-up and attack. The bold ones are lined up, so the planted foot stays where it is.</p></header><main>''' + ''.join(o) + '</main></body></html>'); print(len(o))
t = open(OUT + '/index.html').read(); t = re.sub(r'src="([^"]+\.webp)"', lambda m: 'src="data:image/webp;base64,' + base64.b64encode(open(f'{OUT}/{m[1]}', 'rb').read()).decode() + '"', t); os.makedirs(OUT + '/one', exist_ok=True); open(OUT + '/one/index.html', 'w').write(t); print(round(len(t) / 1e6, 1), 'MB')
