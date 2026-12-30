"""The job table to read: python3 page6.py Soldier Cook -> raw/page6/index.html"""
import html, json, os, re, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page6'; os.makedirs(O, exist_ok=True); e = html.escape; B = sys.argv[1:]; K = [('mw', 'Merc, woman'), ('mm', 'Merc, man'), ('cw', 'Captive, woman'), ('cm', 'Captive, man')]
def sect(i, b):
    R = json.load(open(f'{H}/raw/jobs/table/{b}.json')); J = Counter(j.lower() for r in R.values() for v in r.values() for j in v)
    rows = ''.join('<tr><td class="name">' + e(a) + '</td>' + ''.join('<td>' + '<br>'.join(e(j) for j in r.get(k, [])) + '</td>' for k, _ in K) + '</tr>' for a, r in R.items())
    return f'<section id="{b.lower()}"{" hidden" if i else ""}><p>{sum(J.values()):,} jobs, {len(J)} of them different. Used most: {e(", ".join(f"{j} ({n})" for j, n in J.most_common(6)))}.</p><div class="scroll"><table class="stack"><thead><tr><th>Archetype</th>' + ''.join(f'<th>{t}</th>' for _, t in K) + f'</tr></thead><tbody>{rows}</tbody></table></div></section>'
t = open(H + '/raw/page/index.html').read()
tabs = ''.join(f'<button type="button" id="tab-{b.lower()}" data-t="{b.lower()}" aria-pressed="{"false" if i else "true"}">{b}</button>' for i, b in enumerate(B))
t = re.sub(r'<header>.*</main>', lambda m: f'<header><h1>Background stories: the job table</h1><p>For each archetype, the two old jobs of a merc and of a captive, woman and man. Each job becomes one story.</p><nav>{tabs}</nav></header><main>' + ''.join(sect(i, b) for i, b in enumerate(B)) + '</main>', t, flags=re.S)
t = re.sub(r'(name="claude:search" content=")[^"]*', r'\1A table to read: for each of 165 character archetypes of the fantasy mercenary game Fort Misfits, the old jobs that its background stories will tell about, for mercenaries and captives, women and men. One tab for each background, on brown and cream paper.', t)
t = t.replace('</style>', '''main{display:block}section{background:var(--pap);border-radius:6px;padding:16px 20px}nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}button{font:inherit;min-height:44px;padding:6px 18px;border:1px solid var(--dim);border-radius:6px;background:none;color:inherit;cursor:pointer}button[aria-pressed=true]{background:var(--ink);color:var(--pap)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.5}th,td{text-align:left;vertical-align:top;padding:8px 10px;border-top:1px solid color-mix(in srgb,var(--dim) 45%,transparent)}thead th{border:0;color:var(--dim)}.name{font-weight:700}
@media(max-width:680px){.stack thead{display:none}.stack tr{display:block;padding:10px 0;border-top:1px solid var(--dim)}.stack td{display:block;border:0;padding:2px 0}.stack td:nth-child(n+2)::before{display:block;color:var(--dim);font-size:13px}.stack td:nth-child(2)::before{content:"Merc, woman"}.stack td:nth-child(3)::before{content:"Merc, man"}.stack td:nth-child(4)::before{content:"Captive, woman"}.stack td:nth-child(5)::before{content:"Captive, man"}.stack td:empty{display:none}}</style>''')
t = t.replace('</body>', '''<script>{const b=[...document.querySelectorAll('nav button')];b.forEach(x=>x.onclick=()=>b.forEach(y=>{y.setAttribute('aria-pressed',y===x);document.getElementById(y.dataset.t).hidden=y!==x}))}</script></body>''')
open(O + '/index.html', 'w').write(t); print(len(t) >> 10, 'KB')
