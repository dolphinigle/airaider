"""All 60 pilot stories to read: python3 page5.py -> raw/page5/index.html"""
import html, json, os, re
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page5'; os.makedirs(O, exist_ok=True); e = html.escape
def part(b, k, title, note):
    R = json.load(open(f'{H}/raw/s1/{b}-{k}-00.json')); out = f'<h2>{title}</h2><p class="note">{note}</p>'; last = None
    for x in R:
        if (x['archetype'], x['gender']) != last: out += ('</article>' if last else '') + f'<article><h3>{e(x["archetype"].capitalize())}, {x["gender"]}</h3>'; last = (x['archetype'], x['gender'])
        end = e(x['end']) if k == 'merc' else f'<em>{e(x["captured"])}</em>'
        out += f'<p><small>{b}: {e(x["style"])}</small>{e(x["past"])} {end}</p>'
    return out + '</article>'
t = open(H + '/raw/page/index.html').read()
t = re.sub(r'<header>.*</main>', lambda m: '<header><h1>Background stories: mercs and captives</h1><p>Sixty stories, as the writer sent them. In the game the picture’s own line stands before each one.</p></header><main>' + part('Cook', 'merc', 'Mercs who were cooks', 'Each ends with why they are looking for a company.') + part('Hunter', 'captive', 'Captives who were hunters', 'The slanted line tells how they were captured. The game shows it only when somebody else caught them, as with the Captive Market.') + '</main>', t, flags=re.S)
t = re.sub(r'(name="claude:search" content=")[^"]*', r'\1A page to read: sixty short background stories for the fantasy mercenary game Fort Misfits, thirty for mercenaries who were cooks and thirty for captives who were hunters, on brown and cream paper. A writing sample.', t)
t = t.replace('</style>', 'main{max-width:860px;gap:16px}h2{margin-top:18px}h3{font-size:20px;margin:0 0 4px}.note{margin:-8px 0 0}article{display:block}article>p{margin:0;padding:12px 0;border-top:1px solid color-mix(in srgb,var(--dim) 45%,transparent)}small{display:block;color:var(--dim);font-size:14px}</style>')
open(O + '/index.html', 'w').write(t); print(t.count('<small>'), 'stories', t.count('<article>'), t.count('</article>'))
