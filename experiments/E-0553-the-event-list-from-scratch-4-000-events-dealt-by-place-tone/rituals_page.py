"""The rituals by which two husbands or two wives get a child (D-1103 points 4257 to 4272): table/family/rituals.json -> raw/samesex/page/index.html (artifact SGHq5hT13hw5wMnYKscZr9)."""
import json, html
R = json.load(open('table/family/rituals.json')); h = html.escape; old = open('raw/samesex/page-1.html').read()
css = old[old.index('<style>'):old.index('</style>')] + 'article .p{color:var(--soft);font-size:16px;border-top:1px solid var(--line);padding-top:10px}</style>'
svg = old[old.index('<svg viewBox'):old.index('</svg>') + 6]; font = old[old.index('<link rel="stylesheet"'):old.index('<style>')]
card = lambda r: f"<article>{'<small>' + h(r['people'].capitalize()) + '</small>' if r['people'] else ''}<h3>{h(r['name'])}</h3><p>{h(r['ritual'])}</p><p class=b><b>The birth:</b> {h(r['birth'])}</p><p class=p><b>The picture:</b> {h(r['picture'])}</p></article>"
part = lambda t, l, x, st='': f"<section class=band{st}><div class=in><h2>{t}</h2><p class=lead>{l}</p><div class=list>{''.join(map(card, x))}</div></div></section>"
A = [r for r in R if r['people']]; B = [r for r in R if not r['people']]; assert len(A) == 9
open('raw/samesex/page/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rituals for a child</title>
<meta name="claude:search" content="The list of magic rituals by which two married men or two married women in a fantasy game have a child. Nine rituals belong to one people each and the others are for any couple; each card says what happens, how the birth follows and what the picture shows. A page to read, dark plum, with a drawing of a sacred tree under the moon.">
{font}{css}</head><body><header class="band"><div class="in"><div><h1>Rituals for a child</h1><p>Two husbands or two wives do one ritual in the pregnancy's place. 9 weeks later comes the birth, which goes on with the same story: a son for two husbands, a daughter for two wives.</p><p>Two of one people do the ritual of their people. For two peoples the writer picks: one of their two, or one of those for any couple.</p></div>{svg}</div></header>
<main>{part('One for each people', 'The pictures are made to be hot first of all. Naked people are seen from behind, or something in front hides them.', A)}{part('For any couple', 'The writer takes one of these where it makes the better story.', B, ' style="background:#35122a"')}</main></body></html>''')
print(len(A), len(B))
