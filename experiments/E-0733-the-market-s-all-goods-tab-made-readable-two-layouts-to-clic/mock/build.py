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
r("c||!sh.length?'':sws()+addAll(sh,()=>true)", "c||!sh.length||S.v!=='short'?'':addAll(sh,buys)")
r("if($('#sw')){", "if(0){")
open('play/menu.html', 'w').write(h); print('ok')
