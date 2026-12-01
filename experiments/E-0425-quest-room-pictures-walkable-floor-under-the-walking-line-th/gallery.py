"""E-0425: the designer's redraw gallery: every suspect room (Haiku says feet on the walking line float), worst first, its lower part
with the walking line in red, a tick box each and a button that copies the ticked ids. One self-contained HTML file (thumbnails inline).
  python3 gallery.py <locations root> <out.html> [min share=0]"""
import base64, glob, html, io, json, os, sys
from PIL import Image, ImageDraw

root, out = sys.argv[1], sys.argv[2]
minshare = float(sys.argv[3]) if len(sys.argv) > 3 else 0
here = os.path.dirname(os.path.abspath(__file__))
FOOT, TOP, TW = 0.865, 0.5, 520
reads = [json.load(open(f)) for f in glob.glob(os.path.join(here, 'raw/floor/*.json'))]
sus = sorted([r for r in reads if r.get('floats') is True and (r.get('share') or 0) >= minshare], key=lambda r: (-(r.get('share') or 0), r['id']))


def thumb(rid):
    t, e, rm = rid.split('/')
    im = Image.open(os.path.join(root, t, e, 'cut', rm + '.png')).convert('RGBA')
    W, H = im.size
    im = im.crop((0, int(H * TOP), W, H)); s = TW / W
    im = im.resize((TW, round(im.height * s)), Image.LANCZOS)
    bg = Image.new('RGBA', im.size, (205, 205, 205, 255)); bg.alpha_composite(im)
    y = round((FOOT - TOP) * H * s)
    ImageDraw.Draw(bg).line([(0, y), (TW, y)], fill=(255, 40, 40, 255), width=2)
    b = io.BytesIO(); bg.convert('RGB').save(b, 'JPEG', quality=72)
    return base64.b64encode(b.getvalue()).decode()


cards = []
for r in sus:
    cards.append(f'''<label class="card"><img src="data:image/jpeg;base64,{thumb(r['id'])}" alt=""><span class="row"><input type="checkbox" value="{html.escape(r['id'])}">
<b>{r.get('share')}%</b> <code>{html.escape(r['id'])}</code></span><span class="what">{html.escape(str(r.get('what', '')))}</span></label>''')
n_all = len(reads)
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Floating Rooms</title><style>
:root{{--bg:#f6f5f2;--fg:#1d1d1f;--mut:#666;--card:#fff;--line:#ddd}}
@media (prefers-color-scheme:dark){{:root{{--bg:#17171a;--fg:#eee;--mut:#aaa;--card:#222226;--line:#333}}}}
body{{margin:0;padding:16px;background:var(--bg);color:var(--fg);font:14px/1.4 system-ui,sans-serif}}
h1{{font-size:20px;margin:0 0 6px}} p{{margin:4px 0 12px;color:var(--mut);max-width:70ch}}
.bar{{position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:1;display:flex;gap:10px;align-items:center;flex-wrap:wrap}}
button{{font:inherit;padding:6px 12px;border-radius:6px;border:1px solid var(--line);background:var(--card);color:var(--fg);cursor:pointer}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,520px),1fr));gap:12px}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:8px;overflow:hidden;display:flex;flex-direction:column;cursor:pointer}}
.card img{{width:100%;height:auto;display:block}} .row{{padding:6px 8px 0;display:flex;gap:6px;align-items:center;flex-wrap:wrap}}
.row code{{font-size:12px;word-break:break-all}} .what{{padding:0 8px 8px;color:var(--mut);font-size:13px}}
textarea{{width:100%;box-sizing:border-box;height:90px;font:12px monospace;background:var(--card);color:var(--fg);border:1px solid var(--line)}}
</style></head><body>
<h1>Floating rooms: pick the redraws</h1>
<p>{len(sus)} of {n_all} quest room pictures where a cheap vision check (Haiku, one question a room) says units standing on the walking line
(red, 86.5% down) would float: the ground's top surface ends above the line and its front face, water, a pit or rubble shows below it.
Worst first; the number is the share of the line's width affected. Only the lower half of each picture is shown. Tick the rooms to redraw,
then copy the list (E-0425; D-1103 point 806). A redraw costs about $0.0056 a room on the Batch API.</p>
<div class="bar"><button id="all">Tick all</button><button id="none">Clear</button><button id="copy">Copy ticked ids</button><span id="n">0 ticked</span></div>
<textarea id="out" readonly placeholder="ticked ids appear here"></textarea>
<div class="grid">{''.join(cards)}</div>
<script>
const boxes=[...document.querySelectorAll('input[type=checkbox]')],n=document.getElementById('n'),out=document.getElementById('out');
const KEY='e0425-picked';
function save(){{const v=boxes.filter(b=>b.checked).map(b=>b.value);n.textContent=v.length+' ticked';out.value=v.join('\\n');try{{localStorage.setItem(KEY,JSON.stringify(v))}}catch(e){{}}}}
try{{const s=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'));boxes.forEach(b=>b.checked=s.has(b.value))}}catch(e){{}}
boxes.forEach(b=>b.addEventListener('change',save));save();
document.getElementById('all').onclick=()=>{{boxes.forEach(b=>b.checked=true);save()}};
document.getElementById('none').onclick=()=>{{boxes.forEach(b=>b.checked=false);save()}};
document.getElementById('copy').onclick=()=>{{out.select();try{{navigator.clipboard.writeText(out.value)}}catch(e){{document.execCommand('copy')}}}};
</script></body></html>'''
open(out, 'w').write(page)
print(len(sus), 'suspects of', n_all, 'read;', round(len(page) / 1e6, 1), 'MB')
