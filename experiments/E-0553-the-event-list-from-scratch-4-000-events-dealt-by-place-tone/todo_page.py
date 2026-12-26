"""The page of all events the v6 locations change (E-0676 events-todo.json + table/final/four.jsonl) -> /mnt/work/airaider-splash/pages/events-list/index.html. Only a list: it writes no event."""
import collections as C, glob, html, json, os, re
H = os.path.dirname(os.path.abspath(__file__)); e = html.escape
T = json.load(open(glob.glob(H + '/../E-0676*/events-todo.json')[0])); F = {x['id']: x for x in map(json.loads, open(H + '/table/final/four.jsonl'))}
css = re.search(r'<style>(.*?)@media', open(glob.glob(H + '/../E-0654*/page/three.html')[0]).read(), re.S).group(1)
def g(x): v = x['stories'].values(); return 'place' if x['place'] == 'new' else 'some' if 'rewrite' in v else 'words' if 'name' in v else 'none'
G = C.defaultdict(list)
for x in T: G[g(x)].append(x)
S = [('place', 'New place', 'The old place is gone. The event gets four new stories and a new picture.'), ('some', 'Some stories again', 'The place stays, but one to four of its stories no longer fit it. The other stories stay, some with a word changed.'),
     ('words', 'Words only', 'The same place. Only its name or a word or two changes in the stories. The picture stays.'), ('none', 'No change', 'The same place, and its stories and picture stay as they are.')]
def row(x, k):
    f = F[x['id']]; was = '' if x['was'] == x['name'] else f'<small>was: {e(x["was"])}</small>'; n = C.Counter(x['stories'].values()); redo = sum(x['stories'][s] == 'rewrite' for s in x['picture'])
    what = f'Today: {e(f["general"])}' if k == 'place' else e(x['why']) if k != 'none' else e(f['general'])
    todo = [f'{n["rewrite"]} new stor{"y" if n["rewrite"] == 1 else "ies"}'] * bool(n['rewrite']) + [f'{n["name"]} with words changed'] * bool(n['name']) + [f'{redo} new picture{"s" * (redo > 1)}'] * bool(redo)
    return f'<tr><td><b>{e(x["name"])}</b>{was}</td><td>{e(x["concept"])}</td><td>{what}</td><td>{"<br>".join(todo) or "Nothing"}</td></tr>'
tabs = secs = ''
for i, (k, t, d) in enumerate(S):
    r = G[k]; by = C.defaultdict(list); [by[x['enemy']].append(x) for x in r]
    tabs += f'<button role="tab" id="t-{k}" aria-controls="{k}" aria-selected="{str(i == 0).lower()}">{t}, {len(r)}</button>'
    secs += f'<section role="tabpanel" id="{k}" aria-labelledby="t-{k}"{" hidden" * (i > 0)}><p class="lead">{d}</p>' + ''.join(f'<h3>{e(n)} <span>{len(v)} of 10</span></h3><div class="scroll"><table><thead><tr><th>Place</th><th>What it looks like</th><th>{"The event today" if k in ("place", "none") else "What changes"}</th><th>To do</th></tr></thead><tbody>{"".join(row(x, k) for x in v)}</tbody></table></div>' for n, v in sorted(by.items())) + '</section>'
N = [('Greenskins are coming to raid us', 5, 4), ("The Greenskins' raid hit us", 2, 4), ('We beat the Greenskin raiders', 1, 3), ('Warning: the Greenskins attack this week', 1, 1), ('A quest against the Fae', 3, 4), ('Our first win over the Fae', 1, 1)]
assert sum(n for _, n, _ in N) == 13 and sum(n * s for _, n, s in N) == 45
tabs += '<button role="tab" id="t-extra" aria-controls="extra" aria-selected="false">Greenskins and Fae, 13</button>'
secs += '<section role="tabpanel" id="extra" aria-labelledby="t-extra" hidden><p class="lead">Events that do not exist yet, because the Greenskins now raid us and the Fae are new. None is written.</p><div class="scroll"><table class="n"><thead><tr><th>Event</th><th>Events</th><th>Stories</th><th>Pictures</th></tr></thead><tbody>' + ''.join(f'<tr><td>{e(a)}</td><td>{n}</td><td>{n * s}</td><td>{n}</td></tr>' for a, n, s in N) + '</tbody></table></div></section>'
c = C.Counter(v for x in T for v in x['stories'].values()); pics = sum(x['stories'][s] == 'rewrite' for x in T for s in x['picture'])
print({k: len(v) for k, v in G.items()}, c, pics)
open('/mnt/work/airaider-splash/pages/events-list/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Events to rewrite</title>
<meta name="claude:search" content="A list of the location events of a fantasy mercenary game that must change after its places were reworked: new places, stories to write again, words to swap, and events with no change, in tabs, by enemy.">
<style>{css}
.lead{{font-size:18px;max-width:70ch;margin-top:0}}h3{{margin:30px 0 4px}}h3 span{{font:500 16px "Alegreya Sans",sans-serif;color:var(--dim)}}.nums{{display:flex;flex-wrap:wrap;gap:14px 36px;margin:18px 0 0;padding:0;list-style:none}}.nums b{{display:block;font-size:34px;line-height:1}}
.scroll{{overflow-x:auto}}table{{table-layout:fixed}}td,td:first-child,td:nth-child(2){{width:auto;color:var(--ink);font-weight:400}}th:nth-child(1){{width:21%}}th:nth-child(2){{width:31%}}th:nth-child(4){{width:16%}}td b{{font-size:17px}}small{{display:block;font-size:14px;color:var(--dim)}}.n{{max-width:760px}}.n th:nth-child(1){{width:52%}}.n th{{width:16%!important}}.n th:first-child{{width:52%!important}}
@media(max-width:700px){{table:not(.n) thead{{display:none}}table:not(.n) tr{{display:block;padding:10px 0;border-bottom:1px solid var(--line)}}table:not(.n) td{{display:block;border:0;padding:2px 0}}table:not(.n) td:last-child{{font-weight:700}}}}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&family=Grenze+Gotisch:wght@600&display=swap"></head><body>
<header><div class="w"><h1>253 of the 360 location events change</h1><p>Each location has one event with four stories. These follow the final list of 360 locations.</p>
<ul class="nums"><li><b>{c["rewrite"]}</b>stories to write new</li><li><b>{c["name"]}</b>stories with words changed</li><li><b>{c["ok"]}</b>stories that stay</li><li><b>{pics}</b>new pictures</li></ul><div role="tablist" aria-label="Kinds of change">{tabs}</div></div></header><main class="w">{secs}</main>
<script>{{const b=[...document.querySelectorAll('[role=tab]')],show=t=>b.forEach(x=>{{const on=x===t;x.setAttribute('aria-selected',on);document.getElementById(x.getAttribute('aria-controls')).hidden=!on}});b.forEach(x=>x.onclick=()=>show(x))}}</script></body></html>''')
