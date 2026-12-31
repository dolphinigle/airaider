"""Ten of the 210 small pair events with a picture each, five men-only and five women-only, and the balance of effects (D-1103 point 4136): python3 pairs10_page.py, after finalize.py -> raw/pairs/page10/index.html"""
import contextlib, collections, html, io, json, os, re
with contextlib.redirect_stdout(io.StringIO()): import reward_table as T, weights as W
import buildings
from PIL import Image
import shutil
shutil.rmtree('raw/pairs/page10/pics', ignore_errors=True); os.makedirs('raw/pairs/page10/pics')
PLAN = {x['id']: x['names'] for x in map(json.loads, open('table/art/gentle/pairs10/set.jsonl'))}  # the drawn story of each event, and who is in its picture
def pic(i, alt):
    m = Image.open(f'raw/gentle/pics/{i}.png').convert('RGB'); m.thumbnail((1200, 800)); m.save(f'raw/pairs/page10/pics/{i}.webp', quality=84); return f'<button class="pic" aria-label="Enlarge the picture"><img src="pics/{i}.webp" alt="{alt}" width="{m.width}" height="{m.height}"></button>'
e = html.escape; O = 'raw/pairs/page10/'; os.makedirs(O, exist_ok=True); WHO = ['men only', 'women only', 'man, with a woman', 'woman, with a man']; N = {'A': ('Tomas', 'Ingrid'), 'B': ('Pavel', 'Maren')}; SEX = [(0, 0), (1, 1), (0, 1), (1, 0)]
import pairs_in as P
from pairs_art10 import ID
EV = [e for i in ID for e in [next(x for x in P.events() if x['id'] == i[:-2])]]
def fill(s, v, n=None): return e(re.sub(r'\{([AB])\}', lambda q: (n or {}).get(q[1]) or N[q[1]][SEX[v]['AB'.index(q[1])]], buildings.show(s)))
def event(k, x):
    def art(c):
        q = f"{x['id']}-{c['v']}"; n = PLAN.get(q); v = c['v'] - 1; return f'<article class="{"big" if n else ""}">{pic(q, fill(c["title"], v)) if n else ""}<div><h4>{fill(c["title"], v, n)}</h4><p>{fill(c["text"], v, n)}</p><p class="dim">{WHO[v]}</p></div></article>'
    K = {w['u'] for w in x['when'] if w['t'] == 'kind'}; who = '[merc, merc]' if len(K) == 2 else '[merc, any]' if K else '[any, any]'; b = next((w['is'] for w in x['when'] if w['t'] == 'building'), ''); a, z = x['thing'].split(' and ')
    f = buildings.show(x['effect']).replace('{A}', f'the {a} one').replace('{B}', f'the {z} one').replace('makes more', 'makes a little more').replace('makes less', 'makes a little less'); f = 'the two become lovers' if 'lovers' in f else f
    cards = ''.join(art(c) for c in sorted(x['cards'], key=lambda c: f"{x['id']}-{c['v']}" not in PLAN))
    return f'<section><h2 class="t">{a.capitalize()} + {z}</h2><dl><dt>Effect</dt><dd><b>{e(f[0].upper() + f[1:])}</b> ({x["side"]}, 1★)</dd><dt>Who</dt><dd>{who}</dd>{"<dt>Also needs</dt><dd>our " + e(buildings.show("{" + b + "}")) + "</dd>" if b else ""}</dl><div class="four">{cards}</div></section>'
def table(side):
    L = [y for y in T.R if y['side'] == side and y['star'] == 1]; O = [y for y in L if not y['src'].startswith('pairs/')]; c, o = (collections.Counter(n for y in Q for n in W.names(y)) for Q in (L, O)); rows = ''
    for k, v in sorted(o.items(), key=lambda q: -q[1]):
        d = c[k] - v
        if d or v / len(O) >= .05: rows += f'<tr{" class=on" if d else ""}><td>{e(k)}</td><td>{v}</td><td>{100 * v / len(O):.1f}%</td><td>{"+" + str(d) if d else ""}</td><td>{100 * c[k] / len(L):.1f}%</td></tr>'
    return f'<h3>{side.capitalize()} 1★ events: {len(O):,} before, {len(L):,} now</h3><div class="scroll"><table><tr><th>Effect</th><th>Before</th><th>Share</th><th>New</th><th>Share now</th></tr>{rows}</table></div>'
old = open('recovery_page.py').read(); css = re.search(r"css = '''(.*?)'''", old, re.S)[1]
D = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ten small pair events</title><meta name="claude:search" content="Ten events of two sentences for pairs of personalities in a fantasy mercenary game, with who each one is for, its effect, and how all 182 planned events would change the balance of effects at one star."><link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>{css} .t{{margin:0 0 10px;font-size:28px}}.scroll{{overflow-x:auto;margin-bottom:34px}}table{{border-collapse:collapse;width:100%;max-width:820px;font-variant-numeric:tabular-nums}}th,td{{text-align:right;padding:7px 12px;border-bottom:1px solid var(--line)}}th:first-child,td:first-child{{text-align:left}}th{{border-bottom:2px solid var(--ink)}}.four{{grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}}.big{{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px 26px;align-items:center}}.big h4{{font-size:24px}}.big p{{font-size:19px}}.big .dim{{font-size:15px}}.on td{{font-weight:600}}.on td:nth-child(4){{color:var(--p)}}</style></head><body><main><h1>Ten small pair events</h1><p>Ten of the 210 new ones, each with one picture: five with men only, then five with women only. All four stories of each event are here.</p>{"".join(event(i, x) for i, x in enumerate(EV))}<section><h2 class="t">What all 215 do to the balance</h2><p>The 210 and the 5 of the first sample: 108 good and 107 bad. Bold rows got new events. Effects under 5% that got none are left out.</p>{table("good")}{table("bad")}</section></main><dialog id="d"><img alt=""></dialog><script>const d=document.getElementById('d'),g=d.querySelector('img');document.querySelectorAll('.pic').forEach(b=>b.onclick=()=>{{const i=b.querySelector('img');g.src=i.src;g.alt=i.alt;d.showModal()}});d.onclick=()=>d.close()</script></body></html>'''
open(O + 'index.html', 'w').write(D); print(len(D) // 1024, 'KB', len(EV), [len(x['cards']) for x in EV], 'braces', re.findall(r'\{[a-zA-Z\' ]+\}', re.sub(r'<style>.*?</style>|<script>.*?</script>', '', D, flags=re.S)))
