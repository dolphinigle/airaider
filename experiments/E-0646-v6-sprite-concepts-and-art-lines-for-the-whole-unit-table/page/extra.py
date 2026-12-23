"""The tab "The whole table": random people, one of each race and gender. python3 -B page/extra.py SEED"""
import json, sys, random, html, os
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, H); import table as T
e = html.escape; r = random.Random(int(sys.argv[1])); N = dict(idle='Idle', sad='Sad', leisure='Leisure', rest='Rest', talk='Talk', angry='Angry', surprised='Surprised', celebrate='Celebrate', work='Work', walk='Walk', blow='Blow'); A = dict(work=('a', 'b'), blow=('windup', 'attack'), walk=('carry',))
def one(t):
    x = r.choice(json.load(open(f'{H}/table/{t}.json'))); a = T.get(f"{t}/{x['id']}")[0]; c, y = x['concept'], x['art']
    rows = ''.join(f"<tr><th>{N[k]}</th><td>{e(c[k])}</td><td>{'<br>'.join(e(y[f]) for f in A.get(k, (k,)))}</td></tr>" for k in N)
    return f"<h3>{e(a['name'])} <small>{t}/{x['id']}</small></h3><p class=\"n\">{e(a['twist'])}</p><div style=\"overflow-x:auto\"><table class=\"whole\"><tr><th></th><th>Concept</th><th>Sentence for the painter</th></tr>{rows}</table></div>"
h = '<style>.whole{border-collapse:collapse;width:100%;min-width:620px;margin:0 0 28px}.whole td,.whole th{padding:6px 10px;text-align:left;vertical-align:top;border-bottom:1px solid #8884}.whole th:first-child{white-space:nowrap}.whole td:nth-child(2){width:36%}h3 small{font-weight:400;opacity:.75;font-size:.75em}</style>'
h += '<p class="n">All 5,482 characters have both parts: eleven short concepts, and the sentences for one sheet of fourteen pictures. Below is one random character of each race and gender. Only the eighteen of the pilot are drawn so far.</p>' + ''.join(map(one, T.TABLES))
open(H + '/page/extra.html', 'w').write(h); print(len(h) // 1024, 'KB')
