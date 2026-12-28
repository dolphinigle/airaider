"""The page of the pilot of who stands behind (D-1103 point 3270) -> raw/behind/page/ ; python3 behind_page.py"""
import html, json, os, re
from PIL import Image
import art_lean as A, behind as B, buildings
O = 'raw/behind/'; os.makedirs(O + 'page/p', exist_ok=True); e = html.escape
t = open('raw/lands/page/index.html').read(); head, tail = t[:t.index('<header>')], t[t.index('</main>'):]
head = re.sub(r'<title>.*?</title>', '<title>Who stands behind: 15 test pictures</title>', head); head = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1Fifteen test pictures for the events of the fantasy mercenary game Fort Misfits: five planned with nobody behind the main people, five with a few, five with a crowd. Click a picture to see it large.', head)
head = head.replace('</style>', '.two{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:26px 28px}.two section{display:block;padding:0;border:0}.two h3{font-size:21px;margin:10px 0 4px}.two p{margin:0}main h2+p{margin:-6px 0 16px;color:var(--dim)}header{padding-bottom:18px}header p{margin-bottom:0}</style>')
P = json.load(open(A.D + 'behind-pilot.json')); W = B.plans(); E = {x['id']: x for x in A.everything()}; out = ''
SAY = {'nobody': ('Nobody behind', 'Only the people the story is about.'), 'a few': ('A few behind', 'Two to five others who have a reason to be there.'), 'a crowd': ('A crowd behind', 'The moment itself is a crowd.')}
for k, I in P.items():
    out += f'<h2>{SAY[k][0]}</h2><p>{SAY[k][1]}</p><div class="two">'
    for i in I:
        if not os.path.exists(f'{O}pics/{i}.png'): print('no picture', i); continue
        m = Image.open(f'{O}pics/{i}.png').convert('RGB'); m.save(f'{O}page/p/{i}.jpg', 'JPEG', quality=88); a, n = i.rsplit('-', 1); x = A.row(E[a], int(n) - 1); N = W[i]['names'] or {}
        say = lambda s: e(re.sub(r'\{([AB])\}', lambda q: (N.get(q[1]) or q[0]).split(',')[0], buildings.show(s))); out += f'<section><button aria-label="Enlarge the picture"><img loading="lazy" src="p/{i}.jpg" width="{m.width}" height="{m.height}" alt="{say(x["title"])}"></button><h3>{say(x["title"])}</h3><p>{say(x["text"])}</p></section>'
    out += '</div>'
tail = tail.replace("T.forEach(x=>x.onclick=()=>go(x.dataset.t));", '')
open(O + 'page/index.html', 'w').write(head + '<header><h1>Who stands behind</h1><p>Fifteen event pictures picked by chance: five planned with nobody behind the main people, five with a few, five with a crowd. Click one to see it large.</p></header><main>' + out + tail); print(len(re.findall('<section>', out)), 'pictures')
