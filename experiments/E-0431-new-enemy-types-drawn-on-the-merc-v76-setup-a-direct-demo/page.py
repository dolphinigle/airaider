"""E-0431: the demo page, one self-contained HTML file (images inlined as data: URIs). Each new sheet as drawn, its ten cut frames at the
read's scale, and the nearest E-0403 sheet of the same archetype (its game frames from /home/irvan/airaider-assets/foes/arch at the same
2.2773 px a cm), with the code checks, Haiku's answer and the cost.
  python3 page.py   -> page/index.html"""
import base64, html, io, json, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ARCH = '/home/irvan/airaider-assets/foes/arch'
NAMES = ['idle', 'idle-b', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'cast-windup', 'cast']
ROWS = [('northern-jarldom', 'soldiers--guardian', 'Soldiers Guardian "Line shieldman" (catkin man, 192 cm)'),
        ('elven-woods', 'tribesmen--sniper', 'Tribesmen Sniper "Elf long-tube hunter" (elf woman, 178 cm)'),
        ('orc-horde', 'greenskins--heavyweight', 'Greenskins Heavyweight (orc man, 205 cm, drawn to 2 m and scaled 1.025 in game)'),
        ('celestials', 'gargoyles--paladin', 'Gargoyles Paladin (monster, 200 cm)')]
E03 = [d for d in os.listdir(os.path.join(HERE, '..')) if d.startswith('E-0403-')][0]
def old_label(old):
    t, a = old.split('--'); r = next(x for x in json.load(open(os.path.join(HERE, '..', E03, 'table', t + '.json'))) if x['archetype'].lower().replace(' ', '-') == a and x['rank'] == 'normal')
    return f"{r['type']} {r['archetype']} \"{r['name']}\" ({r['race']}{' ' + r['gender'] if r.get('gender') not in (None, 'none') else ''}, {r['height_cm']} cm)"
# round 2 (D-1222): rows from E-0432's tables, on the v76b template (no burst, a lying corpse stand-in), no painted effects
ROWS2 = [(s, o, old_label(o)) for s, o in [('zombies', 'skeletons--heavyweight'), ('devils', 'demons--area-damage-wizard'),
                                           ('catfolk-bazaar', 'tribesmen--animal-master'), ('dragon-throne', 'dragons--area-damage-wizard')]]
ROWS3 = [(s, o, old_label(o)) for s, o in [('golems', 'constructs--heavyweight'), ('wolfkin-tribes', 'tribesmen--animal-master'),
                                           ('western-kingdom', 'soldiers--frontline-mage'), ('southern-isles', 'mermen--heavyweight')]]
SCALE = 0.42  # display: frames at 2.2773 px a cm x 0.42


def uri(img, q=88):
    b = io.BytesIO(); img.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def strip(frames, ground):
    """frames: RGBA images at 2.2773 px/cm with feet on row `ground`; each cropped to its alpha width and to the 690 px above the ground."""
    out = []
    for f in frames:
        a = np.asarray(f)[..., 3] > 20; xs = np.where(a.any(0))[0]
        if not len(xs): continue
        c = f.crop((max(0, xs.min() - 10), max(0, ground - 690), min(f.width, xs.max() + 11), ground + 12))
        if c.height < 702: pad = Image.new("RGBA", (c.width, 702)); pad.paste(c, (0, 702 - c.height)); c = pad
        out.append(c.resize((max(1, round(c.width * SCALE)), round(702 * SCALE)), Image.LANCZOS))
    W = sum(o.width for o in out) + 10 * (len(out) - 1); s = Image.new('RGBA', (W, out[0].height)); x = 0
    for o in out: s.paste(o, (x, 0)); x += o.width + 10
    return s


def esc(s): return html.escape(str(s))


cost = json.load(open(os.path.join(HERE, 'cost.json'))) if os.path.exists(os.path.join(HERE, 'cost.json')) else []
tmpl = Image.open(os.path.join(HERE, 'templates', 't-foe-v76.png')).convert('RGBA'); tmpl2 = Image.open(os.path.join(HERE, 'templates', 't-foe-v76b.png')).convert('RGBA'); tmpl3 = Image.open(os.path.join(HERE, 'templates', 't-foe-v76c.png')).convert('RGBA')
choices = json.load(open(os.path.join(HERE, 'page-notes.json')))
sections = []
for rnd, rows_, tname in [('Round 3', ROWS3, 'v76c'), ('Round 2', ROWS2, 'v76b'), ('Round 1', ROWS, 'v76')]:
  sections.append(f'<h2 class="round">{rnd}: the {tname} template</h2>')
  for slug, old, old_label in rows_:
    if not os.path.exists(os.path.join(HERE, 'checks', slug + '.json')): continue
    row = json.load(open(os.path.join(HERE, 'table', slug + '.json')))[0]
    ck = json.load(open(os.path.join(HERE, 'checks', slug + '.json')))
    sheet = Image.open(os.path.join(HERE, 'raw', f'{slug}-sheet.png')).convert('RGBA')
    new_strip = strip([Image.open(os.path.join(HERE, 'raw', 'cut', f'{slug}-{n}.webp')).convert('RGBA') for n in NAMES], 780)
    old_strip = strip([Image.open(os.path.join(ARCH, f'{old}-{n}.webp')).convert('RGBA') for n in NAMES], 768 - 11)
    c = next((e['cost'] for e in cost if e['tag'] == f'{slug}-sheet'), None)
    fr = ck['frames']; ir = ck['idle_read']
    fails = ', '.join(f"{n} ({', '.join(f'{k} {v}' for k, v in fr[n]['edges_px'].items() if v > 3 and k != 'bottom')})" for n in NAMES if not fr[n]['pass']) or 'none'
    nums = [
        ('Frames clear of every line and edge', f"{ck['frames_pass']} of 10; touching: {fails}"),
        ('Separators', f"{ck['lines_matched']} of {ck['lines_expected']} drawn and matched to the template; border cyan on the image edges (% of edge) {ck['border_cyan_pct']}"),
        ('Rows (px)', ' / '.join(map(str, ck['row_heights']))),
        ('Feet gap to the cell bottom (px)', ', '.join(f"{n} {fr[n]['feet_gap_px']}" for n in NAMES)),
        ('Standing frames vs the idle (alpha height)', ', '.join(f'{k} {v}%' for k, v in ck['standing_vs_idle_pct'].items())),
        ('Idle height read (Haiku, ruler)', (f"head {ir['skull_top_px']} px (alpha top {ir['alpha_top_px']}), feet {ir['feet_bottom_px']} px (alpha bottom {ir['alpha_bottom_px']}); head-to-feet {ir['head_to_feet_pct_of_cell']}% of the cell (stand-in 75%)" if 'error' not in ir else ir['error'])),
        ('Transparent', f"{ck['transparent_pct']}% of pixels fully clear"),
        ('Cost', f'${c:.4f}' if c is not None else '-'),
    ]
    sections.append(f"""
<section class="unit">
  <h2>{esc(row['type'])} &middot; {esc(row['archetype'])} <span class="sub">{esc(row['name'])} &middot; {esc(row['race'])} {esc(row['gender'] if row['gender'] != 'none' else '')} &middot; {row['height_cm']} cm</span></h2>
  <figure><figcaption>New, as drawn on the {tname} enemy template (1280 &times; 1008, grey = transparent)</figcaption><div class="bg"><img src="{uri(sheet.resize((960, 756), Image.LANCZOS))}" alt="{esc(row['name'])} sheet as drawn" width="960"></div></figure>
  <figure><figcaption>New, the ten cut frames at the read's scale (idle, idle B, hurt, cry, kneel, wind-up, attack, corpse, cast wind-up, cast)</figcaption><div class="bg scroll"><img src="{uri(new_strip)}" alt="new frames"></div></figure>
  <figure><figcaption>Today (E-0403, magenta-era layout, in the game): {esc(old_label)}, the same ten frames at the same px per cm</figcaption><div class="bg scroll"><img src="{uri(old_strip)}" alt="old frames"></div></figure>
  <table>{''.join(f'<tr><th>{esc(k)}</th><td>{esc(v)}</td></tr>' for k, v in nums)}</table>
  <details open><summary>Haiku's read (claude-haiku-5-5, one call, verbatim)</summary><pre>{esc(ck['haiku']['answer'])}</pre></details>
</section>""")
total = sum(e['cost'] for e in cost)
page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Enemies on v76</title>
<style>
:root {{ --bg: #f6f5f2; --fg: #1d1d1f; --muted: #5d5d63; --card: #ffffff; --line: #d9d7d0; --grey: #808080; --accent: #2a5db0; }}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{ --bg: #17181a; --fg: #ececec; --muted: #a8a8ae; --card: #222326; --line: #3a3b3f; --accent: #8ab4ff; }} }}
:root[data-theme="dark"] {{ --bg: #17181a; --fg: #ececec; --muted: #a8a8ae; --card: #222326; --line: #3a3b3f; --accent: #8ab4ff; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.5 system-ui, -apple-system, Segoe UI, sans-serif; }}
main {{ max-width: 1040px; margin: 0 auto; padding: 24px 16px 64px; }}
h1 {{ font-size: 1.6rem; margin: 0 0 6px; }} h2 {{ font-size: 1.2rem; margin: 0 0 10px; }} .sub {{ color: var(--muted); font-weight: 400; font-size: .95rem; }}
p, li {{ color: var(--fg); }} .muted {{ color: var(--muted); }}
section {{ background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 16px; margin: 18px 0; }}
figure {{ margin: 12px 0; }} figcaption {{ color: var(--muted); font-size: .88rem; margin-bottom: 4px; }}
.bg {{ line-height: 0; }} .bg img {{ display: block; max-width: 100%; height: auto; background: var(--grey); }} .bg img.tmpl {{ image-rendering: pixelated; }}
.scroll {{ overflow-x: auto; }} .scroll img {{ max-width: none; }}
table {{ border-collapse: collapse; width: 100%; font-size: .9rem; }} th, td {{ text-align: left; vertical-align: top; padding: 5px 8px; border-top: 1px solid var(--line); }}
th {{ width: 34%; color: var(--muted); font-weight: 600; }}
pre {{ white-space: pre-wrap; font-size: .85rem; background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 10px; color: var(--fg); }}
summary {{ cursor: pointer; color: var(--accent); margin-top: 10px; }}
.kpi {{ display: flex; flex-wrap: wrap; gap: 12px; margin: 12px 0; }} .kpi div {{ background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; }}
.kpi b {{ font-size: 1.25rem; display: block; }}
</style></head><body><main>
<h1>New enemy types on the merc v76 setup</h1>
<p class="muted">E-0431 &middot; D-1103 point 878: four new-type normal enemies (D-1218) drawn direct on the v76 rules (D-1214: separators only, stand-ins at one scale with a standing hair top at 75% of the cell, a short burst at the attack stand-in, the idle read), each beside today's E-0403 sheet of the same archetype. gpt-image-2.5-sunburst, medium, transparent, no re-rolls. Every visual note on this page is Haiku's or a code measurement.</p>
<div class="kpi"><div><b>{len(cost)}</b>sheets drawn</div><div><b>${total:.4f}</b>total image cost</div><div><b>{sum(json.load(open(os.path.join(HERE, 'checks', s + '.json')))['frames_pass'] for s, _, _ in ROWS)} / 40</b>frames clear</div></div>
<section><h2>The templates</h2><h3>Round 1: v76</h3><p class="muted">1280 &times; 1008 (sent at half size), three rows of 332 px, cyan separators only (no border), E-0211's stand-ins at one scale, feet on each cell bottom, a short burst at the fist in both wide cells. Measured: {esc(choices['template_measured'])}</p>
<div class="bg"><img src="{uri(tmpl)}" alt="the v76 enemy template" class="tmpl" width="960"></div>
<h3>Round 2: v76b</h3><p class="muted">The same, without the burst, and the corpse cell's stand-in is idle A at the same scale laid flat on its back (head left, 254 px long, on the cell bottom, 30 px clear of each side).</p>
<div class="bg"><img src="{uri(tmpl2)}" alt="the v76b enemy template" class="tmpl" width="960"></div>
<h3>Round 3: v76c</h3><p class="muted">v76b with a curled corpse stand-in (D-1103 point 884): E-0211's knocked-down figure turned onto its side, knees bent, at the sheet's scale (203 &times; 191 px, 56 px clear of each side), Haiku's pick of eight candidates as the most curled.</p>
<div class="bg"><img src="{uri(tmpl3)}" alt="the v76c enemy template" class="tmpl" width="960"></div></section>
{''.join(sections)}
<section><h2>Claude's choices (no record or ruling fixed these)</h2><ul>{''.join(f'<li>{esc(x)}</li>' for x in choices['choices'])}</ul></section>
</main></body></html>"""
os.makedirs(os.path.join(HERE, 'page'), exist_ok=True)
open(os.path.join(HERE, 'page', 'index.html'), 'w').write(page)
print('page/index.html', round(len(page) / 1e6, 2), 'MB')
