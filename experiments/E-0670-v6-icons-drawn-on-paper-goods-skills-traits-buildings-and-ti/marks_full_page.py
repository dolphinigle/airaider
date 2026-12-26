"""The page "Faction marks", full colour: python3 marks_full_page.py OUT (marks_full.py cut first). Beside each: the first emblem, whose colours the designer liked."""
import base64, io, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); from marks_full import M; from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); OLD = {'Northern Jarldom': 'f-0-0', 'Western Kingdom': 'f-0-1', 'Eastern Empire': 'f-0-2', 'Southern Isles': 'f-0-3', 'Wolfkin Tribes': 'f-1-0', 'Catfolk Bazaar': 'f-1-1', 'Elven Woods': 'f-1-2', 'Dragon Throne': 'f-1-3'}
def uri(f, z): b = io.BytesIO(); im = Image.open(f).convert('RGBA'); im.thumbnail((z, z), Image.LANCZOS); im.save(b, 'WEBP', quality=94); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
rows = ''
for n, (_, _, cloth) in M.items():
    k = n.lower().replace(' ', '-'); f = f'raw/marks/full-mark-{k}.webp'
    if not os.path.exists(f): continue
    m, e, o = uri(f, 440), uri(f'raw/marks/full-emblem-{k}.webp', 320), uri(f'raw/cut/{OLD[n]}.webp', 320)
    rows += f'''<section><h2>{n}</h2><div class=row>
<figure><div class=pen style="background:{cloth}"><img src="{m}" style="width:60px" alt="{n} mark"></div><figcaption>Pennant, real size</figcaption></figure>
<figure><div class=big style="background:{cloth}"><img src="{m}" style="width:180px" alt=""></div><figcaption>Large</figcaption></figure>
<figure><div class=sm style="background:{cloth}"><img src="{m}" style="width:30px" alt=""></div><figcaption>30 px</figcaption></figure>
<figure><div class=em><img src="{e}" style="width:130px" alt="{n} emblem"><img src="{e}" style="width:40px" alt=""></div><figcaption>New emblem</figcaption></figure>
<figure><div class=em><img src="{o}" style="width:130px" alt="first emblem"><img src="{o}" style="width:40px" alt=""></div><figcaption>First emblem</figcaption></figure>
</div></section>'''
s = open('marks-page.py').read(); head = s[s.index("write('''") + 9:s.index("''' + rows")]
open(OUT + '/index.html', 'w').write(head + rows + '</main></body></html>')
