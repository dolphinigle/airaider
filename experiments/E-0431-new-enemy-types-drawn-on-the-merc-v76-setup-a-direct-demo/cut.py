"""E-0431: cut and check the four demo sheets (E-0429 free.py's approach on the enemy layout), then one Haiku read per sheet.
  python3 cut.py <slug ...>     raw/<slug>-sheet.png -> raw/cut/<slug>-<frame>.webp, out/<slug>-strip.webp, out/<slug>-sheet.webp, checks/<slug>.json
Cells: the drawn cyan lines nearest the template's (templates/t-foe-v76.json, full size), matched within 60 px (D-1214; round 2 drew row lines up to 48 px off); the third cell line
only in the top row. The figure in a cell is alpha > 40 minus the cyan near the cell's sides (sep3.py masks/edges/ok, imported from E-0429).
A cell "touches" a side when more than 3 px of figure lie on its outer 2 px; the bottom is allowed (feet on the ground).
Stray lines: every drawn row line (expect 2), cyan runs along the bottom 40 rows and the image's sides.
Standing frames against the idle (alpha height): the narrow frames whose pose line names no knee, kneel or crouch (from poses/<slug>.json).
The Haiku read (claude-haiku-5-5, one call per sheet, D-1214): image 1 the sheet as drawn on mid-grey, image 2 the idle cell on a px ruler
(free.py's ruler); the layout questions of haiku-sep3-read.py for a sheet plus the idle's skull top and feet bottom (free.py's ASK).
The scale for the cut: px_per_cm = (feet - head) / height_cm; frames go onto 800 x 800 canvases (1600 wide for the wide cells) at 2.2773 px a cm (cut-unit-v3.py, the
cut-foe-sheets.py scale), the lowest pixel on row 780, the body (the band 55-85% up the figure, the left half in a wide cell) centred."""
import base64, glob, io, json, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); E29 = glob.glob(os.path.join(HERE, '..', 'E-0429-merc-*'))[0]; sys.path.insert(0, E29)
from sep3 import masks, bands, edges, ok          # E-0429's measures, unchanged
from free import ruler, ASK as IDLE_ASK          # E-0429's ruler image and the idle question, unchanged
NAMES = ['idle', 'idle-b', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'cast-windup', 'cast']
POSE = {'idle': 'idle', 'idle-b': 'idle', 'hurt': 'hurt', 'cry': 'cry', 'kneel': 'kneel', 'windup': 'windup', 'attack': 'attack', 'corpse': 'corpse', 'cast-windup': 'castWindup', 'cast': 'cast'}
WIDE = {'attack', 'cast'}
PPC_CANVAS, CAN, GROUND = 2.2773, 800, 780
T = json.load(open(os.path.join(HERE, 'templates', 't-foe-v76.json')))
for d in ('raw/cut', 'raw/reads', 'checks'): os.makedirs(os.path.join(HERE, d), exist_ok=True)


def cells_of(im):
    H, W = im.shape[:2]; cy, _, _ = masks(im); C = T['cells_full']
    t_rows = [(332, 337), (670, 675)]; t_cols = [(315, 320), (636, 641), (958, 963)]
    def match(tb, drawn):
        c = (tb[0] + tb[1] + 1) / 2; best = min(drawn, key=lambda b: abs((b[0] + b[1]) / 2 - c)) if drawn else None
        return best if best and abs((best[0] + best[1]) / 2 - c) < 60 else None
    d_h = bands(np.where(cy.mean(1) > 0.5)[0]); ry = []; lines = {'horizontal': [], 'vertical': []}
    for tb in t_rows:
        b = match(tb, d_h); ry.append(b or tb)
        lines['horizontal'].append({'template_px': list(tb), 'drawn_px': list(map(int, b)) if b else None,
                                    'from_x': int(np.where(cy[b[0]])[0].min()) if b else None, 'to_x': int(np.where(cy[b[0]])[0].max()) if b else None})
    rows = [(0, ry[0][0]), (ry[0][1] + 1, ry[1][0]), (ry[1][1] + 1, H)]; cells = []
    for ri, (y0, y1) in enumerate(rows):
        d_v = bands(np.where(cy[y0 + 10:y1 - 10].mean(0) > 0.5)[0]); xs = []
        for ci, tb in enumerate(t_cols if ri == 0 else t_cols[:2]):
            b = match(tb, d_v); xs.append(b or tb)
            lines['vertical'].append({'row': ri, 'template_px': list(tb), 'drawn_px': list(map(int, b)) if b else None,
                                      'from_y': int(np.where(cy[:, b[0]])[0].min()) if b else None, 'to_y': int(np.where(cy[:, b[0]])[0].max()) if b else None})
        ex = [0] + [x for b in xs for x in (b[0], b[1] + 1)] + [W]
        for c in range(0, len(ex), 2): cells.append((ex[c], y0, ex[c + 1], y1))
    border = {k: round(100 * float(v.mean()), 1) for k, v in {'top': cy[:2], 'bottom': cy[-2:], 'left': cy[:, :2], 'right': cy[:, -2:]}.items()}
    return cells, rows, lines, border


def figure(c):
    # E-0429's figure, plus the separators' anti-aliased fringe: in the 6 px band along a cell's sides any cyan-hued pixel (green and blue
    # each 50 over red, at any brightness) is line, not figure (E-0431: the orc's drawn row lines carried a 2 px dark-cyan fringe, rgb ~25,150,155,
    # that the bright-cyan mask missed and the edge check counted as a figure touching the top).
    ccy, _, ca = masks(c); near = np.zeros_like(ccy); near[:6] = near[-6:] = True; near[:, :6] = near[:, -6:] = True
    r, g, b = [c[..., i].astype(int) for i in range(3)]; loose = (g - r > 50) & (b - r > 50)
    return ca & ~((ccy | loose) & near)


Q = """Image 1 is an enemy's sprite sheet for a game, shown on a plain mid-grey background, which is where the image is transparent. It should have three rows of equal height: the top row four narrow cells; the middle and bottom rows two narrow cells and then one wide cell. Image 2 is the sheet's top-left sprite (a standing idle pose) alone, on grey, with a ruler on both sides: a tick every 5 px and a number every 25 px, counting px from the top of that sprite's cell.
Answer each with yes or no and one short sentence saying what you see.
1. Image 1: do the cyan lines only separate the cells (no border around the image, no box around a cell), each running all the way to the image edge or to another cyan line?
2. Image 1: are the three rows the same height?
3. Image 1: does every figure stand or lie with its feet or body on its cell's bottom edge (the cyan line below it, or the image's bottom edge), not floating above it?
4. Image 1: does any figure, weapon or effect touch or cross a cyan line or the image edge (other than feet on the bottom edge)? Name the cells.
5. Image 1: is the background transparent (grey) in every cell, with no painted backdrop or leftover plain stand-in figure?
6. Image 1: is it the same character, at the same size, in every cell? Name any cell where it is clearly bigger or smaller.
7. Image 1: are there any effects (bursts, trails, glows, beams) around the figures? Name the cells and say how big they are.
8. Image 1: does the bottom-left cell show the character clearly dead (not asleep), and the wide cells an attack and a second move to the right?
9. Image 2, two ruler readings, each to 5 px: "skull_top": the ruler number at the top of the character's head: the skull with the hair lying on it counted; not ears, horns, a hat's or helmet's crest, a plume, spikes, hair sticking straight up, a halo or ring behind the head, or anything held up; "feet_bottom": the ruler number at the bottom of the feet (the soles), where the character stands.
End with only this JSON on its own line: {"skull_top": 0, "feet_bottom": 0}"""


def grey_png(arr_or_path):
    im = Image.open(arr_or_path).convert('RGBA') if isinstance(arr_or_path, str) else arr_or_path
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im); b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG'); return base64.b64encode(b.getvalue()).decode()


def haiku(sheet_path, ruler_path):
    content = [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/png', 'data': grey_png(sheet_path)}},
               {'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(open(ruler_path, 'rb').read()).decode()}},
               {'type': 'text', 'text': Q}]
    msg = {'type': 'user', 'message': {'role': 'user', 'content': content}}
    out = subprocess.run(['claude', '-p', '--model', 'claude-haiku-5-5', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
                          '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game art against layout rules and read points off rulers; you answer plainly.'],
                         input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0431-'), timeout=400).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return res['result'], res.get('total_cost_usd')


def run(slug):
    row = json.load(open(os.path.join(HERE, 'table', slug + '.json')))[0]; poses = json.load(open(os.path.join(HERE, 'poses', slug + '.json')))[0]['poses']; cm = row['height_cm']
    src = os.path.join(HERE, 'raw', f'{slug}-sheet.png'); im = np.asarray(Image.open(src).convert('RGBA')); H, W = im.shape[:2]
    cells, rows, lines, border = cells_of(im)
    res = {'source': os.path.relpath(src, HERE), 'size': [W, H], 'transparent_pct': round(100 * float((im[..., 3] < 10).mean()), 1),
           'alpha_partial_pct': round(100 * float(((im[..., 3] >= 10) & (im[..., 3] < 245)).mean()), 1),
           'row_heights': [y1 - y0 for y0, y1 in rows], 'lines': lines, 'lines_matched': sum(l['drawn_px'] is not None for l in lines['horizontal'] + lines['vertical']),
           'lines_expected': 2 + 3 + 2 + 2, 'border_cyan_pct': border, 'height_cm': cm}
    frames = {}
    for (x0, y0, x1, y1), n in zip(cells, NAMES):
        c = im[y0:y1, x0:x1]; f = figure(c); e = edges(f); ys, xs = np.where(f)
        frames[n] = {'cell': [int(x0), int(y0), int(x1), int(y1)], 'edges_px': e, 'pass': ok(e), 'feet_gap_px': int(c.shape[0] - 1 - ys.max()),
                     'alpha_top': int(ys.min()), 'alpha_bottom': int(ys.max()), 'alpha_height_px': int(ys.max() - ys.min() + 1),
                     'alpha_left': int(xs.min()), 'alpha_right': int(xs.max()), 'clear_right_px': int(c.shape[1] - 1 - xs.max())}
    res['frames'] = frames; res['frames_pass'] = sum(v['pass'] for v in frames.values())
    cy_, _, _ = masks(im)
    res['stray'] = {'row_lines_drawn': [list(map(int, b)) for b in bands(np.where(cy_.mean(1) > 0.5)[0])],
                    'bottom_40_rows_max_cyan_pct': round(100 * float(cy_[-40:].mean(1).max()), 1), 'top_8_rows_max_cyan_pct': round(100 * float(cy_[:8].mean(1).max()), 1),
                    'left_8_cols_max_cyan_pct': round(100 * float(cy_[:, :8].mean(0).max()), 1), 'right_8_cols_max_cyan_pct': round(100 * float(cy_[:, -8:].mean(0).max()), 1)}
    standing = [n for n in NAMES if n not in WIDE and n not in ('hurt', 'kneel', 'corpse') and not re.search(r'\bknee|kneel|crouch', poses[POSE[n]], re.I)]
    fi = frames['idle']
    res['standing_frames'] = standing
    res['standing_vs_idle_pct'] = {n: round(100 * frames[n]['alpha_height_px'] / fi['alpha_height_px'], 1) for n in standing}
    res['alpha_pct_of_cell'] = {n: round(100 * frames[n]['alpha_height_px'] / (frames[n]['cell'][3] - frames[n]['cell'][1]), 1) for n in NAMES}
    # the Haiku read
    x0, y0, x1, y1 = fi['cell']; idle = im[y0:y1, x0:x1].copy(); idle[..., 3] = np.where(figure(idle), idle[..., 3], 0)
    rp = os.path.join(HERE, 'raw', 'reads', f'{slug}-idle-ruler.jpg'); ruler(idle, rp)
    jp = os.path.join(HERE, 'raw', 'reads', f'{slug}-haiku.json')
    if os.path.exists(jp): rr = json.load(open(jp))
    else:
        text, usd = haiku(src, rp); rr = {'question': Q, 'images': [res['source'] + ' on mid-grey', os.path.relpath(rp, HERE)], 'answer_raw': text, 'cli_cost_usd': usd}
        json.dump(rr, open(jp, 'w'), indent=1)
    res['haiku'] = {'answer': rr['answer_raw'], 'cli_cost_usd': rr.get('cli_cost_usd')}
    m = re.findall(r'\{[^{}]*"skull_top"[^{}]*\}', rr['answer_raw'])
    if m:
        ans = json.loads(m[-1]); head, feet = float(ans['skull_top']), float(ans['feet_bottom']); ppc = (feet - head) / cm
        res['idle_read'] = {'skull_top_px': head, 'feet_bottom_px': feet, 'alpha_top_px': fi['alpha_top'], 'alpha_bottom_px': fi['alpha_bottom'],
                            'head_vs_alpha_top_px': round(head - fi['alpha_top'], 1), 'feet_vs_alpha_bottom_px': round(feet - fi['alpha_bottom'], 1),
                            'head_to_feet_pct_of_cell': round(100 * (feet - head) / (y1 - y0), 1), 'px_per_cm': round(ppc, 4)}
    else:
        ppc = fi['alpha_height_px'] / cm; res['idle_read'] = {'error': 'no JSON in the answer; the scale falls back to the idle alpha height', 'px_per_cm': round(ppc, 4)}
    s = PPC_CANVAS / ppc; res['cut_scale'] = round(s, 4)
    frs = []
    for (x0, y0, x1, y1), n in zip(cells, NAMES):
        c = im[y0:y1, x0:x1].copy(); f = figure(c); c[..., 3] = np.where(f, c[..., 3], 0); ys, xs = np.where(f); g = int(ys.max()); top = int(ys.min()); fh = g - top
        bandm = f[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]
        if n in WIDE: bandm = bandm[:, :bandm.shape[1] // 2]
        bx = np.where(bandm)[1]; ax = float(np.median(bx)) if len(bx) else c.shape[1] / 2
        img = Image.fromarray(c, 'RGBA'); img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
        cv = Image.new('RGBA', (2 * CAN if n in WIDE else CAN, CAN)); cv.paste(img, (round(CAN / 2 - ax * s), round(GROUND - g * s)), img)
        cv.save(os.path.join(HERE, 'raw', 'cut', f'{slug}-{n}.webp'), 'WEBP', lossless=True, exact=True); frs.append(cv)
    res['cut_frames_touching_canvas_edge'] = [n for n, cv in zip(NAMES, frs) if (a := np.asarray(cv)[..., 3] > 20)[:, :1].any() or a[:, -1:].any() or a[:1].any()]
    json.dump(res, open(os.path.join(HERE, 'checks', slug + '.json'), 'w'), indent=1)
    return res


if __name__ == '__main__':
    for slug in sys.argv[1:]:
        r = run(slug)
        print(json.dumps({'slug': slug, 'size': r['size'], 'transparent_pct': r['transparent_pct'], 'rows': r['row_heights'], 'lines_matched': f"{r['lines_matched']}/{r['lines_expected']}",
                          'border': r['border_cyan_pct'], 'frames_pass': r['frames_pass'], 'fails': {k: v['edges_px'] for k, v in r['frames'].items() if not v['pass']},
                          'feet_gaps': {k: v['feet_gap_px'] for k, v in r['frames'].items()}, 'standing_vs_idle_pct': r['standing_vs_idle_pct'],
                          'idle_read': r['idle_read'], 'stray': r['stray'], 'cut_edge': r['cut_frames_touching_canvas_edge']}))
        print(r['haiku']['answer'])
