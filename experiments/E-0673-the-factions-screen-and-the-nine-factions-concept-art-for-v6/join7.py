"""Round 14: bar 2 set by numbers: every number made from the drawing's own digits, so any value can stand; no tug of war (Control and Defiance: a drawn thing each), the grace weeks left small after free Prestige's change, the raid beside the week.
-> raw/look/w-bar-p.png, w-at.json (an ordinary week) and w-bar-full.png (every number at its longest). python3 join7.py"""
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd
import join6 as J
from join6 import W, HT, E, B, A, PAP, piece, row, icon, button
Z = .84; _ic, _icon = J.ic, J.icon; J.ic = lambda a, b, c, d, h: _ic(a, b, c, d, round(h * Z)); icon = lambda n, z, turn=0: _icon(n, round(z * Z), turn) # the things' heights below are for a bar of 60
DH, SH, INK, UP, DOWN, RED = 27, 17, (38, 26, 18), (52, 84, 36), (150, 34, 22), (150, 34, 22)
INKF = np.array(INK) / 235
G = {'0': (661, 692, 282, 339), '1': (564, 587, 283, 339), '2': (601, 629, 283, 339), '3': (307, 328, 624, 671), '4': (629, 660, 283, 339), '5': (1079, 1109, 284, 340), '6': (1398, 1432, 282, 341), '7': (1036, 1070, 284, 340), '8': (1484, 1519, 281, 342), '/': (1432, 1456, 281, 349), ',': (587, 599, 325, 348), '.': (1065, 1077, 326, 340), '+': (839, 857, 304, 328), '-': (145, 154, 644, 649)}
def glyph(c): # how much ink, 0 to 1, in the digit's own box; only its own shape, not a neighbour's foot
    s, (x0, x1, y0, y1) = ('q', (1247, 1286, 499, 570)) if c == '9' else ('p', G[c]); k = A[s][y0 - 2:y1 + 2, x0 - 2:x1 + 2] / PAP[s]; m = np.clip((.86 - k.mean(2)) / .5, 0, 1); L, n = nd.label(m > .25, np.ones((3, 3))); r = nd.sum(m, L, range(1, n + 1)); return m * nd.binary_dilation(L == 1 + int(np.argmax(r)), iterations=2)
GL = {c: glyph(c) for c in [*G, '9']}
def num(t, h=None, col=INK, dy=0): # a number h px high in one colour -> factor picture
    h = h or DH; col = np.array(col) / 235; r = []
    for c in t:
        g = GL[c]; z = h / 57 if c in ',.+-' else h * 1.12 / g.shape[0] if c == '/' else (h + 2) / g.shape[0]; w, q = max(2, round(g.shape[1] * z)), max(2, round(g.shape[0] * z)); m = np.asarray(Image.fromarray(g.astype('f4')).resize((w, q), Image.LANCZOS)).clip(0, 1); o = np.ones((HT, w, 3)); mid = (HT - 3) // 2 + dy; t0 = {',': mid + h // 2 - round(h * .16), '.': mid + h // 2 - q + 2}.get(c, mid - q // 2); o[t0:t0 + q] = 1 - m[..., None] * (1 - col); r.append(o)
    return np.concatenate(r, 1)
def word(t, h, col, dy=0): # small capitals beside a number, the drawing has none: a heavy serif, h px high
    from PIL import ImageDraw, ImageFont; f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', h * 6); b = f.getbbox(t); i = Image.new('L', (b[2] - b[0], b[3] - b[1])); ImageDraw.Draw(i).text((-b[0], -b[1]), t, font=f, fill=255); m = np.asarray(i.resize((round(i.width * h / i.height * .92), h), Image.LANCZOS)) / 255; o = np.ones((HT, m.shape[1], 3)); y = (HT - 3 - h) // 2 + dy; o[y:y + h] = 1 - m[..., None] * (1 - np.array(col) / 235); return o
def gauge(w, f, g, h=9): # a slim printed bar, w wide: f of it filled, the week's gain to g paler; one carved line round it, a light line along its top
    Z = 6; H = h * Z; a = np.ones((H, w * Z, 3)) * np.array([.98, .95, .87]); x = np.arange(w * Z) / (w * Z); a[:, x < g] = [.76, .50, .84]; a[:, x < f] = [.40, .14, .48]; a[Z:int(2.6 * Z), x < f] = [.62, .38, .68]; a[:, abs(x - f) < .6 / w] = INKF
    yy, xx = np.mgrid[:H, :w * Z]; r = H / 2; dx = np.maximum(np.maximum(r - xx, xx - (w * Z - r)), 0); d = np.hypot(dx, yy - r + .5); a[d > r - 1.5 * Z] = INKF; a[d > r] = 1
    return np.stack([np.asarray(Image.fromarray(a[..., i].astype('f4')).resize((w, h), Image.LANCZOS)) for i in range(3)], 2).clip(0, 1)
def prestige(v, sg): # the gem; free Prestige, its change and the grace weeks in one line; under them how near the next reward is (the designer: "underneath the prestige the bar should return"), the gift at its end
    top = np.roll(row(num(v['free']), 3, sg(v['dfree']), 9, icon('Time / Grace weeks', 24, 90), 3, num(v['grace'][0], SH)), -7, 0); gift = np.roll(icon('Company numbers / Next prize', 21), 11, 0); held, n = v['next'][:2]; lo = v['next'][3]; to = v['next'][2]; q = lambda z: min(max((z - lo) / (to - lo), 0), 1); w = max(top.shape[1], 90) + 12; o = np.ones((HT, w, 3)); o[:, :top.shape[1]] = top; o[:, w - gift.shape[1]:] *= gift
    k = gauge(w - gift.shape[1] - 1, q(n), q(n + held)); o[35:44, :k.shape[1]] *= k; return row(J.ic(707, 768, 270, 351, 40), 4, o)
def shield(n): # the tier on the drawn shield: another number means the drawn 3 painted out
    k = J.ic(313, 411, 253, 368, 50)
    if n == '3': return k
    h, w = k.shape[:2]; yy, xx = np.mgrid[:h, :w]; box = (abs(xx - w / 2) < w * .25) & (abs(yy - h * .46) < h * .27); fc = np.median(k[box & (k.max(2) < .62)].reshape(-1, 3), 0); m = nd.gaussian_filter(box.astype(float), 1.2)[..., None]; k = k * (1 - m) + fc * m; g = num(n, 19, (0, 0, 0)); g = g[:, :w]; a = 1 - g[..., 0]; x = (w - a.shape[1]) // 2; k[:, x:x + a.shape[1]] = k[:, x:x + a.shape[1]] * (1 - np.roll(a, -2, 0)[..., None]) + np.array([.99, .93, .8]) * np.roll(a, -2, 0)[..., None]; return k
def leaf(n): # the drawn leaf with "Week" and its number (the designer: "the leaf was better" than the mural); another number than 14 is set under the word
    k = piece('p', 14, 256, 251, 368, 45)
    if n == '14': return k
    z = k.shape[1] / 246; x = round((153 - 12) * z); g = num(n, 26, dy=5); o = np.ones((HT, max(k.shape[1], x + g.shape[1]), 3)); o[:, :k.shape[1]] = k; o[round((288 - 249) * z):, x:] = 1; o[:, round((214 - 12) * z):] = 1; o[:, x:x + g.shape[1]] *= g; return o
def week(n, season=0): # not used since round 18: the season's woodcut (raw/pics/seasons.png, four strips: autumn, winter, spring, summer) from the bar's left edge to just past the number; the drawn "Week" and its number on it, glowing white -> picture, not factors
    im = Image.open('raw/pics/seasons.png').convert('RGB'); y0, y1 = ((6, 322), (331, 628), (637, 930), (939, 1248))[season]; im = im.crop((3, y0, im.width - 3, y1)); mw = round(im.width * HT / im.height); m = np.asarray(im.resize((mw, HT), Image.LANCZOS)).astype(float)
    q = A['p'][255:288, 121:212] / PAP['p']; c = np.clip((.86 - q.mean(2)) / .5, 0, 1); L, k = nd.label(c > .25, np.ones((3, 3))); keep = np.isin(L, [i + 1 for i, b in enumerate(nd.find_objects(L)) if b[1].start >= 3 and b[0].stop - b[0].start < 31]); c = c * nd.binary_dilation(keep, iterations=1); z = 17 / 28; c = np.asarray(Image.fromarray(c.astype('f4')).resize((round(c.shape[1] * z), round(33 * z)), Image.LANCZOS)).clip(0, 1)
    g = 1 - num(n, 31, (0, 0, 0))[..., 0]; w = max(c.shape[1], g.shape[1]); x = 84; W1 = x + w + 26; ink = np.zeros((HT, W1)); ink[3:3 + c.shape[0], x + (w - c.shape[1]) // 2:][:, :c.shape[1]] = c; ink[8:, x + (w - g.shape[1]) // 2:][:, :g.shape[1]] = np.maximum(ink[8:, x + (w - g.shape[1]) // 2:][:, :g.shape[1]], g[:HT - 8])
    m = m[:, :W1] if mw >= W1 else np.concatenate([m, m[:, -1:].repeat(W1 - mw, 1)], 1); glow = np.clip(nd.gaussian_filter(nd.binary_dilation(ink > .3, iterations=2).astype(float), 2.2) * 1.25, 0, 1)[..., None] * .9; m = m * (1 - glow) + np.array([255, 251, 240]) * glow; m = m * (1 - ink[..., None]) + np.array(INK) * ink[..., None]; return m
def against(a, b): # the greater one's side: > held, < not
    s = Image.new('L', (52, 80)); from PIL import ImageDraw; d = ImageDraw.Draw(s); p = [(8, 10), (44, 40), (8, 70)]; p = p if a >= b else [(52 - x, y) for x, y in p]; d.line(p, fill=255, width=11, joint='curve'); m = np.asarray(s.resize((12, 18), Image.LANCZOS)) / 255; o = np.ones((HT, 12, 3)); t = (HT - 3 - 18) // 2; o[t:t + 18] = 1 - m[..., None] * (1 - np.array(INK if a >= b else RED) / 235); return o
def bar(v, out, js=None, size=0): # a full bar takes all its numbers one size down together, so that its gaps stay (size 1, 2)
    global DH, SH; DH, SH = ((27, 17), (25, 16), (22, 15))[size]
    sg = lambda s: num(s, SH, UP if s[0] == '+' else DOWN); K = v['control'], v['defiance']; hold = K[0] >= K[1]
    wk = leaf(v['week'])
    T = [[(wk, f"Week {v['week']}, autumn"), (row(J.ic(924, 982, 597, 656, 40), 4, num(v['raid'], col=RED), 0, word('WK', 12, RED, 5)), f"Next: a raid on the fort, in {v['raid']} weeks")],
         [(shield(v['tier']), f"Prestige tier {v['tier']}"), (row(J.ic(457, 556, 262, 361, 44), 4, num(v['gold'])), 'Gold'), (prestige(v, sg), f"Free Prestige: {v['free']}, {v['dfree'][1:]} more after this week. Grace: {v['grace'][0]} of {v['grace'][2:]} weeks left. Next reward at {v['next'][2]} Prestige: {v['next'][1]} now")],
         [(row(J.ic(1234, 1366, 251, 359, 48), 4, num(v['manpower'])), 'Manpower: %s of %s used' % tuple(v['manpower'].split('/'))), (row(J.ic(925, 1032, 250, 370, 50), 4, num(v['morale']), 3, sg(v['dmorale'])), f"The mercs' average Morale: {v['morale']}, {v['dmorale'][1:]} more after this week")],
         [(row(J.ic(9, 87, 596, 686, 42), 4, num(v['terror']), 3, sg(v['dterror'])), f"The thralls' average Terror: {v['terror']}, {v['dterror'][1:]} less after this week"), (row(J.ic(221, 305, 600, 692, 44), 4, num(v['captives'])), 'Captives: %s, in %s cells' % tuple(v['captives'].split('/'))),
          (row(icon('Company numbers / Control', 40), 4, num(str(K[0])), 7, against(*K), 7, num(str(K[1]), col=INK if hold else RED), 4, icon('Company numbers / Defiance', 40)), f"Control {K[0]} against the thralls' Defiance {K[1]}: {'held' if hold else 'not held'}")],
         [(row(J.ic(1053, 1105, 615, 677, 38), 4, num(v['injured'])), f"{v['injured']} injured"), (row(J.ic(1152, 1204, 611, 674, 40), 4, num(v['leaving'])), f"{v['leaving']} will leave soon")], [(J.ic(1246, 1297, 608, 677, 38), 'Settings')]]
    T = [[i for i in g if not i[1].startswith(v.get('hide', '-'))] for g in T]; T = [g for g in T if g] # what the company does not have yet is left out
    n = sum(map(len, T)); free = W - B - 2 * E - sum(k.shape[1] for g in T for k, _ in g); w = free / (n - len(T) + 2 * (len(T) - 1)); print(out, 'size', size, 'things', n, 'free', free, 'gap', round(w, 1))
    wide = w > 34; w = min(w, 34) # few things stand together at the left, only the settings at the right end
    if w < 9 and size < 2: return bar(v, out, js, size + 1)
    O = np.asarray(Image.open('raw/look/bar-paper.png').convert('RGB').resize((W, HT), Image.LANCZOS)).astype(float).copy(); x = E; pos = []
    for i, g in enumerate(T):
        if wide and i == len(T) - 1: x = W - B - E - sum(k.shape[1] for k, _ in g) - w * .5
        for j, (k, t) in enumerate(g): a = round(x); O[:, a:a + k.shape[1]] *= k; pos.append((a, a + k.shape[1], t)); x += k.shape[1] + (w if j < len(g) - 1 else 0)
        if i < len(T) - 1: c = round(x + w); O[10:HT - 11, c:c + 2] = O[10:HT - 11, c:c + 2] * .45 + np.array([110, 80, 48]) * .55; x += 2 * w
    O[:, W - B:] = np.asarray(button(B, HT)); Image.fromarray(O.clip(0, 255).astype('u1')).save(f'raw/look/{out}.png'); print([(a, b) for a, b, _ in pos])
    if js: json.dump(pos, open(f'raw/look/{js}.json', 'w'))
if __name__ == '__main__':
    bar(dict(week='14', tier='3', gold='1,240', free='46', dfree='+6', next=(6, 139, 150, 120), grace='2/3', morale='7.5', dmorale='+0.3', manpower='16/18', terror='5.6', dterror='-0.2', captives='3/4', control=12, defiance=9, raid='2', injured='2', leaving='1'), 'w-bar-p', 'w-at')
    bar(dict(week='500', tier='20', gold='100,000', free='9,000', dfree='+150', next=(150, 9210, 9500, 9000), grace='2/3', morale='85.7', dmorale='+5.5', manpower='40.5/50', terror='80.5', dterror='-22.5', captives='20/24', control=311, defiance=277, raid='12', injured='12', leaving='3'), 'w-bar-full') # the designer's busy week
    bar(dict(week='2', tier='1', gold='85', free='3', dfree='+2', next=(2, 13, 20, 10), grace='3/3', morale='6.1', dmorale='+0.2', manpower='4/8', terror='0', dterror='-0', captives='0/0', control=0, defiance=0, raid='9', injured='0', leaving='0', hide=("The thralls'", 'Captives', 'Control', '0 ')), 'w-bar-early', 'w-early') # the second week
