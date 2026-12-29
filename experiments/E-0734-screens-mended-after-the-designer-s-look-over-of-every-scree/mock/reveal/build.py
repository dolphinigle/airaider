"""python3 mock/reveal/build.py -> mock/play/reveal.html, reveal-art.js, reveal-1..6.jpg: the accepted reveal pictures with paper cards over their black ones"""
import base64, glob, io, json, os, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../..'); O = 'mock/play/'; C = glob.glob('../E-0670-*')[0]; W = json.load(open(C + '/where.json')); D = '../../docs/img/concept-art/opening/'
SA = 'Strength Dexterity Intelligence Charisma Constitution Melee Ranged Nature Survival Artistry Roguery Negotiation Athletics Magic Lore Spirit'.split() + ['Animal Handling']
K = {n: 'Skills and attributes / ' + n for n in SA}; K |= {n: 'Personality and mood / ' + n for n in 'Zealous Chaste Greedy Quiet Kind Lustful Humble Patient Optimist Gregarious Pessimist'.split()}
K |= {n: 'Backgrounds / ' + n for n in ('Hunter', 'Thief', 'Scholar')}; K |= {n: 'Fighting styles / ' + n for n in ('Bow', 'Throwing', 'Dark')}; K |= {n: 'Peoples, bodies, marks / ' + n for n in ('Elf', 'Wolfkin', 'Westerner', 'Man', 'Woman')}
def b64(im, z=130): im = im.convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((z, z), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=88); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
A = {n: b64(Image.open(f'{C}/raw/cut/{W[k]}.webp')) for n, k in K.items()}; S = glob.glob('../E-0732-*')[0] + '/mock/art/sy-4-'; A |= {k: b64(Image.open(S + k + '.webp')) for k in ('merc', 'captive')}
open(O + 'reveal-art.js', 'w').write('const RA=' + json.dumps(A) + ';'); shutil.copy('mock/reveal/reveal.html', O)
for f in sorted(glob.glob(D + 'reveal-[1-6]-*.jpg')): shutil.copy(f, O + 'reveal-' + os.path.basename(f)[7] + '.jpg')
