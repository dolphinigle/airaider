"""Round 14: bar 2 set by numbers: every number made from the drawing's own digits, so any value can stand; no tug of war (Control and Defiance: a drawn thing each), the grace weeks small under free Prestige's change.
-> raw/look/w-bar-p.png, w-at.json (an ordinary week) and w-bar-full.png (every number at its longest). python3 join7.py"""
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd
import join6 as J
from join6 import W, HT, E, B, A, PAP, piece, row, icon, button
DH, SH, INK, UP, DOWN, RED = 28, 18, (38, 26, 18), (52, 84, 36), (150, 34, 22), (150, 34, 22)
G = {'0': (661, 692, 282, 339), '1': (564, 587, 283, 339), '2': (601, 629, 283, 339), '3': (307, 328, 624, 671), '4': (629, 660, 283, 339), '5': (1079, 1109, 284, 340), '6': (1398, 1432, 282, 341), '7': (1036, 1070, 284, 340), '8': (1484, 1519, 281, 342), '/': (1432, 1456, 281, 349), ',': (587, 599, 325, 348), '.': (1065, 1077, 326, 340), '+': (839, 857, 304, 328), '-': (145, 154, 644, 649)}
def glyph(c): # how much ink, 0 to 1, in the digit's own box; only its own shape, not a neighbour's foot
    s, (x0, x1, y0, y1) = ('q', (1247, 1286, 499, 570)) if c == '9' else ('p', G[c]); k = A[s][y0 - 2:y1 + 2, x0 - 2:x1 + 2] / PAP[s]; m = np.clip((.86 - k.mean(2)) / .5, 0, 1); L, n = nd.label(m > .25, np.ones((3, 3))); r = nd.sum(m, L, range(1, n + 1)); return m * nd.binary_dilation(L == 1 + int(np.argmax(r)), iterations=2)
GL = {c: glyph(c) for c in [*G, '9']}
def num(t, h=DH, col=INK, dy=0): # a number h px high in one colour -> factor picture
    col = np.array(col) / 235; r = []
    for c in t:
        g = GL[c]; z = h / 57 if c in ',.+-' else h * 1.12 / g.shape[0] if c == '/' else (h + 2) / g.shape[0]; w, q = max(2, round(g.shape[1] * z)), max(2, round(g.shape[0] * z)); m = np.asarray(Image.fromarray(g.astype('f4')).resize((w, q), Image.LANCZOS)).clip(0, 1); o = np.ones((HT, w, 3)); mid = (HT - 3) // 2 + dy; t0 = {',': mid + h // 2 - round(h * .16), '.': mid + h // 2 - q + 2}.get(c, mid - q // 2); o[t0:t0 + q] = 1 - m[..., None] * (1 - col); r.append(o)
    return np.concatenate(r, 1)
def under(a, b): # two small lines, one over the other, left edges together
    w = max(a.shape[1], b.shape[1]); f = lambda k: np.concatenate([k, np.ones((HT, w - k.shape[1], 3))], 1); return f(a) * f(b)
def at(k, dy): return np.roll(k, dy, 0)
def shield(n): # the tier on the drawn shield: another number means the drawn 3 painted out
    k = J.ic(313, 411, 253, 368, 50)
    if n == '3': return k
    h, w = k.shape[:2]; yy, xx = np.mgrid[:h, :w]; box = (abs(xx - w / 2) < w * .25) & (abs(yy - h * .46) < h * .27); fc = np.median(k[box & (k.max(2) < .62)].reshape(-1, 3), 0); m = nd.gaussian_filter(box.astype(float), 1.2)[..., None]; k = k * (1 - m) + fc * m; g = num(n, 22, (0, 0, 0)); g = g[:, :w]; a = 1 - g[..., 0]; x = (w - a.shape[1]) // 2; k[:, x:x + a.shape[1]] = k[:, x:x + a.shape[1]] * (1 - np.roll(a, -2, 0)[..., None]) + np.array([.99, .93, .8]) * np.roll(a, -2, 0)[..., None]; return k
def week(n, k): # the drawn leaf and word stay, the number under the word is another
    z = k.shape[1] / 246; x = round((153 - 12) * z); g = num(n, 31, dy=6); o = np.ones((HT, max(k.shape[1], x + g.shape[1]), 3)); o[:, :k.shape[1]] = k; o[round((288 - 249) * z):, x:] = 1; o[:, round((214 - 12) * z):] = 1; o[:, x:x + g.shape[1]] *= g; return o
def against(a, b): # the greater one's side: > held, < not
    s = Image.new('L', (52, 80)); from PIL import ImageDraw; d = ImageDraw.Draw(s); p = [(8, 10), (44, 40), (8, 70)]; p = p if a >= b else [(52 - x, y) for x, y in p]; d.line(p, fill=255, width=11, joint='curve'); m = np.asarray(s.resize((13, 20), Image.LANCZOS)) / 255; o = np.ones((HT, 13, 3)); t = (HT - 3 - 20) // 2; o[t:t + 20] = 1 - m[..., None] * (1 - np.array(INK if a >= b else RED) / 235); return o
def bar(v, out, js=None):
    sg = lambda s: num(s, SH, UP if s[0] == '+' else DOWN); K = v['control'], v['defiance']; hold = K[0] >= K[1]
    wk = piece('p', 14, 256, 251, 368, 54); wk = wk if v['week'] == '14' else week(v['week'], wk)
    T = [[(wk, f"Week {v['week']}, autumn")],
         [(shield(v['tier']), f"Prestige tier {v['tier']}"), (row(J.ic(457, 556, 262, 361, 44), 4, num(v['gold'])), 'Gold'), (row(J.ic(707, 768, 270, 351, 40), 4, num(v['free']), 4, under(at(sg(v['dfree']), -12), at(row(icon('Time / Grace weeks', 17), 2, num(v['grace'], 16)), 12))), f"Free Prestige: {v['free']}, {v['dfree'][1:]} more after this week. Grace: {v['grace'][0]} of {v['grace'][2:]} weeks left")],
         [(row(J.ic(925, 1032, 250, 370, 50), 4, num(v['morale']), 3, sg(v['dmorale'])), f"The mercs' average Morale: {v['morale']}, {v['dmorale'][1:]} more after this week"), (row(J.ic(1234, 1366, 251, 359, 48), 4, num(v['manpower'])), 'Manpower: %s of %s used' % tuple(v['manpower'].split('/')))],
         [(row(J.ic(9, 87, 596, 686, 42), 4, num(v['terror']), 3, sg(v['dterror'])), f"The thralls' average Terror: {v['terror']}, {v['dterror'][1:]} less after this week"), (row(J.ic(221, 305, 600, 692, 44), 4, num(v['captives'])), 'Captives: %s, in %s cells' % tuple(v['captives'].split('/'))),
          (row(icon('Company numbers / Control', 40), 4, num(str(K[0])), 7, against(*K), 7, num(str(K[1]), col=INK if hold else RED), 4, icon('Company numbers / Defiance', 40)), f"Control {K[0]} against the thralls' Defiance {K[1]}: {'held' if hold else 'not held'}")],
         [(row(J.ic(924, 982, 597, 656, 40), 4, *([J.big(987, 1014, 612, 653), 4] if v['raid'] == '2' else [num(v['raid'], col=RED), 4]), J.small(924, 1024, 667, 691, 15, 5)), f"Next: a raid on the fort, in {v['raid']} weeks"), (row(J.ic(1053, 1105, 615, 677, 38), 4, num(v['injured'])), f"{v['injured']} injured"), (row(J.ic(1152, 1204, 611, 674, 40), 4, num(v['leaving'])), f"{v['leaving']} will leave soon")], [(J.ic(1246, 1297, 608, 677, 38), 'Settings')]]
    n = sum(map(len, T)); free = W - B - 2 * E - sum(k.shape[1] for g in T for k, _ in g); w = free / (n - len(T) + 2 * (len(T) - 1)); print(out, 'things', n, 'free', free, 'gap', round(w, 1));
    O = np.asarray(Image.open('raw/look/bar-paper.png').convert('RGB').resize((W, HT), Image.LANCZOS)).astype(float).copy(); x = E; pos = []
    for i, g in enumerate(T):
        for j, (k, t) in enumerate(g): a = round(x); O[:, a:a + k.shape[1]] *= k; pos.append((a, a + k.shape[1], t)); x += k.shape[1] + (w if j < len(g) - 1 else 0)
        if i < len(T) - 1: c = round(x + w); O[13:HT - 14, c:c + 2] = O[13:HT - 14, c:c + 2] * .45 + np.array([110, 80, 48]) * .55; x += 2 * w
    O[:, W - B:] = np.asarray(button(B, HT)); Image.fromarray(O.clip(0, 255).astype('u1')).save(f'raw/look/{out}.png'); print([(a, b) for a, b, _ in pos])
    if js: json.dump(pos, open(f'raw/look/{js}.json', 'w'))
if __name__ == '__main__':
    bar(dict(week='14', tier='3', gold='1,240', free='46', dfree='+6', grace='2/3', morale='7.5', dmorale='+0.3', manpower='16/18', terror='5.6', dterror='-0.2', captives='3/4', control=12, defiance=9, raid='2', injured='2', leaving='1'), 'w-bar-p', 'w-at')
    bar(dict(week='214', tier='20', gold='128,460', free='1,246', dfree='+38', grace='2/3', morale='14.5', dmorale='+1.2', manpower='36/38', terror='13.4', dterror='-0.8', captives='12/14', control=486, defiance=512, raid='12', injured='12', leaving='3'), 'w-bar-full')
