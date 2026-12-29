"""The Achievement page's mock: python3 mock/build.py -> raw/out/ (index.html, i/, s/ small and l/ large event pictures). Names and deeds are read from docs/design/epithets.md, the look and fort from E-0701, icons from E-0670, pictures from E-0553 (all read only)."""
import glob, json, os, re, shutil
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/out/'
for d in 'isl': os.makedirs(O + d, exist_ok=True)
G = X('0701'); [shutil.copy(f'{G}raw/page/i/{k}.webp', O + 'i') for k in ('ground', 'fort-old', 'points', 'goals', 'lock')]; shutil.copy(G + 'raw/page/mw.woff2', O)
W = json.load(open(X('0670') + 'where.json')); EP = X('0553') + 'raw/epithets2/page/e/'
S, P, M, U, Q = 'Skills and attributes / ', 'Personality and mood / ', 'Menus and layers / ', 'What a unit is or does / ', 'Quest and route / '
B, I, A, J = 'Backgrounds / ', 'Prizes and items / ', 'Battle items / ', 'Injuries / '
def icon(n):
    f = O + 'i/' + W[n] + '.webp'
    if not os.path.exists(f): Image.open(f"{X('0670')}raw/cut/{W[n]}.webp").convert('RGBA').resize((192, 192), Image.LANCZOS).save(f, quality=88)
    return W[n]
QUEST = {'the Whole Army': Q+'Boss', 'By a Hair': U+'Hurt', 'Thunderclap': 'Abilities / Heavy Attack', 'Frying Pan': S+'Cooking', 'Last Word': A+'Venom coating', 'One Good Arm': J+'Arm', 'First Day': I+'Recruit', 'the Brains': S+'Lore', 'Against the Odds': Q+'Difficulty', 'Lucky Boot': Q+'Hoard', 'Butterfingers': Q+'Quest failed', 'Forgot the Bag': M+'Items', 'Started Badly': Q+'Fight', 'Same Leg Again': J+'Leg', 'Patchwork': Q+'Wounds', 'the Hard Way': A+'Shrapnel Bomb'}
SKILL = {'Late Bloomer': I+'Raise a star', 'the Genius': I+'Raise the best skill', 'Never Good at It': U+'Studying', 'Jack of All Trades': I+'Skill training', 'Nothing Left to Learn': U+'Teaching', 'the Wrong Talent': I+'Risky new skill', 'Too Much Talent': I+'Risky star raise'}
LIFE = {'Twenty Years': M+'Memories', 'Made for Them': M+'Relics', 'the Rental': U+'On loan', 'For Rent': P+'Proud', 'Count to Ten': P+'Wrathful', 'Could Have Run': U+'Thrall'}
NATURE = {'Nowhere to Run': 'Craven', 'the Big Speech': 'Quiet', 'Had a Thought': S+'Intelligence', 'Wouldn’t Hurt a Fly': 'Kind', 'Not the Face': J+'Face', 'the Show-Off': 'Humble', 'Never Sat Down': 'Lazy', 'All Theory': 'Brave', 'Raised Their Voice': 'Calm', 'Just One More': 'Temperate', 'Steady Hands': 'Reckless', 'Even the Dog Likes Them': 'Cruel', 'Only Looked at the Monster': 'Lustful', 'Trusted the Science': 'Zealous', 'Sang From the Heart': 'Cynical', 'Picked the Lock': 'Honest', 'Follow Me, I’m Honest': 'Deceitful', 'Took a Step Back': 'Stubborn'}
SK = 'Alchemy|Animal Handling|Artistry|Athletics|Cooking|Crafting|Doctor|Intimidation|Leadership|Lore|Mining|Nature|Negotiation|Roguery|Smithing|Survival|Tailoring|Melee|Ranged|Magic|Spirit'.split('|')
rows = [[c.strip() for c in l.strip('| \n').split(' | ')] for l in open('../../docs/design/epithets.md') if l.startswith('| ') and l.count(' | ') == 3]
rows = [r for r in rows if r[3] in ('once', 'several')]; assert len(rows) == 86, len(rows)
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower().replace('’', '')).strip('-'); have = sorted(os.listdir(EP)); out = []; used = set()
def add(g, name, deed, ic, key=None):
    k = slug(key or name); c = [f for f in have if re.fullmatch(rf'ep-{re.escape(k)}-(merc|thrall)-\d\.jpg', f)]; assert c, k
    f = c[len(out) % len(c)]; assert f not in used; used.add(f); im = Image.open(EP + f).convert('RGB'); n = f'{len(out):03}'
    for d, w, q in (('s', 390, 82), ('l', 1080, 82)):
        if not os.path.exists(f'{O}{d}/{n}.webp'): t = im.copy(); t.thumbnail((w, w)); t.save(f'{O}{d}/{n}.webp', quality=q)
    out.append([g, name[0].upper() + name[1:], deed, icon(ic), 't' if 'thrall' in f else 'm'])
D = {r[0]: r for r in rows}
for n in QUEST: add(0, n, D[n][1], QUEST[n])
for s in SK: add(1, 'Master of ' + s, 'Reached level 21 in ' + s, S + s, s)
for n in SKILL: add(1, n, D[n][1], SKILL[n])
for n, p in NATURE.items(): add(2, n, D[n][1], p if ' / ' in p else P + p)
for r in rows:
    m = re.match(r'(.+?) against ', r[2])
    if m and r[1].find('Nightmare boss of the') > 0: add(3, r[0], re.sub(r', .*', '', r[1]), B + {'Freed Thrall': 'Freed thrall'}.get(m[1], m[1]))
for n in LIFE: r = D['(their core epithet)' if n == 'Twenty Years' else n]; add(4, n, r[1], LIFE[n], 'diligent' if n == 'Twenty Years' else None)
K = [[g, sum(a[0] == i for a in out)] for i, g in enumerate(['Quests', 'Skills', 'Against their nature', 'Backgrounds', 'Life at the fort'])]; print(len(out), K); assert len(out) == 106
heads = [icon(n) for n in (M+'Quests', U+'Studying', P+'Stubborn', B+'Knight', M+'Memories')]
open(O + 'data.js', 'w').write('const KIND=%s,\nA=%s;\n' % (json.dumps([[k[0], h] for k, h in zip(K, heads)]), json.dumps(out, ensure_ascii=False).replace('], [', '],\n[')))
for f in ('index.html', 'style.css', 'game.js'): shutil.copy('mock/' + f, O)
print(max((len(a[2]), a[1], a[2]) for a in out), sum(os.path.getsize(f) for f in glob.glob(O + '**', recursive=True) if os.path.isfile(f)) >> 20, 'MB')
