"""The axe as a whole, measured: python3 swing.py up-1 ..   Haiku gives points on the scene five times (both hands, where the handle meets the head, middle of the edge, middle of the back); code says
  edge: degrees between back->edge and the way a swing to the right goes, which is the handle's own direction turned a quarter clockwise (0 = right, 180 = the axe is back to front, 90 = flat);  line: how far the upper hand lies off the line from lower hand to head, in % of the handle's length"""
import sys, subprocess, glob, re, json, math; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X; L = glob.glob('../E-0792-*/look.py')[0]
ask = lambda f, q: subprocess.run(['python3', L, f, q], capture_output=True, text=True).stdout
Q = 'A man with an axe in a game picture. Give points as percent of this picture\'s width and height (x right, y down): L = his hand nearer the free end of the handle; U = his other hand on the handle, nearer the axe head; H = where the handle goes into the steel head; E = the middle of the thin sharp curved cutting edge; B = the middle of the blunt back of the head, opposite the edge. If a hand is not on the handle give null for it. Reply with one line of JSON only: {"L":[x,y],"U":[x,y],"H":[x,y],"E":[x,y],"B":[x,y]}'
W = '''The axe of a man in a game picture. Describe what is really drawn, do not assume it is right. 1. Do BOTH hands close round the handle? Where does each hold it? 2. Follow the handle from its free end to the head: one straight piece, never broken, doubled or passing wrongly through a hand, arm or his head? 3. Where does the handle meet the steel head, and does the head sit on it as on a real axe (the handle through the head, the sharp edge on one side, the blunt back on the other)? 4. Is there only one edge? 5. What does the head touch? 6. What lies or stands on the chopping block? Last line: "RIGHT" or "WRONG" and why.'''
def go(k):
    im = Image.open(f'raw/pics/orc-man~athletics-6-{k}.png').convert('RGB'); s = im.crop((0, 0, int(im.width * .745), im.height)); o = f'raw/look/swing-{k}.png'; s.save(o); w, h = s.size; R = []
    for _ in range(5):
        try:
            d = {a: (v[0] * w / 100, v[1] * h / 100) if v else None for a, v in json.loads(re.search(r'\{.*\}', ask(o, Q), re.S)[0]).items()}; an = lambda a, b: math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); g = d['L'] or d['U']; e = (an(d['B'], d['E']) - an(g, d['H']) - 90 + 180) % 360 - 180
            n = math.dist(g, d['H']); off = abs((d['H'][0] - g[0]) * (d['U'][1] - g[1]) - (d['H'][1] - g[1]) * (d['U'][0] - g[0])) / n / n * 100 if d['U'] and d['L'] else None; R.append((round(e), None if off is None else round(off)))
        except Exception as x: R.append(repr(x)[:40])
    return k, R, ask(o, W).strip()
if __name__ == '__main__':
    with X(4) as ex:
        for k, R, t in ex.map(go, sys.argv[1:]): print('\n###', k, R, '\n' + t, flush=True)
