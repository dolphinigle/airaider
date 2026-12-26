"""The mock as an artifact: OUT/index.html and the pictures in a few files, the ones the first screens need first. python3 mock/pack.py OUT"""
import base64, json, os, re, sys; os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/play'); O = sys.argv[1]; os.makedirs(O, exist_ok=True); T = lambda f: open(f).read(); F = sorted(os.listdir('i'))
first = lambda f: not re.match(r'(r|d|c|strip|near)-', f) or f in ('c-smithy.webp', 'r-smithy.webp', 'strip-smithy.webp', 'strip-workshop.webp', 'near-2,2.webp', 'near-2,2-f.webp'); G = [[f for f in F if first(f)], [f for f in F if not first(f)]]; packs = []
for g in G:
    cur, n = {}, 0
    for f in g:
        b = base64.b64encode(open('i/' + f, 'rb').read()).decode()
        if cur and (n + len(b) > 6e6 or len(cur) > 180): packs.append(cur); cur, n = {}, 0
        cur[f[:-5]] = b; n += len(b)
    packs.append(cur)
    if g is G[0]: need = len(packs)
for i, p in enumerate(packs): json.dump(p, open(f'{O}/p{i}.json', 'w'))
h = T('index.html'); font = 'data:font/woff2;base64,' + base64.b64encode(open('mw.woff2', 'rb').read()).decode(); css = T('style.css').replace('mw.woff2', font)
h = h.replace('<link rel="stylesheet" href="style.css">', '<style id="css"></style>'); h = re.sub(r'<script src="([\w-]+\.js)"></script>', '', h)
i = h.index('<script>') ; body, run = h[:i], h[i + 8:h.rindex('</script>')]
load = ("const URLS={},PIC=/i\\/([\\w,-]+)\\.webp/g,fix=s=>s.replace(PIC,(m,n)=>URLS[n]||m),css=document.getElementById('css'),CSS=" + json.dumps(css) + ",need=%d,all=%d;" % (need, len(packs)) +
 "const G=document.getElementById('g'),set=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(G,'innerHTML',{set(v){set.set.call(G,fix(v))},get(){return set.get.call(G)}});G.insertAdjacentHTML=(w,v)=>Element.prototype.insertAdjacentHTML.call(G,w,fix(v));"
 "const pack=async i=>{const d=await(await fetch('p'+i+'.json')).json();for(const k in d){const s=atob(d[k]),a=new Uint8Array(s.length);for(let j=0;j<s.length;j++)a[j]=s.charCodeAt(j);URLS[k]=URL.createObjectURL(new Blob([a],{type:'image/webp'}))}css.textContent=fix(CSS)};"
 "const go=async()=>{let n=0;const say=document.getElementById('say');say.textContent='Loading the pictures…';await Promise.all(Array.from({length:need},(_,i)=>pack(i).then(()=>{say.textContent=`Loading the pictures… ${++n} of ${need}`})));start();for(let i=need;i<all;i++)await pack(i);if(VIEW!=='up')show(VIEW)};")
js = ''.join(T(f) + '\n' for f in ('data.js', 'fort.js', 'ew.js', 'has.js', 'game.js'))
open(O + '/index.html', 'w').write(body + '<script>' + js + load + 'function start(){' + run + '\n' + T('glow.js') + '}\ngo().catch(e=>{document.getElementById("say").textContent="The pictures did not load: "+e.message});</script></body></html>')
print(need, 'of', len(packs), 'first;', [len(p) for p in packs], [os.path.getsize(f'{O}/p{i}.json') >> 20 for i in range(len(packs))], 'MB; page', os.path.getsize(O + '/index.html') >> 10, 'KB')
