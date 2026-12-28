"""The epithet events' page: the new ones as its first tab, before the first pilot's tabs (raw/epithets/page/index.html). python3 epithets2_page.py GROUP.. [+ KEY..] (the keys after + get a tab of their own, first) -> raw/epithets2/page/"""
import html, os, re, sys
from PIL import Image
import epithets2 as X, epithets2_art as Y, epithets as E
q = html.escape; P = 'raw/epithets2/page/'; os.makedirs(P + 'e', exist_ok=True); t = open('raw/epithets/page/index.html').read()
W = {1: 'Men only', 2: 'Women only', 3: 'Men × women', 4: 'Women × men'}; NM = {'m': ['Torvald', 'Rowan', 'Dario', 'Hakon', 'Corin', 'Matteo', 'Bram'], 'w': ['Brenna', 'Livia', 'Marta', 'Signy', 'Tamsin', 'Yara', 'Hanna']}; NICK = {'Cooking': 'Second Helping', 'Mining': 'Rock Bottom', 'lazy': 'Maybe Tomorrow', 'northerner': 'Sea King', 'stubborn': 'Not Budging', 'humble': 'It Was Nothing', 'orc': 'War Drum', 'brave': 'First Through the Door', 'Roguery': 'Empty Pockets', 'quiet': 'Not a Word', 'patient': 'No Hurry', 'southerner': 'High Tide', 'Lore': 'Page One', 'deceitful': 'Honest Truth', 'diligent': 'Up Already', 'Melee': 'Too Close'}
def what(k): return f'Reached level 21 in {k}' if k in X.SK else f'Twenty years with the company: {k}' if k in E.PERS or k in E.RACE else E.DEED[k][0]
n = pics = 0; ARG = sys.argv[1:]; ARG, NEW = (ARG[:ARG.index('+')], ARG[ARG.index('+') + 1:]) if '+' in ARG else (ARG, [])
def card(r, pic, C, f):  # one picture with its story, the other three beside it
    global pics; m = Image.open(f'{Y.R}pics/{f}.png').convert('RGB'); m.thumbnail((1152, 768)); m.save(f'{P}e/{f}.jpg', 'JPEG', quality=84); pics += 1
    return f'<div class="pic"><button aria-label="Enlarge the picture"><img loading="lazy" src="e/{f}.jpg" width="{m.width}" height="{m.height}" alt="{q(pic["title"])}"></button>{story(pic, r)}</div>'
def story(r, k):
    global n; n += 1; a = NM['m' if r['cast'] in (1, 3) else 'w'][n % 7]
    return f'<p class="w">{W[r["cast"]]}</p><h3>{q(r["title"])}</h3><p>' + q(r['text']).replace('{A}', f'<b>{a}</b>').replace('{nickname}', f'<mark>{q(NICK.get(k, k))}</mark>') + '</p>'
def section(R, new=False):
    s = last = ''
    for key in sorted(dict.fromkeys(r['key'] for r in R), key=X.KEYS.index):
        k, w = key.split('|'); C = [r for r in R if r['key'] == key]; pic = next((r for r in C if os.path.exists(f"{Y.R}pics/{Y.slug(key)}-{r['cast']}.png")), None)
        if k != last: s += f'<h2>{q(what(k))}</h2>'; last = k
        trig = f'<p class="w">Trigger: {q({"merc": "a merc", "thrall": "a thrall"}[w])} with the background {q(X.OWN[k][0])} strikes down the Nightmare boss of the {q(X.OWN[k][1])}</p>' if k in X.OWN else ''
        s += f'<h3 class="who">{"A merc" if w == "merc" else "A thrall"} earns it</h3>{trig}<div class="ev">' + (card(k, pic, C, f"{Y.slug(key)}-{pic['cast']}") if pic else '')
        s += '<div class="rest">' + ''.join(f'<article>{story(r, k)}</article>' for r in C if r is not pic) + '</div></div>'
    return s
R = [r for g in ARG for r in X.picks(g)]; K = list(dict.fromkeys(r['key'] for r in R)); s = section(R); five = ''
if NEW:
    import first_sale as F; ALL = [r for r in X.picks('p5') if r['key'] in NEW]; assert len(ALL) == 4 * len(NEW)
    C = [dict(cast=i, title=t, text=x) for i, (_, t, x, _) in enumerate(F.C, 1)]
    five = '<div id="new">' + section(ALL) + '<h2>First 5★ captive sold through a captive request</h2><h3 class="who">Small news, once a game</h3><div class="ev">' + card('', C[2], C, 'n0887-3') + '<div class="rest">' + ''.join(f'<article>{story(r, "")}</article>' for r in C if r is not C[2]) + '</div></div></div>'
s = five + f'<div id="two"{" hidden" if five else ""}><p>'+'When both a merc and a thrall can earn an epithet, each has their own event. The nicknames shown are only examples; in the game they differ every time.</p>' + s + '</div>'
SAM = os.environ.get('PILOT', '').split()  # groups of the newest pilot: the first tab
if SAM:
    R3 = [r for g in SAM for r in X.picks(g)]; K3 = len({r['key'] for r in R3})
    s = '<div id="run"><p>Written again: glad, proud, fun, celebratory or heart-warming, never jokey. Four events, each with its four stories and one picture. The nicknames shown are only examples.</p>' + section(R3) + '</div>' + s.replace('<div id="new">', '<div id="new" hidden>', 1)
if os.path.exists(X.O + 'twenty.json') and os.environ.get('TWENTY'):  # 20 stories drawn by chance from the rest
    import json, epithets2_across as C; D = {r['id']: r for r in C.rows()}; tw = ''
    for x in json.load(open(X.O + 'twenty.json')):
        k, w = D[x]['key'].split('|'); trig = f'{X.OWN[k][0]} against the {X.OWN[k][1]}: ' if k in X.OWN else ''; tw += f'<article><p class="w">{"A merc" if w == "merc" else "A thrall"}. {q(trig + what(k))}</p>{story(D[x], k)}</article>'
    s = f'<div id="twenty"><p>Twenty stories drawn by chance from the 237 events written again, no pictures yet. The nicknames shown are only examples; in the game they differ every time.</p><div class="grid">{tw}</div></div>' + s.replace('<div id="run">', '<div id="run" hidden>', 1)
RUN = [i for i in os.environ.get('SAMPLE', '').split() if os.path.exists(f'{Y.R}pics/{i}.png')]
if RUN:  # the first pictures of the big run, each with its own story
    import epithets2_across as C; D = {f"{Y.slug(r['key'])}-{r['cast']}": r for r in C.rows() if not r.get('old')}; g = ''
    for f in RUN: k, w = D[f]['key'].split('|'); trig = f'{X.OWN[k][0]} against the {X.OWN[k][1]}: ' if k in X.OWN else ''; g += f'<div>{card(k, D[f], [], f)}<p class="w">{"A merc" if w == "merc" else "A thrall"}. {q(trig + what(k))}</p></div>'
    s = f'<div id="drawn"><p>One picture for each of the 237 events, in a shuffled order, each with the story it shows. The last ones have the new body types. The nicknames are only examples.</p><div class="grid">{g}</div></div>' + s.replace('<div id="twenty">', '<div id="twenty" hidden>', 1).replace('<div id="run">', '<div id="run" hidden>', 1)
i = t.index('<nav role="tablist">') + len('<nav role="tablist">'); TW = '<div id="twenty"' in s; t = t[:i] + (f'<button role="tab" aria-selected="true" data-t="drawn">All {len(RUN)} new pictures</button>' if RUN else '') + (f'<button role="tab" aria-selected="{"false" if RUN else "true"}" data-t="twenty">20 stories at random</button>' if TW else '') + (f'<button role="tab" aria-selected="{"false" if TW or RUN else "true"}" data-t="run">Written again, with pictures ({K3})</button>' if SAM else '') + (f'<button role="tab" aria-selected="{"false" if SAM else "true"}" data-t="new">Five more, and the captive</button>' if five else '') + f'<button role="tab" aria-selected="{"false" if five else "true"}" data-t="two">Merc and thrall apart ({len(K)})</button>' + t[i:].replace('aria-selected="true"', 'aria-selected="false"', 1)
t = t.replace('<main><div id="deeds">', '<main>' + s + '<div id="deeds" hidden>', 1); assert 'id="deeds" hidden' in t
t = re.sub(r'<h2>A thrall who could have run, but stayed and won</h2>.*?(?=<h2>|</div><div id=)', '', t, count=1, flags=re.S)  # written anew, first tab
t = re.sub(r'(<h1>Epithet events</h1><p>).*?</p>', r'\1When somebody earns a nickname. The first tab is new; the others are the first pilot: five events of each kind and the small news.</p>', t, count=1).replace('</style>', 'h3.who{font-size:22px;margin:22px 0 10px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:26px}.grid img{width:100%;height:auto}</style>', 1)
open(P + 'index.html', 'w').write(t); print(len(K) + len(NEW), 'events', n, 'stories', pics, 'pictures')
