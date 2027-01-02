"""Where each of the 72 envoys' mouth is, for the tail of the bubble on the Embassy's page -> assets v6/envoys/mouths.json, in shares of the picture. Haiku reads it off a grid laid over the head.
python3 mouths.py           only those that are missing;  python3 mouths.py sheet OUT.png   all of them with the mark, to look at"""
import glob, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
ENVOYS = '/mnt/work/airaider/assets/v6/envoys/'; OUT = ENVOYS + 'mouths.json'; SIDE, CELLS = 800, 20
done = json.load(open(OUT)) if os.path.exists(OUT) else {}; names = sorted(json.load(open(ENVOYS + 'envoys.json'))['envoys'])
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
def head(name): # the upper part of the figure on grey, and where it was cut
    im = Image.open(f'{ENVOYS}{name}.webp').convert('RGBA'); l, t, r, b = im.getchannel('A').point(lambda v: 255 * (v > 120)).getbbox(); side = round((b - t) * .36)
    top = im.getchannel('A').point(lambda v: 255 * (v > 120)).crop((0, t, im.width, t + side // 2)).getbbox(); middle = (top[0] + top[2]) // 2; box = (middle - side // 2, t - 10, middle - side // 2 + side, t - 10 + side)
    ground = Image.new('RGBA', (side, side), (120, 130, 140, 255)); ground.alpha_composite(im.crop(box)); return im, box, side, ground.convert('RGB').resize((SIDE, SIDE), Image.LANCZOS)
def ask(name):
    im, box, side, shown = head(name); d = ImageDraw.Draw(shown); step = SIDE // CELLS
    for i in range(1, CELLS):
        d.line((i * step, 0, i * step, SIDE), fill=(255, 0, 255), width=1); d.line((0, i * step, SIDE, i * step), fill=(255, 0, 255), width=1)
        for a in (0, 1): d.text((i * step - 9, 2 + a * (SIDE - 24)), str(i), fill=(255, 255, 0), font=font, stroke_width=2, stroke_fill=(0, 0, 0)); d.text((2 + a * (SIDE - 26), i * step - 10), str(i), fill=(255, 255, 0), font=font, stroke_width=2, stroke_fill=(0, 0, 0))
    with tempfile.TemporaryDirectory() as folder:
        shown.save(folder + '/head.png')
        says = subprocess.run(['claude', '-p', f'Read the picture {folder}/head.png. A grid of numbered magenta lines lies over it: x is numbered along the top, y down the side, each from 1 to {CELLS - 1}. Where is the middle of the mouth (or of the muzzle\'s mouth)? Answer with nothing but two numbers with one decimal: x y', '--no-session-persistence', '--model', 'claude-haiku-5-5', '--allowedTools', 'Read'], capture_output=True, text=True, stdin=subprocess.DEVNULL, cwd=folder).stdout
    at = re.findall(r'\d+(?:\.\d+)?', says)[-2:]
    if len(at) < 2: print(name, 'no answer', says[:80]); return
    x, y = (float(v) / CELLS * side for v in at); done[name] = [round((box[0] + x) / im.width, 4), round((box[1] + y) / im.height, 4)]; json.dump(dict(sorted(done.items())), open(OUT, 'w'), indent=1)
if sys.argv[1:2] == ['sheet']:
    sheet = Image.new('RGB', (12 * 200, 6 * 200))
    for i, name in enumerate(names):
        im, box, side, shown = head(name); d = ImageDraw.Draw(shown); x, y = ((done[name][0] * im.width - box[0]) / side * SIDE, (done[name][1] * im.height - box[1]) / side * SIDE); d.ellipse((x - 16, y - 16, x + 16, y + 16), outline=(255, 0, 0), width=8); sheet.paste(shown.resize((200, 200)), (i % 12 * 200, i // 12 * 200))
    sheet.save(sys.argv[2])
else:
    with ThreadPoolExecutor(3) as pool: list(pool.map(ask, [name for name in names if name not in done]))
    print(len(done), 'of', len(names))
