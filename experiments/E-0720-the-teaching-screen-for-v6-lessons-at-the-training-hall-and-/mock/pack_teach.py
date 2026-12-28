"""The teaching screen's mock -> raw/teach/. nice python3 mock/pack_teach.py [code]   People: the Roster's 48 (E-0715) and six captives (E-0663)."""
import glob, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/teach/'; os.makedirs(O + 'i', exist_ok=True)
for f in ('index.html', 'style.css', 'game.js'): shutil.copy('mock/teach/' + f, O + f)
if 'code' in sys.argv: sys.exit()
W = json.load(open(X('0670') + 'where.json')); V = X('0715') + 'raw/page/i/'; slug = lambda s: s.lower().replace(' ', '-').replace("'", '')
def ico(k, n, s=110): im = Image.open(f'{X("0670")}raw/cut/{W[k]}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((s, s), Image.LANCZOS); im.save(f'{O}i/{n}.webp', quality=86)
for f in glob.glob(V + 'sk-*') + glob.glob(V + 'b-*') + [V + k + '.webp' for k in ('merc', 'thrall', 'idle', 'on-a-quest', 'hurt', 'morale', 'terror', 'ground', 'bar')]: shutil.copy(f, O + 'i/')
for k, n in {'What a unit is or does / Captive': 'captive', 'What a unit is or does / Teaching': 'teaching', 'What a unit is or does / Studying': 'studying', 'Buttons / Win over': 'win', 'Buttons / Make a thrall': 'make', 'Time / Weeks left': 'weeks', 'Buttons / Train': 'train', 'Buildings / Training Pit': 'b-exercise-yard'}.items():
    if k in W: ico(k, n)
    else: print('no icon', k)
D = json.loads((s := open(X('0715') + 'raw/page/data.js').read())[s.index('{'):]); U = [{k: u[k] for k in ('n', 'lv', 'sk', 't', 'mo', 'need', 'job', 'away', 'hurt', 'xp')} for u in D['U']]
for i in range(len(U)): shutil.copy(f'{V}f{i}.webp', O + 'i/')
s = open(X('0663') + 'mock/play/others.js').read(); C = [p for p in json.loads(s[s.index('[{'):s.rindex(']') + 1]) if p.get('kind') == 'captive'][:6]
for p in C: im = Image.open(X('0711') + f"raw/page/i/{p['pid']}-f.webp").convert('RGBA'); im.thumbnail((180, 180), Image.LANCZOS); im.save(f'{O}i/f{len(U)}.webp', quality=84); U.append(dict(n=p['n'].split(' ')[0], lv=p['lv'], sk=[[a, b, c, 0, 0] for a, b, c in (z[:3] for z in p['sk'])], t=2, mo=0, need=0, job='', away=0, hurt=0, xp=0, win=p['win']))
for i, u in enumerate(U): u['i'] = i
shutil.copy(X('0711') + 'raw/page/mw.woff2', O); open(O + 'data.js', 'w').write('window.D=' + json.dumps(dict(U=U, SK=D['SK'], WP=[0, 1, 1.52, 2.05, 2.6, 3.18, 3.85, 4.63, 5.52, 6.54, 7.7, 9, 10.42, 11.96, 13.71, 15.77, 18.27, 21.38, 25.08, 29.26, 33.8, 38.5]), ensure_ascii=False)); print(len(U), 'people', [u.get('win') for u in U[-6:]])
