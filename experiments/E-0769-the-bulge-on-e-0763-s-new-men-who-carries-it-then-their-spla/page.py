"""E-0769: the page of drawn bulge splashes: python3 -B page.py ID... -> raw/page/index.html (pictures as WebP files in raw/page/pics; click one to enlarge)"""
import sys, os, json, base64, io, html
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = {p['id']: p for p in json.load(open(H + '/picks.json'))}
def uri(f):  # each picture its own WebP file beside the page (one page of 32 inlined pictures is too heavy)
    n = os.path.basename(f)[:-4] + '.webp'; os.makedirs(H + '/raw/page/pics', exist_ok=True); Image.open(f).convert('RGB').save(f'{H}/raw/page/pics/{n}', 'WEBP', quality=88); return 'pics/' + n
cards = []
for i in sys.argv[1:]:
    f = f"{H}/raw/pics/{i.replace('/', '~')}.png"
    if not os.path.exists(f): continue
    p = P[i]; cards.append(f'<figure><button type="button" aria-label="Enlarge {html.escape(p["name"])}"><img loading="lazy" src="{uri(f)}" alt="{html.escape(p["name"])}"></button>'
                           f'<figcaption><b>{html.escape(p["name"])}</b><span>{html.escape(p["body"])}, {p["kind"]} · <code>{html.escape(i)}</code></span></figcaption></figure>')
os.makedirs(H + '/raw/page', exist_ok=True)
open(H + '/raw/page/index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bulge splashes: the 32 men</title>
<meta name="claude:search" content="A gallery of anime game character splash pictures of muscular men, a pilot round for review. Each card shows one painted splash with four portrait close-ups; click a picture to see it full size.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#e7e4df,#171513);--ink:light-dark(#14110f,#ece8e2);--card:light-dark(#fff,#221f1c);--mut:light-dark(#5d5750,#a8a097);--acc:#c8371e}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Schibsted Grotesk",system-ui,sans-serif;overflow-x:clip}}
header,main{{max-width:1240px;margin:0 auto;padding:24px 16px}}
h1{{font-size:clamp(32px,5vw,48px);line-height:1.05;margin:0 0 8px}}
header p{{margin:0;max-width:70ch;color:var(--mut)}}
main{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:20px;padding-top:0}}
figure{{margin:0;background:var(--card);border-radius:6px;overflow:hidden}}
figure button{{all:unset;display:block;cursor:zoom-in;width:100%}}figure button:focus-visible{{outline:3px solid var(--acc)}}
img{{display:block;width:100%;height:auto}}
figcaption{{padding:12px 14px 14px;display:grid;gap:2px}}figcaption span{{color:var(--mut);font-size:14px}}
code{{font-size:13px;overflow-wrap:anywhere}}
dialog{{padding:0;border:0;background:transparent;max-width:96vw;max-height:96vh}}dialog::backdrop{{background:#000c}}
dialog img{{max-width:96vw;max-height:96vh;width:auto;cursor:zoom-out}}
</style></head><body>
<header><h1>Bulge splashes: the 32 men</h1>
<p>E-0763's new men who carry the bulge, drawn with the bulge line placed right after the lower garment, splash only. Click a picture to enlarge it.</p></header>
<main>{"".join(cards)}</main>
<dialog id="big"><img id="bigimg" alt=""></dialog>
<script>{{const d=document.getElementById('big'),b=document.getElementById('bigimg');
for(const x of document.querySelectorAll('figure button'))x.addEventListener('click',()=>{{const i=x.querySelector('img');b.src=i.src;b.alt=i.alt;d.showModal()}});
d.addEventListener('click',()=>d.close())}}</script>
</body></html>''')
print(len(cards), 'pictures', os.path.getsize(H + '/raw/page/index.html') // 1024, 'KB')
