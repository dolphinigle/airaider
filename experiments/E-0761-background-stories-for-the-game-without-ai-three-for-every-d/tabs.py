"""page9 (the writers) and page8 (by hand) as two tabs of one page: python3 tabs.py -> raw/tabs/"""
import os, re, shutil
H = os.path.dirname(os.path.abspath(__file__)) + '/raw/'; O = H + 'tabs/'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
a, b = (open(f'{H}page{n}/index.html').read() for n in (9, 8)); body = lambda t: re.search(r'<header>.*</main>', t, re.S)[0]
for n in (9, 8):
    for f in os.listdir(f'{H}page{n}'):
        if f.endswith('.webp'): shutil.copy(f'{H}page{n}/{f}', O + f)
t = a.replace(body(a), '<nav><button id="b1" aria-pressed="true">By the writers</button><button id="b2" aria-pressed="false">By hand, the model</button></nav><div id="t1">' + body(a).replace('the pilot of 20', 'simple and believable') + '</div><div id="t2" hidden>' + body(b).replace('the pilot of 20', 'the twenty by hand') + '''</div><script>{const g=i=>document.getElementById(i);for(const n of[1,2])g("b"+n).onclick=()=>{for(const m of[1,2]){g("t"+m).hidden=m!==n;g("b"+m).setAttribute("aria-pressed",m===n)}scrollTo(0,0)}}</script>''')
t = t.replace('</style>', 'nav{max-width:1100px;margin:auto;padding:16px 20px 0;display:flex;gap:10px;flex-wrap:wrap}button{font:inherit;color:var(--ink);background:none;border:1px solid var(--dim);border-radius:6px;padding:10px 18px;min-height:44px;cursor:pointer}button[aria-pressed=true]{background:var(--pap);font-weight:700}</style>', 1)
t = re.sub(r'<title>.*?</title>', '<title>Background stories, pilot of 20</title>', t).replace('grouped by six kinds of person, each beside a large picture', 'each beside a large picture; a second tab has twenty more')
open(O + 'index.html', 'w').write(t); print(len(os.listdir(O)))
