"""onlook.py new: Haiku looks at every drawn sheet it has not seen yet, for real faults only, 2 at a time -> raw/looks/real-<id>.txt, and lists those with a fault.
onlook.py sheet ID.. | banner ID..: Haiku looks at a drawn sheet, or at the stills of a banner (raw/stills/<id>.png from stills.mjs); its words go to raw/looks/. Haiku overlooks wrong arms, style and grid: what can be measured is measured by cut.py and check_rows.py."""
import glob, json, os, subprocess, sys; from concurrent.futures import ThreadPoolExecutor; from PIL import Image
import prompts
here = os.path.dirname(os.path.abspath(__file__)); LOOK = glob.glob(here + '/../E-0792*/look.py')[0]; R = {r['id']: r for r in json.load(open(here + '/places.json'))}; os.makedirs(here + '/raw/looks', exist_ok=True)
def ask(pic, q): return subprocess.run([sys.executable, LOOK, pic, q], capture_output=True, text=True).stdout.strip()
def sheet(id):
    im = Image.open(f'{here}/raw/pics/{id}.png').convert('RGBA'); b = Image.new('RGBA', im.size, (120, 120, 130, 255)); b.alpha_composite(im); f = f'{here}/raw/looks/sheet-{id}.png'; b.convert('RGB').save(f); want = '\n'.join(f'{n}. {p}' for n, p in enumerate(prompts.pieces(R[id]), 1))
    return ask(f, f"A sheet of woodcut paper cut-outs on grey: first the upper row from left to right, then the lower row. Wanted, numbered:\n{want}\nCheck each number: is it there and what was asked for, whole, well drawn, right number of wings, legs, heads, a thin cream rim? Where the same thing at the same size is asked for: is it really the same thing at the same size? Anything touching another piece or cut off at the edge, any letters or numbers, any people, any face where none belongs, any Christian cross? Begin with the one word GOOD or FAULT, then at most 7 short lines, only what is wrong or worth knowing.")
def banner(id):
    r = R[id]; p = r['pieces']
    return ask(f'{here}/raw/stills/{id}.png', f"""Four moments (0.5, 1.0, 1.6, 2.4 seconds; one below the other) of an animated title over a game screen (each picture is only the band of the screen with the title; above and below it is cut off by me, which is no fault): woodcut paper cut-outs behind a plate with a place's name. The place: {r['name']}. {r['concept']} Planned: {p['big']}; {p['tall']}; {p['mid']}; {p['low']}; and moving: {r['moves']}.
Meant so: the pieces stand BEHIND the plate, which hides their feet, and the game's own icon bar at the top lies over everything; neither is a fault.
Judge as a strict art director. 1) Read out the words; does anything cover them? 2) Does one see at a glance that it is this place? Is each planned piece there, at a sensible size (give rough x,y of anything wrong)? 3) Is what moves large enough and clearly seen against what is behind it, and does it sit right (hangs from something, stands on something)? 4) Anything cut off hard at the top, floating, bare gaps, a visible foot or root hanging in the air, pieces that look copied? 5) Balanced left and right? End with the two or three changes that would help most. At most 14 short lines.""")
def real(id):
    im = Image.open(f'{here}/raw/pics/{id}.png').convert('RGBA'); b = Image.new('RGBA', im.size, (120, 120, 130, 255)); b.alpha_composite(im); f = f'{here}/raw/looks/sheet-{id}.png'; b.convert('RGB').save(f); want = '\n'.join(f'{n}. {p}' for n, p in enumerate(prompts.pieces(R[id]), 1))
    said = ask(f, f"""A sheet of woodcut paper cut-outs on grey, each with a cream paper rim: first the upper row from left to right, then the lower row. Wanted:\n{want}\n
Look for REAL faults only, each of these:
a) a piece is a different thing from what was wanted, or missing (small liberties, extra leaves, a brace, another shade are no fault);
b) a piece is cut off straight at the sheet's edge, or two pieces are grown together;
c) letters, numbers or writing anywhere;
d) a Christian cross anywhere;
e) an animal or a body drawn wrongly: a second head, a wrong number of legs, wings, arms or fingers, a limb growing from the wrong place;
f) a living person anywhere (statues, dolls, skeletons, masks that were wanted are fine), or any figure that looks like a child;
g) where "the same" thing is wanted twice: they are clearly two different things (for what flies, leaps or swings, any two different wing or limb positions are right);
h) a wheel, ball or other round thing that is to roll or turn has something fixed to it that would turn with it (grass, ground, a stand).
Think first, then answer once. First line: GOOD, or FAULT and the letters. Then for each fault one line: number of the piece, what exactly you see, how sure you are (sure or unsure). Nothing else.""")
    if said: open(f'{here}/raw/looks/real-{id}.txt', 'w').write(said)
    os.remove(f); return said
if __name__ == '__main__' and sys.argv[1] == 'new':
    old = lambda i: not os.path.exists(f'{here}/raw/looks/real-{i}.txt') or os.path.getmtime(f'{here}/raw/looks/real-{i}.txt') < os.path.getmtime(f'{here}/raw/pics/{i}.png')
    todo = [i for i in R if os.path.exists(f'{here}/raw/cut/{i}-1.webp') and os.path.exists(f'{here}/raw/pics/{i}.png') and old(i)]; t0 = __import__('time').time(); most = float(sys.argv[2]) if len(sys.argv) > 2 else 9e9; good = 0
    def one(i): return real(i) if __import__('time').time() - t0 < most else None
    with ThreadPoolExecutor(2) as pool:
        for id, said in zip(todo, pool.map(one, todo)):
            if said is None: continue
            if said.startswith('GOOD'): good += 1
            else: print(f'=== {id}: {said or "NO ANSWER"}', flush=True)
    print('good', good, 'of', len(todo), 'not seen before')
elif __name__ == '__main__':
    f = {'sheet': sheet, 'banner': banner}[sys.argv[1]]
    with ThreadPoolExecutor(2) as pool:
        for id, said in zip(sys.argv[2:], pool.map(f, sys.argv[2:])): open(f'{here}/raw/looks/{sys.argv[1]}-{id}.txt', 'w').write(said); print(f'=== {id}\n{said}\n', flush=True)
