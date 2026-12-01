"""E-0429, the "free" variant (the designer: "try WITHOUT the yellow line, and just let the ai draw as much as it wants in each cell but ask them
to make the scale consistent. then ask haiku where is the head and the feet for the leftmost sprite, and use it as reference" / "then scale it
based on the unit height" / "because logically the leftmost sprite of each is basically them in the "idle" pose so it should bes tadning").
  python3 free.py <merc ...>    raw/art/<merc>-free-sheet.png -> cells, checks, the Haiku idle read, the scale, the cut frames, display copies
Cells: the drawn cyan lines nearest the template's (templates/t-free.png has sep3's geometry, so t-177-sep3.json's line positions serve).
The idle read (E-0422's best method, on Haiku as D-1208's offline path): the idle cell at full size on a px ruler (a tick every 5 px, a number
every 25, counting cell px from the top), asked for the skull top (hair counted, horns and ears not) and the bottom of the feet.
One scale per sheet: px_per_cm = (feet - head) / height_cm; every frame goes onto the 512-tall canvas at 2.2773 px a cm (220 cm on 501 px,
cut-unit-v3.py / E-0422) with its lowest pixel on row 501. Results in looks/<merc>-free.json "free"."""
import base64, io, json, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from common import *
from sep3 import masks, bands, edges, ok, NAMES, GROUND, PPC_CANVAS
CUT = os.path.join(HERE, 'raw', 'cut'); OUT = os.path.join(HERE, 'out')
STAND = {'idle', 'idle-b', 'leisure', 'serious', 'celebrate', 'work', 'work-b', 'walk', 'walk-b'}  # E-0211's standing cells (make-pose-template2.py STAND)


def cells_of(im):
    T = json.load(open(os.path.join(HERE, 'templates', 't-177-sep3.json'))); TW, TH = T['size']; H, W = im.shape[:2]; fx, fy = W / TW, H / TH
    cy, yel, a = masks(im)
    t_h = bands(sorted({h['at'] for h in T['horizontal']})); t_v = bands(sorted({v['at'] for v in T['vertical']}))
    t_vto = {b: max(v['to'] for v in T['vertical'] if b[0] <= v['at'] <= b[1]) for b in t_v}
    def match(tb, drawn, sc):
        c = (tb[0] + tb[1] + 1) / 2 * sc; best = min(drawn, key=lambda b: abs((b[0] + b[1]) / 2 - c)) if drawn else None
        return best if best and abs((best[0] + best[1]) / 2 - c) < 40 else None
    d_h = bands(np.where(cy.mean(1) > 0.5)[0]); ry = []; lines = {'horizontal': [], 'vertical': []}
    for tb in t_h:
        b = match(tb, d_h, fy); ry.append(b or (round(tb[0] * fy), round((tb[1] + 1) * fy) - 1))
        lines['horizontal'].append({'template_px': [round(tb[0] * fy), round((tb[1] + 1) * fy) - 1], 'drawn_px': list(b) if b else None,
                                    'from_x': int(np.where(cy[b[0]])[0].min()) if b else None, 'to_x': int(np.where(cy[b[0]])[0].max()) if b else None})
    rows = [(0, ry[0][0]), (ry[0][1] + 1, ry[1][0]), (ry[1][1] + 1, H)]; cells = []
    for ri, (y0, y1) in enumerate(rows):
        d_v = bands(np.where(cy[y0 + 10:y1 - 10].mean(0) > 0.5)[0]); xs = []
        for tb in t_v:
            if ri == 2 and t_vto[tb] < TH - 10: continue  # the template's line over the attack cell stops at the bottom row (was compared with the drawn row line, which cut Hedran's free75 and v76 attack cells at x 1022 when his second row line sat above the template's)
            b = match(tb, d_v, fx); xs.append(b or (round(tb[0] * fx), round((tb[1] + 1) * fx) - 1))
            if ri == 0: lines['vertical'].append({'template_px': [round(tb[0] * fx), round((tb[1] + 1) * fx) - 1], 'drawn_px': list(b) if b else None,
                                                   'from_y': int(np.where(cy[:, b[0]])[0].min()) if b else None, 'to_y': int(np.where(cy[:, b[0]])[0].max()) if b else None})
        ex = [0] + [x for b in xs for x in (b[0], b[1] + 1)] + [W]
        for c in range(0, len(ex), 2): cells.append((ex[c], y0, ex[c + 1], y1))
    return cells, rows, lines, {k: round(100 * float(v.mean()), 1) for k, v in {'top': cy[:2], 'bottom': cy[-2:], 'left': cy[:, :2], 'right': cy[:, -2:]}.items()}


def figure(c):
    ccy, cyel, ca = masks(c); near = np.zeros_like(ccy); near[:6] = near[-6:] = True; near[:, :6] = near[:, -6:] = True
    return ca & ~(ccy & near)


def ruler(cell, path):
    """The idle cell at full size (on mid-grey) with a cell-px ruler on both sides, scaled to 700 px tall: E-0422's ruler_image, the whole cell."""
    H = cell.shape[0]; bg = Image.new('RGBA', (cell.shape[1], H), (110, 110, 110, 255)); bg.alpha_composite(Image.fromarray(cell, 'RGBA'))
    sc = 700 / H; M = 70; big = bg.resize((round(cell.shape[1] * sc), 700), Image.LANCZOS).convert('RGB')
    can = Image.new('RGB', (big.width + 2 * M, 700), (30, 30, 30)); can.paste(big, (M, 0)); d = ImageDraw.Draw(can)
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
    for y in range(0, H, 5):
        yy = round(y * sc); n = y % 25 == 0
        for xa, xb in ((M - (22 if n else 10), M), (M + big.width, M + big.width + (22 if n else 10))): d.line([(xa, yy), (xb, yy)], fill=(0, 255, 255), width=2 if n else 1)
        if n:
            d.text((2, yy - 8), str(y), fill=(255, 255, 0), font=F); d.text((M + big.width + 24, yy - 8), str(y), fill=(255, 255, 0), font=F)
            d.line([(M, yy), (M + big.width, yy)], fill=(0, 200, 200), width=1)
    can.save(path, quality=92)


ASK = """The image shows one game character sprite (a standing idle pose) on a grey background, with a ruler on both sides: a tick every 5 px and a number every 25 px, the numbers counting px from the top of the sprite's frame.
Give two ruler readings, each to 5 px:
- "skull_top": the ruler number at the top of the character's head: the skull with the hair lying on it counted; not ears, horns, a hat's or helmet's crest, a plume, spikes, hair sticking straight up, or anything held up.
- "feet_bottom": the ruler number at the bottom of the feet (the soles), where the character stands.
Answer with only JSON: {"skull_top": 0, "feet_bottom": 0}"""


def haiku(img_path):
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [
        {'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(open(img_path, 'rb').read()).decode()}}, {'type': 'text', 'text': ASK}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
                          '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You locate points on game character sprites and answer with JSON only.'],
                         input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0429-'), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return res['result'], res.get('total_cost_usd')


VAR = os.environ.get('VARIANT', 'free')  # free75: the same cut, read and checks on the sheet drawn on templates/t-free75.png


def run(merc):
    tag = f'{merc}-{VAR}'; L = json.load(open(os.path.join(HERE, 'looks', merc + '.json'))); cm = (L.get('spec_drawn') or L['spec'])['height_cm']
    src = os.path.join(HERE, 'raw', 'art', f'{tag}-sheet.png'); im = np.asarray(Image.open(src).convert('RGBA')); H, W = im.shape[:2]
    cells, rows, lines, border = cells_of(im)
    res = {'source': os.path.relpath(src, HERE), 'size': [W, H], 'transparent_pct': round(100 * float((im[..., 3] < 10).mean()), 1), 'row_heights': [y1 - y0 for y0, y1 in rows],
           'lines': lines, 'border_cyan_pct': border, 'cells_found': len(cells), 'height_cm': cm}
    frames = {}
    for (x0, y0, x1, y1), n in zip(cells, NAMES):
        c = im[y0:y1, x0:x1]; f = figure(c); e = edges(f); ys, xs = np.where(f)
        frames[n] = {'cell': [int(x0), int(y0), int(x1), int(y1)], 'edges_px': e, 'pass': ok(e), 'feet_gap_px': int(c.shape[0] - 1 - ys.max()),
                     'alpha_top': int(ys.min()), 'alpha_bottom': int(ys.max()), 'alpha_height_px': int(ys.max() - ys.min() + 1)}
    res['frames'] = frames; res['frames_pass'] = sum(v['pass'] for v in frames.values())
    cy_, _, _ = masks(im)  # stray lines: every drawn row line (expect 2), and any cyan run along the bottom 40 rows or the image's sides
    res['stray'] = {'row_lines_drawn': [list(map(int, b)) for b in bands(np.where(cy_.mean(1) > 0.5)[0])],
                    'bottom_40_rows_max_cyan_pct': round(100 * float(cy_[-40:].mean(1).max()), 1), 'top_8_rows_max_cyan_pct': round(100 * float(cy_[:8].mean(1).max()), 1),
                    'left_8_cols_max_cyan_pct': round(100 * float(cy_[:, :8].mean(0).max()), 1), 'right_8_cols_max_cyan_pct': round(100 * float(cy_[:, -8:].mean(0).max()), 1)}
    # the idle read
    x0, y0, x1, y1 = frames['idle']['cell']; idle = im[y0:y1, x0:x1].copy(); idle[..., 3] = np.where(figure(idle), idle[..., 3], 0)
    rp = os.path.join(HERE, 'raw', 'reads', f'{tag}-idle-ruler.jpg'); os.makedirs(os.path.dirname(rp), exist_ok=True); ruler(idle, rp)
    jp = os.path.join(HERE, 'raw', 'reads', f'{tag}-haiku-idle.json')
    if os.path.exists(jp): rr = json.load(open(jp))
    else:
        text, usd = haiku(rp); rr = {'answer_raw': text, 'cli_cost_usd': usd}; json.dump(rr, open(jp, 'w'), indent=1)
    ans = json.loads(re.search(r'\{[\s\S]*?\}', rr['answer_raw']).group(0)); head, feet = float(ans['skull_top']), float(ans['feet_bottom'])
    ppc = (feet - head) / cm
    fi = frames['idle']
    res['idle_read'] = {'ruler_image': os.path.relpath(rp, HERE), 'answer': rr['answer_raw'], 'cli_cost_usd': rr.get('cli_cost_usd'), 'skull_top_px': head, 'feet_bottom_px': feet,
                        'alpha_top_px': fi['alpha_top'], 'alpha_bottom_px': fi['alpha_bottom'], 'head_vs_alpha_top_px': round(head - fi['alpha_top'], 1),
                        'head_vs_alpha_top_cm': round((head - fi['alpha_top']) / ppc, 1), 'feet_vs_alpha_bottom_px': round(feet - fi['alpha_bottom'], 1),
                        'feet_vs_alpha_bottom_cm': round((feet - fi['alpha_bottom']) / ppc, 1), 'px_per_cm': round(ppc, 4)}
    # one scale per sheet; scale consistency of the standing frames against the idle (alpha heights)
    res['standing_vs_idle_pct'] = {n: round(100 * frames[n]['alpha_height_px'] / fi['alpha_height_px'], 1) for n in NAMES if n in STAND}
    # the drawn standing height as a share of its cell (the free75 template's stand-in hair top at 75%): Haiku's head-to-feet on the idle,
    # and every standing frame's alpha height (horns, ears and raised hands included) over its own cell height
    res['idle_head_to_feet_pct_of_cell'] = round(100 * (feet - head) / (frames['idle']['cell'][3] - frames['idle']['cell'][1]), 1)
    res['standing_alpha_pct_of_cell'] = {n: round(100 * frames[n]['alpha_height_px'] / (frames[n]['cell'][3] - frames[n]['cell'][1]), 1) for n in NAMES if n in STAND}
    res['idle_alpha_height_cm'] = round(fi['alpha_height_px'] / ppc, 1)
    s = PPC_CANVAS / ppc; CW = 640
    for (x0, y0, x1, y1), n in zip(cells, NAMES):
        c = im[y0:y1, x0:x1].copy(); f = figure(c); c[..., 3] = np.where(f, c[..., 3], 0); ys, xs = np.where(f); g = int(ys.max()); top = int(ys.min()); fh = g - top
        bandm = f[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]
        if n == 'attack': bandm = bandm[:, :bandm.shape[1] // 2]
        bx = np.where(bandm)[1]; ax = float(np.median(bx)) if len(bx) else c.shape[1] / 2
        img = Image.fromarray(c, 'RGBA'); img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
        cv = Image.new('RGBA', (2 * CW if n == 'attack' else CW, 512)); cv.paste(img, (round(CW / 2 - ax * s), round(GROUND - g * s)), img)
        cv.save(os.path.join(CUT, f'{tag}-{n}.webp'), 'WEBP', lossless=True, exact=True)
    # display copies: the strip at the read scale (frames on the 2.2773 px/cm canvas x 0.75, as the other strips), the raw sheet
    frs = []
    for n in NAMES:
        fim = Image.open(os.path.join(CUT, f'{tag}-{n}.webp')).convert('RGBA'); a = np.asarray(fim)[..., 3] > 20; xs = np.where(a.any(0))[0]
        fim = fim.crop((max(0, xs.min() - 12), 0, min(fim.width, xs.max() + 13), fim.height)); frs.append(fim.resize((round(fim.width * 0.75), round(fim.height * 0.75)), Image.LANCZOS))
    Hh = max(f.height for f in frs); Ww = sum(f.width for f in frs) + 16 * (len(frs) - 1); strip = Image.new('RGBA', (Ww, Hh)); x = 0
    for f in frs: strip.paste(f, (x, Hh - f.height)); x += f.width + 16
    strip.save(os.path.join(OUT, f'{tag}-strip.webp'), 'WEBP', lossless=True, exact=True)
    Image.open(src).convert('RGBA').save(os.path.join(OUT, 'raw', f'{tag}-sheet.webp'), 'WEBP', lossless=True, exact=True)
    p = os.path.join(HERE, 'looks', f'{tag}.json'); out = json.load(open(p)) if os.path.exists(p) else {}
    out[VAR] = res | {k: v for k, v in out.get(VAR, {}).items() if k == 'idle_height_by_round_cm'}; json.dump(out, open(p, 'w'), indent=1)
    return res


if __name__ == '__main__':
    for merc in sys.argv[1:]:
        r = run(merc)
        print(json.dumps({'merc': merc, 'rows': r['row_heights'], 'lines': r['lines'], 'border': r['border_cyan_pct'], 'frames_pass': r['frames_pass'],
                          'fails': {k: v['edges_px'] for k, v in r['frames'].items() if not v['pass']}, 'feet_gaps': {k: v['feet_gap_px'] for k, v in r['frames'].items()},
                          'idle_read': r['idle_read'], 'standing_vs_idle_pct': r['standing_vs_idle_pct'], 'idle_alpha_height_cm': r['idle_alpha_height_cm'],
                          'idle_head_to_feet_pct_of_cell': r['idle_head_to_feet_pct_of_cell'], 'standing_alpha_pct_of_cell': r['standing_alpha_pct_of_cell'],
                          'attack_edges': r['frames']['attack']['edges_px'], 'stray': r['stray']}))
