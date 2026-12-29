"""python3 mock/build.py: E-0679's accepted Market (raw/page) with "All goods" laid out anew -> mock/play/. menu.html#4 (Short this week), #4-all (All goods)"""
import glob, os, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__))); S = glob.glob('../../E-0679-*')[0] + '/raw/page/'
for f in 'building.html goods.js art.js art-market.js art-mats.js costs.js ups.js frame.css paper-ground.css glow.js spectral.woff2'.split(): shutil.copy(S + f, 'play/')
h = open(S + 'menu.html').read()
def r(a, b):
    global h
    assert h.count(a) == 1, (h.count(a), a[:70]); h = h.replace(a, b)
r('</style></head>', open('all.css').read() + '</style></head>')
r('function draw(){', open('all.js').read() + '\nfunction draw(){')
i = h.index('`<div id="cs" class="${q.v'); j = h.index('`}`;', i); h = h[:i] + 'allgoods(B)}`;' + h[j + 4:]
r("if(d.tier){", "if(d.tp){TPK=+d.tp}else if(d.tier){")
r("location.hash.slice(1)||'3').split('-')", "location.hash.slice(1)||'4').split('-')")
r("Math.max(...[...document.querySelectorAll('.co')].map(c=>c.lastElementChild.offsetTop+c.lastElementChild.offsetHeight))", "$('#gb').offsetTop+$('#gb').offsetHeight")
r("S.v==='short'?list(sh):", "S.v==='short'?slist(sh):")
r("c||!sh.length?'':sws()+addAll(sh,()=>true)", "c||!sh.length||S.v!=='short'?'':sws()+addAll(sh.filter(lack),()=>true)")
r("b.outerHTML=addAll(sh,buys)", "b.outerHTML=addAll(sh.filter(lack),buys)")
r("const sh=shorts().filter(lack),", "const sh=shorts(),")
r("Short this week${sh.length", "Running short${sh.length")
open('play/menu.html', 'w').write(h); print('ok')

# the fort behind its goods bar: the accepted picture with the painted bar blurred away (a stand-in for the painting there)
from PIL import Image, ImageFilter
im = Image.open('../../../docs/img/concept-art/screens/fort-1-busy.jpg').convert('RGB'); L = im.crop((0, 860, 90, 1080)).resize((223, 545)); c = Image.new('RGB', (223, 940)); c.paste(L, (0, 0)); c.paste(L.transpose(1), (0, 545)); im.paste(c.filter(ImageFilter.GaussianBlur(3)), (1697, 142)); im.save('play/fort.webp', quality=90); shutil.copy('fort.html', 'play/')
# on the dark bar: the goods' finished icons with their thin paper rim (E-0670 ID-r.webp)
import base64, io, json, re
E = glob.glob('../../E-0670-*')[0]; W = json.load(open(E + '/where.json')); A = {}
for k in re.findall(r'[a-z-]+', re.search(r'FAM=`([^`]*)`', open('play/goods.js').read())[1]):
    q = Image.open(f"{E}/raw/cut/{W['Goods / ' + k.replace('-', ' ').capitalize()]}-r.webp").convert('RGBA'); q = q.crop(q.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); q.thumbnail((84, 84), Image.LANCZOS); o = io.BytesIO(); q.save(o, 'WEBP', quality=86, method=4); A['r-' + k] = 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
open('play/art-rim.js', 'w').write('Object.assign(window.ART??={},' + json.dumps(A) + ');'); print(len(A), 'rimmed')
