"""Pictures of the inside-building screens -> mock/play/{art.js, art-<building>.js, frame.css} (git-ignored). The frame, its cards, top bar and glow are E-0675's; rooms: E-0648; icons: E-0670; the people of the good's card: E-0667. python3 mock/assets.py [frame] [tavern] [dormitory] [halls] [warehouse broker prison museum torture pit training warroom gate] [messhall bathhouse laundry infirmary commonroom thrallmess discipline captiveyard]: only those (all, without a name)"""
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
    for g_ in 'clay hides planks furniture rugs velvet luxury-furniture hardwood'.split(): icon('g-' + g_, 'Goods / ' + g_.replace('-', ' ').capitalize(), 96) # what the upgrades take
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
# the other buildings (hall.html): what they share, then each its room, strip, woodcut and own things. Rooms: tier I of each is accepted (point 2603), the Prison I to IV; the Torture Room's others are E-0648's older set; where a tier has no room its first stands in
SK = 'smithing mining athletics lore cooking leadership melee ranged tailoring negotiation intimidation nature spirit'.split(); G_ = lambda n: 'Goods / ' + n.replace('-', ' ').capitalize()
PPL = dict(ilyra=('elf-woman/bow', dict(ranged=10, nature=4), 3), gurda=('orc-woman/cooking', dict(cooking=6, leadership=3), 2), vashti=('dragonkin-woman/intimidation', dict(intimidation=8, melee=7), 3), lyssi=('catkin-woman/holy', dict(spirit=7), 2))
for k, (p, l, r) in PPL.items(): U[k] = dict(pic=p, n=k.title(), lv=l, r=r)
for k, l in dict(oda=dict(athletics=10), grisa=dict(intimidation=10, melee=9), brannoc=dict(smithing=13, tailoring=7), ama=dict(nature=9, mining=3, leadership=8), wren=dict(nature=6, ranged=5), garrow=dict(nature=7, athletics=5), sefa=dict(negotiation=6, cooking=3), holt=dict(smithing=9, athletics=4), jaro=dict(cooking=5), ulf=dict(intimidation=7, mining=2)).items(): U[k]['lv'] = l
if want('halls'):
    for k, n in dict(prestige='Company numbers / Prestige', effect='Company numbers / Effectiveness', spoil='Company numbers / Spoilage', goods='Menus and layers / Goods', goldloss='Company numbers / Gold lost', open='Buttons / Open a box', boxes='Menus and layers / Lootboxes', obey='Company numbers / Obedience', held='Company numbers / Captives held', asked='What a unit is or does / Wanted by a side quest', weeks='Time / Weeks left', endweek='Time / End week', first='Buttons / Train first', sell='Buttons / Train then sell', hold='Buttons / Keep, no training', thrall='What a unit is or does / Thrall', merc='What a unit is or does / Merc', trained='What a unit is or does / Trained captive', cell='Buildings / Prison', relics='Backgrounds / Mercenary', control='Company numbers / Control', defy='Company numbers / Defiance', terror='Company numbers / Terror', teach='What a unit is or does / Teaching', quests='Menus and layers / Quests', diff='Quest and route / Difficulty', target='Upgrades of their own / Reward targeting', drop='Upgrades of their own / Do not drop', medium='Upgrades of their own / Medium quests', hard='Upgrades of their own / Hard quests', night='Upgrades of their own / Nightmare quests', strong='Upgrades of their own / Strong lean', super='Upgrades of their own / Super lean', sup3='Upgrades of their own / Fine supplies', sup4='Upgrades of their own / Lavish supplies', locks='Upgrades of their own / Iron Locks', vault='Upgrades of their own / Guild Vaults', squad='What a unit is or does / In the squad').items(): icon(k, n)
    for k, n in dict(gold='Company numbers / Gold', recruit='Prizes and items / Recruit', captive='Prizes and items / Captive', goods='Prizes and items / Goods as a prize').items(): icon('k-' + k, n)
    rel_ = lambda k, r: put(k, Image.open(f'../../v6/relics/{r}.webp').convert('RGBA').resize((144, 144), Image.LANCZOS), 88)
    rel_('k-relic', 'charisma-5-1'); rel_('relics', 'strength-4-1'); rel_('bench', 'hp-3-2')
    icon('b-yard', 'Buildings / Pillory Hall'); icon('b-post', 'Buildings / Watchtower')
    for k in SK: icon('s-' + k, 'Skills and attributes / ' + k.capitalize())
    for k in U: put('f-' + k, Image.open(f"../../v5/public/img/units/{U[k]['pic']}-face.webp").convert('RGBA').resize((200, 200), Image.LANCZOS), 88)
    out('art-halls.js', ';window.UN=' + json.dumps({k: dict(n=x['n'], r=x['r'], th=int('/thrall' in x['pic']), rg=x['pic'].split('/')[0], lv=x['lv']) for k, x in U.items()}) + ';window.TERROR=' + json.dumps(M['terror']) + ";window.DEFY=[0,1,1.52,2.05,2.6,3.18,3.85,4.63,5.52,6.54,7.7,9,10.42,11.96,13.71,15.77];window.PRICE={1:5,2:50,3:300,4:2000,5:15000};window.MIX=[[1,[1,1,1,1]],[2,[1,1,1,2]],[2,[1,1,2,2]],[3,[1,1,2,3]],[3,[1,2,2,3]],[4,[1,2,2,3,4]],[4,[1,2,3,3,4]]];window.KIND=[['gold','Gold'],['recruit','Recruits'],['captive','Captives'],['relic','Relics'],['goods','Goods']];\n") # v5's own numbers: Terror a level, Defiance a level, a captive's price by star (point 1830), the War Room's mixes (point 1839)
def hall(b, rooms, strip, cut, inks, goods='', crew='', relics='', islands=1):
    if not want(b): return
    for t, r in rooms.items(): put(f'room{t}', Image.open(T + r).convert('RGB').resize((1920, 1080), Image.LANCZOS), 88)
    if islands and len(rooms) > 1:
        for t, r in rooms.items():
            im = Image.open(T + r).convert('RGB'); h = im.height; w = round(h * 1.12); im = im.crop(((im.width - w) // 2, 0, (im.width + w) // 2, h)).resize((540, 482), Image.LANCZOS).convert('RGBA'); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((3, 3, 536, 478), 26, fill=255); im.putalpha(m); ImageDraw.Draw(im).rounded_rectangle((3, 3, 536, 478), 26, outline=(58, 42, 28, 255), width=7); put(f'w-c{t}', im, 84)
    band(strip); woodcut(put, X('0669') + f'raw/pics/dr-w-{cut}.png', inks)
    for g_ in goods.split(): icon('g-' + g_, G_(g_), 144)
    for c in crew.split(): face(c)
    for r in relics.split(): put('x-' + r, Image.open(f'../../v6/relics/{r}.webp').convert('RGBA').resize((144, 144), Image.LANCZOS), 88)
    if b == 'warehouse':
        for k in ('4-1', '2-2', '1-3'): im = Image.open(f'../../docs/img/concept-art/lootbox/boxes/box-{k}-closed.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((460, 430), Image.LANCZOS); put('box-' + k, im, 90)
    if b == 'market': # every good of v5, the buildings that make them, the stall's marks, the hanging board (E-0673)
        for g_ in re.findall(r"[a-z-]+", re.search(r'const FAM=`([^`]*)`', open('mock/play/market.html').read())[1]): icon('g-' + g_, G_(g_), 128)
        for n_ in ('Farm', 'Pasture', "Hunter's Lodge", 'Work Yard', 'Mine', 'Workshop', 'Tailor', 'Smithy', 'Alchemy Lab', 'Apothecary', 'Kitchen', 'Brewery', 'Shrine', 'Mage Tower', 'Scriptorium', 'Atelier', 'Market', 'Warehouse'): icon('b-' + n_, 'Buildings / ' + n_)
        for k, n_ in dict(short='States of things and buildings / Short of a good', none='States of things and buildings / Out of stock', closed='States of things and buildings / Closed', wk='Time / Weeks left', winter='Time / Winter', wstall='Upgrades of their own / Winter Stall', buy='Buttons / Buy', stall='Menus and layers / Market menu', goods='Menus and layers / Goods').items(): icon(k, n_)
        put('board', Image.open(X('0673') + 'raw/look/sign-ew.png').convert('RGBA'), 94)
    if b == 'gate':
        for t in range(1, 7): im = Image.open(f'../../docs/img/concept-art/opening/foyer-T{t}.jpg').convert('RGB'); im.thumbnail((640, 640), Image.LANCZOS); put(f'gate{t}', im, 88)
    if b == 'prison':
        V = '../../v5/public/img/units/'; RC = 'northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split(); H_ = 'livia holt dorn torvi sylas rakh jaro imara ursa'.split(); need = {U[k]['pic'].split('/')[0] for k in H_}
        for n, s in enumerate('abc'):
            im = Image.open(X('0642') + f'raw/pics/r14-cell-{s}.png').convert('RGB'); w, h = im.width / 3, im.height / 2
            for i in range(6):
                x, y = i % 3 * w, i // 3 * h; k = f"{RC[n * 3 + i // 2]}-{('man', 'woman')[i % 2]}"
                if k in need: put('c-' + k, im.crop((round(x + 10), round(y + 10), round(x + w - 10), round(y + h - 10))).resize((264, 402), Image.LANCZOS), 86)
        for k in H_: im = Image.open(V + U[k]['pic'] + '-leisure.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((400, 400), Image.LANCZOS); put('l-' + k, im, 88)
    out(f'art-{b}.js')
C_ = 'concepts/t/'; brown, red, green = ((122, 74, 30), (150, 98, 26), (104, 58, 30)), ((110, 40, 30), (122, 74, 30), (70, 50, 40)), ((74, 98, 44), (150, 98, 26), (104, 58, 30)); HJ = open('mock/play/halls.js').read(); rl = lambda b: ' '.join(sorted(set(re.findall(r"'([a-z-]+-\d-\d)'", HJ[HJ.index('\n' + b + ':'):].split('\n\n')[0].split('\nups:')[0]))))
hall('warehouse', {1: C_ + 'warehouse.webp'}, 'warehouse', 'store', brown, 'grain meat vegetables bread fruit beer fish cheese milk wood stone planks hides flax iron-tools rope leather chains herbs', relics=rl('warehouse'))
hall('broker', {1: C_ + 'obedience-classroom.webp'}, 'broker', 'captives', brown, 'chains cages opium', 'grisa ulf')
hall('prison', {1: C_ + 'prison.webp', 2: C_ + 'stone-prison.webp', 3: C_ + 'iron-prison.webp', 4: C_ + 'dungeon.webp'}, 'prison', 'captives', brown, relics=rl('prison'))
hall('museum', {1: C_ + 'exhibit-room.webp'}, 'museum', 'prestige', green, 'art runestones fine-art', 'kell', rl('museum'))
hall('torture', {1: C_ + 'torture-room.webp', **{t: f'six/torture-T{t}-empty.jpg' for t in range(2, 7)}}, 'torture', 'control', red, 'leather acid lightning-essence', 'grisa ulf')
hall('pit', {1: C_ + 'thrall-exercise-yard.webp'}, 'trainingpit', 'skill', brown, 'rope armaments fine-armaments')
hall('training', {1: C_ + 'training-hall.webp'}, 'training', 'skill', green, 'practice-weapons books armour')
hall('warroom', {1: C_ + 'map-room.webp'}, 'warroom', 'quest', green, crew='hesk ilyra grisa lyssi')
hall('market', {1: C_ + 'market.webp'}, 'market', 'store', brown)
hall('gate', {1: C_ + 'gate.webp'}, 'gate', 'prestige', green, 'bricks iron steel glassware machinery hardwood')
# the other need buildings (inside.html): their goods' keys out of buildings.js; the people of the good's card: the company, or the thralls
BJ = open('mock/play/buildings.js').read(); CO = 'grisa garrow ilen hesk brannoc sefa corvin kell rurik oda ama wren pavo dagny zorai kesh liss yuna tilda ulf marek nahir ilyra gurda vashti lyssi'.split(); TH_ = 'livia holt dorn torvi sylas rakh jaro imara ursa'.split()
U |= {k: dict(pic=p, n=k.title()) for k, p in dict(youtab='southerner-woman/alchemy', dagan='wolfkin-man/survival', anselm='westerner-man/doctor', sora='easterner-woman/artistry').items()}
def need(b, rooms, skill='', who='', cut='mood'):
    if not want(b): return
    for t, r in rooms.items(): put(f'room{t}', Image.open(T + 'concepts/t/' + r + '.webp').convert('RGB').resize((1920, 1080), Image.LANCZOS), 88)
    j = BJ[BJ.index('\n' + b + ':need('):].split('\n')[1]
    for k in dict.fromkeys(re.findall(r'([a-z-]+):[A-Z]', j)): icon('g-' + k, G_({'fragrance': 'fragrance'}.get(k, k)), 210)
    band(b); woodcut(put, X('0669') + f'raw/pics/dr-w-{cut}.png', ((122, 74, 30), (150, 98, 26), (104, 58, 30)))
    if b == 'infirmary':
        icon('fee', 'Company numbers / Healing fee'); icon('ward', 'What a unit is or does / In a sickbed'); icon('bed1', "States of things and buildings / Patient's place")
        for k in 'arm leg head face chest'.split(): icon('j-' + k, 'Injuries / ' + k.capitalize())
        for k in 'pavo nahir rurik zorai'.split(): face(k)
    if skill: icon('skill', 'Skills and attributes / ' + skill); face(who)
    else: icon('terror', 'Company numbers / Terror')
    P = CO if skill else TH_
    for k in P: put('f-' + k, Image.open(f"../../v5/public/img/units/{U[k]['pic']}-face.webp").convert('RGBA').resize((130, 130), Image.LANCZOS), 88)
    out(f'art-{b}.js', ';window.PEOPLE=' + json.dumps([[k, U[k]['n']] for k in P]) + ';\n')
need('messhall', {1: 'mess-hall'}, 'Cooking', 'gurda'); need('bathhouse', {1: 'wash-house', 3: 'tiled-wash-house'}, 'Alchemy', 'youtab'); need('laundry', {1: 'laundry'}, 'Survival', 'dagan'); need('infirmary', {1: 'infirmary'}, 'Doctor', 'anselm'); need('commonroom', {1: 'common-room'}, 'Artistry', 'sora')
need('thrallmess', {1: 'thrall-mess'}, cut='captives'); need('discipline', {1: 'discipline-yard'}, cut='control'); need('captiveyard', {1: 'captive-yard', 3: 'comfortable-captive-yard'}, cut='captives')
if want('mats'): # every material an upgrade takes, small: art-mats.js, for this page, the farm's and the Embassy's
    for g_ in json.load(open('mock/costs-goods.json')): icon(g_, G_(g_), 88)
    open('mock/play/art-mats.js', 'w').write('window.MATS=' + json.dumps(ART) + ';\n'); print('art-mats.js', len(ART)); ART.clear()
    for d in ('0675', '0673'):
        for f_ in ('ups.js', 'costs.js', 'art-mats.js'): shutil.copy('mock/play/' + f_, X(d) + 'mock/play/')
