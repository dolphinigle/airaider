"""The look screen's mock -> raw/look/ (index.html, style.css, game.js, data.js, i/). nice python3 mock/pack_look.py [code]"""
import glob, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/look/'; os.makedirs(O + 'i', exist_ok=True)
for f in ('index.html', 'style.css', 'game.js'): shutil.copy('mock/look/' + f, O + f)
if 'code' in sys.argv: sys.exit()
W = json.load(open(X('0670') + 'where.json')); V = X('0715') + 'raw/page/i/'
def ico(k, n, s=120): im = Image.open(f'{X("0670")}raw/cut/{W[k]}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((s, s), Image.LANCZOS); im.save(f'{O}i/{n}.webp', quality=86)
for k, n in {'Random': 'random', 'New picture': 'new-picture', 'AI painting': 'ai-painting', 'Poses and faces': 'poses', 'Paint a tile': 'brush'}.items(): ico('Buttons / ' + k, n)
ico('Company numbers / AI credit', 'ink')
for f in ('ground.webp', 'ws-merc-legendary.webp'): shutil.copy(V + f, O + 'i/' + ('strip.webp' if f[0] == 'w' else f))
shutil.copy(X('0711') + 'raw/page/mw.woff2', O)
P = json.loads((s := open(X('0663') + 'mock/play/people.js').read())[s.index('[{'):s.rindex(']') + 1]); p = next(q for q in P if q['n'] == 'Silvan'); A = X('0663') + 'raw/play-art/' + p['pid']; size = {'old': {}, 'new': {}}
def pic(im, n): im = im.convert('RGB'); h = 1136; im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(f'{O}i/{n}.webp', quality=86)
pic(Image.open(A + '.jpg'), 'sp-old')
for i in range(4): shutil.copy(f'{A}-f{i + 1}.webp', f'{O}i/f-old-{i}.webp')
S = Image.open(A + '.webp').convert('RGBA'); z = S.width / p['z'][0]
for k, b in p['f'].items(): im = S.crop([round(v * z) for v in b]); im.save(f'{O}i/old-{k}.webp', quality=88); size['old'][k] = im.size
R = 'raw/run/'; NEW = os.path.exists(R + 'u-attack.webp')
if NEW:
    pic(Image.open(R + 'panel.png'), 'sp-new')
    for i, n in enumerate(('', '-happy', '-serious', '-shocked')): im = Image.open(f'{R}u-face{n}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.save(f'{O}i/f-new-{i}.webp', quality=88)
    for k in p['f']: im = Image.open(f"{R}u-{ {'angry': 'serious', 'surprised': 'hurt'}.get(k, k)}.webp").convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.save(f'{O}i/new-{k}.webp', quality=88); size['new'][k] = im.size
def lines(a): return {('work' if k == 'a' else 'work-b' if k == 'b' else 'walk' if k == 'carry' else k): a[k].rstrip() for k in ('idle', 'carry', 'a', 'b', 'rest', 'leisure', 'talk', 'celebrate', 'sad', 'angry', 'surprised', 'torn', 'windup', 'attack', 'other')}
old = next(x for f in glob.glob(X('0646') + 'art/wolfkin-man-merc/*.json') for x in json.load(open(f)) if x['id'] == 'wolfkin-man/roguery-4'); new = json.load(open('mock/silvan-new.json'))
same = dict(body='A massive build, black fur frosted with silver, a dark furry chest, huge pecs, very wide shoulders, a thick neck', animal='Fox', tail="A fox's thick black brush, frosted with silver", face="A noble, handsome fox's face, black fur frosted with silver, a slender grey muzzle, large pointed ears, mulberry-violet eyes, silver streaks from their corners, short sleek fur over his crown")
D = dict(size=size, old=dict(w={**same, **dict(concept='Grand salon host', personality='Gracious, scheming, unhurried and protective', marks='None', mood="A serene, closed-eyed smile that gives nothing away", clothes="A long, straight teal host's coat to the ankles with rose-gold buttons and braid, a high folded mulberry collar, wide mulberry cuffs, loose teal trousers, polished dark shoes, a rose-gold key brooch", carries='A thick mulberry guest book with a rose-gold clasp', colours='host teal, rose gold and mulberry', pose='He holds a velvet curtain open in welcome, his guest book tucked against his chest, his serene, crescent-eyed smile aimed at the viewer', place='Late in the evening, at the entrance to a candlelit salon with carved wooden screens', calm='A serene, closed-eyed smile', happy='A warm, knowing chuckle', angryF='A smile with cold eyes', shocked='Violet eyes slipping open'), **lines(old)}),
  new=dict(w={**same, **dict(concept='Masquerade thief', personality='Charming, daring, vain and never in a hurry', marks='A nick in his left ear', mood='A sly, crescent-eyed smile', clothes='A wine-red velvet waistcoat with gold buttons and a gold watch chain, a loose ivory shirt with its sleeves rolled to the elbows, a black silk neckcloth, slim black trousers, tall black boots', carries='A polished black violin case with gold corners', colours='wine red, ivory and gold', pose='Dynamic action shot: he vaults over a balcony rail with the violin case swung out behind him, his sly, crescent-eyed smile aimed at the viewer', place='A clear night, high above a harbour full of lanterns', calm='A sly, half-lidded smile', happy='An open, delighted laugh', angryF='Cold eyes over a thin smile', shocked='Violet eyes wide, ears back'), **lines(new)}),
  hex={'host teal': '#1f6f78', 'rose gold': '#d99a86', 'mulberry': '#7b2f52', 'wine red': '#7a1f2c', 'ivory': '#efe4cb', 'gold': '#d0a13a'}, pk='concept personality body animal tail face marks mood clothes carries colours pose place calm happy angryF shocked'.split(), fk='idle walk work work-b other rest leisure talk celebrate sad angry surprised torn windup attack'.split())
# v5's longest lines (531 redraws in play): how much a line can hold, filled with plain words
fill = 'a long coat of dark blue wool with silver buttons and a wide belt, a white shirt with a high collar, a red sash tied at the left hip, brown leather gloves with steel plates on the knuckles, tall boots laced to the knee, a heavy travelling cloak lined with grey fur, a round brooch shaped like a rising sun, '
L = lambda n: ((fill[0].upper() + fill[1:]) + fill * 4)[:n].rsplit(' ', 1)[0].rstrip(',')
D['long'] = {k: L(n) for k, n in dict(concept=33, personality=164, body=196, animal=22, tail=60, face=281, marks=91, mood=65, clothes=536, carries=424, pose=600, place=317, calm=109, happy=108, angryF=111, shocked=133, idle=140, walk=100, work=140, other=22, rest=140, leisure=140, talk=140, celebrate=140, sad=140, angry=140, surprised=110, torn=110, windup=140, attack=140, wish=1200).items()}; D['long']['work-b'] = L(140)
A = json.load(open('../../v5/src/engine/data/archetypes.json'))['archetypes']; sh = json.load(open('mock/arch-shown.json')); D['arch'] = sorted({(lambda s: s[0].upper() + s[1:])(sh.get(a['name'], a['name'])) for a in A if a['gender'] in ('any', 'man')}); D['bodies'] = ['Hunk', 'Muscular', 'Beefy', 'Burly', 'Chubby', 'Lean', 'Mature', 'Slender']

# ---- the whole character (2026-12-28): story, voice, a thrall. Lines: E-0684; clips: v5's voice sets; Silvan's and Tala's stories are Claude's
import base64, re
for k, n in {'Buttons / Edit': 'edit', 'Paper and events / Story': 'story', 'Menus and layers / Talk': 'talk', 'Backgrounds / Thief': 'bg-thief', 'Backgrounds / Priest': 'bg-priest'}.items(): ico(k, n)
for f, n in (('ws-thrall-uncommon', 'strip-t'), ('sk-ranged', 'sk-ranged'), ('sk-spirit', 'sk-spirit')): shutil.copy(V + f + '.webp', f'{O}i/{n}.webp')
T = json.loads((s := open(X('0663') + 'mock/play/others.js').read())[s.index('[{'):s.rindex(']') + 1]); q = next(q for q in T if q['n'].startswith('Tala')); B = X('0663') + 'raw/play-art/' + q['pid']; size['tala'] = {}
pic(Image.open(B + '.jpg'), 'sp-tala')
for i in range(4): shutil.copy(f'{B}-f{i + 1}.webp', f'{O}i/f-tala-{i}.webp')
S = Image.open(B + '.webp').convert('RGBA'); z = S.width / q['z'][0]
for k, b in q['f'].items(): im = S.crop([round(v * z) for v in b]); im.save(f'{O}i/tala-{k}.webp', quality=88); size['tala'][k] = im.size
row = lambda g, i: next(x for f in glob.glob(X('0646') + f'art/{g}/*.json') for x in json.load(open(f)) if x['id'].endswith('/' + i))
D['tala'] = dict(w={**dict(concept='River princess', personality='Serene, gracious, forgiving and dignified', body='A stately figure, a soft waist, wide hips, smooth light golden skin', animal='Cat', tail='A long, immaculately brushed cream-white tail', face='An elegant face, light golden skin, a slim nose, fine arched brows, long jade-green eyes, very long glossy black hair to her knees with a smooth loop pinned at each side, slim cream-white cat ears', marks='A small beauty spot below one eye', mood='A tranquil, faint smile under lowered lashes', clothes='Two layered floor-length robes in faded lotus pink, crossed high at the neck, the under-robe river green, a broad antique-gold sash tied flat at the back, long trailing sleeves with darned edges, worn green silk slippers, an iron manacle on each wrist, a slim iron collar', carries='A carved wooden lamp shaped as an open lotus, holding a calm pale-green flame', colours='lotus pink, river green and antique gold', pose='She kneels at the edge of dark water and sets her lamp afloat, looking up at the viewer', place='Dusk, on the steps of a flooded temple, small lights drifting on the water', calm='A faint smile, lowered lashes', happy='A soft, closed-eyed smile', angryF='Level eyes, no smile at all', shocked='Jade eyes wide, lips parted'), **lines(row('catkin-woman-thrall', 'thrall-spirit-4'))})
D['hex'].update({'lotus pink': '#d7a0aa', 'river green': '#5f8c86', 'antique gold': '#bb9a58'})
MO = dict(greet=('own', 'Greeting'), visit=('own', 'You look in'), now=('own', 'Everyday'), job=('own', 'Put to work'), quest=('own', 'Sent on'), relic=('own', 'Given a relic'), hired=('orders', 'Hired'), bed=('orders', 'Put to bed'))
def talk(slug, sex, skill):
    d = json.load(open(f'{X("0684")}final/{slug}.json')); o = {}; [o.setdefault(n, v) for q in d['own'] if q == skill or q.startswith(skill + ': Holy') for n, v in d['own'][q].get(sex, {}).items()]; r = {}
    for k, (w, t) in MO.items():
        v = next((v for n, v in o.items() if n.startswith(t)), None) if w == 'own' else next((v.get(sex) for n, v in d['lines'].items() if n.startswith('orders/' + t)), None)
        if v: r[k] = v
    return r
md = open('../../docs/design/archetypes.md').read(); TK = {}; [TK.setdefault(m[1].split(' (')[0].strip().lower(), []).append(m[2].strip()) for m in re.finditer(r'^### ([^\n]+)\n(?:(?!^### ).*\n)*?\*\*Talks:\*\* ([^\n]+)', md, re.M)]
hy = lambda n: re.sub('[^a-z0-9]+', '-', n.lower()).strip('-'); up = lambda s: s[0].upper() + s[1:]; VO = '/mnt/work/airaider/1/v5/public/audio/voice/'; b64 = lambda f: 'data:audio/ogg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
D['ar'] = {}; D['di'] = {}; snd = {}
for a in A:
    h = hy(a['name'])
    if a['gender'] in ('any', 'man') and os.path.exists(f'{X("0684")}final/{h}.json'):
        n = up(sh.get(a['name'], a['name'])); D['ar'][n] = dict(l=talk(h, 'man', 'Roguery'), t=TK.get(a['name'].lower(), [''])[0], v=h)
        if os.path.exists(f'{VO}{h}--man/base.ogg'): snd[n] = b64(f'{VO}{h}--man/base.ogg')
for f in sorted(glob.glob(X('0684') + 'final/thrall-*.json')): h = os.path.basename(f)[7:-5]; n = up(h.replace('-', ' ')); D['di'][n] = dict(l=talk('thrall-' + h, 'woman', 'Spirit'), t=TK.get(h.replace('-', ' '), [''])[-1])
D['arch'] = sorted(D['ar']); clips = 'job-1 quest-1 thanks-1 base happy angry surprised hurt attack'.split(); own = {}
for who, st in (('silvan', 'schemer--man'), ('tala', next((os.path.basename(d) for d in glob.glob(VO + '*') if re.search('seren', d) and d.endswith('--woman')), ''))):
    own[who] = {c: b64(f'{VO}{st}/{c}.ogg') for c in clips if st and os.path.exists(f'{VO}{st}/{c}.ogg')}
open(O + 'sound.js', 'w').write('window.SND=' + json.dumps(dict(own=own, base=snd)))
D['who'] = dict(
 silvan=dict(n='Silvan', kind='merc', race='Wolfkin, fox', sex='Man', arch=['Schemer'], body='Muscular', cm=195, lo=178, hi=205, persona='A schemer who looks after his own', strip='strip', art='old',
  bio="Silvan ran the best card salon on the coast. Rich guests came for the music and the tea, and went home a little lighter than they arrived. He never took much, and only from people too ashamed to say so.\n\nOne night a guest who had lost too much set fire to the curtains. Silvan got everybody out, the guests first and the cook’s cat last. He saved his guest book and nothing else.\n\nHe still writes in it every evening: who came by, who with, and what was worrying them.",
  bg=['Thief', 'Salon host', 'bg-thief'], st=['Bow', 'Long bow', 'sk-ranged'], atk='Pinning Shot', ep=[['Soft Hands', 'Won a Mythic prize from a skill check'], ['Early Guest', 'Won a Nightmare quest in his first week']], worn=0),
 tala=dict(n='Tala Sugar', kind='thrall', race='Catfolk', sex='Woman', arch=['Serene'], body='Voluptuous', cm=171, lo=150, hi=180, persona='A princess who forgives everyone', strip='strip-t', art='tala',
  bio="Tala led the prayers of her river people, and whole villages came by boat to hear her.\n\nWhen raiders burned the river temple, she walked out to meet them with her lamp lit and asked them to let the children go. They did, and took her instead. She was sold twice before she came here.\n\nShe keeps the lamp burning and prays for anyone who asks.",
  bg=['Priest', 'River princess', 'bg-priest'], st=['Holy', 'Lotus lamp', 'sk-spirit'], atk='Pale Flame', ep=[], worn=-1))
# colours: the unit table's own names with their real colour (6,767 of them): a grid to pick from, and a name typed finds its colour
import collections, colorsys
CN = collections.defaultdict(collections.Counter)
def pals(o):
    if isinstance(o, dict):
        for p in o['palette'] if isinstance(o.get('palette'), list) else []:
            if isinstance(p, list) and len(p) == 2 and re.fullmatch('#[0-9a-fA-F]{6}', p[1]): CN[p[0].lower()][p[1].lower()] += 1
        for v in o.values(): pals(v)
    elif isinstance(o, list):
        for v in o: pals(v)
for f in glob.glob(X('0564') + 'tables/**/*.json', recursive=True):
    try: pals(json.load(open(f)))
    except ValueError: pass
D['names'] = {n: c.most_common(1)[0][0] for n, c in CN.items() if re.fullmatch("[a-z' -]{3,24}", n) and ' and ' not in n}
CELL = {}; HUES = [0, 14, 28, 42, 60, 95, 145, 175, 200, 220, 262, 320]; COLS = 13; ROWS = 7
for n, h in D['names'].items():
    H, Li, Sa = colorsys.rgb_to_hls(*(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))); use = sum(CN[n].values()); col = 12 if Sa < .13 else min(range(12), key=lambda i: min(abs(H * 360 - HUES[i]), 360 - abs(H * 360 - HUES[i])))
    r = min(ROWS - 1, int((1 - Li) * ROWS * .999)); ctr = 1 - (r + .5) / ROWS; q = (len(n.split()) <= 2, use, -abs(Li - ctr))
    if (r, col) not in CELL or q > CELL[r, col][0]: CELL[r, col] = (q, n, h)
D['grid'] = [[CELL[r, c][1:] if (r, c) in CELL else None for c in range(COLS)] for r in range(ROWS)]
art = open(X('0663') + 'mock/play/deco.js').read()
for q, n in (('wolfkin-man-merc', 'silvan'), ('catkin-woman-thrall', 'tala')):
    for i in (1, 2, 3): open(f'{O}i/dc-{n}-{i}.webp', 'wb').write(base64.b64decode(re.search(rf'"dc-{q}-{i}\.webp":\s*"data:image/webp;base64,([^"]+)"', art)[1]))
D['bio'] = L(1200); D['say'] = L(200)
open(O + 'data.js', 'w').write('window.D=' + json.dumps(D, ensure_ascii=False)); print('new art' if NEW else 'NO new art yet', size['old']['idle'], size['new'].get('idle'), len(D['arch']))
