"""The epithet events' page: python3 epithets_page.py -> raw/epithets/page/index.html and p/*.jpg"""
import glob, html, json, os, re
from PIL import Image
import epithets as E
q = html.escape; X = json.load(open('table/epithets/final.json')); CAST = {1: 'Men only', 2: 'Women only', 3: 'Men and women', 4: 'Men and women'}; P = 'raw/epithets/page/'; os.makedirs(P + 'p', exist_ok=True)
NAME = {'the Whole Army': 'Struck down every enemy in a Nightmare boss fight alone', 'Butterfingers': 'Failed three skill checks in one Nightmare quest', 'Could Have Run': 'A thrall who could have run, but stayed and won', 'Frying Pan': 'Felled a Nightmare boss without any fighting skill', 'Late Bloomer': 'Came with nothing above 3★, and now has a 5★ skill',
 'news:Master of a skill': 'Reached level 21 in a skill', 'news:Late Bloomer': 'Came with nothing above 3★, and now has a 5★ skill', 'news:the Genius': 'Reached level 21 in a second skill', 'news:twenty years': 'Served the company for twenty years'}
ART = {r['id']: r['names'].get('A') for r in map(json.loads, open('table/art/epithets-pilot.jsonl'))}
EXTRA = {'m': ['Torvald', 'Rowan', 'Dario', 'Hakon', 'Corin', 'Matteo'], 'w': ['Brenna', 'Livia', 'Marta', 'Signy', 'Tamsin', 'Yara']}
TAB = [('deeds', 'Deeds', 'The first time anybody in the company does it, once a game.', [k for k in X if k in NAME and not k.startswith('news:')]), ('pers', 'Twenty years: personality', 'The first time anybody reaches twenty years with us, by their personality. The nickname is about who they are, not how long they stayed.', [k for k in X if k in E.PERS]), ('race', 'Twenty years: race', 'The first time anybody reaches twenty years with us, by their race.', [k for k in X if k in E.RACE]), ('news', 'Small news', 'For everybody after the first: a line in the newspaper, and a click opens it. Two stories each, one for a man and one for a woman.', [k for k in X if k.startswith('news:')])]
n = 0
def fill(r):
    global n; n += 1; g = 'm' if r['v'] in (1, 3) else 'w'; a = ART.get(r['id']) or EXTRA[g][n % 6]
    return q(r['text']).replace('{A}', f'<b>{a}</b>').replace('{nickname}', f'<mark>{q(r["nick"])}</mark>')
def event(k):
    R = X[k]; pic = next((r for r in R if os.path.exists(f"raw/epithets/pics/{r['id']}.png")), None); s = f'<h2>{q(NAME.get(k) or k.capitalize())}</h2><div class="ev">'
    if pic:
        m = Image.open(f"raw/epithets/pics/{pic['id']}.png").convert('RGB'); m.save(f"{P}p/{pic['id']}.jpg", 'JPEG', quality=87)
        s += f'<div class="pic"><button aria-label="Enlarge the picture"><img loading="lazy" src="p/{pic["id"]}.jpg" width="{m.width}" height="{m.height}" alt="{q(pic["title"])}"></button><p class="w">{CAST[pic["v"]]}</p><h3>{q(pic["title"])}</h3><p>{fill(pic)}</p></div>'
    else: print('no picture', k)
    return s + '<div class="rest">' + ''.join(f'<article><p class="w">{CAST[r["v"]]}</p><h3>{q(r["title"])}</h3><p>{fill(r)}</p></article>' for r in R if r is not pic) + '</div></div>'
t = open('raw/tiers/page/index.html').read(); head, tail = t[:t.index('<header>')], t[t.index('</main>'):]
head = re.sub(r'<title>.*?</title>', '<title>Epithet events</title>', head); head = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1Pilot of the epithet events in the fantasy mercenary game Fort Misfits: the stories in which somebody of the company earns a nickname. Four tabs: deeds, twenty years by personality, twenty years by race, and small news for the newspaper, each event with one picture and its stories.', head)
head = head.replace('</style>', 'mark{background:none;color:var(--good);font-weight:700}.ev{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,430px),1fr));gap:20px 32px;align-items:start;margin-bottom:34px}.ev p{margin:0}.ev h3{font-size:21px;margin:2px 0 4px}.pic .w{margin-top:10px}.rest{display:grid;gap:18px}.rest article{padding:0}main>div>p{max-width:80ch}</style>')
nav = ''.join(f'<button role="tab" aria-selected="{"true" if i == 0 else "false"}" data-t="{a}">{b}</button>' for i, (a, b, _, _) in enumerate(TAB))
open(P + 'index.html', 'w').write(head + f'<header><h1>Epithet events</h1><p>When somebody earns a nickname. A pilot: five events of each kind and all four small news items, each with one picture. The nicknames shown are real ones from the written list; in the game they differ every time.</p><nav role="tablist">{nav}</nav></header><main>' + ''.join(f'<div id="{a}"{"" if i == 0 else " hidden"}><p>{c}</p>' + ''.join(event(k) for k in K) + '</div>' for i, (a, _, c, K) in enumerate(TAB)) + tail)
print([(b, len(K)) for _, b, _, K in TAB], sum(len(X[k]) for *_, K in TAB for k in K), 'stories')
