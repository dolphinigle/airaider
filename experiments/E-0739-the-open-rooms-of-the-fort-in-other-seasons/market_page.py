"""python3 market_page.py -> airaider-data/market-winter/: the closed Market's eight rooms, each beside its usual picture"""
import pathlib; from PIL import Image
H = pathlib.Path(__file__).resolve().parent; O = pathlib.Path('/mnt/work/airaider/airaider-data/market-winter'); A = pathlib.Path('/mnt/work/airaider/assets/v6/fort/rooms'); N = ['Market', 'Busy Market', "Merchants' Market", 'Bazaar']; h = ''
for b, t in (('', 'Above ground'), ('-below', 'Below ground')):
    h += f'<h2>{t}</h2>'
    for i, n in enumerate(N):
        r = f'market-t{i+1}{b}'; h += f'<h3>Tier {i+1}: {n}</h3><div class="p">'
        for s, c in (('-winter', 'Closed in winter'), ('', 'Usual')):
            im = Image.open(A/f'{r}{s}.webp').convert('RGBA'); g = Image.new('RGBA', im.size, (196, 214, 230, 255)); g.alpha_composite(im); g.convert('RGB').resize((1330, 665), Image.LANCZOS).save(O/f'{r}{s}.webp', quality=88)
            h += f'<figure><img src="{r}{s}.webp" width="1330" height="665" alt="{n}, {c.lower()}"><figcaption>{c}</figcaption></figure>'
        h += '</div>'
(O/'index.html').write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>The Market closed in winter</title><style>
:root{{color-scheme:light}}body{{margin:0;background:#f7ecd2;color:#2b1a10;font:18px/1.5 Georgia,serif}}main{{max-width:1760px;margin:0 auto;padding:28px 20px 60px}}h1{{font-size:36px;margin:0}}h2{{font-size:28px;margin:44px 0 0}}h3{{font-size:20px;margin:24px 0 8px}}p{{margin:4px 0 0}}
.p{{display:grid;grid-template-columns:3fr 2fr;gap:16px;align-items:start}}figure{{margin:0}}img{{display:block;width:100%;height:auto;border-radius:4px}}figcaption{{margin-top:4px}}@media(max-width:800px){{.p{{grid-template-columns:1fr}}}}</style></head><body><main>
<h1>The Market closed in winter</h1><p>The winter picture is the large one. Say which to draw again, if any.</p>{h}</main></body></html>''')
