"""The page of the body events: the 8 new drafts, and the four changed ones. python3 body_page.py -> raw/bodyev/page/index.html"""
import html, json, os, re
rd = lambda f: [json.loads(l) for l in open(f)]; O = 'raw/bodyev/page/'; os.makedirs(O, exist_ok=True); H = html.escape
W = 'Freya Marta Sabra Meilin Imani Kaya Rovena Sigrun Layla Elowen Ember Suki Ashka Gudrid Leona Morwenna Ilse Nadia Runa Talia Vesna Yara Hilde Corin'.split(); M = 'Piers Daichi Omari Sylvan Gareth Idris Lucan Taro'.split()
S = re.search(r'<style>.*?</style>', open('raw/epithets2/page/index.html').read(), re.S)[0].replace('</style>', '.ev{padding:26px 0;border-bottom:1px solid var(--line)}.ev h2{font-size:28px;margin:0 0 4px}.ev article p{font-size:18px;margin:0}.ev .grid{margin-top:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr))}</style>')
k = {'w': 0, 'm': 0}
def name(c):
    g = 'm' if c['who'].startswith('{A} a man') else 'w'; L = M if g == 'm' else W; k[g] += 1; return L[(k[g] - 1) % len(L)]
def ev(e, note=''):
    who = 'men' if e['cards'][0]['who'].startswith('{A} a man') else 'women'; out = f'<div class="ev"><h2>{e["thing"]} ({who})</h2><p class="w"><b>{"★" * e["star"]}</b> {H(e["general"].replace("{A}", "The merc"))} <span>{H(e["effect"].replace("{A}", "The merc"))}</span></p>{note}<div class="grid">'
    for c in e['cards']: n = name(c); f = lambda s: H(s).replace('{A}', f'<b>{n}</b>'); out += f'<article><h3>{f(c["title"])}</h3><p>{f(c["text"])}</p></article>'
    return out.replace('class="ev"', 'class="ev bad"' if e['side'] == 'bad' else 'class="ev"') + '</div></div>'
N = rd('table/bodyev/new.jsonl'); F = {e['id']: e for e in rd('table/final/four.jsonl')}; WAS = {'e0020': 'Was Athletic.', 'e4163': 'Was Athletic.', 'e0913': 'Was Thick.', 'e3118': 'Still Thick; one line changed, from her chest to her thighs.'}
t = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Body type events</title>
<meta name="claude:search" content="Story drafts for a fantasy mercenary game: eight new events that come because of a merc's body type, four short stories each, and four older events that were changed. A page to read, with two tabs.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700;800&family=Alegreya+Sans:wght@400;700&display=swap">
{S}</head><body><header><h1>Body type events</h1><p>Eight new events, so that every body type has two again. Each has four stories; the names are examples.</p><nav role="tablist"><button role="tab" aria-selected="true" data-t="new">8 new events</button><button role="tab" aria-selected="false" data-t="old">4 changed events</button></nav></header>
<main><div id="new">{"".join(ev(e) for e in N)}</div><div id="old" hidden>{"".join(ev(F[i], f'<p class="w">{x}</p>') for i, x in WAS.items())}</div></main>
<script>{{const B=[...document.querySelectorAll('[role=tab]')];B.forEach(b=>b.onclick=()=>B.forEach(x=>{{x.setAttribute('aria-selected',x===b);document.getElementById(x.dataset.t).hidden=x!==b}}))}}</script></body></html>'''
open(O + 'index.html', 'w').write(t); assert "{A}" not in t; print(len(t), t.count('<article>'), 'stories', '{A}' in t)
