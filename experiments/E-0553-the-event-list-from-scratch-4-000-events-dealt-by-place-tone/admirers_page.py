"""The admirers' eight pictures (point 4313) on top of the sample page of the other events -> raw/rest/page/index.html"""
import json, html, os; from PIL import Image
h = html.escape; O = 'raw/rest/page/'; t = open(O + 'index.html').read(); E = {e['id']: e for e in map(json.loads, open('table/final/four.jsonl')) if e['id'] in ('e8202', 'e8203')}
def fig(e, c):
    i = f"{e}-{c['v']}"; Image.open(f'raw/gentle/pics/{i}.png').convert('RGB').save(f'{O}{i}.webp', 'WEBP', quality=85)
    return f"<figure><img src=\"{i}.webp\" alt=\"{h(c['title'])}\" width=1200 height=800><figcaption><h2>{h(c['title'])}</h2><p>{h(c['text'])}</p><small>{h(c['who'].split('; ')[1])}</small></figcaption></figure>"
def pair(c):  # the same scene twice: as it was, and with plain visitors (the designer, 1 January 2027)
    i = f"e8202-{c['v']}"; Image.open(f'raw/gentle/pics/old/{i}-hotcrowd.png').convert('RGB').save(f'{O}{i}-a.webp', 'WEBP', quality=85); Image.open(f'raw/gentle/pics/{i}.png').convert('RGB').save(f'{O}{i}-b.webp', 'WEBP', quality=85)
    im = lambda k, w: f"<div><img src=\"{i}-{k}.webp\" alt=\"{h(c['title'])}, {w}\" width=1200 height=800><p class=tag>{w}</p></div>"
    return f"<figure class=two><div class=pair>{im('a', 'A: as it was')}{im('b', 'B: plain visitors')}</div><figcaption><h2>{h(c['title'])}</h2><p>{h(c['text'])}</p></figcaption></figure>"
CSS = '<style data-two>.two{grid-column:1/-1}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px}.tag{margin:8px 0 0;font-weight:700;color:var(--ink)}</style>'
part = lambda e, head, sub: f"<header data-adm><h1>{head}</h1><p>{sub}</p></header><main data-adm>{''.join(fig(e, c) for c in E[e]['cards'])}</main>"
if '<body><!--adm-->' in t: t = t[:t.index('<!--adm-->')] + t[t.index('<!--/adm-->') + 11:]
new = '<!--adm-->' + part('e8202', 'Admirers bring gold', 'Good, 1★. When many mercs live here. A little gold.') + part('e8203', 'Admirers make the mercs nervous', 'Bad, 1★. When many mercs live here. The mercs&#39; Morale goes down.') + '<!--/adm-->'
open(O + 'index.html', 'w').write(t.replace('<body>', '<body>' + new, 1).replace('Event pictures: 20 by chance</title>', 'Event pictures</title>')); print('ok')
