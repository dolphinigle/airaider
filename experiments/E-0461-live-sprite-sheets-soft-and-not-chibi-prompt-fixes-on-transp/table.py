"""E-0461: the numbers table. Per merc and variant (L0 the live sheet re-cut, A/B/C two samples each): Laplacian sharpness of the cut
idle, hurt and attack (figure and head), the same on the raw sheet's idle cell (native px, no cut scaling), the edge fade, and the
Haiku head ratio (headread.jsonl, median of its reads). Writes measures.json and prints a markdown table.
  python3 table.py"""
import glob, json, os, statistics as st
import numpy as np
from PIL import Image
from measure import measure, lap_var, erode
from native_any import idle_stats

HERE = os.path.dirname(os.path.abspath(__file__))
MERCS = ['m155-mxac22y2', 'm225-mxaezb12', 'm17-mx6cg20h']
FRAMES = ['idle', 'hurt', 'attack']
SET = {'m155-mxac22y2': 'dragonkin-man', 'm225-mxaezb12': 'wolfkin-man', 'm17-mx6cg20h': 'southerner-woman'}
UNITS = '/home/irvan/airaider/1/v5/public/img/units'


def native_idle(sheet):
    """the raw sheet's idle cell (top-left, inset 8 px from the template's lines), cyan removed: figure and head sharpness at the drawn size"""
    a = np.asarray(Image.open(sheet).convert('RGBA')).astype(np.float64)[8:332 - 8, 0:251 - 8]
    rgb, al = a[..., :3], a[..., 3].copy()
    cy = (rgb[..., 0] < 90) & (rgb[..., 1] > 180) & (rgb[..., 2] > 180); al[cy] = 0
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    solid = erode(al >= 250, 2)
    rows = np.where((al >= 128).sum(1) >= 3)[0]; t, b = rows[0], rows[-1] + 1
    head = np.zeros_like(solid); head[t:t + int(0.22 * (b - t))] = True
    # edge fade: partly clear px (alpha 8..247) per outline px, E-0437's measure
    s = al >= 248; part = (al > 8) & (al < 248)
    edge = s.copy(); edge[1:-1, 1:-1] = s[1:-1, 1:-1] & ~(s[:-2, 1:-1] & s[2:, 1:-1] & s[1:-1, :-2] & s[1:-1, 2:])
    return {'n_sharp': round(lap_var(lum, solid) or 0), 'n_head': round(lap_var(lum, solid & head) or 0), 'n_h': int(b - t),
            'fade': round(part.sum() / max(1, edge.sum()), 2)}


def heads():
    p = os.path.join(HERE, 'raw', 'headread.jsonl'); out = {}
    if os.path.exists(p):
        for l in open(p):
            if l.strip():
                r = json.loads(l)
                if r.get('head_ratio') and r['head_ratio'] <= 0.45: out.setdefault(r['file'], []).append(r['head_ratio'])  # a chin read past 45% of the figure is a misread (the chin put at the belt)
    return out


def row(d):
    r = {}
    for fr in FRAMES:
        m = measure(os.path.join(d, f'u-{fr}.webp')); r[f'{fr}_sharp'] = m['sharp']; r[f'{fr}_head'] = m['head_sharp']
    r.update(native_idle(os.path.join(d, 'sheet.png')))
    sh = os.path.join(d, 'sheet-opaque.png') if os.path.exists(os.path.join(d, 'sheet-opaque.png')) else os.path.join(d, 'sheet.png')
    r.update(idle_stats(sh))
    return r


if __name__ == '__main__':
    os.chdir(HERE)
    H = heads(); allr = {}
    for mc in MERCS:
        for d in sorted(glob.glob(f'raw/{mc}/*/')):
            v = os.path.basename(d.rstrip('/'))
            if not os.path.exists(os.path.join(d, 'u-idle.webp')): continue
            r = row(d)
            hr = [x for fr in ('idle', 'idle-b', 'serious', 'hurt') for x in H.get(os.path.join(d, f'u-{fr}.webp').replace('//', '/'), [])]
            r['head_ratio'] = round(st.median(hr), 3) if hr else None; r['head_reads'] = len(hr)
            allr[f'{mc}/{v}'] = r
        # the E-0354 set: medians over the race-gender's rows
        rows = []
        for fr in FRAMES:
            ms = [measure(p) for p in sorted(glob.glob(f'{UNITS}/{SET[mc]}/*-{fr}.webp'))]
            rows.append((fr, st.median(m['sharp'] for m in ms), st.median(m['head_sharp'] for m in ms)))
        r = {f'{fr}_sharp': round(a) for fr, a, b in rows} | {f'{fr}_head': round(b) for fr, a, b in rows}
        hr = [x for f, xs in H.items() if f'/units/{SET[mc]}/' in f for x in xs]
        r['head_ratio'] = round(st.median(hr), 3) if hr else None; r['head_reads'] = len(hr)
        e354 = sorted(glob.glob(f'/home/irvan/airaider/4/experiments/E-0354-*/raw/full/{SET[mc]}__*-sheet.png'))[:11]
        ns = [idle_stats(p) for p in e354]
        for k in ('grain', 'edge99', 'half_var'): r[k] = round(st.median(x[k] for x in ns), 1)
        allr[f'{mc}/set'] = r
    json.dump(allr, open('measures.json', 'w'), indent=1)
    cols = ['idle_sharp', 'idle_head', 'hurt_sharp', 'hurt_head', 'attack_sharp', 'attack_head', 'half_var', 'edge99', 'grain', 'fade', 'head_ratio']
    print('| merc/variant | ' + ' | '.join(cols) + ' |'); print('|' + '---|' * (len(cols) + 1))
    for k, r in allr.items():
        print(f'| {k} | ' + ' | '.join(str(r.get(c, '')) for c in cols) + ' |')
    # per-variant means of the ratio to the merc's L0 (A, B, C pooled over mercs and samples)
    print()
    for c in ['idle_sharp', 'idle_head', 'hurt_sharp', 'hurt_head', 'attack_sharp', 'attack_head', 'half_var', 'edge99', 'grain', 'fade', 'head_ratio']:
        out = []
        for v in 'ABCD':
            # normalise per merc by that merc's A mean, then average
            rel = []
            for mc in MERCS:
                base = [allr[f'{mc}/A{n}'][c] for n in '12' if allr.get(f'{mc}/A{n}', {}).get(c)]
                vals = [allr[f'{mc}/{v}{n}'][c] for n in '12' if allr.get(f'{mc}/{v}{n}', {}).get(c) is not None]
                if base and vals: rel += [x / st.mean(base) for x in vals]
            out.append(f'{v} {st.mean(rel):.2f}' if rel else f'{v} -')
        print(f'{c}: relative to A (per merc, mean of samples): ' + ', '.join(out))
