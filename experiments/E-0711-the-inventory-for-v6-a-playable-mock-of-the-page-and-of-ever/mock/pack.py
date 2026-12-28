"""The Inventory's mock -> raw/page/ (index.html, style.css, game.js, data.js, i/). nice python3 mock/pack.py [code]   'code': only the three code files.
People: E-0663's forty mercs, eight thralls, eight captives (rolled by v5's engine). Icons E-0670, relics E-0660, paper and strips E-0703, E-0708, docs/img/concept-art/merc/strips."""
import glob, json, os, random, shutil, sys; from concurrent.futures import ThreadPoolExecutor; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/page/'; os.makedirs(O + 'i', exist_ok=True); DOC = '../../docs/img/concept-art/'
for f in ('index.html', 'style.css', 'game.js'): shutil.copy('mock/play/' + f, O + f)
if 'code' in sys.argv: sys.exit()
slug = lambda s: s.lower().replace(' ', '-').replace("'", ''); W = json.load(open(X('0670') + 'where.json'))
def save(im, n, s=None, q=80):
    if os.path.exists(f'{O}i/{n}.webp'): return
    if s: im.thumbnail((s, s), Image.LANCZOS)
    im.save(f'{O}i/{n}.webp', quality=q, method=4)
def ico(k, n, s=150):
    im = Image.open(f'{X("0670")}raw/cut/{W[k]}.webp').convert('RGBA'); save(im.crop(im.getchannel('A').getbbox()), n, s)
P = []
for f in ('people.js', 'others.js'):
    s = open(X('0663') + 'mock/play/' + f).read(); P += json.loads(s[s.index('[{'):s.rindex(']') + 1])
SK = 'Mining Leadership Lore Roguery Survival Artistry Negotiation Intimidation Smithing Doctor Alchemy Melee Ranged Magic Spirit Nature Athletics Cooking Crafting Tailoring'.split() + ['Animal Handling']
I = {**{'Skills and attributes / ' + k: 'sk-' + slug(k) for k in SK}, **{'Skills and attributes / ' + k: 'at-' + a for a, k in dict(str='Strength', dex='Dexterity', int='Intelligence', cha='Charisma', con='Constitution').items()},
 **{'Prizes and items / ' + k: 'it-' + v for k, v in {'Healing Potion': 'heal', 'Raise a star': 'raise', 'Raise the best skill': 'best', 'Risky star raise': 'risky', 'Skill training': 'xp', 'Random skill training': 'xpr', 'Add a craft skill': 'craft', 'Add a fighting skill': 'fight', 'Risky new skill': 'newrisk', 'Trade attributes': 'attr', 'New attack': 'attack', 'Remove a skill': 'annul'}.items()},
 **{'Injuries / ' + k: 'in-' + a for a, k in dict(str='Arm', dex='Leg', int='Head', cha='Face', con='Chest').items()}, **{'What a unit is or does / ' + k: slug(k) for k in ('Merc', 'Thrall', 'Captive', 'Idle', 'On a quest', 'Hurt')}, 'Company numbers / Gold': 'gold', **{'Damage types / ' + k: 'dt-' + slug(k) for k in 'Physical Lightning Frost Dark Spirit Fire'.split()}}
for k, n in I.items(): ico(k, n, 170 if n.startswith('it-') else 110)
for n, c in (('it-orb', 'orb-0-0'), ('it-orx', 'orb-0-1')): im = Image.open(f'{X("0670")}raw/cut/{c}.webp').convert('RGBA'); save(im.crop(im.getchannel('A').getbbox()), n, 170)  # the two orbs, E-0670
A = X('0663') + 'mock/play/art/'
def one(p):
    for a, n, q in (('.webp', '', 72), ('-f.webp', '-f', 80)):
        s = f"{A}{p['pid']}{a}"
        if os.path.exists(f"{O}i/{p['pid']}{n}.webp"): continue
        if os.path.exists(s): Image.open(s).save(f"{O}i/{p['pid']}{n}.webp", quality=q, method=4)
        else: print('no', s)
with ThreadPoolExecutor(3) as ex: list(ex.map(one, P))
# relics: E-0660's, each with its effect's bonus and up to two more; for a reroll the new thing is another of them
R = json.load(open(X('0660') + 'table.json')); EF = dict(R['effects']); AT = {'strength': 'str', 'dexterity': 'dex', 'intelligence': 'int', 'charisma': 'cha', 'constitution': 'con'}; ok = {slug(k) for k in SK} | set(AT); r = random.Random(711); L = [x for x in R['rows'] if x[0] in ok]; r.shuffle(L); RL = []; used = set(); want = [2] * 14 + [3] * 14 + [4] * 9 + [5] * 5
for s in want:
    x = next(x for x in L if x[1] == s and (x[0], s) not in used); used.add((x[0], s)); n = f'rl-{len(RL)}'; im = Image.open(f'/mnt/work/airaider/assets/v6/relics/{x[0]}-{x[1]}-{x[2]}.webp').convert('RGBA'); save(im, n, 260, 74)
    m = [[x[0], s]]; 
    for e in r.sample(sorted(ok - {x[0]}), r.choice([0, 1, 1, 2])): m.append([e, max(1, s - r.choice([0, 1, 1]))])
    RL.append(dict(i=n, n=x[4], ty=x[3], s=s, m=m))
r.shuffle(RL)
for k in glob.glob(DOC + 'merc/strips/*-*.webp'):
    b = os.path.basename(k)[:-5]
    if not b.startswith('strip'): im = Image.open(k).convert('RGBA'); im.resize((44, round(im.height * 44 / im.width)), Image.LANCZOS).save(f'{O}i/ws-{b}.webp', quality=82)
im = Image.open(DOC + 'dialog-strips/hands.webp'); im.crop((112, 0, 224, im.height)).save(O + 'i/strip-gold.webp', quality=85)
for f in ('bar', 'ground', 'items'): shutil.copy(X('0708') + f'raw/page/i/{f}.webp', O + 'i/')
shutil.copy(X('0703') + 'raw/page/mw.woff2', O)
keep = 'n pid lv at sk inj atk f z kind race gender'.split(); U = [{k: p[k] for k in keep if k in p} for p in P]
for u in U: u['r'] = max(k[1] for k in u['sk'])
T = json.load(open('mock/tiers.json')); open(O + 'data.js', 'w').write('window.D=' + json.dumps(dict(U=U, R=RL, EF={k: EF[k] for k in ok}, SK=SK, T=T), ensure_ascii=False)); print(len(U), 'people', len(os.listdir(O + 'i')), 'pictures', sum(os.path.getsize(f) for f in glob.glob(O + 'i/*')) >> 20, 'MB')
