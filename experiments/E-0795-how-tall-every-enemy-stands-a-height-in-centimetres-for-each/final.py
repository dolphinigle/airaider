"""E-0795: final.py: sizes.json, the size of every enemy for the game: {sheet: {"cm": from the ground to the crown as it stands in its picture, "pxPerCm": the sheet's pixels for one of those cm}}. So a picture is drawn at (points a cm) / pxPerCm.
cm = height x how upright it stands (bent.json); then no wider than WIDE (only what has no two legs: a beast that carries its head low would get huge) and no higher than HIGH.  final.py page DIR: 20 by chance beside a merc."""
import json, random, sys, collections; sys.path.insert(0, '.'); import heights as H
from concurrent.futures import ThreadPoolExecutor
WIDE = {'boss': 1120, 'elite': 660, 'normal': 600}   # points on the stage at H.CM points a cm
HIGH = {'boss': 1020, 'elite': 760, 'normal': 700}    # the whole figure, wings, tail and weapon too; the dragon the designer liked is 1,020 high and runs off the top a little
def size(k, h, b):
    d = json.loads((H.SHEETS / f'{k}.json').read_text())['poses']['idle']; x0, y0, x1, y1 = d['box']; P = d['points']; crown = P.get('crown', [0, 0])[1]
    over = crown > P.get('chest', [0, 1])[1]   # head below the chest: on its hands, hanging, or a head that hangs low; then the height is the whole figure's
    tall = (d['low'] - (0 if over else crown)) * (y1 - y0); cm = h[k] * (1 if over else H.SHARE[b[k]]); z = cm * H.CM / tall; most = []
    if b[k] == 'OTHER': most.append(WIDE[H.ALL[k]['rank']] / (x1 - x0))
    most.append(HIGH[H.ALL[k]['rank']] / (d['low'] * (y1 - y0))); cut = min(most) < z; z = min([z] + most)
    return k, {'cm': round(z * tall / H.CM), 'pxPerCm': round(H.CM / z, 3)}, z * (x1 - x0), 'over' if over else 'cut' if cut else ''
if __name__ == '__main__':
    h, b = H.have(), H.bends(); assert set(h) == set(b) == set(H.ALL)
    with ThreadPoolExecutor(4) as p: got = list(p.map(lambda k: size(k, h, b), H.ALL))
    S = {k: v for k, v, _, _ in got}; (H.HERE / 'sizes.json').write_text('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in S.items()) + '\n}\n')
    print(len(S), 'sizes', collections.Counter((c, H.ALL[k]['rank']) for k, _, _, c in got if c)); print('widest', [(k, round(w), s['cm']) for k, s, w, _ in sorted(got, key=lambda g: -g[2])[:8]]); print('lowest', [(k, s['cm']) for k, s, _, _ in sorted(got, key=lambda g: g[1]['cm'])[:8]])
    print('two legs and wider than 700:', [(k, round(w)) for k, s, w, c in got if c != 'cut' and w > 700][:12], sum(w > 700 for _, _, w, c in got if c != 'cut'))
