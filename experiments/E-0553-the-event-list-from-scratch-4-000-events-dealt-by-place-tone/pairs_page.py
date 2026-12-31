"""The pilot of the two-sentence events for pairs of personalities (D-1103 point 4136): python3 pairs_page.py -> raw/pairs/page/index.html"""
import contextlib, collections, html, io, json, os, re
with contextlib.redirect_stdout(io.StringIO()): import reward_table as T, weights as W
import buildings
from PIL import Image
import shutil
shutil.rmtree('raw/pairs/page/pics', ignore_errors=True); os.makedirs('raw/pairs/page/pics')
PLAN = {x['id']: x['names'] for x in map(json.loads, open('table/art/gentle/pairs/set.jsonl'))}  # the drawn story of each event, and who is in its picture
def pic(i, alt):
    m = Image.open(f'raw/gentle/pics/{i}.png').convert('RGB'); m.thumbnail((1200, 800)); m.save(f'raw/pairs/page/pics/{i}.webp', quality=84); return f'<button class="pic" aria-label="Enlarge the picture"><img src="pics/{i}.webp" alt="{alt}" width="{m.width}" height="{m.height}"></button>'
e = html.escape; O = 'raw/pairs/page/'; os.makedirs(O, exist_ok=True); WHO = ['men only', 'women only', 'man, with a woman', 'woman, with a man']; N = {'A': ('Tomas', 'Ingrid'), 'B': ('Pavel', 'Maren')}; SEX = [(0, 0), (1, 1), (0, 1), (1, 0)]
# the effects proposed for all 182, half good and half bad: the ones 1 star has too few of
DEAL = {'good': {'Gold gained': 34, 'A building makes more': 30, 'XP': 8, 'A skill item': 6, 'Two become lovers': 5, 'A healing potion': 4, 'Favour up': 4}, 'bad': {'A building makes less': 40, 'A need used up faster': 27, 'Gold lost': 12, "This week's quest pays less": 7, 'Favour down': 5}}
assert all(sum(d.values()) == 91 for d in DEAL.values())
EV = []
for l in open('table/pairs/pilot.txt'):
    if l.startswith('#'): continue
    r = [x.strip() for x in l.rstrip('\n').split('|')]
    if len(r) == 7: EV.append(dict(a=r[0], ka=r[1], b=r[2], kb=r[3], extra=r[4], side=r[5], effect=r[6], cards=[]))
    else: EV[-1]['cards'].append(r)
def fill(s, v, n=None): return e(re.sub(r'\{([AB])\}', lambda q: (n or {}).get(q[1]) or N[q[1]][SEX[v]['AB'.index(q[1])]], buildings.show(s)))
KIND = {('any', 'any'): '[any, any]: a merc or a thrall, both', ('merc', 'any'): '[merc, any]', ('merc', 'merc'): '[merc, merc]'}; WHY = ['', '', '', 'the thralls have no hygiene need, so both are mercs', 'the devout one pays, and a thrall has no money']
def event(i, x):
    def art(v, c):
        q = f'q{i + 1:03}-{v + 1}'; n = PLAN.get(q); return f'<article class="{"big" if n else ""}">{pic(q, fill(c[0], v)) if n else ""}<div><h4>{fill(c[0], v, n)}</h4><p>{fill(c[1], v, n)}</p><p class="dim">{WHO[v]}</p></div></article>'
    C = sorted(enumerate(x['cards']), key=lambda q: f'q{i + 1:03}-{q[0] + 1}' not in PLAN); st = ''.join(art(v, c) for v, c in C); eff = e(buildings.show(x['effect']).replace('{A}', x['a'].capitalize() + ' one'))
    eff = {'{A} gains XP': 'The brave one gains XP', '+ gold': 'We gain a little gold', '- gold': 'We lose a little gold'}.get(x['effect'], eff[0].upper() + eff[1:])
    return f'<section><h2 class="t">{x["a"].capitalize()} + {x["b"]}</h2><dl><dt>Effect</dt><dd><b>{eff}</b> ({x["side"]}, 1★)</dd><dt>Who</dt><dd>{KIND[x["ka"], x["kb"]]}{"; " + WHY[i] if WHY[i] else ""}</dd>{"<dt>Also needs</dt><dd>our " + e(buildings.show("{" + x["extra"] + "}")) + "</dd>" if x["extra"] else ""}</dl><div class="four">{st}</div></section>'
def table(side):
    L = [y for y in T.R if y['side'] == side and y['star'] == 1]; c = collections.Counter(n for y in L for n in W.names(y)); n = len(L); D = DEAL[side]; rows = ''
    for k, v in sorted(c.items(), key=lambda q: -q[1]):
        d = D.get(k, 0)
        if d or v / n >= .05: rows += f'<tr{" class=on" if d else ""}><td>{e(k)}</td><td>{v}</td><td>{100 * v / n:.1f}%</td><td>{"+" + str(d) if d else ""}</td><td>{100 * (v + d) / (n + 91):.1f}%</td></tr>'
    return f'<h3>{side.capitalize()} 1★ events: {n:,} now, {n + 91:,} after</h3><div class="scroll"><table><tr><th>Effect</th><th>Now</th><th>Share</th><th>New</th><th>Share after</th></tr>{rows}</table></div>'
old = open('recovery_page.py').read(); css = re.search(r"css = '''(.*?)'''", old, re.S)[1]
D = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Small pair events</title><meta name="claude:search" content="Five sample events of two sentences for pairs of personalities in a fantasy mercenary game, with who each one is for, its effect, and how all 182 planned events would change the balance of effects at one star."><link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@700&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet"><style>{css} .t{{margin:0 0 10px;font-size:28px}}.scroll{{overflow-x:auto;margin-bottom:34px}}table{{border-collapse:collapse;width:100%;max-width:820px;font-variant-numeric:tabular-nums}}th,td{{text-align:right;padding:7px 12px;border-bottom:1px solid var(--line)}}th:first-child,td:first-child{{text-align:left}}th{{border-bottom:2px solid var(--ink)}}.four{{grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}}.big{{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px 26px;align-items:center}}.big h4{{font-size:24px}}.big p{{font-size:19px}}.big .dim{{font-size:15px}}.on td{{font-weight:600}}.on td:nth-child(4){{color:var(--p)}}</style></head><body><main><h1>Five small pair events</h1><p>A sample of the 182 for pairs of personalities that have no event yet. Two sentences each: what the two do, then the effect. One mixed story of each event has its picture.</p>{"".join(event(i, x) for i, x in enumerate(EV))}<section><h2 class="t">The effects of all 182</h2><p>A proposal: 91 good and 91 bad, with only the effects that 1★ has few of. Bold rows get new events. Effects under 5% that get none are left out.</p>{table("good")}{table("bad")}</section></main><dialog id="d"><img alt=""></dialog><script>const d=document.getElementById('d'),g=d.querySelector('img');document.querySelectorAll('.pic').forEach(b=>b.onclick=()=>{{const i=b.querySelector('img');g.src=i.src;g.alt=i.alt;d.showModal()}});d.onclick=()=>d.close()</script></body></html>'''
open(O + 'index.html', 'w').write(D); print(len(D) // 1024, 'KB', len(EV), [len(x['cards']) for x in EV], 'braces', re.findall(r'\{[a-zA-Z\' ]+\}', re.sub(r'<style>.*?</style>|<script>.*?</script>', '', D, flags=re.S)))
