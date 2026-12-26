"""Pictures of the inside-building screens -> mock/play/{art.js, art-<building>.js, frame.css} (git-ignored). The frame, its cards, top bar and glow are E-0675's; rooms: E-0648; icons: E-0670; the people of the good's card: E-0667. python3 mock/assets.py [frame] [tavern] [dormitory]: only those (all, without a name)"""
import base64, glob, io, json, os, re, shutil, sys, numpy as np
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; sys.path.insert(0, X('0675') + 'mock'); IC = X('0670'); W = json.load(open(IC + 'where.json')); ART = {}; want = lambda n: len(sys.argv) < 2 or n in sys.argv[1:]
from parts import cards, strips, woodcut, tiers, clean; from bar import bar
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=144, rim=''): put(k, Image.open(f'{IC}raw/cut/{W[name]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
def out(f, js=''): open('mock/play/' + f, 'w').write('Object.assign(window.ART??={},' + json.dumps(ART) + ')' + (js or ';\n')); print(f, len(ART), 'pictures', os.path.getsize('mock/play/' + f) // 1024, 'KB'); ART.clear()
# the frame, the same for every building
if want('frame'):
    cards(put, IC + 'raw/paper/')
    for k, n in dict(work='Company numbers / Work', away='What a unit is or does / On a quest', ups='Parts of the build menu and tabs / Upgrades', gold='Company numbers / Gold', blue='Prizes and items / Blueprint', morale='Company numbers / Morale', step='Buttons / Build here', place="States of things and buildings / Worker's place", lock='States of things and buildings / Locked', off='States of things and buildings / Switched off', all='Buttons / Everyone', new='Buttons / New recruits too', none='States of things and buildings / Out of stock').items(): icon(k, n)
    g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', open(X('0669') + 'mock/play/paper-ground.css').read())[1]))).convert('RGB'); put('page', g.crop((1150, 0, 1920, 1080)), 92); clean(put, g, 'sheet', 1156, 234, 0, 846)
    BARJS = bar(put, icon); put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84); out('art.js', BARJS)
    s = open(X('0675') + 'mock/play/farm.html').read(); open('mock/play/frame.css', 'w').write(s[s.index('<style>') + 7:s.index('</style>')])
    open('mock/play/glow.js', 'w').write(re.sub(r'^/\*.*?\*/\n', '', open(X('0675') + 'mock/glow.js').read())); shutil.copy(X('0667') + 'mock/play/spectral.woff2', 'mock/play/')
U = json.load(open(X('0642') + 'mock/units.json')); M = json.loads(re.search(r'\{.*\}', open(X('0667') + 'mock/play/data.js').read(), re.S)[0])
def face(u): put('u-' + u, Image.open(f"../../v5/public/img/units/{U[u]['pic']}-face.webp").convert('RGBA').resize((420, 420), Image.LANCZOS), 90)
def band(b): # the building's carved strip
    for t in range(1, 7): ART[f'strip-t{t}'] = 'data:image/webp;base64,' + base64.b64encode(open(f'raw/strips/{b}-t{t}.webp', 'rb').read()).decode() # strips.py, cut.py
def grand(b, rooms): # the six grand tier pictures (tiers.py's islands), or until they are drawn the six rooms themselves
    f = f'raw/pics/tu-{b}.png'
    if os.path.exists(f): return tiers(put, f, 'w-c')
    for t, r in enumerate(rooms, 1):
        im = Image.open(r).convert('RGB'); h = im.height; w = round(h * 1.12); im = im.crop(((im.width - w) // 2, 0, (im.width + w) // 2, h)).resize((540, 482), Image.LANCZOS).convert('RGBA'); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((3, 3, 536, 478), 26, fill=255); im.putalpha(m); ImageDraw.Draw(im).rounded_rectangle((3, 3, 536, 478), 26, outline=(58, 42, 28, 255), width=7); put(f'w-c{t}', im, 86)
T = X('0648') + 'raw/'
# the Tavern
if want('tavern'):
    R = [T + f'concepts/t/{n}.webp' for n in ('taproom', 'cozy-taproom', 'minstrels-taproom', 'tavern')] + [T + f'six/tavern-T{t}-empty.jpg' for t in (5, 6)] # I to IV the accepted ones (point 2603); V and VI are not drawn again yet
    for t, r in enumerate(R, 1): put(f'room{t}', Image.open(r).convert('RGB').resize((1920, 1080), Image.LANCZOS), 90)
    for g_, n in {'water': 'Water', 'milk': 'Milk', 'juice': 'Juice', 'grog': 'Grog', 'beer': 'Beer', 'wine': 'Wine', 'mead': 'Mead', 'liqueur': 'Liqueur', 'mulled-wine': 'Mulled wine', 'iced-drinks': 'Frost essence'}.items(): icon('g-' + g_, 'Goods / ' + n, 210)
    icon('skill', 'Skills and attributes / Negotiation'); face('corvin'); band('tavern'); grand('tavern', R)
    woodcut(put, X('0669') + 'raw/pics/dr-w-mood.png', ((122, 74, 30), (150, 98, 26), (104, 58, 30)))
    P = [p for p in M['people'] if p['k'] == 'merc'][:26]; A = X('0667') + 'mock/play/art.js'; a = json.loads(re.search(r'\{.*\}', open(A).read(), re.S)[0])
    for p in P: ART['f-' + p['id']] = a['f-' + p['id']]
    out('art-tavern.js', ';window.PEOPLE=' + json.dumps([[p['id'], p['n']] for p in P]) + ';\n')
# the Dormitory: I to IV E-0648's accepted rooms, V and VI not drawn yet; each merc stands (v5's leisure picture) in their people's own room (E-0642 round 15, point 2204)
if want('dormitory'):
    R = [T + f'concepts/t/{n}.webp' for n in ('dormitory', 'warm-dormitory', 'officers-dormitory', 'knights-quarters')]
    for t, r in enumerate(R, 1): put(f'room{t}', Image.open(r).convert('RGB').resize((1920, 1080), Image.LANCZOS), 90)
    for g_, n in {'hides': 'Hides', 'planks': 'Planks', 'furniture': 'Furniture', 'cushions': 'Cushions', 'velvet': 'Velvet', 'luxury-furniture': 'Luxury furniture', 'armour': 'Armour'}.items(): icon('g-' + g_, 'Goods / ' + n, 210)
    for t, n in enumerate(('Own comforts', 'Fine own comforts', 'Lavish own comforts'), 2): icon(f'g-own{t}', 'Upgrades of their own / ' + n, 210)
    icon('comforts', 'Parts of the build menu and tabs / Comforts'); icon('rooms', 'Parts of the build menu and tabs / Rooms'); icon('beds', 'Company numbers / Beds', 210); icon('skill', 'Skills and attributes / Athletics'); face('oda'); band('dormitory'); grand('dormitory', R)
    woodcut(put, X('0669') + 'raw/pics/dr-w-mood.png', ((122, 74, 30), (150, 98, 26), (104, 58, 30)))
    U |= {k: dict(pic=p, n=k.title(), lv={'x': l}) for k, p, l in (('ilyra', 'elf-woman/bow', 10), ('gurda', 'orc-woman/cooking', 6), ('vashti', 'dragonkin-woman/intimidation', 8), ('lyssi', 'catkin-woman/holy', 7))} # four of the Morale screen's people, so the company is the Tavern's 26
    O = 'grisa garrow ilen hesk brannoc sefa corvin kell rurik oda ama wren pavo dagny zorai kesh liss yuna tilda ulf marek nahir ilyra gurda vashti lyssi'.split(); I = X('0642') + 'raw/pics/r14-room-'; RC = 'northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split(); V = '../../v5/public/img/units/'
    for n, s in enumerate('abc'):
        im = Image.open(I + s + '.png').convert('RGB'); w, h = im.width / 3, im.height / 2
        for i in range(6): x, y = i % 3 * w, i // 3 * h; put(f"r-{RC[n * 3 + i // 2]}-{('man', 'woman')[i % 2]}", im.crop((round(x + 10), round(y + 10), round(x + w - 10), round(y + h - 10))).resize((264, 402), Image.LANCZOS), 86)
    Q = {2: 'rugs wool linen pottery woodenware flowers fruit parchment ink games charms art hats boots practice-weapons leather pipeweed mead bones'.split(), 3: 'books figurines glassware armaments cloak gloves buckles incense soap wine moonshine holy-water honey iron-tools dye'.split(), 4: 'fine-art jewelry gems fine-clothes fine-boots fragrance lotions liqueur tea sweets beasts steel-tools tomes silk'.split()} # the pools of v5's ledger
    HAS = 'rugs wool linen woodenware flowers fruit boots leather hats mead parchment books cloak gloves soap wine honey iron-tools jewelry fine-clothes tea sweets silk'.split() # in stock in the picture
    REL = dict(grisa='intimidation-4-1', ilen='nature-4-2', hesk='smithing-5-1', kell='mining-3-1', yuna='negotiation-4-1', ilyra='ranged-4-1', corvin='negotiation-3-2', marek='intimidation-3-2') # v6's relics (E-0660)
    for r in REL.values(): put('x-' + r, Image.open(f'../../v6/relics/{r}.webp').convert('RGBA').resize((96, 96), Image.LANCZOS), 88)
    for g_ in {g_ for q in Q.values() for g_ in q}: icon('w-' + g_, 'Goods / ' + g_.replace('-', ' ').capitalize(), 72)
    MO = dict(zip(O, (1.12, .84, .95, .9, 1.05, .8, 1.0, 1.1, .7, .86, .93, 1.02, .6, .88, .96, .78, .66, 1.08, .9, .82, .97, .91, .85, .74, 1.04, .89))); L = []
    for i, k in enumerate(O):
        im = Image.open(V + U[k]['pic'] + '-leisure.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((400, 400), Image.LANCZOS); put('l-' + k, im, 88); put('f-' + k, Image.open(V + U[k]['pic'] + '-face.webp').convert('RGBA').resize((130, 130), Image.LANCZOS), 88)
        lv = max(U[k]['lv'].values()); need = M['morale'][lv + 1]; L.append([k, U[k]['n'], U[k]['pic'].split('/')[0], lv, round(need * MO[k]), need, REL.get(k)])
    out('art-dormitory.js', ';window.PEOPLE=' + json.dumps(L) + ';window.WISH=' + json.dumps({k: [Q[t][(i * 7 + t) % len(Q[t])] for t in (2, 3, 4)] for i, k in enumerate(O)}) + ';window.IN=new Set(' + json.dumps(HAS) + ');\n')
