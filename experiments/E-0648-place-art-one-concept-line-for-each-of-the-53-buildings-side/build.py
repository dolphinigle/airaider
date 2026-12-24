"""Builds the building table into docs/design/place-art.md (between its markers) and the reading page raw/page.html, from buildings.tsv."""
import csv, io, base64, html, pathlib
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; R = H.parents[1]; IMG = R/'docs/img/concept-art/hold'
rows = list(csv.DictReader(open(H/'buildings.tsv'), delimiter='\t'))
KINDS = ['Prestige', 'Gatherers', 'Workshops', 'Morale', 'Captives', 'Quest and other']
FACADE = {'Prestige': 'Decorative carved pillars, a small ornament over the arch.', 'Gatherers': 'Plain posts wound with climbing plants, a tool or two hung on them.', 'Workshops': 'Iron-strapped pillars, a hoist hook, a hanging picture sign.', 'Morale': 'Flower boxes and lanterns on the pillars.', 'Captives': 'Iron-studded pillars with rings and a hanging chain.', 'Quest and other': 'Plain pillars with a shield or weapons hung on them.'}  # small alternates on the one shared facade, never a facade of its own
SAME = {'Gate', 'Farm', 'Museum', 'Smithy', "Broker's Hall", 'Scriptorium', 'Thrall Mess'}  # accepted room kept as drawn; the other accepted ones get a new space here
FILES = {'detail-smithy': 'detail-5-room-image-smithy-mixed-T3.jpg', 'broker': 'detail-11-broker-room-image-mixed.jpg'}
src = lambda a: IMG/(FILES.get(a) or f'rooms/{a}.jpg')
def uri(p, w, q=80):
    im = Image.open(p).convert('RGB'); im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def mark(r): return '' if not r['accepted'] else ('accepted picture, kept' if r['building'] in SAME else 'accepted picture, new space')
# the core page's table
md = []
for k in KINDS:
    md += [f'\n#### {k}\n', '| Building | The space | Its things | Who stands there | In the worker\'s sprite, never in the room |', '|---|---|---|---|---|']
    for r in rows:
        if r['kind'] == k: md.append(f"| **{r['building']}**{' ('+mark(r)+')' if mark(r) else ''} | {r['space']} | {r['things']} | {r['workers']} | {r['sprite']} |")
doc = R/'docs/design/place-art.md'; t = doc.read_text(); a, b = '<!-- table:start -->', '<!-- table:end -->'
doc.write_text(t[:t.index(a)+len(a)]+'\n'+'\n'.join(md)+'\n'+t[t.index(b):])
# the reading page
e = html.escape
def row(r):
    pic = f'<img src="{uri(src(r["accepted"]), 420, 78)}" alt="The accepted picture of the {e(r["building"])}">' if r['accepted'] else ''
    m = f'<small>{e(mark(r)).capitalize()}</small>' if mark(r) else ''
    return f'<article id="{e(r["building"]).lower().replace(" ","-").replace("&#x27;","")}">{pic}<div class="n"><h3>{e(r["building"])}</h3>{m}</div><p class="s"><b>{e(r["space"][0].upper()+r["space"][1:])}.</b></p><p class="t">{e(r["things"][0].upper()+r["things"][1:])}.</p><p class="w">Who stands there: {e(r["workers"])}. Sprite: {e(r["sprite"])}</p></article>'
secs = ''.join(f'<section id="{k.split()[0].lower()}" class="band"><h2>{k} <span>{sum(r["kind"]==k for r in rows)}</span></h2><p class="f"><b>Facade details.</b> {e(FACADE[k])}</p><div class="g">{"".join(row(r) for r in rows if r["kind"]==k)}</div></section>' for k in KINDS)
page = (H/'page.src.html').read_text().replace('{{HERO}}', uri(IMG/'final/mixed-T3.jpg', 1500, 82)).replace('{{SECS}}', secs).replace('{{NAV}}', ''.join(f'<a href="#{k.split()[0].lower()}">{k}</a>' for k in KINDS))
(H/'raw').mkdir(exist_ok=True); (H/'raw/page.html').write_text(page); print(len(rows), 'rows;', len(page)//1024, 'KB')
