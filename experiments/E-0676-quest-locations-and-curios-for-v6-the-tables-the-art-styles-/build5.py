#!/usr/bin/env python3
"""E-0676: docs/design/enemy-types.md -> raw/enemies/index.html, the descriptions of the 36 enemy types."""
import os, re
from html import escape as X
H = os.path.dirname(os.path.abspath(__file__))
css = re.search(r'<style>(.*?)</style>', open(H + '/guide/index.html').read(), re.S)[1] + '\ntd.n{font-weight:700;width:24%}table{table-layout:fixed}th:first-child{width:24%}@media(max-width:600px){td.n{width:auto}}'
def who():
    """The 36 descriptions, from their home docs/design/enemy-types.md"""
    return [[c.strip() for c in l.split('|')[1:3]] for l in open(H + '/../../docs/design/enemy-types.md').read().split('\n') if l.startswith('| ') and not l.startswith('| Enemy |')]
R = who()
F = ['Catfolk Bazaar', 'Dragon Throne', 'Eastern Empire', 'Elven Woods', 'Northern Jarldom', 'Orc Horde', 'Southern Isles', 'Western Kingdom', 'Wolfkin Tribes']
assert len(R) == 36 and set(F) <= {r[0] for r in R}
T = lambda rs: '<div class="scroll"><table class="stack"><thead><tr><th>Enemy</th><th>Who they are</th></tr></thead><tbody>' + ''.join(f'<tr><td class="n">{X(a)}</td><td>{X(b)}</td></tr>' for a, b in rs) + '</tbody></table></div>'
S = lambda i, h, b: f'<section id="{i}"><div class="w"><h2>{h}</h2>{b}</div></section>'
b = S('general', 'The 27 general enemies', T(sorted(r for r in R if r[0] not in F))) + S('factions', 'The nine factions', T(sorted(r for r in R if r[0] in F)))
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The 36 enemy types</title>
<meta name="claude:search" content="A table of the 36 enemy types of a fantasy game, each with a short plain description of who they are, what they want and how they live.">
<style>{css}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:wght@700&family=Alegreya+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap"></head><body>
<header><div class="w in"><h1>The 36 enemy types</h1><p>Who each enemy is, what they want and how they live, written from the enemy table. Accepted.</p><div class="toc"><a href="#general">General enemies</a><a href="#factions">Factions</a></div></div></header>
<main>{b}</main>
<script>document.querySelectorAll('.stack td').forEach(c=>{{c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent}})</script></body></html>'''
os.makedirs(H + '/raw/enemies', exist_ok=True); open(H + '/raw/enemies/index.html', 'w').write(html); print(len(R), len(html), os.path.realpath(H + '/raw/enemies/index.html'))
