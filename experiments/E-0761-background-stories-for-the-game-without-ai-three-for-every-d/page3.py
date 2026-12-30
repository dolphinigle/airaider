"""The second pilot's page (description, past, why they joined): python3 page3.py -> raw/page3/"""
import html, json, os, random, re
from PIL import Image
from pilot3 import A, D, TEN, fill, opening
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page3'; os.makedirs(O, exist_ok=True); S = '/mnt/work/airaider/airaider-splash-v6/keyed/'; e = html.escape
past, free, held = (json.load(open(f'{H}/raw/pilot3/{k}.json')) for k in ('past', 'free', 'held')); W = {'free': {x['source']: x['why'] for x in free}, 'held': {x['source']: x['why'] for x in held}}; rnd = random.Random(5); P4 = [x for k in (0, 5) for x in json.load(open(f'{H}/raw/pilot4/past{k}.json'))]
LAB = dict(quest='Found on a quest', inn='From the Inn', faction='Sent by a faction', prestige='Came for the fame', request='Part of a payment', event='From an event', market='From the Captive Market'); C = []
for i, (pid, arch, name) in enumerate(TEN):
    p = D[pid]; k = 'held' if p['held'] else 'free'; f = pid.replace('/', '-') + '.webp'
    pic = ''
    if os.path.exists(S + pid + '.webp'):  # a few looks have no splash in this folder
        im = Image.open(S + pid + '.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((560, 640)); im.save(f'{O}/{f}', quality=88); pic = f'<img src="{f}" alt="{e(p["who"])}" width="{im.width}" height="{im.height}" loading="lazy">'
    lab = lambda s: 'Taken on a quest' if s == 'quest' and p['held'] else 'Handed over by a faction' if s == 'faction' and p['held'] else 'Given as a prize' if s == 'prestige' and p['held'] else LAB[s]
    rows = ''.join(f'<p>{e(opening(name, p["line"]))} {e(fill(q, p["man"]))} {e(fill(rnd.choice(W[k][s]), p["man"]))} <small>{p["bg"]}: {e(st)}. {lab(s)}.</small></p>' for (st, q), s in zip([(x['style'], x['past']) for x in P4 if x['n'] == i + 1], rnd.sample(list(W[k]), 3)))
    no = '' if pic else ' class="no"'; C.append(f'<article{no}>{pic}<div><h2>{name}</h2><p class="who">{p["bg"]}, {arch}{", thrall" if p["held"] else ""}</p>{rows}</div></article>')
t = open(H + '/raw/page/index.html').read()
t = re.sub(r'<main>.*</main>', lambda m: '<main>' + '\n'.join(C) + '</main>', t, flags=re.S)
t = re.sub(r'<header>.*?</header>', '<header><h1>Background stories: description, past, why they joined</h1><p>Ten people, three possible stories each. The first sentence is the picture’s own line. The past comes from the background and the archetype, and names an exact job, which the card shows too. The last sentence comes from where they joined. Names and places are samples.</p></header>', t, flags=re.S)
t = re.sub(r'(name="claude:search" content=")[^"]*', r'\1A page to read: ten drawn characters of the fantasy mercenary game Fort Misfits, each with three possible background stories beside the picture, joined from a description, a past and a reason for joining, on brown and cream paper. A writing sample.', t)
t = t.replace('</style>', 'article.no{grid-template-columns:minmax(0,1fr)}small{display:inline-block;color:var(--dim);font-size:14px}</style>')
open(O + '/index.html', 'w').write(t); print(len(C), sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) >> 10, 'KB')
