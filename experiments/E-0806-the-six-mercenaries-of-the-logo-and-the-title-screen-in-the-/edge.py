"""Where the axe's edge points, measured and blind: the yes/no questions of axe.py and hand.py pass the two pictures the designer refused, so they prove nothing.
  python3 edge.py     1. Haiku gives points on the crop (ends of the edge, middle of the back, middle of the cut), five times each; the angle between back->edge and the way into the wood (right for a standing tree, down for a lying one)
                      2. blind pairs, each new take beside each refused one, both orders: in which does the blade cut the wood better?   -> raw/look/edge.json"""
import subprocess, glob, re, os, json, math, statistics as st; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X; L = glob.glob('../E-0792-*/look.py')[0]; B = 'orc-man~athletics-6'
F = {'refused 1': (f'raw/pics/out/{B}-slamming.png', 0), 'refused 2': (f'raw/pics/out/{B}-edited-axe.png' if os.path.exists(f'raw/pics/out/{B}-edited-axe.png') else f'raw/pics/{B}.png', 0), **{f'{k}-{n}': (f'raw/pics/{B}-{k}-{n}.png', 90 if k == 'log' else 0) for k in ('side', 'log') for n in '12'}}
ask = lambda f, q: subprocess.run(['python3', L, f, q], capture_output=True, text=True).stdout; num = lambda t: [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', t)]
Q = 'This is cut out of a game picture: an axe head at a piece of wood. Give four points as percent of this picture\'s width and height (x right, y down): A and B = the two ends (tips) of the thin sharp curved cutting edge; C = the middle of the blunt back of the head, opposite the edge; D = the middle of the whole steel head. Reply with one line of JSON only: {"A":[x,y],"B":[x,y],"C":[x,y],"D":[x,y]}'
def crop(k):
    im = Image.open(F[k][0]).convert('RGB'); s = im.crop((0, 0, int(im.width * .745), im.height)); o = f'raw/look/edge-{k.replace(" ", "")}'; s.save(o + '-s.png'); P = []
    for _ in range(3):
        b = num(ask(o + '-s.png', 'Give one tight box round the steel HEAD of the axe (not the handle), as percent of width and height: left, top, right, bottom. Four numbers only.'))[:4]; len(b) == 4 and P.append(b)
    b = [st.median(p[j] for p in P) for j in range(4)]; w, h = s.size; x, y = (b[0] + b[2]) / 200 * w, (b[1] + b[3]) / 200 * h; r = max(140, .8 * max((b[2] - b[0]) / 100 * w, (b[3] - b[1]) / 100 * h)); c = s.crop((int(x - r), int(y - r), int(x + r), int(y + r))).resize((1000, 1000), Image.LANCZOS); c.save(o + '-c.png')
    A = []
    for _ in range(5):
        try: d = json.loads(re.search(r'\{.*\}', ask(o + '-c.png', Q), re.S)[0]); m = [(d['A'][j] + d['B'][j]) / 2 for j in (0, 1)]; A.append(round((math.degrees(math.atan2(m[1] - d['C'][1], m[0] - d['C'][0])) - F[k][1] + 180) % 360 - 180))
        except Exception as e: A.append(None)
    return k, [round(v) for v in b], A
def pair(z):
    a, b = z; c = Image.new('RGB', (2040, 1000), 'white')
    for n, k in enumerate((a, b)): c.paste(Image.open(f'raw/look/edge-{k.replace(" ", "")}-c.png'), (n * 1040, 0))
    o = f'raw/look/pair-{a}-{b}.png'.replace(' ', ''); c.save(o); t = ask(o, 'Two drawings of an axe at a piece of wood, left and right. A woodcutter says: in one of them the axe really cuts, its sharp edge going straight into the wood; in the other the head hits the wood with its side or a corner, or sits wrong. Which one really cuts? One sentence why, then the last line: LEFT or RIGHT.'); w = re.findall(r'LEFT|RIGHT', t); return a, b, (a if w[-1] == 'LEFT' else b) if w else None, t.strip()[:260]
if __name__ == '__main__':
    with X(3) as ex: C = list(ex.map(crop, F))
    for c in C: print(*c)
    new = [k for k in F if 'refused' not in k]; Z = [z for n in new for o in ('refused 1', 'refused 2') for z in ((n, o), (o, n))]
    with X(3) as ex: R = list(ex.map(pair, Z))
    for n in new: print(n, sum(r[2] == n for r in R if n in r[:2]), 'of', sum(n in r[:2] for r in R), [r[3] for r in R if n in r[:2]][:1])
    json.dump({'angles': C, 'pairs': R}, open('raw/look/edge.json', 'w'), indent=1)
