"""E-0436: cut the Codex boss sheets with E-0431 cut.py's functions, unchanged (cells from the drawn lines, the figure mask, the edge check,
one Haiku read a sheet for the idle's skull top and feet). Codex returns the sheet at its own size (1402 x 1122 here, close to the template's
1280 x 1008 shape); it is scaled to 1280 wide, aspect kept (1280 x 1024), before the cut. Rows (height, poses) from rows.json (prompts.mjs).
  python3 cut.py <id ...>   raw/<id>-sheet.png -> raw/cut/<id>-<frame>.webp, checks/<id>.json"""
import glob, importlib.util, json, os, re, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('c431', glob.glob(os.path.join(HERE, '..', 'E-0431-*', 'cut.py'))[0]); C = importlib.util.module_from_spec(spec); spec.loader.exec_module(C)
ROWS = json.load(open(os.path.join(HERE, 'rows.json')))
for d in ('raw/cut', 'raw/reads', 'checks'): os.makedirs(os.path.join(HERE, d), exist_ok=True)


def run(sid):
    row = ROWS[sid]; poses = row['poses']; cm = row['height_cm']
    orig = os.path.join(HERE, 'raw', f'{sid}-sheet.png'); o = Image.open(orig).convert('RGBA')
    src = os.path.join(HERE, 'raw', f'{sid}-sheet-1280.png'); o.resize((1280, round(o.height * 1280 / o.width)), Image.LANCZOS).save(src)
    im = np.asarray(Image.open(src).convert('RGBA')); H, W = im.shape[:2]
    cells, rows, lines, border = C.cells_of(im)
    res = {'source': os.path.relpath(orig, HERE), 'codex_size': list(o.size), 'size': [W, H], 'transparent_pct': round(100 * float((im[..., 3] < 10).mean()), 1),
           'row_heights': [y1 - y0 for y0, y1 in rows], 'lines_matched': sum(l['drawn_px'] is not None for l in lines['horizontal'] + lines['vertical']), 'lines_expected': 9,
           'border_cyan_pct': border, 'height_cm': cm}
    frames = {}
    for (x0, y0, x1, y1), n in zip(cells, C.NAMES):
        c = im[y0:y1, x0:x1]; f = C.figure(c); e = C.edges(f); ys, xs = np.where(f)
        frames[n] = {'cell': [int(x0), int(y0), int(x1), int(y1)], 'edges_px': e, 'pass': C.ok(e), 'feet_gap_px': int(c.shape[0] - 1 - ys.max()),
                     'alpha_top': int(ys.min()), 'alpha_bottom': int(ys.max()), 'alpha_height_px': int(ys.max() - ys.min() + 1)}
    res['frames'] = frames; res['frames_pass'] = sum(v['pass'] for v in frames.values())
    fi = frames['idle']; x0, y0, x1, y1 = fi['cell']
    idle = im[y0:y1, x0:x1].copy(); idle[..., 3] = np.where(C.figure(idle), idle[..., 3], 0)
    rp = os.path.join(HERE, 'raw', 'reads', f'{sid}-idle-ruler.jpg'); C.ruler(idle, rp)
    jp = os.path.join(HERE, 'raw', 'reads', f'{sid}-haiku.json')
    if os.path.exists(jp): rr = json.load(open(jp))
    else:
        text, usd = C.haiku(src, rp); rr = {'question': C.Q, 'answer_raw': text, 'cli_cost_usd': usd}; json.dump(rr, open(jp, 'w'), indent=1)
    res['haiku'] = rr['answer_raw']
    m = re.findall(r'\{[^{}]*"skull_top"[^{}]*\}', rr['answer_raw'])
    if m:
        a = json.loads(m[-1]); ppc = (float(a['feet_bottom']) - float(a['skull_top'])) / cm; res['idle_read'] = {**a, 'px_per_cm': round(ppc, 4)}
    else:
        ppc = fi['alpha_height_px'] / cm; res['idle_read'] = {'error': 'no JSON; scale from the idle alpha height', 'px_per_cm': round(ppc, 4)}
    s = C.PPC_CANVAS / ppc; res['cut_scale'] = round(s, 4); CAN, GROUND = C.CAN, C.GROUND
    for (x0, y0, x1, y1), n in zip(cells, C.NAMES):
        c = im[y0:y1, x0:x1].copy(); f = C.figure(c); c[..., 3] = np.where(f, c[..., 3], 0); ys, xs = np.where(f); g = int(ys.max()); top = int(ys.min()); fh = g - top
        bandm = f[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]
        if n in C.WIDE: bandm = bandm[:, :bandm.shape[1] // 2]
        bx = np.where(bandm)[1]; ax = float(np.median(bx)) if len(bx) else c.shape[1] / 2
        img = Image.fromarray(c, 'RGBA'); img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
        cv = Image.new('RGBA', (2 * CAN if n in C.WIDE else CAN, CAN)); cv.paste(img, (round(CAN / 2 - ax * s), round(GROUND - g * s)), img)
        cv.save(os.path.join(HERE, 'raw', 'cut', f'{sid}-{n}.webp'), 'WEBP', lossless=True, exact=True)
    json.dump(res, open(os.path.join(HERE, 'checks', sid + '.json'), 'w'), indent=1)
    return res


if __name__ == '__main__':
    for sid in sys.argv[1:]:
        r = run(sid)
        print(json.dumps({'id': sid, 'transparent_pct': r['transparent_pct'], 'rows': r['row_heights'], 'lines': f"{r['lines_matched']}/9", 'border': r['border_cyan_pct'],
                          'frames_pass': r['frames_pass'], 'fails': {k: v['edges_px'] for k, v in r['frames'].items() if not v['pass']}, 'idle_read': r['idle_read']}))
