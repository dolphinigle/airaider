"""The Character screen with the sounds of its figures -> raw/look-sound/, ready to publish as it is (pictures packed in p0..p2.js, sounds in fx.js and amb.js).  nice python3 -B mock/look-sound/pack.py [code]
Needs raw/look/ (mock/pack_look.py) and, once, the sounds (mock/look-sound/clips.py)."""
import base64, glob, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/look-sound/'; A = 'raw/look/'; N = 3; os.makedirs(O + 'i', exist_ok=True)
for f in ('style.css', 'game.js', 'figure-sounds.js'): shutil.copy('mock/look-sound/' + f, O + f)
open(O + 'index.html', 'w').write(open('mock/look-sound/index.html').read().replace('<script src="data.js">', ''.join(f'<script src="p{i}.js"></script>' for i in range(N)) + '<script src="data.js">'))
if 'code' in sys.argv: sys.exit()
for f in ('data.js', 'sound.js', 'mw.woff2', 'i/ground.webp'): shutil.copy(A + f, O + f)
L = json.load(open(X('0758') + 'list.json')); C = list(dict.fromkeys(x['category'] for x in L['effects'])); assert C == list(dict.fromkeys(x['category'] for x in L['ambience']))
ICON = {'Fighting': 'Skills and attributes / Melee', 'Metal and smithing': 'Skills and attributes / Smithing', 'Wood': 'Goods / Wood', 'Stone and earth': 'Goods / Stone', 'Water and wet things': 'Goods / Water', 'Fire and steam': 'Damage types / Fire', 'Ice and snow': 'Damage types / Frost', 'Wind and weather': 'Damage types / Lightning', 'Plants': 'Goods / Herbs', 'Cooking': 'Skills and attributes / Cooking', 'Cloth, leather and rope': 'Skills and attributes / Tailoring', 'Paper, pens and paint': 'Goods / Ink', 'Coins, glass and small things': 'Company numbers / Gold', 'Doors, locks and traps': 'States of things and buildings / Locked', 'Machines and wheels': 'Goods / Machinery', 'Magic': 'Skills and attributes / Magic', 'Music and bells': 'Backgrounds / Entertainer', 'People moving': 'Goods / Boots', 'Animals': 'Skills and attributes / Animal Handling'}
W = json.load(open(X('0670') + 'where.json')); P = {os.path.basename(f)[:-5]: open(f, 'rb').read() for f in sorted(glob.glob(A + 'i/*.webp')) if 'ground' not in f}
import io
for i, c in enumerate(C): im = Image.open(f'{X("0670")}raw/cut/{W[ICON[c]]}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((96, 96), Image.LANCZOS); q = io.BytesIO(); im.save(q, 'WEBP', quality=86); P[f'sc-{i}'] = q.getvalue()
K = list(P)
for i in range(N): open(f'{O}p{i}.js', 'w').write('Object.assign(window.A??={},' + json.dumps({k: 'data:image/webp;base64,' + base64.b64encode(P[k]).decode() for k in K[i::N]}) + ');')
# the real picks of the full reading (E-0758 final.py); the new Silvan's poses are the mock's own, so his sounds are Claude's; 'long' has the longest names
sys.path.insert(0, X('0758')); import final; R = final.load()['people']
def who(k): x = R[k]; a = x['attack']; return dict(start=a['start'], blow=a['blow'], touches=a['touches'], along=a['along'], loud=a['loud'], work=x['work'], workLoud=x['work loud'], beside=x['work beside'], leisure=x['leisure'])
SW = dict(old=who('wolfkin-man/roguery-4'), tala=who('catkin-woman/thrall-spirit-4'), new=dict(start='throw', blow='stab', touches='metal', along=[], loud='soft', work='lockpick scratching in a lock', workLoud='soft', beside='', leisure=''),
  long=dict(start='heavy swing', blow='splash', touches='hollow metal', along=['loose metal', 'liquid'], loud='loud', work='kneading or squeezing something wet', workLoud='normal', beside='things swinging or knocking together', leisure='something big swishing to and fro'))
SD = dict(effects=[[c, [[x['name'], x['plays']] for x in L['effects'] if x['category'] == c]] for c in C], ambience=[[c, [x['name'] for x in L['ambience'] if x['category'] == c]] for c in C], starts=list(L['attack starts'].items()), lands=list(L['attack lands'].items()), materials=list(L['materials'].items()), who=SW)
open(O + 'snd.js', 'w').write('window.SD=' + json.dumps(SD, ensure_ascii=False)); print({f: os.path.getsize(O + f) >> 10 for f in sorted(os.listdir(O)) if os.path.isfile(O + f)}, 'KB', SW['old'], SW['tala'])
