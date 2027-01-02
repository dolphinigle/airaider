"""treasures_look.py <name> <picture id ...> | all: contact sheets of 24 numbered pictures on dark wood colour (raw/contact/NN.jpg), Haiku says which do not show their line or have a fault; answers in raw/contact/NN.txt (skips what exists)."""
import json, pathlib, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import treasures_draw as D
IN = pathlib.Path('/mnt/work/airaider/assets/v6/quest-ui/treasures'); C = D.here / 'raw/contact'; C.mkdir(exist_ok=True); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
def look(name, ids):
    cols = 6 if len(ids) > 8 else 4; w = 1560 // cols; rows = -(-len(ids) // cols); S = Image.new('RGB', (cols * w, rows * w), (74, 52, 36)); d = ImageDraw.Draw(S)
    for i, k in enumerate(ids):
        im = Image.open(IN / f'{k}.webp').convert('RGBA'); im.thumbnail((w - 16, w - 40)); x, y = i % cols * w, i // cols * w; S.paste(im, (x + (w - im.width) // 2, y + 34 + (w - 40 - im.height) // 2), im); d.text((x + 6, y + 2), str(i + 1), font=F, fill='white')
    S.save(C / f'{name}.jpg', quality=92)
    lines = '\n'.join(f'{i}. {D.T[k[:-2]][int(k[-1]) - 1]}' for i, k in enumerate(ids, 1))
    ask = f'''{len(ids)} numbered game pictures of treasures, paper cut-outs on a brown ground. Each should show its line:
{lines}

Write one line for each number: the number, in at most eight words what you see, then OK, or BAD and why. BAD only when: the main thing of the line is missing or is another thing; the picture is cut off, or has a second unrelated thing floating beside it; pink or purple is left at its edge; real letters or words are on it; a living person is in it. A small detail missing is OK.'''
    a = subprocess.run(['python3', str(D.old / 'look.py'), str(C / f'{name}.jpg'), ask], capture_output=True, text=True).stdout; (C / f'{name}.txt').write_text('\n'.join(ids) + '\n---\n' + a); return a
if __name__ == '__main__':
    if sys.argv[1] != 'all': print(look(sys.argv[1], sys.argv[2:])); sys.exit()
    every = [f'{k}-{i}' for k in D.T for i in (1, 2) if (IN / f'{k}-{i}.webp').exists()]
    for n in range(0, len(every), 24):
        name = f'{n // 24 + 1:02}'; t = C / f'{name}.txt'
        if t.exists() and 'OK' in t.read_text(): continue
        ids = every[n:n + 24]; a = look(name, ids); said = re.findall(r'^\D{0,4}(\d+)\D', a, re.M); print(name, len(ids), 'answers', len(said), flush=True)
        for l in a.splitlines():
            m = re.match(r'\D{0,4}(\d+)', l)
            if 'BAD' in l and m and int(m[1]) <= len(ids): print('  BAD', ids[int(m[1]) - 1], '|', l, flush=True)
