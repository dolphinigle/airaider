"""The page of the Beast Handler events: the drawn ones in full, every event with its four stories, the plan of the pictures still to draw, the line of minor news. python3 beast_page.py -> raw/beast/page/index.html + p/*.jpg"""
import html, json, os, re
import lands_page as P, beast_art as B, art_lean as A
e = html.escape; O = 'raw/beast/page/'; os.makedirs(O + 'p', exist_ok=True); E = [json.loads(l) for l in open('table/beast/new.jsonl')]; BY = {x['id']: x for x in E}; ART = {r['id']: r for r in A.load(A.D + 'beast.jsonl')}; say = lambda s: re.sub(r'\{([AB])\}', r'\1', s); J = json.load(open('table/beast/join.json'))
KIND = [('Two mercs, any mix that makes a good story', 'Two mercs'), ('A merc and a thrall, any mix', 'A merc and a thrall'), ('Two thralls, any mix', 'Two thralls'), ('Two traits together', 'A beast handler with one more trait'), ('What they were before', 'A beast handler, nothing more')]
def named(t, i): n = ART[i]['names'] if i in ART else {}; return re.sub(r'\{([AB])\}', lambda m: n.get(m[1], m[1]), t)
def eff(x): return say(P.say(x['effect']))
def trig(x):
    t = say(x['needs']).replace(' who was a beast handler', ', once a beast handler'); return t[0].upper() + t[1:]
def pic(i):
    f = f'raw/beast/pics/{i}.png'; o = f'{O}p/{i}.jpg'
    if not os.path.exists(f): return ''
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): P.Image.open(f).convert('RGB').save(o, 'JPEG', quality=86)
    return f'p/{i}.jpg'
W = {1: 'Men only', 2: 'Women only', 3: 'Men × women', 4: 'Women × men'}
def full():
    out = ''
    for i in ART:
        if not (p := pic(i)): continue
        x = BY[i[:-2]]; v = int(i[-1]); c = x['cards'][v - 1]
        out += f'''<section class="{x['side']}"><button aria-label="Enlarge the picture"><img src="{p}" width="1536" height="1024" alt="{e(named(c['title'], i))}"></button><div><p class="w"><b>{'★' * x['star']}</b> {e(trig(x))} <span>{e(eff(x))}</span></p><h2>{e(named(c['title'], i))}</h2><p class="t">{e(named(c['text'], i))}</p><h3>The other three stories</h3><ul>{''.join(f"<li><b>{e(say(q['title']))}.</b> {e(say(q['text']))}</li>" for q in x['cards'] if q['v'] != v)}</ul></div></section>'''
    return out
def events():
    out = ''
    for k, name in KIND:
        Q = sorted((x for x in E if x['row'] == k), key=lambda x: (x['star'], x['id'])); out += f'<h2>{e(name)} <small>{len(Q)} events</small></h2><div class="grid">'
        for x in Q: out += f'''<article class="{x['side']}"><p class="w"><b>{'★' * x['star']}</b> <span>{e(eff(x))}</span></p><h3>{e(trig(x))}</h3><ul>{''.join(f"<li><b>{e(say(c['title']))}.</b> {e(say(c['text']))}</li>" for c in x['cards'])}</ul></article>'''
        out += '</div>'
    return out + '<h2>Minor news <small>when a beast handler joins us</small></h2><div class="grid">' + ''.join(f"<article><h3>{e(c['title'])}</h3><p>{e(say(c['text']))}</p></article>" for c in J['cards']) + '</div>'
def person(p): return f"{p[0]}: {p[1]} {p[2]}, {p[3]}" + (f" ({p[4]})" if p[4] else '')
def plan():
    out = ''
    for i, a in ART.items():
        if pic(i): continue
        c = BY[i[:-2]]['cards'][int(i[-1]) - 1]; up = lambda s: s[0].upper() + s[1:]
        out += f'''<tr><td><b>{e(named(c['title'], i))}</b><br>{e(named(c['text'], i))}</td><td>{'<br>'.join(e(up(person([A.who_is(p[0], a['names']), *p[1:]]))) for p in a['people'])}<br><small>Behind them: {e(B.around(a))}</small></td><td>{e(up(a['place']))}. {e(up(a['hour']))}.<br><small>{e(up(a['mood']))}; {e(a['view'])}</small></td></tr>'''
    return '<div class="scroll"><table class="stack"><thead><tr><th>The story in the picture</th><th>Who is in it</th><th>Where and when</th></tr></thead><tbody>' + out + '</tbody></table></div>'
done = sum(bool(pic(i)) for i in ART); left = len(ART) - done; t = P.page; t = t[:t.index('<header>')]
t = re.sub(r'<title>.*?</title>', '<title>Beast Handler events</title>', t); t = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1New events for the background Beast Handler of the fantasy mercenary game Fort Misfits: 36 events with four stories each. Tabs show the events with pictures, all the stories, and the plan of the pictures still to draw. Click a picture to see it large.', t)
t = t.replace('dialog{border:0', 'table{border-collapse:collapse;width:100%}th{text-align:left;font:800 18px Alegreya,serif;padding:14px 18px 8px 0}td{vertical-align:top;border-top:1px solid var(--line);padding:12px 18px 12px 0;font-size:16px}td:first-child{width:42%}td:nth-child(2){width:32%}td small{font-size:15px}.scroll{overflow-x:auto}@media(max-width:700px){.stack thead{display:none}.stack tr{display:block;border-top:2px solid var(--line);padding:8px 0}.stack td{display:block;width:auto!important;border:0;padding:5px 0}}dialog{border:0', 1)
t += f'''<header><h1>Beast Handler events</h1><p>36 events, each with four stories: men only, men × women, women × men, women only. A and B stand for the people the game picks.{f' {done} have their picture.' if left else ''}</p><nav role="tablist"><button role="tab" aria-selected="true" data-t="full">{done} with pictures</button><button role="tab" aria-selected="false" data-t="all">All 36 events</button>''' + (f'<button role="tab" aria-selected="false" data-t="plan">{left} pictures planned</button>' if left else '') + '</nav></header><main><div id="full">' + full() + '</div><div id="all" hidden>' + events() + '</div>' + (f'<div id="plan" hidden>{plan()}</div>' if left else '') + P.page[P.page.index('</main>'):]
open(O + 'index.html', 'w').write(t); print(len(t) // 1024, 'KB', done, 'drawn', left, 'planned')
