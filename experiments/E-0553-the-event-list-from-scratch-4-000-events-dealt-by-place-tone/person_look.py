"""One question for each person of a picture, alone: which hands are hers, how does her head sit (D-1103 point 4311). python3 person_look.py ID[=PNG] ..   -> ID CLEAN | FAULT what | UNSURE, also ID.three beside the picture. N=looks a person (2)"""
import json, os, re, subprocess, sys, tempfile; from concurrent.futures import ThreadPoolExecutor; from PIL import Image
S = {r['id']: r for r in json.load(open('table/art/ritual/samples.json'))}; N = int(os.environ.get('N', 2)); W = int(os.environ.get('W', 6))
def crops(png, d):
    m = Image.open(png).convert('RGB'); w, h = m.size; L = []
    for k, (x, y) in enumerate([(x, y) for y in (0, h * 2 // 5) for x in (0, w // 4, w // 2)]):
        p = f'{d}/part{k + 1}.png'; m.crop((x, y, x + w // 2, y + h * 3 // 5)).resize((w, h * 6 // 5)).save(p); L.append(p)
    return L
def look(png, d, P, k):
    q, o = P[k], [x for j, x in enumerate(P) if j != k]; say = lambda x: f"{x[0]} ({x[1]} {x[2]}, {x[4]})"
    t = f"""Read the picture {png} and its enlarged, overlapping parts {d}/part1.png to {d}/part6.png. Look at ONE person only: {say(q)}. Beside them is {'; '.join(map(say, o))}. An image machine made it, and it often gives a person a third arm.
Step 1: list every hand and every forearm in the whole picture, with its place (left/middle/right, top/bottom), what it does, its skin, fur or scale colour and its sleeve or bracelet.
Step 2: for each, say whose it is by colour and by following it up to a shoulder. Do not share them out evenly: if three fit this person by colour and place, say three.
Step 3: this person's head: which way does the chest face, which way the face, does the neck join the shoulders in the right place, could a real neck do it?
Step 4: this person's legs: at most two, joined at the hips.
Last line exactly: ARMS n; NECK ok or broken; LEGS n; then at most 15 words on the fault, if any."""
    r = subprocess.run(['claude', '-p', '--no-session-persistence', t, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', os.path.dirname(png), '--add-dir', d], stdin=subprocess.DEVNULL, capture_output=True, text=True).stdout
    m = re.findall(r'ARMS\W*(\d)\W+NECK\W*(ok|broken)\W+LEGS\W*(\d)(.*)', r, re.I)
    if not m: return None
    a, n, l, w = m[-1]; bad = [x for x, c in ((f'{a} arms', int(a) > 2), ('neck', n.lower() == 'broken'), (f'{l} legs', int(l) > 2)) if c]
    return f"{q[0]}: {', '.join(bad)} {w.strip(' *;.')}" if bad else ''
def one(a, ex):
    i, _, png = a.partition('='); png = os.path.realpath(png or f'raw/ritual/pics/{i}.png'); d = tempfile.mkdtemp(); crops(png, d); P = S[i]['people'][:2]
    F = [ex.submit(look, png, d, P, k) for k in range(len(P)) for _ in range(N)]; R = [f.result() for f in F]; subprocess.run(['rm', '-r', d])
    bad = [r for r in R if r]; v = f"{i} FAULT {len(bad)}/{len(R)} {' | '.join(bad)}" if bad else f'{i} CLEAN' if R.count('') * 2 > len(R) else f'{i} UNSURE'
    open(png[:-4] + '.three', 'w').write(v + '\n'); print(v, flush=True)
if __name__ == '__main__':
    with ThreadPoolExecutor(W) as ex, ThreadPoolExecutor(8) as outer: list(outer.map(lambda a: one(a, ex), sys.argv[1:]))
