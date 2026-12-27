"""The page of the mock and the painted pictures -> <out>: python3 mock/build.py <out folder>"""
import os, shutil, sys; from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; os.makedirs(O + '/i', exist_ok=True); s = open(H + '/index.html').read()
def r(a, b):
    global s; assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
r('</title>', '</title><meta name="claude:search" content="The side quest window of Fort Misfits, a fantasy management game: on the weekly quest board, the game’s people selector with its filters slides in from the left to choose which mercenary to send on a side quest or which captive to hand over; a painted concept picture and a mock to try.">')
r('</style>', '#nav{position:relative;z-index:2;display:flex;gap:6px;padding:8px 10px;font:17px system-ui,sans-serif;color:#f3e7cf;align-items:center;flex-wrap:wrap}#nav button{background:#33271e;border:1px solid #5b4632;border-radius:8px;padding:7px 13px}#nav button[aria-pressed=true]{background:#f0b94a;color:#20160e}#pic{position:absolute;margin:auto;left:0;right:0;max-width:100%;max-height:calc(100vh - 56px)}[hidden]{display:none!important}</style>')
r('<body><div id="g"></div>', '<body><div id="nav"><button data-t="0">Painted</button><button data-t="1">Try it</button><span id="say"></span></div><img id="pic" src="loan.jpg" alt="The quest board with the side quest window open"><div id="g"></div>')
r('innerHeight/1152)', '(innerHeight-56)/1152)'); r("g.style.left=", "g.style.top='56px';g.style.left=")
r('fit();draw();\n', "fit();draw();const tab=n=>{document.querySelectorAll('[data-t]').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));document.getElementById('pic').hidden=!!n;g.hidden=!n;document.getElementById('say').textContent=n?'Press any of the four small notes at the right.':'';if(n&&!open){open='loan';draw()}};document.querySelectorAll('[data-t]').forEach((b,i)=>b.onclick=()=>tab(i));tab(0);\n")
open(O + '/index.html', 'w').write(s); shutil.copy(H + '/mw.woff2', O)
for f in os.listdir(H + '/i'): shutil.copy(f'{H}/i/{f}', O + '/i')
Image.open(H + '/../raw/pics/' + sys.argv[2] + '.png').convert('RGB').save(O + '/loan.jpg', quality=93, subsampling=0); print(len(os.listdir(O + '/i')))
