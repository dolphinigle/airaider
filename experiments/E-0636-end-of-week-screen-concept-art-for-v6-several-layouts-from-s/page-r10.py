# E-0636 round 10: the mock page's Pictures tab: the two end-of-week pictures, then E-0615 round 13's papers. Usage: page-r10.py
import glob, os, re
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = glob.glob(H + '/../E-0615*')[0]
T = [('RAM', f'{H}/raw/pics/RAM.png', 'End of week, merc company'), ('RAT', f'{H}/raw/pics/RAT.png', 'End of week, thrall company'),
     ('C2', f'{P}/raw/pics/C2-m.png', 'Newspaper, a week about the company: two comments on the news'), ('C1', f'{P}/raw/pics/C1-m.png', 'Newspaper, a quiet week: one comment'), ('C4', f'{P}/raw/pics/C4-m.png', 'Newspaper, a story opened: the same comment')]
out = []
for i, (k, f, t) in enumerate(T, 1):
    im = Image.open(f).convert('RGB'); im.save(f'{H}/mock/img/art/{k}.jpg', quality=90)
    if k[0] == 'R': im.save(f'{H}/samples/{k}.jpg', quality=86)
    out.append(f'  <figure><figcaption>{i}. {t}</figcaption><a href="img/art/{k}.jpg"><img src="img/art/{k}.jpg" width="{im.width}" height="{im.height}" loading="lazy" alt="{t}"></a></figure>')
p = f'{H}/mock/index.html'; s = open(p).read(); s, n = re.subn(r'(<section id="art" hidden>\n).*?(</section>)', lambda m: m[1] + '\n'.join(out) + '\n' + m[2], s, flags=re.S); assert n == 1; open(p, 'w').write(s); print(len(out), 'pictures')
