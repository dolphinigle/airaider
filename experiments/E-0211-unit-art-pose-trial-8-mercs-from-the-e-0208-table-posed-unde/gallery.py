# E-0211 image gallery: python3 gallery.py <run> <outdir>   -> <outdir>/gallery.html + <outdir>/img/*.jpg (JPEG copies of raw/<run>/*.png)
import json, os, sys, html
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
run, out = sys.argv[1], sys.argv[2]
S = {k: v for k, v in json.load(open(os.path.join(here, 'trial-specs.json'))).items() if not k.startswith('_')}
CONCEPT = {
  'commandant': 'A strutting, always-flushed officer: hip-sway stride tapping her crop; sabre lunge; wine, fanning herself, barking orders.',
  'raider': 'Silent grinning jungle cat: pounce; leaping claw slash; lazy cat stretch, curled-up doze, striking flints.',
  'brawler': 'A boxer with a monster inside: two-in-one splash with his horned wolf-beast behind; changes in the wind-up, attacks as the beast.',
  'naginata': 'Haughty, graceful lady in white armor: spin with the blade on the diagonal; sweeping lunge; tea, lace fan, oiling the bridle.',
  'eclipse': 'Stage villainess who poses before every spell: hand over one eye, four moons; moons fused into a beam; reading her battle cries.',
  'sniper': 'Quiet, shy marksman: kneeling aim with a blushing glance back; kneeling shot; a shy note, an apple, fletching bolts.',
  'beastmaster': 'Big shy guy and his knee-high wolverine in every box: staff thrust as it leaps ahead; cuddling it; whittling pegs.',
  'smith': 'Gruff, proud craftsman: sledgehammer caught overhead; level hammer sweep; squinting along an axe-head; the small anvil.',
}
NOTES = {
  'commandant': 'Flush holds in every box and portrait. The splash came out as a hip-cocked stand, not a stride. The bottom row is drawn short (rows 393/362/269 px), so walk, wind-up and attack figures are smaller: a re-roll case.',
  'raider': 'Splash strong, but the bulge under the ragged breechclout came out very pronounced. The sheet call was refused by the safety filter (sexual), likely that splash plus the hurt tears; no charge.',
  'brawler': 'Two-in-one splash works (beast mirrors him behind). Wind-up shows the change under way, attack fully changed, victory keeps the horns. Grid even (346/344/334).',
  'naginata': 'Clean: naginata upright in every narrow box, level only in wind-up and attack; tea, fan, bridle all read. Bottom row a little short (311 px).',
  'eclipse': 'Moons placed well, beam attack fits the wide box. Reads as an adult sultry sorceress, not young. The cape hem drew tattered though the text says whole. Bottom row short (316 px).',
  'sniper': 'Shy reads in the faces; splash adult. In the mini sprites her round face reads younger than the others. Serious aim touches the right line. Grid even.',
  'beastmaster': 'Wolverine in every box at a size that fits; cuddle, lap-doze, whittling all read. Hurt bursts the jerkin. Rows uneven (358/341/325).',
  'smith': 'Clean: hammer head-down in idle and walk, sweep attack, hand hammer at the anvil (the anvil drew bigger than "small"). Grid even.',
}
GRID = {}
try:
    import subprocess
    for id in S:
        f = os.path.join(here, 'raw', run, f'sheet-{id}.png')
        if os.path.exists(f):
            o = subprocess.run(['python3', os.path.join(here, '..', 'E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on', 'grid-check.py'), f, '1,1,1,1,1', '1,1,1,1,1', '1,1,1,2'], capture_output=True, text=True).stdout.strip().splitlines()
            GRID[id] = o[-1].split('heights ')[-1].rstrip(')') if o else ''
except Exception: pass
e = lambda s: html.escape(str(s or ''))
os.makedirs(os.path.join(out, 'img'), exist_ok=True)
files, cards = {}, []
for id, s in S.items():
    imgs = []
    for kind in ('splash', 'sheet'):
        src = os.path.join(here, 'raw', run, f'{kind}-{id}.png')
        if not os.path.exists(src): imgs.append(None); continue
        dst = os.path.join(out, 'img', f'{kind}-{id}.jpg')
        Image.open(src).convert('RGB').save(dst, quality=90)
        files[f'img/{kind}-{id}.jpg'] = dst; imgs.append(f'img/{kind}-{id}.jpg')
    sp = f'<img src="{imgs[0]}" alt="{e(s["name"])}: splash and four faces" loading="lazy">' if imgs[0] else '<div class="miss">splash not back yet</div>'
    sh = f'<img src="{imgs[1]}" alt="{e(s["name"])}: sprite sheet" loading="lazy">' if imgs[1] else '<div class="miss">no sheet: refused by the safety filter</div>'
    cards.append(f'''<article class="merc" id="{e(id)}">
  <header><span class="tbl">{e(s["table"])}</span><h2>{e(s["name"])}</h2><p>{e(CONCEPT.get(id, ""))}</p><p class="note"><b>Check:</b> {e(NOTES.get(id, ""))}{(' Row heights ' + e(GRID[id]) + ' px (asked 341 each).') if GRID.get(id) else ''}</p></header>
  <div class="pair"><figure class="sq">{sp}<figcaption>Splash and faces</figcaption></figure><figure class="wd">{sh}<figcaption>Sheet. Top: idle A, idle B, leisure, rest A, rest B. Middle: serious, hurt, victory, work A, work B. Bottom: walk A, walk B, wind-up, attack (wide).</figcaption></figure></div>
</article>''')
page = r'''<title>Pose Trial Images</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: one band per merc, splash beside its sheet at their real proportions (1:1 and 5:4), stacking on narrow screens. */
:root { --bg:#f3f2ee; --panel:#fff; --fg:#1d1f24; --mute:#6a6d75; --line:#dcdad3; --accent:#b4532a;
  --f-display:"Chakra Petch","Segoe UI",system-ui,sans-serif; --f-body:"IBM Plex Sans",system-ui,sans-serif; --f-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg:#16171a; --panel:#1f2125; --fg:#e8e6e1; --mute:#9a9ca3; --line:#34363c; --accent:#e08a5e; color-scheme:dark } }
:root[data-theme="dark"] { --bg:#16171a; --panel:#1f2125; --fg:#e8e6e1; --mute:#9a9ca3; --line:#34363c; --accent:#e08a5e; color-scheme:dark }
body { background:var(--bg); color:var(--fg); font:14px/1.5 var(--f-body); }
.wrap { max-width:1400px; margin:0 auto; padding-left:max(16px, env(safe-area-inset-left, 0px)); padding-right:max(16px, env(safe-area-inset-right, 0px)); padding-block:24px 64px; display:grid; gap:26px; }
h1,h2 { font-family:var(--f-display); margin:0; text-wrap:balance; } h1 { font-size:28px; } h2 { font-size:20px; font-weight:600; }
p { margin:0; } .lede, .merc header p { color:var(--mute); max-width:80ch; }
nav { display:flex; flex-wrap:wrap; gap:6px; }
nav a { font:500 13px var(--f-body); padding:4px 10px; border:1px solid var(--line); border-radius:5px; background:var(--panel); color:var(--fg); text-decoration:none; }
nav a:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
.merc { display:grid; gap:10px; min-width:0; }
.tbl { font:500 11px var(--f-mono); text-transform:uppercase; letter-spacing:.06em; color:var(--accent); }
.pair { display:grid; grid-template-columns:minmax(0,4fr) minmax(0,5fr); gap:12px; align-items:start; }
figure { margin:0; display:grid; gap:4px; min-width:0; }
figure img { width:100%; height:auto; display:block; border-radius:6px; border:1px solid var(--line); }
figcaption { font-size:12px; color:var(--mute); }
.note { color:var(--fg) !important; font-size:13.5px; }
.miss { aspect-ratio:1; display:grid; place-items:center; border:1px dashed var(--line); border-radius:6px; color:var(--mute); }
.wd .miss { aspect-ratio:5/4; }
@media (max-width:820px) { .pair { grid-template-columns:1fr; } }
</style>
<div class="wrap">
  <header style="display:grid;gap:8px"><h1>Pose Trial Images</h1>
  <p class="lede">The eight trial mercs (E-0211), drawn through the Batch API at medium quality: the splash with its four faces, then the sprite sheet made from it. Every sheet box but the attack is one cell.</p></header>
  <nav aria-label="Mercs">__NAV__</nav>
  __CARDS__
</div>'''
nav = ''.join(f'<a href="#{e(k)}">{e(v["name"].split(" ", 1)[1])}</a>' for k, v in S.items())
open(os.path.join(out, 'gallery.html'), 'w').write(page.replace('__NAV__', nav).replace('__CARDS__', '\n'.join(cards)))
json.dump(files, open(os.path.join(out, 'files.json'), 'w'), indent=1)
print('ok', len(files), 'images')
