"""The pilot page's second tab: 20 by chance from the bulk read, lined up and moving, with the marks. python3 -B page/round2.py names.. -> raw/page/two/index.html (the first tab is raw/page/one/index.html as it stands)"""
import sys, os, json, html, re, base64, io, glob; ME = os.path.dirname(os.path.abspath(__file__)); E = glob.glob(ME + '/../../E-0738-*')[0]; OUT = os.path.realpath(ME + '/../raw/page'); sys.path.insert(0, E); os.chdir(E)
import final, pairs; from read import *; from concurrent.futures import ProcessPoolExecutor
load = final.load
def fig(fr, D, sh, a, b, t, name):
    A, B = fr[a]['im'], fr[b]['im']; dx, dy = round(sh[0]), round(sh[1]); x0, y0 = min(0, dx), min(0, dy); W, H = max(A.width, B.width + dx) - x0, max(A.height, B.height + dy) - y0; o = ''
    for n, (c, im, x, y) in enumerate(((a, A, -x0, -y0), (b, B, dx - x0, dy - y0))):
        C = Image.new('RGBA', (W, H)); C.paste(im, (x, y)); z = io.BytesIO(); C.save(z, 'WEBP', quality=90, method=4); f = D['frames'][c]; g = ''; P = lambda p: f'{p[0] + x:.0f}', ; q = lambda p: (round(p[0] + x), round(p[1] + y))
        for i in f['items']:
            e = i.get('tip') or i.get('emit') or i.get('end')
            if e and i.get('grip'): (gx, gy), (ex, ey) = q(i['grip']), q(e); g += f'<path class="h" d="M{gx} {gy}L{ex} {ey}"/><circle class="h" cx="{ex}" cy="{ey}" r="6"/>'
        if f.get('contact'): cx, cy = q(f['contact']['at']); g += f'<circle class="c" cx="{cx}" cy="{cy}" r="9"/>'
        for l in f.get('leaves') or []: cx, cy = q(l['at']); g += f'<circle class="l" cx="{cx}" cy="{cy}" r="9"/>'
        o += f'<div class="f"><img src="data:image/webp;base64,{base64.b64encode(z.getvalue()).decode()}" width="{W}" height="{H}" alt="{html.escape(name)}, {t.lower()} picture {n + 1}"><svg viewBox="0 0 {W} {H}" aria-hidden="true">{g}</svg></div>'
    return f'<figure><div class="m2" style="aspect-ratio:{W}/{H};max-width:{W}px">{o}</div><figcaption>{t}</figcaption></figure>'
def unit(u):
    fr = load(u)[0]; D = json.load(open(f'{DATA}/{u}.json')); d = pairs.pair(u); p = PEOPLE[u.replace('--', '/', 1)]
    return f'<article><h2>{html.escape(p["name"])}</h2><div class="r2">' + fig(fr, D, d['work']['shift'], 'work', 'work-b', 'Work', p['name']) + fig(fr, D, d['windup']['shift'], 'windup', 'attack', 'Attack', p['name']) + '</div></article>'
if __name__ == '__main__':
    U = sys.argv[1:]
    with ProcessPoolExecutor(3) as X: new = ''.join(X.map(unit, U))
    t = open(OUT + '/one/index.html').read(); a, b = t.index('<main>') + 6, t.index('</main>'); old = t[a:b]
    css = '''[role=tablist]{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}[role=tab]{font:800 17px/1.2 inherit;font-family:inherit;padding:11px 18px;border:0;border-radius:6px;background:#3a6143;color:#fff;cursor:pointer}[role=tab][aria-selected=true]{background:#f3e6b3;color:#1c2b1e}:focus-visible{outline:3px solid #e08a1e;outline-offset:2px}[hidden]{display:none!important}
.bar{display:flex;flex-wrap:wrap;gap:8px 26px;align-items:center;padding-bottom:20px}.bar label{display:flex;gap:9px;align-items:center;font-weight:800;min-height:44px;cursor:pointer}.bar input{width:21px;height:21px;accent-color:#2f6b3c}.k{display:inline-flex;gap:8px;align-items:center;color:var(--dim)}.k i{width:14px;height:14px;border-radius:50%;border:2px solid #111}
#new{display:block}.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 44px}.g2 article:nth-child(2){border:0}.r2{display:grid;grid-template-columns:2fr 3fr;gap:20px;align-items:end}.m2{position:relative;width:100%;border-bottom:3px solid var(--floor)}.f{position:absolute;inset:0;animation:s 1.8s steps(1,end) infinite}.f:first-child{animation-delay:-.9s}.f img,.f svg{position:absolute;inset:0;width:100%;height:100%}svg{opacity:0;overflow:visible}.marks svg{opacity:1}.h{stroke:#111;stroke-width:1.5;fill:#35c8ff}path.h{stroke:#35c8ff;stroke-width:4;fill:none}.c{fill:#ff8a1f;stroke:#111;stroke-width:2}.l{fill:#3fe08a;stroke:#111;stroke-width:2}#new figcaption{color:var(--ink);font-weight:800}
@media(max-width:900px){.g2{grid-template-columns:minmax(0,1fr)}.g2 article:nth-child(2){border-top:1px solid var(--floor)}}</style>'''
    t = t[:a] + f'<section id="new" class="marks" role="tabpanel" aria-labelledby="t1"><div class="bar"><label><input type="checkbox" id="mk" checked>Show the marks</label><span class="k"><i style="background:#35c8ff"></i>held thing, hand to end</span><span class="k"><i style="background:#ff8a1f"></i>where the work hits</span><span class="k"><i style="background:#3fe08a"></i>where a shot or spell starts</span></div><div class="g2">{new}</div></section><section id="old" role="tabpanel" aria-labelledby="t2" hidden>{old}</section>' + t[b:]
    t = t.replace('</style>', css, 1); i, j = t.index('<header>'), t.index('</header>')
    t = t[:i] + f'<header><h1>Sprites moving</h1><p>Everybody is being cut out, measured and lined up now. These are {len(U)} by chance from the first people read; each switches between its two pictures.</p><div role="tablist" aria-label="Rounds"><button role="tab" id="t1" aria-controls="new" aria-selected="true">From the big run</button><button role="tab" id="t2" aria-controls="old" aria-selected="false" tabindex="-1">The first 20, accepted</button></div>' + t[j:]
    t = t.replace('</body>', '''<script>const T=[...document.querySelectorAll('[role=tab]')];function go(b,f){T.forEach(x=>{const y=x===b;x.setAttribute('aria-selected',y);x.tabIndex=y?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!y});if(f)b.focus()}T.forEach((b,i)=>{b.onclick=()=>go(b);b.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')go(T[1-i],1)}});document.getElementById('mk').onchange=e=>document.getElementById('new').classList.toggle('marks',e.target.checked)</script></body>''', 1)
    t = re.sub(r'<title>.*?</title>', '<title>Sprites moving</title>', t, count=1); t = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1Fantasy game characters cut out of their sprite sheets, switching between two work pictures and between wind-up and attack, with the marks where effects start.', t, count=1)
    os.makedirs(OUT + '/two', exist_ok=True); open(OUT + '/two/index.html', 'w').write(t); print(round(len(t) / 1e6, 1), 'MB', len(U))
