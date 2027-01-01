"""Twenty finished pictures of the other events, picked by chance (raw/rest/samples20.json) -> raw/rest/page/index.html"""
import json, html, os, glob; from PIL import Image
S = json.load(open('raw/rest/samples20.json')); O = 'raw/rest/page/'; os.makedirs(O, exist_ok=True); h = html.escape
G = {t['id']: t for g in glob.glob('table/art/gentle/r*/gate.json') for t in json.load(open(g)) if t['id'] in S}
for i in S:
    if not os.path.exists(f'{O}{i}.webp'): Image.open(f'/mnt/work/airaider/airaider-events/pics/{i}.webp').convert('RGB').save(f'{O}{i}.webp', 'WEBP', quality=85)
def fig(i):
    t, _, x = G[i]['concept'].partition(': ')
    return f"<figure><img src=\"{i}.webp\" alt=\"{h(t)}\" width=1200 height=800 loading=lazy><figcaption><h2>{h(t)}</h2><p>{h(x)}</p><small>{i}</small></figcaption></figure>"
open(O + 'index.html', 'w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Event pictures: 20 by chance</title><style>
:root{{--bg:#1d2420;--ink:#f1ead9;--soft:#b9bfae;--line:#3c4840}}*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:18px/1.55 Georgia,serif}}main,header{{max-width:1500px;margin:auto;padding:0 clamp(16px,4vw,56px)}}header{{padding-top:48px;padding-bottom:28px}}h1{{font-size:clamp(32px,5vw,52px);line-height:1.1;margin:0 0 12px;text-wrap:balance}}header p{{max-width:62ch;color:var(--soft);margin:0}}main{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:44px 36px;padding-bottom:72px}}figure{{margin:0}}img{{width:100%;height:auto;display:block;border-radius:4px}}h2{{font-size:24px;line-height:1.25;margin:14px 0 6px}}figcaption p{{margin:0;max-width:65ch}}small{{color:var(--soft);font-size:14px}}</style></head><body><header><h1>Event pictures: 20 by chance</h1><p>Picked by chance from the first 120 of the other events' pictures, each with its story. About 3,400 more are being drawn the same way.</p></header><main>{''.join(map(fig, S))}</main></body></html>''')
b = os.path.realpath(O) + '/'; print(json.dumps([{'as': 'index.html', 'path': b + 'index.html'}] + [{'as': i + '.webp', 'path': f'{b}{i}.webp'} for i in S])); print(sum(os.path.getsize(f'{O}{i}.webp') for i in S) >> 20, 'MB')
