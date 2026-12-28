"""Dragging a unit: the accepted Jobs mock (E-0687) with a person in hand -> raw/page (opens from the disk) and raw/out (the artifact). nice python3 mock/pack.py [code]
'code': only the code. E-0687's pictures come out of its page's packs (its raw pictures are in the archive), the people from v5's sprite sheets."""
import base64, glob, json, os, re, shutil, sys; from concurrent.futures import ThreadPoolExecutor as TP; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); J = glob.glob('../E-0687-*')[0] + '/mock/play/'; P = 'raw/page/'; O = 'raw/out/'; os.makedirs(P + 'i', exist_ok=True); T = lambda f: open(f).read()
D = T(J + 'data.js'); U = json.loads(re.search(r'window\.U=(\{.*?\});window\.CO', D)[1]); M = json.loads(re.search(r'window\.CO=(\{.*?\});window\.REC', D)[1])['mid']; IDS = [x for v in M['seats'].values() for x in v if x] + M['idle'] + ['rurik']
FR = ['idle', 'work', 'work-b', 'celebrate', 'serious', 'leisure', 'rest']
if 'code' not in sys.argv:
    for f in glob.glob('/mnt/work/airaider/airaider-splash/pages/jobs/p*.json'):
        for k, v in json.load(open(f)).items():
            if not k.startswith('paint-'): open(f'{P}i/{k}.webp', 'wb').write(base64.b64decode(v))
    def one(a): i, k = a; Image.open(f"../../v5/public/img/units/{U[i]['pic']}-{k}.webp").convert('RGBA').resize((400, 320), Image.LANCZOS).save(f'{P}i/s-{i}-{k}.webp', quality=82, method=4)
    with TP(3) as p: list(p.map(one, [(i, k) for i in IDS for k in FR]))
# E-0687's code with the plain fort added as a layer of its own, and its drag taken out (drag.js has the new one)
g = T(J + 'game.js')
def sub(a, b, n=1):
    global g; assert g.count(a) == n, (g.count(a), a[:60]); g = g.replace(a, b)
sub("${Object.keys(ROOMS).map(R).join('')}<nav", "${rv()?life():Object.keys(ROOMS).map(R).join('')}<nav"); sub("(Y?'toggles':'jobs')?'on'", "(Y?'toggles':rv()?'pretty':'jobs')?'on'"); sub("i==='jobs'?'data-ly=\"1\"'", "i==='pretty'?'data-ly=\"rooms\"':i==='jobs'?'data-ly=\"1\"'")
sub("if(d.ly){", "if(d.ly){S.view=d.ly==='rooms'?'rooms':null;"); sub('<div class="lr nj', '<div data-nj="${k}" class="lr nj', 2); sub("${S.layer&&S.layer!=='tog'?`<button id=\"aj\"", "${S.layer&&S.layer!=='tog'&&!rv()?`<button id=\"aj\"")
a = g.index('// a drag does the same as two presses'); z = g.index("g.addEventListener('dragstart'"); g = g[:a] + g[z:]; sub("if(e.key==='Escape'){", "if(e.key==='Escape'){if(H)return home();")
css = T(J + 'style.css') + '\n' + T('mock/play/drag.css'); drag = 'window.SAY=' + json.dumps(json.loads(T('mock/lines.json')), ensure_ascii=False) + ';\n' + T('mock/play/drag.js'); h = T('mock/play/index.html')
for f, s in {'style.css': css, 'game.js': g, 'drag.js': drag, 'index.html': h, 'data.js': D, 'fort.js': T(J + 'fort.js')}.items(): open(P + f, 'w').write(s)
shutil.copy(J + 'mw.woff2', P)
# the artifact: pictures in a few packs, those of the fort first
os.makedirs(O, exist_ok=True); F = sorted(f[:-5] for f in os.listdir(P + 'i')); late = lambda f: bool(re.match(r'(t|isl|own|strip)-', f) or (f.startswith('f-') and f[2:] not in IDS)); L = [[f for f in F if not late(f)], [f for f in F if late(f)]]; packs = []
for q in L:
    cur, n = {}, 0
    for f in q:
        b = base64.b64encode(open(f'{P}i/{f}.webp', 'rb').read()).decode()
        if cur and n + len(b) > 5e6: packs.append(cur); cur, n = {}, 0
        cur[f] = b; n += len(b)
    packs.append(cur)
    if q is L[0]: need = len(packs)
if 'code' not in sys.argv:
    for i, p in enumerate(packs): json.dump(p, open(f'{O}p{i}.json', 'w'))
css = css.replace('mw.woff2', 'data:font/woff2;base64,' + base64.b64encode(open(P + 'mw.woff2', 'rb').read()).decode()); h = h.replace('<link rel="stylesheet" href="style.css">', '<style id="css"></style>'); h = re.sub(r'<script src="([\w-]+\.js)"></script>', '', h); i = h.index('<script>'); body, run = h[:i], h[i + 8:h.rindex('</script>')]
load = ("const URLS=window.URLS={},PIC=/i\\/([\\w,-]+)\\.webp/g,fix=s=>s.replace(PIC,(m,n)=>URLS[n]||m),css=document.getElementById('css'),CSS=" + json.dumps(css) + ",need=%d,all=%d;" % (need, len(packs)) +
 "const G=document.getElementById('g'),set=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(G,'innerHTML',{set(v){set.set.call(G,fix(v))},get(){return set.get.call(G)}});G.insertAdjacentHTML=(w,v)=>Element.prototype.insertAdjacentHTML.call(G,w,fix(v));"
 "const pack=async i=>{const d=await(await fetch('p'+i+'.json')).json();for(const k in d){const s=atob(d[k]),a=new Uint8Array(s.length);for(let j=0;j<s.length;j++)a[j]=s.charCodeAt(j);URLS[k]=URL.createObjectURL(new Blob([a],{type:'image/webp'}))}css.textContent=fix(CSS)};"
 "const go=async()=>{let n=0;const say=document.getElementById('say');say.textContent='Loading the pictures…';await Promise.all(Array.from({length:need},(_,i)=>pack(i).then(()=>{say.textContent=`Loading the pictures… ${++n} of ${need}`})));start();for(let i=need;i<all;i++)await pack(i);if(!H)draw()};")
open(O + 'index.html', 'w').write(body + '<script>' + ''.join(T(P + f) + '\n' for f in ('data.js', 'fort.js', 'game.js', 'drag.js')) + load + 'function start(){' + run + '}\ngo().catch(e=>{document.getElementById("say").textContent="The pictures did not load: "+e.message});</script></body></html>')
print(len(F), 'pictures,', need, 'of', len(packs), 'packs first;', sum(os.path.getsize(O + f) for f in os.listdir(O)) >> 20, 'MB')
