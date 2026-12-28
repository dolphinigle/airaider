"""The epithet events' page: the new ones as its first tab, before the first pilot's tabs (raw/epithets/page/index.html). python3 epithets2_page.py GROUP.. -> raw/epithets2/page/"""
import html, os, re, sys
from PIL import Image
import epithets2 as X, epithets2_art as Y, epithets as E
q = html.escape; P = 'raw/epithets2/page/'; os.makedirs(P + 'e', exist_ok=True); t = open('raw/epithets/page/index.html').read()
W = {1: 'Men only', 2: 'Women only', 3: 'Men × women', 4: 'Women × men'}; NM = {'m': ['Torvald', 'Rowan', 'Dario', 'Hakon', 'Corin', 'Matteo', 'Bram'], 'w': ['Brenna', 'Livia', 'Marta', 'Signy', 'Tamsin', 'Yara', 'Hanna']}; NICK = {'Cooking': 'Second Helping', 'stubborn': 'Not Budging'}
def what(k): return f'Reached level 21 in {k}' if k in X.SK else f'Twenty years with the company: {k}' if k in E.PERS or k in E.RACE else E.DEED[k][0]
n = pics = 0; s = ''; R = [r for g in sys.argv[1:] for r in X.picks(g)]; K = sorted(dict.fromkeys(r['key'] for r in R), key=X.KEYS.index); last = ''
for key in K:
    k, w = key.split('|'); C = [r for r in R if r['key'] == key]; pic = next((r for r in C if os.path.exists(f"{Y.R}pics/{Y.slug(key)}-{r['cast']}.png")), None)
    def story(r, h3=True):
        global n; n += 1; a = NM['m' if r['cast'] in (1, 3) else 'w'][n % 7]
        return f'<p class="w">{W[r["cast"]]}</p><h3>{q(r["title"])}</h3><p>' + q(r['text']).replace('{A}', f'<b>{a}</b>').replace('{nickname}', f'<mark>{q(NICK.get(k, k))}</mark>') + '</p>'
    if k != last: s += f'<h2>{q(what(k))}</h2>'; last = k
    s += f'<h3 class="who">{"A merc" if w == "merc" else "A thrall"} earns it</h3><div class="ev">'
    if pic:
        f = f"{Y.slug(key)}-{pic['cast']}"; m = Image.open(f'{Y.R}pics/{f}.png').convert('RGB'); m.thumbnail((1152, 768)); m.save(f'{P}e/{f}.jpg', 'JPEG', quality=84); pics += 1
        s += f'<div class="pic"><button aria-label="Enlarge the picture"><img loading="lazy" src="e/{f}.jpg" width="{m.width}" height="{m.height}" alt="{q(pic["title"])}"></button>{story(pic)}</div>'
    s += '<div class="rest">' + ''.join(f'<article>{story(r)}</article>' for r in C if r is not pic) + '</div></div>'
s = '<div id="two"><p>When both a merc and a thrall can earn an epithet, each has their own event. The nicknames shown are only examples; in the game they differ every time.</p>' + s + '</div>'
i = t.index('<nav role="tablist">') + len('<nav role="tablist">'); t = t[:i] + f'<button role="tab" aria-selected="true" data-t="two">New: merc and thrall apart ({len(K)})</button>' + t[i:].replace('aria-selected="true"', 'aria-selected="false"', 1)
t = t.replace('<main><div id="deeds">', '<main>' + s + '<div id="deeds" hidden>', 1); assert 'id="deeds" hidden' in t
t = re.sub(r'<h2>A thrall who could have run, but stayed and won</h2>.*?(?=<h2>|</div><div id=)', '', t, count=1, flags=re.S)  # written anew, first tab
t = re.sub(r'(<h1>Epithet events</h1><p>).*?</p>', r'\1When somebody earns a nickname. The first tab is new; the others are the first pilot: five events of each kind and the small news.</p>', t, count=1).replace('</style>', 'h3.who{font-size:22px;margin:22px 0 10px}</style>', 1)
open(P + 'index.html', 'w').write(t); print(len(K), 'events', n, 'stories', pics, 'pictures')
