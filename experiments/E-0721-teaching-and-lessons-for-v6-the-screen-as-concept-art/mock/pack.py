"""The teaching menu's mock -> raw/play/. nice python3 mock/pack.py [code]   'code': only the code.
The Roster's own mock (E-0715) is the base: its style sheet, people, faces, strips and icons; captives from E-0663; teach.css and game.js are this menu's. Recruits and new thralls get the Morale or Terror of a well-kept company, so they have room to learn (Claude's stand-in)."""
import webp_open   # a finished picture may be WebP only
import base64, glob, io, json, os, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/play/'; os.makedirs(O, exist_ok=True)
R, T = X('0715') + 'raw/page/', X('0720') + 'raw/teach/i/'
open(O + 'style.css', 'w').write(open(X('0715') + 'mock/play/style.css').read().replace('url(i/bar.webp)', 'var(--bar)').replace('url(i/ground.webp)', 'var(--ground)') + open('mock/play/teach.css').read())
Image.open('raw/pics/teach-2.png').convert('RGB').save(O + 'painted.jpg', quality=94, subsampling=0)
Image.open('raw/pics/week-2-m.png').convert('RGB').save(O + 'week.jpg', quality=94, subsampling=0)
for f in ('index.html', 'game.js', 'paint.js'): shutil.copy('mock/play/' + f, O + f)
if 'code' in sys.argv: sys.exit()
uri = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode(); A = {}; F = lambda k, f: A.__setitem__(k, uri(open(f, 'rb').read()))
for f in glob.glob(R + 'i/*.webp'):
    k = os.path.basename(f)[:-5]
    if k[:3] in ('sk-', 'ra-', 'ws-') or k[:2] == 'b-' or k in ('merc', 'thrall', 'idle', 'on-a-quest', 'hurt', 'morale', 'terror', 'work', 'experience', 'ground', 'bar') or k[0] == 'f' and k[1:].isdigit(): F(k, f)
for k in ('captive', 'weeks', 'make', 'win', 'studying', 'teaching', 'b-exercise-yard') + tuple(f'f{i}' for i in range(48, 54)): F(k, T + k + '.webp')
for f in glob.glob('../../docs/img/concept-art/merc/strips/captive-*.webp'):
    im = Image.open(f); im = im.resize((96, round(im.height * 96 / im.width)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'webp', quality=84); A['ws-' + os.path.basename(f)[:-5]] = uri(b.getvalue())
s = open(R + 'data.js').read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1]); U = D['U']; Z = {}
for u in U:
    if u['lv'] <= 9: u['mo'] = max(u['mo'], 47 + u['i'] % 4)
OFF = {41: 330}   # Iwa hangs head down
def splash(i, im): y = OFF.get(i, 0); im = im.convert('RGB').resize((852, 1136), Image.LANCZOS).crop((0, y, 852, y + 560)); b = io.BytesIO(); im.save(b, 'webp', quality=74); Z[i] = uri(b.getvalue())
for u in U: splash(u['i'], Image.open(f"{R}i/s{u['i']}.webp"))
s = open(X('0663') + 'mock/play/others.js').read()
for p in [p for p in json.loads(s[s.index('[{'):s.rindex(']') + 1]) if p.get('kind') == 'captive'][:6]:
    i = len(U); im = Image.open('/mnt/work/airaider/airaider-splash-v6/pics/' + p['pid'].replace('--', '/') + '.png').convert('RGB'); w, h = im.size; im = im.crop((0, 0, w * 3 // 4 - 6, h)); k = h * 852 // 1136; x = max(0, (im.width - k) // 2); splash(i, im.crop((x, 0, min(im.width, x + k), h)))
    U.append(dict(i=i, n=p['n'].split(' ')[0], lv=p['lv'], sk=[[*z[:3], 0, 0] for z in p['sk']], t=2, mo=0, need=0, race=p['race'], g=p['gender'], xp=0, r=max(z[1] for z in p['sk']), job='', away=0, hurt=0))
for u in U: u.pop('tr', 0); u.pop('rel', 0); u.pop('at', 0)
WP = [0, 1, 1.52, 2.05, 2.6, 3.18, 3.85, 4.63, 5.52, 6.54, 7.7, 9, 10.42, 11.96, 13.71, 15.77, 18.27, 21.38, 25.08, 29.26, 33.8, 38.5]
open(O + 'data.js', 'w').write('window.D=' + json.dumps(dict(U=U, SK=D['SK'], WP=WP), ensure_ascii=False)); open(O + 'art.js', 'w').write('window.A=' + json.dumps(A, indent=0)); open(O + 'splash.js', 'w').write('window.Z=' + json.dumps(Z, indent=0)); shutil.copy(R + 'mw.woff2', O)
print(len(U), 'people', len(A), 'pictures', [(f, os.path.getsize(O + f) // 1024) for f in os.listdir(O)])
