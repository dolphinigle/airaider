"""Old and new side by side, tap to enlarge. python3 redraw_page.py OUTDIR ID .."""
import base64, html, io, json, re, sys
from PIL import Image
from final_pic import final
import os
out, L = sys.argv[1], sys.argv[2:]; os.makedirs(out, exist_ok=True); B = '/mnt/work/airaider-events/'; h = html.escape
def d(p): m = Image.open(p).convert('RGB'); b = io.BytesIO(); m.save(b, 'WEBP', quality=88); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
why = {}
for f, k in (('v1', 'real_mistake'), ('v3', 'verdict')):
    for l in open(f'raw/deform/{f}.jsonl'):
        a = json.loads(l)
        if a[k] in (True, 'wrong') and a['id'] in L: why[a['id']] = a['why']
def sec(a):  # "ID" = new and old; or "ID=Label:path,Label:path" with paths under /mnt/work/airaider-events
    i, _, c = a.partition('='); c = [x.split(':') for x in c.split(',')] if c else [('New, 2.6 Sunburst High', f'redraw/{i}.png'), ('Old', final(i)[len('/mnt/work/airaider/airaider-events/'):])]
    t = open(f'{B}prompts/{i}.txt').read(); m = re.search(r'The event: "(.*?)"\.?\s*(.*)', t)
    return f'<section><h2>{h(m[1])}</h2><p>{h(m[2])}</p><div class="g">' + ''.join(f'<figure><figcaption>{h(n)}</figcaption><button><img src="{d(B+p)}" alt="{h(n)}"></button></figure>' for n, p in c) + '</div></section>'
open(out+'/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Event redraw demo</title><meta name="claude:search" content="Fantasy event illustrations drawn again, each new picture beside the old one with the drawing mistake it had. Tap a picture to see it large."><style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#120d0b);--ink:light-dark(#111,#f5efec);--a:light-dark(#c73206,#ff6a42)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Instrument Sans",system-ui,sans-serif}header,section{max-width:1700px;margin:auto;padding:24px 16px}h1{font-size:clamp(30px,5vw,46px);line-height:1.05;margin:0}h2{margin:0 0 4px;font-size:26px}p{margin:0 0 8px;max-width:80ch}.w b{color:var(--a)}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:16px}figure{margin:0}figcaption{font-weight:700;margin-bottom:6px}button{padding:0;border:0;background:none;display:block;width:100%;cursor:zoom-in}button:focus-visible{outline:3px solid var(--a)}img{width:100%;display:block;border-radius:6px}
dialog{width:100vw;height:100dvh;max-width:none;max-height:none;border:0;padding:0;background:#000d}dialog img{height:100%;object-fit:contain;border-radius:0}</style></head><body><header><h1>'''+f'{len(L)} event pictures drawn again</h1></header>'+''.join(map(sec, L))+'''<dialog aria-label="The picture, large"><img alt=""></dialog><script>{const d=document.querySelector('dialog');document.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target.closest('dialog'))d.close();else if(b){d.firstChild.src=b.firstChild.src;d.showModal()}})}</script></body></html>''')
