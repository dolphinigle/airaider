"""onlook.py sheet ID.. | banner ID..: Haiku looks at a drawn sheet, or at the stills of a banner (raw/stills/<id>.png from stills.mjs); its words go to raw/looks/. Haiku overlooks wrong arms, style and grid: what can be measured is measured by cut.py and check_rows.py."""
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
if __name__ == '__main__':
    f = {'sheet': sheet, 'banner': banner}[sys.argv[1]]
    with ThreadPoolExecutor(4) as pool:
        for id, said in zip(sys.argv[2:], pool.map(f, sys.argv[2:])): open(f'{here}/raw/looks/{sys.argv[1]}-{id}.txt', 'w').write(said); print(f'=== {id}\n{said}\n', flush=True)
