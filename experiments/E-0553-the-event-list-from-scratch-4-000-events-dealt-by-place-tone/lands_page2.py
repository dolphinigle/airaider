"""The page once all is written: the pictures, all 70 events with their four stories, and the picture plan (the art concept table). python3 lands_page2.py -> raw/lands/page/index.html, table/lands/art-table.json (what tools/art-gate.mjs reads)"""
import html, json, os, re
import lands_page as P  # draws the old page first; its helpers are used here
e = html.escape; E = [json.loads(l) for l in open('table/lands/new.jsonl')]; ART = [json.loads(l) for t in ('l03', 'lands65') if os.path.exists(f'table/art/{t}.jsonl') for l in open(f'table/art/{t}.jsonl')]; BY = {x['id']: x for x in E}
def pic(i):  # the pictures stand beside the page as files of their own
    f = f'raw/lands/pics/{i}.png'; o = f'{P.O}p/{i}.jpg'
    if not os.path.exists(f): return ''
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): os.makedirs(P.O + 'p', exist_ok=True); P.Image.open(f).convert('RGB').save(o, 'JPEG', quality=85)
    return f'p/{i}.jpg'
P.pic = pic; ORDER = P.LAND + list(P.FAC); E.sort(key=lambda x: (ORDER.index(x['thing']), x['star'], x['id']))
P.F[:] = [x for x in E if any(a['id'].startswith(x['id']) and os.path.exists(f"raw/lands/pics/{a['id']}.png") for a in ART)]; P.ART.clear(); P.ART.update({a['id']: a for a in ART})
where = lambda x: P.FAC.get(x['thing']) or P.TITLE.get(x['thing'], x['thing'].capitalize()); season = lambda x: next((w for w in ('Spring', 'Summer', 'Autumn', 'Winter') if x['needs'].startswith(w.lower())), 'Any week')
def events():
    out = ''
    for k in P.LAND + list(P.FAC):
        Q = sorted((x for x in E if x['thing'] == k), key=lambda x: (x['star'], x['id'])); out += f'<h2>{e(where(Q[0]))} <small>{len(Q)} new</small></h2><div class="grid">'
        for x in Q: out += f'''<article class="{x['side']}"><p class="w"><b>{'★' * x['star']}</b> {season(x)} <span>{e(P.say(x['effect']))}</span></p><h3>{e(x['general'])}</h3><ul>{''.join(f"<li><b>{e(c['title'])}.</b> {e(c['text'])}</li>" for c in x['cards'])}</ul></article>'''
        out += '</div>'
    return out
BEAST = ('wolfkin', 'catfolk', 'dragonkin')
def person(p): who, x, g, build, kind = p; k = kind.replace('crocodile, ', 'crocodile with ') if kind.startswith('crocodile') else kind; return f"{who}: {x} {g}, {build}" + (f" ({k})" if k else '')
def concept(a): return '; '.join(person(p) for p in a['people']) or 'nobody'
def around(a): return ', '.join(o if isinstance(o, str) else f'{o[0]} ({o[1]})' for o in a['others'])
def plan():
    out = ''
    for a in ART:
        i, v = a['id'].rsplit('-', 1); x = BY[i]; c = x['cards'][int(v) - 1]
        if os.path.exists(f"raw/lands/pics/{a['id']}.png"): continue
        out += f'''<tr><td><b>{e(c['title'])}</b><br><small>{e(where(x))}</small><br>{e(c['text'])}</td><td>{'<br>'.join(e(person(p)[0].upper() + person(p)[1:]) for p in a['people']) or 'Nobody'}{f'<br><small>Further back: {e(around(a))}</small>' if a['others'] else ''}</td><td>{e(a['place'][0].upper() + a['place'][1:])}. {e(a['hour'][0].upper() + a['hour'][1:])}.<br><small>{e(a['mood'].capitalize())}; {e(a['view'])}</small></td></tr>'''
    return '<div class="scroll"><table class="stack"><thead><tr><th>The story in the picture</th><th>Who is in it</th><th>Where and when</th></tr></thead><tbody>' + out + '</tbody></table></div>'
json.dump([dict(id=a['id'], concept=(c := BY[a['id'].rsplit('-', 1)[0]]['cards'][int(a['id'][-1]) - 1])['title'] + ': ' + c['text'], artConcept=f"{concept(a)}. {a['place']}; {a['hour']}; {a['mood']}; {a['view']}." + (f' Further back: {around(a)}.' if a['others'] else '')) for a in ART], open('table/lands/art-table.json', 'w'), ensure_ascii=False, indent=1)
t = P.page; i = t.index('<nav'); j = t.index('</main>'); left = sum(not os.path.exists(f"raw/lands/pics/{a['id']}.png") for a in ART); done = len(P.F)
nav = f'<nav role="tablist"><button role="tab" aria-selected="false" data-t="full">{done} with pictures</button><button role="tab" aria-selected="false" data-t="all">All 70 stories</button>' + (f'<button role="tab" aria-selected="false" data-t="plan">{left} pictures planned</button>' if left else '') + '</nav></header><main>'
t = t[:i] + nav + '<div id="full">' + P.full() + '</div><div id="all" hidden>' + events() + '</div>' + ('<div id="plan" hidden>' + plan() + '</div>' if left else '') + t[j:]
start = 'plan' if left else 'full'
t = t.replace(f'aria-selected="false" data-t="{start}"', f'aria-selected="true" data-t="{start}"')
if left: t = t.replace('<div id="full">', '<div id="full" hidden>').replace('<div id="plan" hidden>', '<div id="plan">')
t = re.sub(r'<header><h1>.*?</p>', '<header><h1>Land and region events</h1><p>' + (f'All 70 events are written. The {left} pictures still to draw are planned below: one for each event, all cast together.' if left else 'All 70 events, each with one picture and four stories.') + '</p>', t, count=1)
t = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1Seventy new events for the fantasy mercenary game Fort Misfits: 52 for the land round the fort and 18 for the faction region it stands in, each with four stories. Tabs show the finished pictures, every story, and the plan of the pictures still to draw. Click a picture to see it large.', t)
t = t.replace('dialog{border:0', 'table{border-collapse:collapse;width:100%}th{text-align:left;font:800 18px Alegreya,serif;padding:14px 18px 8px 0}td{vertical-align:top;border-top:1px solid var(--line);padding:12px 18px 12px 0;font-size:16px}td:first-child{width:38%}td:nth-child(2){width:34%}td small{font-size:15px}.scroll{overflow-x:auto}@media(max-width:700px){.stack thead{display:none}.stack tr{display:block;border-top:2px solid var(--line);padding:8px 0}.stack td{display:block;width:auto!important;border:0;padding:5px 0}}dialog{border:0', 1)
t = t.replace('<img src="p/', '<img loading="lazy" src="p/')
open(P.O + 'index.html', 'w').write(t); print(len(t) // 1024, 'KB', done, 'drawn', left, 'planned')
