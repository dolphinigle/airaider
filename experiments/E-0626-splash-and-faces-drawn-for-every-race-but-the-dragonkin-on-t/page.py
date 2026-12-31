"""A page of the finished splashes: three random finished ones a race and gender, the refused, the pillory in doubt. python3 -B page.py SEED"""
import sys, os, random, json, html, glob
sys.path.insert(0, glob.glob(os.path.expanduser('~/airaider/4/experiments/E-0646-*'))[0]); import table as T
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
P = '/mnt/work/airaider-splash/pages/done/pub/'; r = random.Random(int(sys.argv[1])); e = html.escape
def src(t, i): return next((f'{d}/{t}/{i}.{e}' for d in T.S.PICS for e in ('webp', 'png') if os.path.exists(f'{d}/{t}/{i}.{e}')), None)
def small(a):
    t, i = a; o = f's/{t}--{i}.webp'; im = Image.open(src(t, i)).convert('RGBA'); im.thumbnail((820, 820)); im.save(P + o, quality=78); return o
G = {}; REF = []
for t in T.TABLES:
    I = [i for i in T.table(t)[1] if src(t, i)]; G[t] = r.sample([i for i in I if 'thrall' not in i], 2) + r.sample([i for i in I if 'thrall' in i], 1)
seen = set()
for l in open('/mnt/work/airaider-splash/log.jsonl'):
    x = json.loads(l)
    if x['what'] == 'refused' and tuple(x['id']) not in seen and not src(*x['id']): seen.add(tuple(x['id'])); REF.append((x['id'], x['why']))
A = [(t, i) for t in G for i in G[t]] + [('easterner-man', 'thrall-melee-1')]
with TP(3) as ex: O = dict(zip(A, ex.map(small, A)))
tw = lambda t, i: T.get(f'{t}/{i}')[0]['twist']
fig = lambda t, i: f'<figure><img src="{O[t, i]}" alt="{e(tw(t, i))}" loading="lazy"><figcaption>{e(tw(t, i))} <small>{i}</small></figcaption></figure>'
h = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Finished splashes</title><style>body{margin:0;background:#f4f1ea;color:#26221c;font:16px/1.5 system-ui,sans-serif}main{max-width:1500px;margin:auto;padding:24px 16px 60px}h1{margin:0 0 6px}h2{margin:34px 0 10px;text-transform:capitalize}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:16px}figure{margin:0;background:#fff;border:1px solid #d8d0c0;border-radius:8px;overflow:hidden}img{display:block;width:100%;height:auto;background:#cfc8ba}figcaption{padding:10px 12px}small{color:#6b6355;display:block}td,th{text-align:left;padding:6px 14px 6px 0;border-bottom:1px solid #d8d0c0;vertical-align:top}.w{overflow-x:auto}</style></head><body><main>'
h += f'<h1>Finished splashes</h1><p>4,866 of 4,879 are drawn. Here are three finished ones for each race and gender, picked at random: two mercenaries and one thrall. At the end are the {len(REF)} that the image filter refused, and one pillory to look at.</p>'
h += ''.join(f'<h2>{t.replace("-", " ")}</h2><div class="g">{"".join(fig(t, i) for i in G[t])}</div>' for t in G)
h += '<h2>Refused by the image filter</h2><div class="w"><table><tr><th>Who</th><th>Filter\'s reason</th></tr>' + ''.join(f'<tr><td>{e(tw(*k))} <small>{"/".join(k)}</small></td><td>{e(w)}</td></tr>' for k, w in REF) + '</table></div>'
h += f'<h2>One pillory to look at</h2><p>All 34 captives in a pillory or wrist board have two arms and two hands. On this one it is unclear whether his neck goes through the board.</p><div class="g">{fig("easterner-man", "thrall-melee-1")}</div></main></body></html>'
open(P + 'index.html', 'w').write(h); print(len(O), 'pictures', len(REF), 'refused', sum(os.path.getsize(P + o) for o in O.values()) // 1024, 'KB'); json.dump([dict([('as', o), ('path', P + o)]) for o in O.values()], open(P + '../files.json', 'w'))
