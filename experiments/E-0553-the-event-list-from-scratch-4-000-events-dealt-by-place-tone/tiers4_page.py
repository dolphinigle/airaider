"""The pilot of the four stories a tier-up: Claude's choice and mends -> table/tiers/p1.json, and its page raw/tiers/page/index.html. python3 tiers4_page.py"""
import collections, html, json, os, re
import tiers4 as T
G = {'n0010-2': ['A Voice in the Steam', 'Time to Get Out'], 'n0010-3': ["The Lion's Mouth"], 'n0010-4': ['All the Way Across', 'A Drop from Every Bottle'], 'n0022-2': ['Back on the Ground', 'The Rug by the Wall'], 'n0022-3': ['She Knocked First'], 'n0022-4': ['The Guard on the Swing', 'A Flower in the Collar'],
 'n0241-2': ['A Ride in the Handcart', 'The Smith Could Not Wait'], 'n0241-3': ['The Soup Jumped'], 'n0241-4': ['The Pebble in Her Boot', 'The Dull One'], 'n0250-2': ['The Lowest Peg', 'A Jug for the Late Watch'], 'n0250-3': ['Nobody Knew She Could Play'], 'n0250-4': ['Eyes in His Back', 'As Far as the Green One'],
 'n0266-2': ['The Furs Said Ouch', 'A Dry Night in Bed'], 'n0266-3': ['The Empty Spot on the Map'], 'n0266-4': ['As Tall as a House', 'She Used Her Foot']}
W = {'n0010-2': 'The Volcano Heats the Water', 'n0010-3': 'She Said Yes', 'n0010-4': 'What the Birch Twigs Are For', 'n0022-2': 'Off the Wet Ground', 'n0022-3': 'The Only Shade for Miles', 'n0022-4': 'A Cloak Against the Wind', 'n0241-2': 'Coal Under the Green Hill', 'n0241-3': 'Nobody Wanted to Come Up', 'n0241-4': 'Sausages on the Hot Rock', 'n0250-2': 'One More for the Monkey', 'n0250-3': 'They Followed the Singing', 'n0250-4': 'A Cold Drink at Last', 'n0266-2': 'The Eels Cannot Slip Away', 'n0266-3': 'As Far as the Elk', 'n0266-4': 'A Lobster in Every Trap'}
FIX = {'She Said Yes': dict(gift='+ Morale', text='A fisherman from the bay wanted to propose, but he smelled of herring. We let him wash with soap in our new Tiled Wash House. She said yes, and our whole company is invited to the wedding.'),
 'The Only Shade for Miles': dict(title='Two Baskets of Figs', text='Shade is hard to find in the desert, but a fig tree grows in our new Comfortable Captive Yard. The thralls rest under it at noon. Today they picked its figs, and filled two baskets.'),
 'Nobody Wanted to Come Up': dict(gift='+ ore', text='The wind on the tundra is icy, but it never reaches the bottom of our new Deep Quarry. When their shift was over, the miners did not want to come up. They dug out more ore instead.'),
 'Sausages on the Hot Rock': dict(title='A Hot Lunch from the Volcano', text='The volcano keeps the rock warm at the bottom of our new Mine. The miners leave their soup pot on it in the morning, and it is hot by noon. Now the whole shift looks forward to lunch.'),
 'A Lobster in Every Trap': dict(title='A Cage Full of Lobsters', text="Our Master Hunter's Hut is a Hunter's Lodge now. The hunters put some bait into one of its new beast cages, and sank it in the bay. This morning it was full of lobsters, and there is enough for everybody."),
 'A Dry Night in Bed': dict(title='A Good Night in Bed', text="To catch a hare, our hunter used to lie on the cold ground all night. We have a Skilled Hunter's Hut now, and she sets snares instead. She slept in her bed, and had two hares by breakfast.")}
def fix(r): r = {**r, **FIX.get(r['title'], {})}; w = len(r['text'].split()); assert 18 <= w <= 40, (w, r); return r
new = {r['id'] + r['title']: r for f in ('p1-generic', 'p1-land') for r in T.rd(f'table/tiers/{f}.jsonl')}; PICK = {p['id']: p for p in T.rd('table/tiers/picked.jsonl')}; NAME = {}; out = []
for e in T.STEP:
    t = T.BY[e['thing']][1]['tiers']
    for k in (2, 3, 4): NAME[f"{e['id']}-{k}"] = (t[k - 2], t[k - 1], k)
    for i in (f"{e['id']}-{k}" for k in (2, 3, 4)):
        if i not in G: continue
        old = [dict(id=i, title=c['title'], text=c['text'], old=True) for c in e['cards'] if c['to'] == NAME[i][1]]; row = old + [fix(new[i + x]) for x in G[i]] + [{**fix(new[i + W[i]]), 'land': PICK[i]['land']}]
        assert len(row) == 4 and all(NAME[i][1] in r['text'] for r in row), (i, len(row), [r['title'] for r in row if NAME[i][1] not in r['text']]); out.append((i, row))
json.dump(dict(out), open('table/tiers/p1.json', 'w'), ensure_ascii=False, indent=1)
q = html.escape; LAND = lambda l: {'waterside': 'Coast', 'volcanic': 'Volcanic land'}.get(l, l.capitalize()); gift = lambda g: '' if not g or 'none' in g else 'Gives ' + g.replace('+ ', '').strip()
ALL3 = {i: [r for r in L if 'land' not in r] for i, L in json.load(open('table/tiers/all.json')).items()}  # the land story is out, D-1103 point 3399
PIC = 'raw/tiers/pics/'; from PIL import Image
def demo():
    s = ''; R = ALL3; CAST = {1: 'Men only', 2: 'Women only', 3: 'Men and women', 4: 'Men and women'}
    for i in ('n0266-4', 'n0010-3', 'n0241-4', 'n0250-4', 'n0022-3'):
        b, k = i.split('-'); s += f'<h2>{q(NAME[i][1])} <small>tier {k}, before it was the {q(NAME[i][0])}</small></h2><div class="two">'
        for n, r in enumerate(R[i], 1):
            f = f'{PIC}{b}t{k}-{n}.png'
            if not os.path.exists(f): print('no picture', f); continue
            m = Image.open(f).convert('RGB'); os.makedirs('raw/tiers/page/p', exist_ok=True); m.save(f'raw/tiers/page/p/{b}t{k}-{n}.jpg', 'JPEG', quality=87)
            w = ('Only on the coast' if r['land'] == 'waterside' else 'Only in this land: ' + q(LAND(r['land']))) + (f" · {q(gift(r.get('gift')))}" if gift(r.get('gift')) else '') if 'land' in r else ''; w = CAST[r['v']]
            s += f'<section><button aria-label="Enlarge the picture"><img loading="lazy" src="p/{b}t{k}-{n}.jpg" width="{m.width}" height="{m.height}" alt="{q(r["title"])}"></button><p class="w{" only" if "land" in r else ""}">{w}</p><h3>{q(r["title"])}</h3><p>{q(r["text"])}</p></section>'
        s += '</div>'
    return s
def pilot():
    s = ''; last = ''
    for i, row in out:
        b = i[:5]
        if b != last: s += f"<h2>{q(NAME[b + '-4'][1])} <small>from {q(NAME[b + '-2'][0])}</small></h2>"; last = b
        s += f'<h3 class="step">Tier {NAME[i][2]}: {q(NAME[i][1])}</h3><div class="four">' + ''.join(f'''<article{' class="land"' if 'land' in r else ''}><p class="w">{'Only on the coast' if r.get('land') == 'waterside' else 'Only in this land: ' + q(LAND(r['land'])) if 'land' in r else 'Already in the game’s list' if r.get('old') else 'New'}</p><h4>{q(r['title'])}</h4><p>{q(r['text'])}</p>{f'<p class="g">{q(gift(r.get("gift")))}</p>' if 'land' in r and gift(r.get('gift')) else ''}</article>''' for r in row) + '</div>'
    return s
def lands():
    L = [(i, R[3]) for i, R in json.load(open('table/tiers/all.json')).items()]; n = collections.Counter(r['land'] for _, r in L); m = max(n.values())
    s = '<h2>How often each land comes up</h2><div class="bars">' + ''.join(f'<p><span>{q(LAND(l))}</span><i><b style="width:{100 * k / m:.0f}%"></b></i><em>{k}</em></p>' for l, k in n.most_common()) + '</div><h2>What happens, land by land</h2>'
    for l, _ in n.most_common(): s += f'<h3 class="step">{q(LAND(l))}</h3><ul>' + ''.join(f"<li><b>{q(r['title'])}.</b> {q(r['text'])} <small>{q(gift(r['gift']))}</small></li>" for i, r in L if r['land'] == l) + '</ul>'
    return s
ALL = ALL3; CAST = {1: 'Men only', 2: 'Women only', 3: 'Men and women', 4: 'Men and women'}
def everything():  # all 159 tier-ups: by building, a jump list on top
    B = [e for e in sorted(T.STEP, key=lambda e: NAME[e['id'] + '-2'][0])]; s = '<p>Every building at tiers 2, 3 and 4. Each is one event with three variants.</p><p class="jump">' + ' '.join(f'<a href="#b-{e["id"]}">{q(NAME[e["id"] + "-2"][0])}</a>' for e in B) + '</p>'
    for e in B:
        b = e['id']; s += f'<h2 id="b-{b}">{q(NAME[b + "-2"][0])}</h2>'
        for k in (2, 3, 4):
            s += f'<h3 class="step">Tier {k}: {q(NAME[f"{b}-{k}"][1])}</h3><div class="four">'
            for r in ALL[f'{b}-{k}']:
                w = CAST[r['v']] + ('' if 'land' not in r else ' · Only on the coast' if r['land'] == 'waterside' else ' · Only in this land: ' + q(LAND(r['land'])))
                s += f'<article{" class=land" if "land" in r else ""}><p class="w">{w}</p><h4>{q(r["title"])}</h4><p>{q(r["text"])}</p>{f"""<p class="g">{q(gift(r["gift"]))}</p>""" if "land" in r and gift(r["gift"]) else ""}</article>'
            s += '</div>'
    return s
def plan():  # the art concept table of the pictures still to draw
    import tiers4_plan as P; s = f'<p>One picture an event, always the third story, so men and women are both in it. Of the 159 events, {len(P.todo()[1])} keep a picture they have, 5 have one from the demo, and these {len(P.rows())} are to be drawn. Each room is the one agreed for that building and tier.</p>'; last = ''
    for r, c in sorted(P.rows(), key=lambda x: (NAME[x[0]['id'][:5] + '-2'][0], x[0]['id'])):
        b, k = r['id'][:5], r['id'][6]
        if b != last: s += f'<h2>{q(NAME[b + "-2"][0])}</h2>'; last = b
        s += f'<h3 class="step">Tier {k}: {q(NAME[f"{b}-{k}"][1])}</h3><div class="plan"><div><h4>{q(c["title"])}</h4><p>{q(c["text"])}</p></div><div><p><b>Where:</b> {q(r["place"])}</p><p><b>Who:</b> {q(P.concept(r))}</p>' + (f'<p><b>Further back:</b> {q(P.around(r))}</p>' if r['others'] else '') + f'<p><b>How:</b> {q(r["hour"])}; {q(r["mood"])}; {q(r["view"])}</p></div></div>'
    return s
def drawn():  # every tier-up event with its picture: the kept ones, the demo's, the new ones
    import json as J; F = '/mnt/work/airaider-events/pics/'; s = ''; n = 0; last = ''; os.makedirs('raw/tiers/page/e', exist_ok=True)
    for i in sorted(ALL, key=lambda i: (NAME[i[:5] + '-2'][0], i)):
        b, k = i.split('-'); r = ALL[i][2]; name = f'{b}t{k}-3'; f = next((x for x in (f'raw/tiers/all/pics/{name}.png', F + name + '.webp') if os.path.exists(x)), None)
        if not f or os.environ.get('ONLY') and name not in os.environ['ONLY'].split(): print('no picture yet', name); continue
        o = f'raw/tiers/page/e/{name}.jpg'
        if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): m = Image.open(f).convert('RGB'); m.thumbnail((1152, 768)); m.save(o, 'JPEG', quality=84)
        m = Image.open(o); n += 1
        if b != last: s += ('</div>' if last else '') + f'<h2>{q(NAME[b + "-2"][0])}</h2><div class="two">'; last = b
        s += f'<section><button aria-label="Enlarge the picture"><img loading="lazy" src="e/{name}.jpg" width="{m.width}" height="{m.height}" alt="{q(r["title"])}"></button><p class="w">Tier {k}: {q(NAME[i][1])}{"" if "all/pics" in f else " · drawn before"}</p><h3>{q(r["title"])}</h3><p>{q(r["text"])}</p></section>'
    print(n, 'pictures on the page'); return s + '</div>'
def two():  # the sample of two events a tier-up (point 3400): tiers8.py
    import tiers8 as E; B = ['n0266', 'n0010', 'n0241', 'n0250', 'n0022']; F = E.full('p', B); W = {'1': 'Men only', '2': 'Women only', '3': 'Men × women', '4': 'Women × men'}; s = ''; last = ''
    for i, D in F.items():
        b, k = i.split('-')
        if b != last: s += f'<h2>{q(NAME[b + "-2"][0])}</h2>'; last = b
        s += f'<h3 class="step">Tier {k}: {q(NAME[i][1])}</h3>'
        for e, n in (('a', 'First event'), ('b', 'Second event')):
            was = next((x for x, r in D.items() if x[0] == e and r.get('was') in (3, 4)), None); im = {3: f'e/{b}t{k}-3.jpg', 4: f'p/{b}t{k}-4.jpg'}.get(D[was]['was']) if was else None; r = D.get(was)
            s += f'<h4>{n}</h4><div class="ev">' + (f'<button aria-label="Enlarge the picture"><img loading="lazy" src="{im}" width="1152" height="768" alt="{q(r["title"])}"></button>' if im and os.path.exists('raw/tiers/page/' + im) else '<p class="nopic">New picture to draw</p>') + '<div>' + ''.join(f'<p><small>{W[x[1]]}{" · in the picture" if x == was and im else ""}</small><br><b>{q(D[x]["title"])}.</b> {q(D[x]["text"])}</p>' for x in D if x[0] == e) + '</div></div>'
    return s
t = open('raw/lands/page/index.html').read(); head, tail = t[:t.index('<header>')], t[t.index('</main>'):]
head = re.sub(r'<title>.*?</title>', '<title>Building tier-up stories</title>', head); head = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1Stories for a building growing a tier in the fantasy mercenary game Fort Misfits. The first tab is a sample of two events for each tier-up, five buildings. The second shows the picture of every one of the 159 tier-up events. The third shows five tier-ups complete, each variant with its picture. The fourth tab has all 477 stories: 53 buildings at tiers 2, 3 and 4, one event each with three variants.', head)
head = head.replace('</style>', '.four{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:14px 24px}.four article{padding:12px 0}.four p{margin:0}h4{font:800 20px/1.25 Alegreya,serif;margin:2px 0 6px}.step{font-size:22px;margin:22px 0 8px}.land{background:light-dark(#fbeee0,#33231b);padding:12px 14px!important;border-radius:6px}.g{color:var(--good);font-weight:700;margin-top:6px!important}.plan{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:8px 32px;padding-bottom:14px}.plan p{margin:0 0 5px}.bars p{display:grid;grid-template-columns:130px minmax(0,1fr) 34px;gap:12px;align-items:center;margin:5px 0}.bars i{display:block}.bars i b{display:block;height:18px;background:var(--band);border-radius:3px}.bars em{font-style:normal;font-weight:700}li{max-width:95ch}.jump{display:flex;flex-wrap:wrap;gap:6px 14px;max-width:none}.jump a{color:inherit}.two{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:26px 28px}.two section{display:block;padding:0;border:0}.two h3{font-size:21px;margin:2px 0 4px}.two p{margin:0}.two .w{margin-top:10px}.ev{display:grid;grid-template-columns:minmax(0,430px) minmax(0,1fr);gap:8px 26px;padding-bottom:20px;align-items:start}.ev img{width:100%;height:auto}.ev p{margin:0 0 10px;max-width:75ch}.ev small{color:var(--dim);font-size:15px}.nopic{border:1px dashed var(--line);border-radius:6px;padding:40px 14px!important;text-align:center;color:var(--dim)}@media(max-width:800px){.ev{grid-template-columns:minmax(0,1fr)}}.only{color:var(--good)!important;font-weight:700}</style>')
os.makedirs('raw/tiers/page', exist_ok=True)
open('raw/tiers/page/index.html', 'w').write(head + '<header><h1>Building tier-up stories</h1><p>Minor news in the newspaper’s left column when a building grows a tier. The first tab is a sample of the new plan: two events a tier-up, four variants each. The other tabs show what the game has now, one event with three variants.</p><nav role="tablist"><button role="tab" aria-selected="true" data-t="two">Sample: two events each</button><button role="tab" aria-selected="false" data-t="plan">All 159 pictures</button><button role="tab" aria-selected="false" data-t="demo">15 with every variant drawn</button><button role="tab" aria-selected="false" data-t="all">All 477 stories</button></nav></header><main><div id="two">' + two() + '</div><div id="plan" hidden>' + drawn() + '</div><div id="demo" hidden>' + demo() + '</div><div id="all" hidden>' + everything() + '</div>' + tail)
print(len(out), 'tier-ups', sum(len(r) for _, r in out), 'stories')
