"""The Roster's mock -> raw/page/ (index.html, style.css, game.js, data.js, i/). nice python3 mock/pack.py [code]   'code': only the code.
People: E-0663's forty mercs and eight thralls (rolled by v5's engine), faces and icons from E-0711's page and E-0670."""
import webp_open   # a finished picture may be WebP only
import glob, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/page/'
if 'code' not in sys.argv: shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'i')
for f in ('index.html', 'style.css', 'game.js', 'paint.js'): shutil.copy('mock/play/' + f, O + f)
if 'code' in sys.argv: sys.exit()
W = json.load(open(X('0670') + 'where.json')); V = X('0711') + 'raw/page/i/'; slug = lambda s: s.lower().replace(' ', '-').replace("'", '').replace(',', '')
def ico(k, n, s=88): im = Image.open(f'{X("0670")}raw/cut/{W[k]}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((s, s), Image.LANCZOS); im.save(f'{O}i/{n}.webp', quality=84)
P = []
for f in ('people.js', 'others.js'):
    s = open(X('0663') + 'mock/play/' + f).read(); P += json.loads(s[s.index('[{'):s.rindex(']') + 1])
P = [p for p in P if p.get('kind') != 'captive']
# v5's split (skillSplit, attrTenths): a skill's trained level + what its attribute, INT and the relic add; an attribute as born (its race in it) + traits, relic, injuries
c = open('../../v5/src/engine/data/content.ts').read(); TA = {(a or b): {k: int(v) / 10 for k, v in re.findall(r'(\w+): (-?\d+)', x)} for a, b, x in re.findall(r"(?:'([^']+)'|(\w+)): \{ ([A-Z]{3}: -?\d+[^}]*)\}", c[c.index('TRAIT_ATTRS:'):c.index('BODY_AXES')])}; SA = {(a or b): v for a, b, v in re.findall(r"(?:'([^']+)'|(\w+)): '([A-Z]{3})'", c[c.index('SKILL_ATTR:'):c.index('};', c.index('SKILL_ATTR:'))])}; AN = ['STR', 'DEX', 'INT', 'CHA', 'CON']
def split(p):
    m = (p.get('rel') or {}).get('m') or []; ad = {n: float(v) for t, n, v in m if t == 'attr'}; sr = {n: float(v) for t, n, v in m if t == 'skill'}; at, full = [], {}
    for a, v in zip(AN, p['at']): born = v - sum(TA.get(t[1], {}).get(a, 0) for t in p['traits']); h = 2 * sum(j[1] for j in p.get('inj') or [] if j[2] == a); w = (max(min(v, 5), v - h) if h else v) + ad.get(a, 0); full[a] = w; at.append([round(born), round(w) - round(born)])
    sk = []
    for z in p['sk']: k, s, l = z[:3]; e = (l + sr.get(k, 0)) * (1 + .05 * (full[SA[k]] - 10)) * (1 if k in ('Melee', 'Ranged', 'Magic', 'Spirit') else 1 + .01 * (full['INT'] - 10)); sk.append([k, s, l, round(max(0, e)) - l, z[4]])
    return at, sk
miss = set()
SK = 'Melee Ranged Magic Spirit Leadership Negotiation Intimidation Roguery Lore Artistry Doctor Alchemy Cooking Tailoring Crafting Smithing Mining Nature Survival'.split() + ['Animal Handling', 'Athletics']
for k in SK: ico('Skills and attributes / ' + k, 'sk-' + slug(k))
for a, k in dict(str='Strength', dex='Dexterity', int='Intelligence', cha='Charisma', con='Constitution').items(): ico('Skills and attributes / ' + k, 'at-' + a)
for k in ('Merc', 'Thrall', 'Idle', 'On a quest', 'Hurt'): ico('What a unit is or does / ' + k, slug(k))
for k in ('Morale', 'Terror', 'Experience', 'Work'): ico('Company numbers / ' + k, slug(k))
JOB = dict(Melee='Training Ground', Ranged='Watchtower', Magic='Mage Tower', Spirit='Shrine', Leadership='Guild Hall', Negotiation='Tavern', Intimidation='Torture Chamber', Roguery='Brewery', Lore='Library', Artistry='Atelier', Doctor='Infirmary', Alchemy='Apothecary', Cooking='Kitchen', Tailoring='Tailor', Crafting='Workshop', Smithing='Smithy', Mining='Mine', Nature='Farm', Survival="Hunter's Lodge", Athletics='Work Yard'); JOB['Animal Handling'] = 'Pasture'
for b in JOB.values(): ico('Buildings / ' + b, 'b-' + slug(b))
RACE = ['northerner', 'westerner', 'southerner', 'easterner', 'elf', 'orc', 'wolfkin', 'catkin', 'dragonkin']
for r in RACE + ['man', 'woman']: ico('Peoples, bodies, marks / ' + r.title(), 'ra-' + r)
d = open(X('0711') + 'raw/page/data.js').read(); RL = json.loads(d[d.index('{'):])['R']; rel = {}   # v6 relics: one of the same stars as the relic v5 gave them
def relic(s): L = [r for r in RL if r['s'] == max(2, min(5, int(s))) and r['i'] not in rel.values()] or RL; r = L[0]; rel[len(rel)] = r['i']; im = Image.open(f"{V}{r['i']}.webp"); im.thumbnail((110, 110), Image.LANCZOS); im.save(f"{O}i/{r['i']}.webp", quality=80); return [r['i'], r['n'], r['s']]
KIND = ('Backgrounds', 'Personality and mood', 'Peoples, bodies, marks', 'Fighting styles'); U = []; tr = {}
for i, p in enumerate(P):
    for kd, n in p['traits']:
        k = next((f'{g} / {m}' for g in (('Fighting styles',) if kd == 'style' else KIND) for m in (n, n.replace(' (', ', ').rstrip(')')) if f'{g} / {m}' in W), None)
        if not k: miss.add((kd, n)); continue
        if n not in tr: tr[n] = 'tr-' + slug(n); ico(k, tr[n])
    im = Image.open(f"{V}{p['pid']}-f.webp").convert('RGBA'); im.thumbnail((180, 180), Image.LANCZOS); im.save(f"{O}i/f{i}.webp", quality=82)
    im = Image.open('/mnt/work/airaider/airaider-splash-v6/pics/' + p['pid'].replace('--', '/') + '.png').convert('RGB'); w, h = im.size; im = im.crop((0, 0, w * 3 // 4 - 6, h)); k = h * 852 // 1136; x = max(0, (im.width - k) // 2); im.crop((x, 0, min(im.width, x + k), h)).resize((852, 1136), Image.LANCZOS).save(f'{O}i/s{i}.webp', quality=80)
    U.append(dict(i=i, n=p['n'].split(' ')[0], lv=p['lv'], **dict(zip(('at', 'sk'), split(p))), tr=p['traits'], hurt=len(p.get('inj') or []), t=int(p.get('kind') == 'thrall'), mo=p.get('tot') or p['now'], need=p['need'], race=p['race'].replace('catfolk', 'catkin'), g=p['gender'], xp=p['xp'], rel=relic(p['rel']['s']) if p.get('rel') else 0, r=max(z[1] for z in p['sk']), job='' if i % 9 == 4 else JOB[p['sk'][0][0]], away=int(i % 11 == 2)))
for k in glob.glob(V + 'ws-merc-*') + glob.glob(V + 'ws-thrall-*') + [V + 'bar.webp', V + 'ground.webp']: shutil.copy(k, O + 'i/')
shutil.copy(X('0711') + 'raw/page/mw.woff2', O); open(O + 'data.js', 'w').write('window.D=' + json.dumps(dict(U=U, SK=SK, TR=tr, RACE=RACE), ensure_ascii=False))
print(len(U), 'people', sum(u['t'] for u in U), 'thralls; no icon:', miss, '; most skills', max(len(u['sk']) for u in U), 'traits', max(len(u['tr']) for u in U), '; same names', len(U) - len({u['n'] for u in U}), ';', len(os.listdir(O + 'i')), 'pictures')
